import { z } from 'zod';

// Mirrors the backend Bean Validation rules so users see errors before submitting
const EMAIL_MAX_LENGTH = 100;
const NAME_MAX_LENGTH = 50;
export const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 64;
// Turkish mobile numbers only, as the backend accepts them; it stores them as +905XXXXXXXXX
const TURKISH_MOBILE_PATTERN = /^(\+90|90|0)?5[0-9]{9}$/;
// People type "0532 123 45 67" or "(0532) 123-45-67"; the backend only accepts digits and "+"
const NON_PHONE_CHARACTERS = /[^\d+]/g;
export const PHONE_PLACEHOLDER = '05XX XXX XX XX';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'E-posta adresi zorunludur')
  .max(EMAIL_MAX_LENGTH, `E-posta adresi en fazla ${EMAIL_MAX_LENGTH} karakter olabilir`)
  .pipe(z.email('Geçerli bir e-posta adresi girin'));

export const requiredPasswordSchema = z.string().min(1, 'Şifre zorunludur');

export const newPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Şifre en az ${PASSWORD_MIN_LENGTH} karakter olmalıdır`)
  .max(PASSWORD_MAX_LENGTH, `Şifre en fazla ${PASSWORD_MAX_LENGTH} karakter olabilir`);

export function personNameSchema(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} zorunludur`)
    .max(NAME_MAX_LENGTH, `${label} en fazla ${NAME_MAX_LENGTH} karakter olabilir`);
}

// Buyers reach sellers by phone, so the backend requires it at sign-up and in the profile
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(NON_PHONE_CHARACTERS, ''))
  .refine((value) => value !== '', { message: 'Telefon numarası zorunludur' })
  .refine((value) => value === '' || TURKISH_MOBILE_PATTERN.test(value), {
    message: 'Geçerli bir cep telefonu numarası girin (örn. 05321234567)',
  });
