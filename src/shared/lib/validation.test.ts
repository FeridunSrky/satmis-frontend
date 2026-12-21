import { describe, expect, it } from 'vitest';
import { phoneSchema } from './validation';

describe('phoneSchema', () => {
  it.each([
    ['0532 123 45 67', '05321234567'],
    ['5321234567', '5321234567'],
    ['+905321234567', '+905321234567'],
    ['(0532) 123-45-67', '05321234567'],
  ])('turkishMobile_%s_passesAsDigits', (typed, sent) => {
    expect(phoneSchema.parse(typed)).toBe(sent);
  });

  it.each(['+4915112345678', '12ab', '0212 123 45 67'])('notTurkishMobile_%s_fails', (typed) => {
    const result = phoneSchema.safeParse(typed);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      'Geçerli bir cep telefonu numarası girin (örn. 05321234567)',
    );
  });

  it('empty_isRequired', () => {
    expect(phoneSchema.safeParse('  ').error?.issues[0]?.message).toBe(
      'Telefon numarası zorunludur',
    );
  });
});
