export type PasswordScore = 0 | 1 | 2 | 3 | 4;

/**
 * A rough 0–4 strength estimate for the sign-up meter: length plus character variety, minus
 * obvious repetition. It only guides the user; the server's password policy is what enforces.
 */
export const scorePassword = (password: string): PasswordScore => {
  if (password.length === 0) return 0;
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  let score = 0;
  if (password.length >= 10) score += 1;
  if (password.length >= 14) score += 1;
  if (classes >= 3) score += 1;
  if (classes === 4 || password.length >= 20) score += 1;
  if (/(.)\1{2,}/.test(password) || new Set(password).size < 5) score -= 1;
  return Math.max(password.length >= 10 ? 1 : 0, Math.min(4, score)) as PasswordScore;
};
