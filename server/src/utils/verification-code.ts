import { randomInt } from 'node:crypto';

// Letters and digits that can't be confused when read aloud or typed from a
// printed certificate (no 0/O, 1/I/L).
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const GROUP_LENGTH = 5;

// e.g. "PCT-7KQ2M-X9D4R". crypto.randomInt is a secure random source, and
// 10 characters from 31 give ~49 bits, so codes cannot realistically be
// guessed (the public verify route is also rate-limited).
export function generateVerificationCode(): string {
  const group = () =>
    Array.from({ length: GROUP_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return `PCT-${group()}-${group()}`;
}

// What people type may have spaces or lower-case letters; codes are stored
// upper-case. Older codes (from migration 022) also use 0-9 and A-F.
export function normalizeVerificationCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

export const VERIFICATION_CODE_PATTERN = /^PCT-[A-Z0-9]{5}-[A-Z0-9]{5}$/;
