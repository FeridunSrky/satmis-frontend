import { useMutation } from '@tanstack/react-query';
import { useReloadCurrentUser } from '@/features/user/hooks/useUserQueries';
import { confirmPhoneCode, sendPhoneCode } from '../api/phoneVerificationApi';

export function useSendPhoneCode() {
  return useMutation({ mutationFn: sendPhoneCode });
}

export function useConfirmPhoneCode() {
  const reloadCurrentUser = useReloadCurrentUser();
  return useMutation({
    mutationFn: confirmPhoneCode,
    // Returned, so the mutation settles only once banners and prompts can read the new state
    onSuccess: () => reloadCurrentUser(),
  });
}
