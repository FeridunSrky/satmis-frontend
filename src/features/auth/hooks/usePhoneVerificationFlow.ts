import { useState } from 'react';
import { useReloadCurrentUser } from '@/features/user/hooks/useUserQueries';
import { PHONE_REQUIRED_CODE, toApiError, type ApiError } from '@/shared/api/apiError';
import { useCountdown } from '@/shared/hooks/useCountdown';
import {
  PHONE_CODE_RESEND_SECONDS,
  PHONE_CODE_VALID_SECONDS,
  retryAfterSeconds,
} from '../phoneVerification';
import { usePhoneVerificationStore } from '../phoneVerificationStore';
import { useSendPhoneCode } from './usePhoneVerification';

const HTTP_CONFLICT = 409;
const PHONE_REQUIRED_MESSAGE = 'Profilinize geçerli bir cep numarası girin';

/** A message for the whole dialog; `profileLink` sends the user to fix the number. */
export interface PhoneVerificationNotice {
  message: string;
  profileLink?: string;
}

/** Sending codes and the two clocks: how long the code lives and when a new one may be asked. */
export function usePhoneVerificationFlow() {
  const sendCode = useSendPhoneCode();
  const reloadCurrentUser = useReloadCurrentUser();
  const codeLifetime = useCountdown();
  const resendWait = useCountdown();
  const [hasSentCode, setHasSentCode] = useState(false);
  const [notice, setNotice] = useState<PhoneVerificationNotice | null>(null);

  // A conflict means verified already, here or on another account; a reload tells which
  const showConflict = (message: string) => {
    setNotice({ message, profileLink: 'Numarayı değiştir' });
    reloadCurrentUser()
      .then((user) => {
        if (user.phoneVerified) {
          usePhoneVerificationStore.getState().close();
        }
      })
      .catch(() => {
        console.warn('Reloading the user after a phone verification conflict failed.');
      });
  };

  const handleSendError = (apiError: ApiError) => {
    if (apiError.kind === 'http' && apiError.status === HTTP_CONFLICT) {
      showConflict(apiError.message);
      return;
    }
    if (apiError.kind === 'http' && apiError.code === PHONE_REQUIRED_CODE) {
      setNotice({ message: PHONE_REQUIRED_MESSAGE, profileLink: 'Profile git' });
      return;
    }
    // Only a 429 asks to wait; after a 503 the button stays usable right away
    const waitSeconds = retryAfterSeconds(apiError);
    if (waitSeconds > 0) {
      resendWait.start(waitSeconds);
    }
    setNotice({ message: apiError.message });
  };

  const send = () => {
    setNotice(null);
    sendCode.mutate(undefined, {
      onSuccess: () => {
        setHasSentCode(true);
        codeLifetime.start(PHONE_CODE_VALID_SECONDS);
        resendWait.start(PHONE_CODE_RESEND_SECONDS);
      },
      onError: (error) => handleSendError(toApiError(error)),
    });
  };

  const markExpired = (message: string) => {
    codeLifetime.stop();
    setNotice({ message });
  };

  return {
    send,
    isSending: sendCode.isPending,
    hasSentCode,
    // Expired by the clock or by the backend's word; either way only a new code helps
    isCodeExpired: hasSentCode && codeLifetime.secondsLeft === 0,
    codeSecondsLeft: codeLifetime.secondsLeft,
    resendSecondsLeft: resendWait.secondsLeft,
    notice,
    showConflict,
    markExpired,
  };
}
