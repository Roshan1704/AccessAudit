import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { Argon2PasswordHasher } from './argon2-hasher.js';

const makePassword = () => 'pw-' + randomUUID();
const hasher = new Argon2PasswordHasher({ memoryCost: 1024, timeCost: 2, parallelism: 1 });

describe('Argon2PasswordHasher', () => {
  it('produces an argon2id hash that verifies', async () => {
    const password = makePassword();
    const h = await hasher.hash(password);
    expect(h.startsWith('$argon2id$')).toBe(true);
    expect(await hasher.verify(h, password)).toBe(true);
  });

  it('rejects wrong password and malformed hashes without throwing', async () => {
    const h = await hasher.hash(makePassword());
    expect(await hasher.verify(h, makePassword())).toBe(false);
    expect(await hasher.verify('garbage', 'x')).toBe(false);
    expect(await hasher.verify('', 'x')).toBe(false);
  });

  it('salts: same password yields different hashes', async () => {
    const password = makePassword();
    expect(await hasher.hash(password)).not.toBe(await hasher.hash(password));
  });
});
