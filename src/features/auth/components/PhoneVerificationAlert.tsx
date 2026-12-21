import { useAuthStore } from '../authStore';
import { needsPhoneVerification, PHONE_VERIFICATION_PROMPT } from '../phoneVerification';
import { OpenPhoneVerificationButton } from './OpenPhoneVerificationButton';
import { VerificationAlert } from './VerificationAlert';

/** Above the listing form, so nobody fills it in only to be stopped at the end. */
export function PhoneVerificationAlert() {
  const user = useAuthStore((state) => (state.status === 'authenticated' ? state.user : null));
  if (!needsPhoneVerification(user)) {
    return null;
  }
  return (
    <VerificationAlert
      message={PHONE_VERIFICATION_PROMPT}
      action={<OpenPhoneVerificationButton />}
    />
  );
}
