import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { toApiError } from '@/shared/api/apiError';
import type { UserResponse } from '@/shared/api/types';
import { Button } from '@/shared/components/Button';
import { FormAlert } from '@/shared/components/FormAlert';
import { Notice } from '@/shared/components/Notice';
import { TextField } from '@/shared/components/TextField';
import { applyServerErrors } from '@/shared/lib/formServerErrors';
import { PHONE_PLACEHOLDER } from '@/shared/lib/validation';
import { useUpdateProfile } from '../hooks/useUserQueries';
import { profileSchema, type ProfileFormInput } from '../schemas';
import { PhoneVerificationStatus } from './PhoneVerificationStatus';

const PROFILE_FIELDS = ['firstName', 'lastName', 'phone'] as const;

interface ProfileFormProps {
  user: UserResponse;
}

function toFormValues(user: UserResponse): ProfileFormInput {
  return { firstName: user.firstName, lastName: user.lastName, phone: user.phone ?? '' };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const updateProfile = useUpdateProfile();
  const [hasNewUnverifiedPhone, setHasNewUnverifiedPhone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    // Fresh data from GET /users/me flows in without overwriting what the user is typing
    values: toFormValues(user),
    resetOptions: { keepDirtyValues: true },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updatedUser = await updateProfile.mutateAsync(values);
      reset(toFormValues(updatedUser));
      // The backend drops the verification only when the number really changed
      setHasNewUnverifiedPhone(
        updatedUser.phoneVerificationEnabled &&
          updatedUser.phone !== user.phone &&
          !updatedUser.phoneVerified,
      );
      toast.success('Profil bilgileriniz kaydedildi');
    } catch (error) {
      applyServerErrors(toApiError(error), setError, { formFields: PROFILE_FIELDS });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FormAlert message={errors.root?.server?.message} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Ad"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label="Soyad"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      <TextField
        label="E-posta"
        type="email"
        value={user.email}
        readOnly
        hint="E-posta adresi şu an değiştirilemiyor."
      />
      <TextField
        label="Telefon"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder={PHONE_PLACEHOLDER}
        hint="Giriş yapmış alıcılar ilanlarında bu numarayı görür."
        error={errors.phone?.message}
        {...register('phone')}
      />
      <PhoneVerificationStatus user={user} />
      {hasNewUnverifiedPhone && (
        <output className="block">
          <Notice title="Numaranız değişti, ilan verebilmek için yeni numaranızı doğrulayın" />
        </output>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? 'Gönderiliyor...' : 'Değişiklikleri kaydet'}
        </Button>
      </div>
    </form>
  );
}
