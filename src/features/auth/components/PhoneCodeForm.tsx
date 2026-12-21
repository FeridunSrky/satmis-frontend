import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import {
  PHONE_CODE_EXPIRED_CODE,
  PHONE_CODE_INVALID_CODE,
  toApiError,
} from '@/shared/api/apiError';
import { Button } from '@/shared/components/Button';
import { FormAlert } from '@/shared/components/FormAlert';
import { TextField } from '@/shared/components/TextField';
import { applyServerErrors } from '@/shared/lib/formServerErrors';
import { useConfirmPhoneCode } from '../hooks/usePhoneVerification';
import { phoneCodeSchema, type PhoneCodeFormInput } from '../schemas';

const CODE_LENGTH = 6;
const HTTP_CONFLICT = 409;
const NON_DIGITS = /\D/g;

interface PhoneCodeFormProps {
  onVerified: () => void;
  onExpired: (message: string) => void;
  onConflict: (message: string) => void;
}

export function PhoneCodeForm({ onVerified, onExpired, onConflict }: PhoneCodeFormProps) {
  const confirmCode = useConfirmPhoneCode();
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm<PhoneCodeFormInput>({
    resolver: zodResolver(phoneCodeSchema),
    defaultValues: { code: '' },
  });
  const codeField = register('code');

  // The field appears right after the code was sent: that is where the user goes next
  useEffect(() => setFocus('code'), [setFocus]);

  const handleError = (error: unknown) => {
    const apiError = toApiError(error);
    if (apiError.kind === 'http' && apiError.code === PHONE_CODE_INVALID_CODE) {
      // The message counts the attempts left; a fresh field invites the next try
      setValue('code', '');
      setError('code', { type: 'server', message: apiError.message });
      setFocus('code');
      return;
    }
    if (apiError.kind === 'http' && apiError.code === PHONE_CODE_EXPIRED_CODE) {
      onExpired(apiError.message);
      return;
    }
    if (apiError.kind === 'http' && apiError.status === HTTP_CONFLICT) {
      onConflict(apiError.message);
      return;
    }
    applyServerErrors(apiError, setError, { formFields: ['code'] });
  };

  const onSubmit = handleSubmit(async ({ code }) => {
    try {
      await confirmCode.mutateAsync(code);
      onVerified();
    } catch (error) {
      handleError(error);
    }
  });

  // Pasted codes often come with spaces ("482 913"); only the digits are kept
  const keepDigits = (event: ChangeEvent<HTMLInputElement>) => {
    event.target.value = event.target.value.replace(NON_DIGITS, '').slice(0, CODE_LENGTH);
    return codeField.onChange(event);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormAlert message={errors.root?.server?.message} />
      <TextField
        label="Doğrulama kodu"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        error={errors.code?.message}
        {...codeField}
        onChange={keepDigits}
      />
      <Button type="submit" disabled={confirmCode.isPending}>
        {confirmCode.isPending ? 'Doğrulanıyor...' : 'Doğrula'}
      </Button>
    </form>
  );
}
