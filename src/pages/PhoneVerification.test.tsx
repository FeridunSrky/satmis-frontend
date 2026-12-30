import { screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { http as mockHttp, HttpResponse } from 'msw/http';
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import type { UserResponse } from '@/shared/api/types';
import { confirmDialog } from '@/test/dialogHelpers';
import {
  buildErrorResponse,
  phoneUnverifiedUser,
  phoneVerificationOffUser,
  testUser,
  unverifiedUser,
} from '@/test/fixtures';
import { createTestPhoto, installImageFakes, mockImageBackend } from '@/test/imageMocks';
import {
  buildListingDetail,
  mockCatalog,
  OTHER_SELLER,
  ownListingOverrides,
} from '@/test/listingFixtures';
import { fillListingFields, pickPhotos } from '@/test/listingFormHelpers';
import { currentPath, renderApp, signInAs, signOutCompletely } from '@/test/renderApp';
import { apiUrl, server } from '@/test/server';

const DIALOG_NAME = 'Telefon numaranı doğrula';
const PROMPT = 'İlan verebilmek için telefon numaranızı doğrulayın';
// The backend stores and returns numbers as +905XXXXXXXXX
const storedUnverifiedUser: UserResponse = { ...phoneUnverifiedUser, phone: '+905321234567' };

function errorAnswer(status: number, message: string, code?: string, headers?: HeadersInit) {
  return HttpResponse.json({ ...buildErrorResponse(status, message), code }, { status, headers });
}

function mockSendCode(answer: () => Response = () => new HttpResponse(null, { status: 204 })) {
  server.use(mockHttp.post(apiUrl('/users/me/phone-verification'), answer));
}

async function openDialogFromBanner(user: UserEvent) {
  const banner = await screen.findByRole('region', { name: 'Telefon doğrulama' });
  await user.click(within(banner).getByRole('button', { name: 'Doğrula' }));
  return screen.findByRole('dialog', { name: DIALOG_NAME });
}

async function sendCode(user: UserEvent) {
  const dialog = await openDialogFromBanner(user);
  await user.click(within(dialog).getByRole('button', { name: 'Kod gönder' }));
  return dialog;
}

describe('phone verification dialog', () => {
  beforeEach(() => signInAs(1, storedUnverifiedUser));

  it('sendThenRightCode_confirmsReloadsUserAndCloses', async () => {
    mockSendCode();
    let sentCode: unknown;
    let userReloads = 0;
    server.use(
      mockHttp.post(apiUrl('/users/me/phone-verification/confirm'), async ({ request }) => {
        sentCode = ((await request.json()) as { code: unknown }).code;
        return new HttpResponse(null, { status: 204 });
      }),
      mockHttp.get(apiUrl('/users/me'), () => {
        userReloads += 1;
        return HttpResponse.json({ ...storedUnverifiedUser, phoneVerified: true });
      }),
    );
    renderApp('/');
    const user = userEvent.setup();

    const dialog = await openDialogFromBanner(user);
    expect(dialog).toHaveTextContent('+90 532 *** ** 67');
    await user.click(within(dialog).getByRole('button', { name: 'Kod gönder' }));

    const codeField = await within(dialog).findByLabelText('Doğrulama kodu');
    expect(codeField).toHaveFocus();
    expect(codeField).toHaveAttribute('autocomplete', 'one-time-code');
    expect(within(dialog).getByRole('button', { name: 'Tekrar gönder (60 sn)' })).toBeDisabled();
    expect(dialog).toHaveTextContent('Kodun geçerlilik süresi: 3:00');
    await user.type(codeField, '482 913');
    expect(codeField).toHaveValue('482913');
    await user.click(within(dialog).getByRole('button', { name: 'Doğrula' }));

    expect(await screen.findByText('Telefon numaranız doğrulandı')).toBeInTheDocument();
    expect(sentCode).toBe('482913');
    expect(userReloads).toBe(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Telefon doğrulama' })).not.toBeInTheDocument();
  });

  it('wrongCode_showsAttemptsUnderTheEmptiedFocusedField', async () => {
    mockSendCode();
    server.use(
      mockHttp.post(apiUrl('/users/me/phone-verification/confirm'), () =>
        errorAnswer(422, 'Kod hatalı, 4 deneme hakkınız kaldı', 'PHONE_CODE_INVALID'),
      ),
    );
    renderApp('/');
    const user = userEvent.setup();

    const dialog = await sendCode(user);
    await user.type(await within(dialog).findByLabelText('Doğrulama kodu'), '111111');
    await user.click(within(dialog).getByRole('button', { name: 'Doğrula' }));

    const codeField = within(dialog).getByLabelText('Doğrulama kodu');
    await waitFor(() =>
      expect(codeField).toHaveAccessibleDescription('Kod hatalı, 4 deneme hakkınız kaldı'),
    );
    expect(codeField).toHaveValue('');
    expect(codeField).toHaveFocus();
  });

  it('expiredCode_closesTheFieldAndOffersANewCode', async () => {
    mockSendCode();
    server.use(
      mockHttp.post(apiUrl('/users/me/phone-verification/confirm'), () =>
        errorAnswer(422, 'Kodun süresi doldu, yeni kod isteyin', 'PHONE_CODE_EXPIRED'),
      ),
    );
    renderApp('/');
    const user = userEvent.setup();

    const dialog = await sendCode(user);
    await user.type(await within(dialog).findByLabelText('Doğrulama kodu'), '111111');
    await user.click(within(dialog).getByRole('button', { name: 'Doğrula' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Kodun süresi doldu, yeni kod isteyin',
    );
    expect(within(dialog).queryByLabelText('Doğrulama kodu')).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /^Yeni kod iste/ })).toBeInTheDocument();
  });

  it('rateLimited_countsDownFromRetryAfter', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    mockSendCode(() =>
      errorAnswer(429, 'Çok fazla deneme yaptınız', undefined, { 'Retry-After': '42' }),
    );
    renderApp('/');
    const user = userEvent.setup();

    const dialog = await sendCode(user);

    expect(
      await within(dialog).findByRole('button', { name: 'Kod gönder (42 sn)' }),
    ).toBeDisabled();
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Çok fazla deneme yaptınız');
    vi.setSystemTime(Date.now() + 10_000);
    expect(
      await within(dialog).findByRole('button', { name: 'Kod gönder (32 sn)' }),
    ).toBeDisabled();
    vi.setSystemTime(Date.now() + 32_000);
    expect(await within(dialog).findByRole('button', { name: 'Kod gönder' })).toBeEnabled();
  });

  it('smsUnavailable_letsTheUserTryAgainAtOnce', async () => {
    mockSendCode(() => errorAnswer(503, 'SMS gönderilemedi, lütfen tekrar deneyin'));
    renderApp('/');
    const user = userEvent.setup();

    const dialog = await sendCode(user);

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('SMS gönderilemedi');
    expect(within(dialog).getByRole('button', { name: 'Kod gönder' })).toBeEnabled();
  });

  it('numberVerifiedOnAnotherAccount_linksToTheProfile', async () => {
    mockSendCode(() => errorAnswer(409, 'Bu telefon numarası başka bir hesapta doğrulanmış'));
    server.use(mockHttp.get(apiUrl('/users/me'), () => HttpResponse.json(storedUnverifiedUser)));
    const { router } = renderApp('/');
    const user = userEvent.setup();

    const dialog = await sendCode(user);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('başka bir hesapta');
    await user.click(within(dialog).getByRole('link', { name: 'Numarayı değiştir' }));

    await waitFor(() => expect(currentPath(router)).toBe('/profil'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('noValidMobileInProfile_asksForOneWithLink', async () => {
    mockSendCode(() => errorAnswer(422, 'Telefon numarası geçerli değil', 'PHONE_REQUIRED'));
    renderApp('/');
    const user = userEvent.setup();

    const dialog = await sendCode(user);

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Profilinize geçerli bir cep numarası girin',
    );
    expect(within(dialog).getByRole('link', { name: 'Profile git' })).toHaveAttribute(
      'href',
      '/profil',
    );
  });
});

describe('phone verification banner', () => {
  it.each<[string, UserResponse, boolean, boolean]>([
    ['emailUnverified_showsOnlyTheEmailBanner', unverifiedUser, true, false],
    ['emailVerifiedPhoneNot_showsThePhoneBanner', phoneUnverifiedUser, false, true],
    ['bothVerified_showsNoBanner', testUser, false, false],
    ['verificationSwitchedOff_showsNoBanner', phoneVerificationOffUser, false, false],
  ])('%s', async (_name, signedInUser, emailBanner, phoneBanner) => {
    signInAs(1, signedInUser);
    renderApp('/');

    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('region', { name: 'E-posta doğrulama' }) !== null).toBe(emailBanner);
    expect(screen.queryByRole('region', { name: 'Telefon doğrulama' }) !== null).toBe(phoneBanner);
    expect(screen.queryByText(PROMPT) !== null).toBe(phoneBanner);
  });
});

describe('phone verification while creating a listing', () => {
  beforeEach(() => {
    signInAs(1, phoneUnverifiedUser);
    mockCatalog();
    installImageFakes();
  });

  it('savePhoneNotVerified_opensTheDialogAndKeepsTheForm', async () => {
    mockImageBackend();
    let postCalls = 0;
    server.use(
      mockHttp.post(apiUrl('/listings'), () => {
        postCalls += 1;
        return postCalls === 1
          ? errorAnswer(422, PROMPT, 'PHONE_NOT_VERIFIED')
          : HttpResponse.json(buildListingDetail({ ...ownListingOverrides, id: 12 }), {
              status: 201,
            });
      }),
    );
    const { router } = renderApp('/ilan-ver');
    const user = userEvent.setup();
    expect(await screen.findByRole('alert')).toHaveTextContent(PROMPT);

    await fillListingFields(user);
    await pickPhotos(user, [createTestPhoto(4032, 3024)]);
    await screen.findByRole('img', { name: 'Görsel 1 (kapak)' });
    await user.click(screen.getByRole('button', { name: 'İlanı yayınla' }));
    await confirmDialog(user, 'Gönder');

    const dialog = await screen.findByRole('dialog', { name: DIALOG_NAME });
    await user.click(within(dialog).getByRole('button', { name: 'Kapat' }));
    expect(screen.getByLabelText('Başlık')).toHaveValue('Hatasız 2019 Clio');
    await user.click(screen.getByRole('button', { name: 'İlanı yayınla' }));
    await confirmDialog(user, 'Gönder');

    await waitFor(() => expect(currentPath(router)).toBe('/ilan/12'));
  });

  it('imageUploadPhoneNotVerified_opensTheDialogAndAllowsRetry', async () => {
    mockImageBackend();
    server.use(
      mockHttp.post(
        apiUrl('/listing-images'),
        () => errorAnswer(422, PROMPT, 'PHONE_NOT_VERIFIED'),
        {
          once: true,
        },
      ),
    );
    renderApp('/ilan-ver');
    const user = userEvent.setup();
    await screen.findByRole('heading', { name: 'İlan ver' });

    await pickPhotos(user, [createTestPhoto(4032, 3024)]);

    const dialog = await screen.findByRole('dialog', { name: DIALOG_NAME });
    await user.click(within(dialog).getByRole('button', { name: 'Kapat' }));
    await user.click(screen.getByRole('button', { name: '1. görseli tekrar yükle' }));
    expect(await screen.findByRole('img', { name: 'Görsel 1 (kapak)' })).toBeInTheDocument();
  });
});

describe('phone status on the profile', () => {
  it('numberChanged_showsUnverifiedWithNotice', async () => {
    signInAs(1, testUser);
    server.use(
      mockHttp.get(apiUrl('/users/me'), () => HttpResponse.json(testUser)),
      mockHttp.put(apiUrl('/users/me'), () =>
        HttpResponse.json({ ...testUser, phone: '+905551112233', phoneVerified: false }),
      ),
    );
    renderApp('/profil');
    const user = userEvent.setup();

    expect(await screen.findByText('Doğrulandı')).toBeInTheDocument();
    const phoneField = screen.getByLabelText('Telefon');
    await user.clear(phoneField);
    await user.type(phoneField, '0555 111 22 33');
    await user.click(screen.getByRole('button', { name: 'Değişiklikleri kaydet' }));

    expect(
      await screen.findByText('Numaranız değişti, ilan verebilmek için yeni numaranızı doğrulayın'),
    ).toBeInTheDocument();
    expect(screen.getByText('Doğrulanmadı')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Telefon doğrulama' })).toBeInTheDocument();
  });
});

describe('phone verification switched off', () => {
  it('createListing_showsNoPrompt_andSaves', async () => {
    signInAs(1, phoneVerificationOffUser);
    mockCatalog();
    installImageFakes();
    mockImageBackend();
    server.use(
      mockHttp.post(apiUrl('/listings'), () =>
        HttpResponse.json(buildListingDetail({ ...ownListingOverrides, id: 12 }), { status: 201 }),
      ),
    );
    const { router } = renderApp('/ilan-ver');
    const user = userEvent.setup();
    await screen.findByRole('heading', { name: 'İlan ver' });
    expect(screen.queryByText(PROMPT)).not.toBeInTheDocument();

    await fillListingFields(user);
    await pickPhotos(user, [createTestPhoto(4032, 3024)]);
    await screen.findByRole('img', { name: 'Görsel 1 (kapak)' });
    await user.click(screen.getByRole('button', { name: 'İlanı yayınla' }));
    await confirmDialog(user, 'Gönder');

    await waitFor(() => expect(currentPath(router)).toBe('/ilan/12'));
  });

  it('profile_numberChanged_asksForNoVerification', async () => {
    signInAs(1, phoneVerificationOffUser);
    server.use(
      mockHttp.get(apiUrl('/users/me'), () => HttpResponse.json(phoneVerificationOffUser)),
      mockHttp.put(apiUrl('/users/me'), () =>
        HttpResponse.json({ ...phoneVerificationOffUser, phone: '+905551112233' }),
      ),
    );
    renderApp('/profil');
    const user = userEvent.setup();

    const phoneField = await screen.findByLabelText('Telefon');
    expect(screen.queryByText('Doğrulanmadı')).not.toBeInTheDocument();
    await user.clear(phoneField);
    await user.type(phoneField, '0555 111 22 33');
    await user.click(screen.getByRole('button', { name: 'Değişiklikleri kaydet' }));

    expect(await screen.findByText('Profil bilgileriniz kaydedildi')).toBeInTheDocument();
    expect(screen.queryByText(/Numaranız değişti/)).not.toBeInTheDocument();
    expect(screen.queryByText('Doğrulanmadı')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Doğrula' })).not.toBeInTheDocument();
  });

  it('switchedOnAfterSignIn_refusedUploadStillOpensTheDialog', async () => {
    signInAs(1, phoneVerificationOffUser);
    mockCatalog();
    installImageFakes();
    server.use(
      mockHttp.post(apiUrl('/listing-images'), () =>
        errorAnswer(422, PROMPT, 'PHONE_NOT_VERIFIED'),
      ),
    );
    renderApp('/ilan-ver');
    const user = userEvent.setup();
    await screen.findByRole('heading', { name: 'İlan ver' });

    await pickPhotos(user, [createTestPhoto(4032, 3024)]);

    expect(await screen.findByRole('dialog', { name: DIALOG_NAME })).toBeInTheDocument();
  });

  it('switchedOffAfterSignIn_sendingACodeShowsTheBackendMessage', async () => {
    signInAs(1, storedUnverifiedUser);
    mockSendCode(() => errorAnswer(422, 'Telefon doğrulama şu anda kullanılmıyor'));
    renderApp('/');

    const dialog = await sendCode(userEvent.setup());

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Telefon doğrulama şu anda kullanılmıyor',
    );
  });
});

describe('verified badge on the listing detail', () => {
  it('anonymousVisitor_seesTheBadgeWithoutTheNumber', async () => {
    signOutCompletely();
    server.use(
      mockHttp.get(apiUrl('/listings/7'), () =>
        HttpResponse.json(
          buildListingDetail({ seller: { ...OTHER_SELLER, phone: null, phoneVerified: true } }),
        ),
      ),
    );
    renderApp('/ilan/7');

    expect(await screen.findByText('Telefon doğrulandı')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Numarayı görmek için giriş yapın' }),
    ).toBeInTheDocument();
  });

  it('unverifiedSeller_hasNoBadge', async () => {
    signInAs(1);
    server.use(mockHttp.get(apiUrl('/listings/7'), () => HttpResponse.json(buildListingDetail())));
    renderApp('/ilan/7');

    expect(await screen.findByRole('link', { name: '0555 987 65 43' })).toBeInTheDocument();
    expect(screen.queryByText('Telefon doğrulandı')).not.toBeInTheDocument();
  });
});
