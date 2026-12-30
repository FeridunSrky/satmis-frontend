import type { AuthResponse, ErrorResponse, UserResponse } from '@/shared/api/types';

export const testUser: UserResponse = {
  id: 1,
  email: 'ayse@example.com',
  firstName: 'Ayşe',
  lastName: 'Yılmaz',
  phone: '05321234567',
  role: 'USER',
  emailVerified: true,
  phoneVerified: true,
  phoneVerificationEnabled: true,
};

export const unverifiedUser: UserResponse = {
  ...testUser,
  emailVerified: false,
  phoneVerified: false,
};

export const phoneUnverifiedUser: UserResponse = { ...testUser, phoneVerified: false };

/** The site runs without phone verification, so this user is not asked for it. */
export const phoneVerificationOffUser: UserResponse = {
  ...phoneUnverifiedUser,
  phoneVerificationEnabled: false,
};

export const adminUser: UserResponse = {
  ...testUser,
  id: 99,
  email: 'admin@example.com',
  firstName: 'Yönetici',
  lastName: 'Kaya',
  role: 'ADMIN',
};

export function buildAuthResponse(generation: number, user = testUser): AuthResponse {
  return {
    accessToken: `access-${generation}`,
    tokenType: 'Bearer',
    expiresInSeconds: 900,
    user,
  };
}

export function buildErrorResponse(
  status: number,
  message: string,
  errors?: Record<string, string>,
): ErrorResponse {
  return { timestamp: new Date().toISOString(), status, message, path: '/api/test', errors };
}
