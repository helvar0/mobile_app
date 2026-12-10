/** Same rules as front_pwa/src/utils/regexValidations.ts and the BFF's DTO validation. */
export const passwordValidationRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-#?!@$%&*,.()+:;<>=[_`{}|~'/^])[A-Za-z\d-#?!@$%&*,.()+:;<>=[_`{}|~'/^]{8,15}$/;

export const emailValidationRegex =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export const passwordRules = [
  { label: 'Entre 8 y 15 caracteres', test: (p: string) => p.length >= 8 && p.length <= 15 },
  { label: 'Una letra minúscula', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Una letra mayúscula', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Un número', test: (p: string) => /\d/.test(p) },
  { label: 'Un carácter especial', test: (p: string) => /[-#?!@$%&*,.()+:;<>=[_`{}|~'/^]/.test(p) },
] as const;

/** Same as front_pwa's usernameValidationRegex: 5–10 letters or numbers. */
export const usernameValidationRegex = /^[a-zA-Z0-9]{5,10}$/;
