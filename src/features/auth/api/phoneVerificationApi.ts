import { http } from '@/shared/api/http';

export interface ConfirmPhoneCodeRequest {
  code: string;
}

/** Texts a new 6-digit code to the profile's number; the previous code stops working. */
export async function sendPhoneCode(): Promise<void> {
  await http.post('/users/me/phone-verification');
}

export async function confirmPhoneCode(code: string): Promise<void> {
  const request: ConfirmPhoneCodeRequest = { code };
  await http.post('/users/me/phone-verification/confirm', request);
}
