import { comparePassword, hashPassword } from '../password';

describe('password hashing', () => {
  it('produces a hash that verifies against the original password', async () => {
    const hash = await hashPassword('correct horse battery staple');

    await expect(comparePassword('correct horse battery staple', hash)).resolves.toBe(true);
  });

  it('rejects an incorrect password against an existing hash', async () => {
    const hash = await hashPassword('correct horse battery staple');

    await expect(comparePassword('wrong password', hash)).resolves.toBe(false);
  });

  it('never stores the plain password inside the hash', async () => {
    const hash = await hashPassword('correct horse battery staple');

    expect(hash).not.toContain('correct horse battery staple');
  });
});
