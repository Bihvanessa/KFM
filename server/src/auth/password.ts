import { randomInt } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';

// Argon2id with OWASP-recommended settings: slow to guess, fine for a person signing in.
const OPTS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };

export const hashPassword = (password: string) => hash(password, OPTS);

export const verifyPassword = async (passwordHash: string | null | undefined, password: string) => {
  if (!passwordHash) {
    // Spend the same time as a real check, so response time doesn't reveal which emails exist.
    await hash(password, OPTS);
    return false;
  }
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
};

/**
 * Temporary passwords are easy to read and type on a phone, e.g. "Grace-Lamp-4821".
 * They only work once: the worker must choose their own at first sign-in, and they expire.
 */
const WORDS = [
  'Grace', 'Hope', 'Faith', 'Light', 'River', 'Stone', 'Cedar', 'Olive', 'Dawn', 'Bread', 'Lamp', 'Crown', 'Dove', 'Rock', 'Star', 'Seed',
  'Field', 'Hill', 'Rain', 'Spring', 'Garden', 'Harvest', 'Shield', 'Anchor', 'Bridge', 'Candle', 'Eagle', 'Lion', 'Palm', 'Pearl', 'Shore', 'Valley',
  'Mercy', 'Peace', 'Joy', 'Glory', 'Psalm', 'Hymn', 'Path', 'Gate', 'Tower', 'Well', 'Vine', 'Branch', 'Flame', 'Cloud', 'Sun', 'Morning',
];
export const generateTempPassword = () =>
  `${WORDS[randomInt(WORDS.length)]}-${WORDS[randomInt(WORDS.length)]}-${String(randomInt(10_000)).padStart(4, '0')}`;

const COMMON = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', '1234567890', 'qwertyui', 'qwerty123', 'azertyui', '11111111', '00000000',
  'iloveyou', 'jesus123', 'jesusisLord', 'kfmglobal', 'kfmchurch', 'kingdom1', 'welcome1', 'abcdefgh', 'cameroon', 'yaounde1',
].map((p) => p.toLowerCase()));

/** Returns a plain-language problem with the password, or null when it is fine. */
export function passwordProblem(password: string, user: { email: string; name: string }): string | null {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (password.length > 128) return 'That password is too long (128 characters at most).';
  const lower = password.toLowerCase();
  if (COMMON.has(lower) || /^(.)\1+$/.test(password)) return 'That password is too easy to guess. Try a short phrase you will remember.';
  const emailName = user.email.split('@')[0]?.toLowerCase() ?? '';
  if (emailName.length >= 4 && lower.includes(emailName)) return "Don't use your email in your password.";
  const first = user.name.split(/\s+/).find((w) => w.length >= 4 && !/^(prophet|pastor|elder|brother|sister)$/i.test(w))?.toLowerCase();
  if (first && lower.includes(first)) return "Don't use your name in your password.";
  return null;
}
