import { useAuthStore } from '../authStore';
import { ResendVerificationButton } from './ResendVerificationButton';
import { VerificationBanner } from './VerificationBanner';

export function EmailVerificationBanner() {
  const user = useAuthStore((state) => (state.status === 'authenticated' ? state.user : null));

  // Strict check: an older backend without the field must not nag every user
  if (user?.emailVerified !== false) {
    return null;
  }

  return (
    <VerificationBanner label="E-posta doğrulama" action={<ResendVerificationButton />}>
      <span className="font-semibold">E-posta adresini doğrula.</span> Doğrulama linkini{' '}
      <span className="font-semibold break-all">{user.email}</span> adresine gönderdik.
    </VerificationBanner>
  );
}
