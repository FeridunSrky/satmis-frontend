import { screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { http as mockHttp, HttpResponse } from 'msw/http';
import { beforeEach, describe, expect, it } from 'vitest';
import { allOriginalBodyParts } from '@/features/listings/bodyParts';
import type { BodyPartConditions, ListingDetail } from '@/features/listings/types';
import type { SoldVehicleDetail } from '@/features/soldVehicles/types';
import { BODY_PARTS } from '@/shared/api/enums';
import { confirmDialog } from '@/test/dialogHelpers';
import { createTestPhoto, installImageFakes, mockImageBackend } from '@/test/imageMocks';
import { buildListingDetail, mockCatalog, ownListingOverrides } from '@/test/listingFixtures';
import { fillListingFields, pickPhotos, waitForUploadsToSettle } from '@/test/listingFormHelpers';
import { renderApp, signInAs } from '@/test/renderApp';
import { apiUrl, server } from '@/test/server';

const DAMAGED_BODY_PARTS: BodyPartConditions = {
  ...allOriginalBodyParts(),
  HOOD: 'PAINTED',
  ROOF: 'PAINTED',
  TRUNK_LID: 'LOCALLY_PAINTED',
  LEFT_FRONT_DOOR: 'REPLACED',
};

interface SentListing {
  vehicle: { bodyParts?: unknown };
}

function withBodyParts(bodyParts: BodyPartConditions | null): ListingDetail {
  const listing = buildListingDetail({ ...ownListingOverrides });
  return { ...listing, vehicle: { ...listing.vehicle, bodyParts } };
}

/** Records every POST /listings body. */
function captureCreatedListings(): SentListing[] {
  const bodies: SentListing[] = [];
  server.use(
    mockHttp.post(apiUrl('/listings'), async ({ request }) => {
      bodies.push((await request.json()) as SentListing);
      return HttpResponse.json(withBodyParts(null), { status: 201 });
    }),
  );
  return bodies;
}

async function openFilledCreateForm(user: UserEvent) {
  renderApp('/ilan-ver');
  await screen.findByRole('heading', { name: 'İlan ver' });
  await fillListingFields(user);
  await pickPhotos(user, [createTestPhoto(4032, 3024)]);
  await screen.findByRole('img', { name: 'Görsel 1 (kapak)' });
  await waitForUploadsToSettle();
}

async function submitCreateForm(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'İlanı yayınla' }));
  await confirmDialog(user, 'Gönder');
}

describe('body parts on the listing detail', () => {
  beforeEach(() => signInAs(1));

  it('filled_colorsThePartsAndSummarizesThem', async () => {
    const listing = buildListingDetail();
    server.use(
      mockHttp.get(apiUrl('/listings/7'), () =>
        HttpResponse.json({
          ...listing,
          vehicle: { ...listing.vehicle, bodyParts: DAMAGED_BODY_PARTS },
        }),
      ),
    );
    renderApp('/ilan/7');

    expect(await screen.findByRole('img', { name: 'Motor kaputu: Boyalı' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Sol ön kapı: Değişmiş' })).toBeInTheDocument();
    expect(screen.getByText('2 boyalı, 1 lokal boyalı, 1 değişen')).toBeInTheDocument();
    const section = screen.getByRole('region', { name: 'Boya / Değişen' });
    expect(within(section).getByText('Bagaj kapağı')).toBeInTheDocument();
    expect(within(section).queryByText('Ön tampon')).not.toBeInTheDocument();
    // Read-only here: nothing to press
    expect(screen.queryByRole('button', { name: /Motor kaputu/ })).not.toBeInTheDocument();
  });

  it('notStated_showsTheMessageWithoutDrawing', async () => {
    server.use(mockHttp.get(apiUrl('/listings/7'), () => HttpResponse.json(buildListingDetail())));
    renderApp('/ilan/7');

    expect(await screen.findByText('Satıcı boya / değişen bilgisi girmedi.')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Motor kaputu/ })).not.toBeInTheDocument();
  });

  it('soldVehicleDetail_showsTheSameDrawing', async () => {
    const listing = buildListingDetail();
    const sold: SoldVehicleDetail = {
      id: 7,
      title: 'Temiz Clio',
      description: null,
      listingPrice: 750000,
      salePrice: 720000,
      currency: 'TRY',
      saleNote: null,
      soldAt: '2026-11-01T10:00:00Z',
      createdAt: '2026-10-01T10:00:00Z',
      location: listing.location,
      vehicle: { ...listing.vehicle, bodyParts: { ...allOriginalBodyParts(), ROOF: 'REPLACED' } },
      images: [],
    };
    server.use(mockHttp.get(apiUrl('/sold-vehicles/7'), () => HttpResponse.json(sold)));
    renderApp('/satilmis-araclar/7');

    expect(await screen.findByRole('img', { name: 'Tavan: Değişmiş' })).toBeInTheDocument();
    expect(screen.getByText('1 değişen')).toBeInTheDocument();
  });
});

describe('body parts on the listing form', () => {
  beforeEach(() => {
    signInAs(1);
    mockCatalog();
    installImageFakes();
    mockImageBackend();
  });

  it('enterParts_clickHoodTwice_sendsPaintedHoodWithAllParts', async () => {
    const bodies = captureCreatedListings();
    const user = userEvent.setup();
    await openFilledCreateForm(user);

    await user.click(screen.getByLabelText('Parça durumlarını gir'));
    await user.click(screen.getByRole('button', { name: 'Motor kaputu: Orijinal' }));
    await user.click(screen.getByRole('button', { name: 'Motor kaputu: Lokal boyalı' }));
    expect(screen.getByLabelText('Motor kaputu')).toHaveValue('PAINTED');
    await user.selectOptions(screen.getByLabelText('Sağ arka kapı'), 'Değişmiş');
    expect(screen.getByRole('button', { name: 'Sağ arka kapı: Değişmiş' })).toBeInTheDocument();
    await submitCreateForm(user);

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]?.vehicle.bodyParts).toEqual({
      ...allOriginalBodyParts(),
      HOOD: 'PAINTED',
      RIGHT_REAR_DOOR: 'REPLACED',
    });
    expect(Object.keys(bodies[0]?.vehicle.bodyParts ?? {})).toEqual([...BODY_PARTS]);
  });

  it('notStated_afterEnteringParts_sendsNoBodyParts', async () => {
    const bodies = captureCreatedListings();
    const user = userEvent.setup();
    await openFilledCreateForm(user);

    expect(screen.getByLabelText('Belirtmek istemiyorum')).toBeChecked();
    await user.click(screen.getByLabelText('Parça durumlarını gir'));
    await user.click(screen.getByRole('button', { name: 'Tavan: Orijinal' }));
    await user.click(screen.getByLabelText('Belirtmek istemiyorum'));
    expect(screen.queryByRole('button', { name: /Tavan/ })).not.toBeInTheDocument();
    await submitCreateForm(user);

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]?.vehicle).not.toHaveProperty('bodyParts');
  });

  it('keyboard_tabToHood_enterAndSpaceChangeIt', async () => {
    const user = userEvent.setup();
    await openFilledCreateForm(user);

    await user.click(screen.getByLabelText('Parça durumlarını gir'));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Ön tampon: Orijinal' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Motor kaputu: Orijinal' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Motor kaputu: Lokal boyalı' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Motor kaputu: Boyalı' })).toHaveFocus();
    expect(screen.getByLabelText('Motor kaputu')).toHaveValue('PAINTED');
  });

  it('backendBodyPartsError_isShownUnderTheSection', async () => {
    server.use(
      mockHttp.post(apiUrl('/listings'), () =>
        HttpResponse.json(
          {
            status: 400,
            message: 'Doğrulama hatası',
            errors: { 'vehicle.bodyParts': 'Tüm parçaların durumu girilmelidir' },
          },
          { status: 400 },
        ),
      ),
    );
    const user = userEvent.setup();
    await openFilledCreateForm(user);

    await user.click(screen.getByLabelText('Parça durumlarını gir'));
    await submitCreateForm(user);

    const message = await screen.findByText('Tüm parçaların durumu girilmelidir');
    const group = screen.getByRole('group', { name: 'Parça durumları' });
    expect(group).toHaveAccessibleDescription('Tüm parçaların durumu girilmelidir');
    expect(group).toContainElement(message);
  });

  it('edit_loadsStoredPartsAndSendsThemBackUnchanged', async () => {
    let sentBody: SentListing | undefined;
    const listing = withBodyParts(DAMAGED_BODY_PARTS);
    server.use(
      mockHttp.get(apiUrl('/listings/7'), () => HttpResponse.json(listing)),
      mockHttp.put(apiUrl('/listings/7'), async ({ request }) => {
        sentBody = (await request.json()) as SentListing;
        return HttpResponse.json(listing);
      }),
    );
    renderApp('/ilan/7/duzenle');
    const user = userEvent.setup();

    expect(await screen.findByLabelText('Parça durumlarını gir')).toBeChecked();
    expect(screen.getByLabelText('Motor kaputu')).toHaveValue('PAINTED');
    expect(screen.getByRole('button', { name: 'Sol ön kapı: Değişmiş' })).toBeInTheDocument();
    await screen.findByRole('option', { name: '1.0 TCe' });
    await user.click(screen.getByRole('button', { name: 'Değişiklikleri kaydet' }));
    await confirmDialog(user, /^Kaydet/);

    await waitFor(() => expect(sentBody?.vehicle.bodyParts).toEqual(DAMAGED_BODY_PARTS));
  });
});
