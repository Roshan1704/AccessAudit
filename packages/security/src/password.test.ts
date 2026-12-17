import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { ScryptPasswordHasher } from './password.js';

const makePassword = () => 'pw-' + randomUUID();
const hasher = new ScryptPasswordHasher({ N: 1024, r: 8, p: 1 });

describe('ScryptPasswordHasher', () => {
  it('verifies the correct password', async () => {
    const password = makePassword();
    const h = await hasher.hash(password);
    expect(await hasher.verify(h, password)).toBe(true);
  });

  it('rejects a wrong password', async () => {
    const h = await hasher.hash(makePassword());
    expect(await hasher.verify(h, makePassword())).toBe(false);
  });

  it('salts: same password yields different hashes', async () => {
    const password = makePassword();
    const a = await hasher.hash(password);
    const b = await hasher.hash(password);
    expect(a).not.toBe(b);
  });

  it('never contains the plaintext', async () => {
    const password = makePassword();
    const h = await hasher.hash(password);
    expect(h).not.toContain(password);
  });

  it('rejects malformed or out-of-bounds hashes without throwing', async () => {
    expect(await hasher.verify('', 'x')).toBe(false);
    expect(await hasher.verify('scrypt$1$1$1$a$b', 'x')).toBe(false);
    expect(await hasher.verify('bcrypt$1024$8$1$AA==$AA==', 'x')).toBe(false);
    expect(await hasher.verify('scrypt$99999999$8$1$AA==$AA==', 'x')).toBe(false);
  });
});
