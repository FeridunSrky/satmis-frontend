import { OpenPhoneVerificationButton } from '@/features/auth/components/OpenPhoneVerificationButton';
import type { UserResponse } from '@/shared/api/types';
import { VerifiedBadge } from '@/shared/components/VerifiedBadge';

/** The saved number's state; what is being typed into the field is not verified yet either way. */
export function PhoneVerificationStatus({ user }: { user: UserResponse }) {
  if (!user.phone) {
    return null;
  }
  if (user.phoneVerified) {
    return <VerifiedBadge label="Doğrulandı" />;
  }
  if (!user.phoneVerificationEnabled) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="font-semibold text-danger">Doğrulanmadı</span>
      <OpenPhoneVerificationButton />
    </div>
  );
}
