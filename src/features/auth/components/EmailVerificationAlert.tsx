import { ResendVerificationButton } from './ResendVerificationButton';
import { VerificationAlert } from './VerificationAlert';

const LISTING_MESSAGE =
  'İlan vermek için e-posta adresini doğrula. Linki bulamıyorsan yenisini gönderebiliriz.';

/** Shown where an action was refused with `EMAIL_NOT_VERIFIED`, e.g. above the listing form. */
export function EmailVerificationAlert({ message = LISTING_MESSAGE }: { message?: string }) {
  return <VerificationAlert message={message} action={<ResendVerificationButton />} />;
}
