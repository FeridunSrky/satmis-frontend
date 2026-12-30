import { HTTP_TOO_MANY_REQUESTS, PHONE_NOT_VERIFIED_CODE, toApiError } from '@/shared/api/apiError';
import type { ApiError } from '@/shared/api/apiError';
import type { UserResponse } from '@/shared/api/types';

export const PHONE_VERIFICATION_PROMPT = 'İlan verebilmek için telefon numaranızı doğrulayın';

/** One prompt at a time: the e-mail comes first, as the backend checks it first. */
export function needsPhoneVerification(user: UserResponse | null): boolean {
  return (
    user?.emailVerified === true && user.phoneVerificationEnabled && user.phoneVerified === false
  );
}

/** How long a texted code is valid. */
export const PHONE_CODE_VALID_SECONDS = 180;
/** The backend's pause between two codes; also the wait when a 429 carries no Retry-After. */
export const PHONE_CODE_RESEND_SECONDS = 60;

/** Seconds to wait after a 429, from its Retry-After header. */
export function retryAfterSeconds(apiError: ApiError): number {
  if (apiError.kind !== 'http' || apiError.status !== HTTP_TOO_MANY_REQUESTS) {
    return 0;
  }
  return apiError.retryAfterSeconds ?? PHONE_CODE_RESEND_SECONDS;
}

export function isPhoneNotVerified(error: unknown): boolean {
  const apiError = toApiError(error);
  return apiError.kind === 'http' && apiError.code === PHONE_NOT_VERIFIED_CODE;
}

const STORED_MOBILE = /^\+90(\d{3})\d{5}(\d{2})$/;

/** "+905321234567" → "+90 532 *** ** 67"; anything else is shown as stored. */
export function maskPhone(phone: string): string {
  const match = STORED_MOBILE.exec(phone);
  return match ? `+90 ${match[1]} *** ** ${match[2]}` : phone;
}
