import { useAuthStore } from '../authStore';
import { needsPhoneVerification, PHONE_VERIFICATION_PROMPT } from '../phoneVerification';
import { OpenPhoneVerificationButton } from './OpenPhoneVerificationButton';
import { VerificationBanner } from './VerificationBanner';

export function PhoneVerificationBanner() {
  const user = useAuthStore((state) => (state.status === 'authenticated' ? state.user : null));

  if (!needsPhoneVerification(user)) {
    return null;
  }

  return (
    <VerificationBanner label="Telefon doğrulama" action={<OpenPhoneVerificationButton />}>
      {PHONE_VERIFICATION_PROMPT}
    </VerificationBanner>
  );
}
