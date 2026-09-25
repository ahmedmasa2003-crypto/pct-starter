import { signToken, verifyToken } from '../jwt';

describe('JWT helpers', () => {
  it('round-trips a payload through sign and verify', () => {
    const token = signToken({ sub: 42, role: 'student' });

    const payload = verifyToken(token);

    expect(payload.sub).toBe(42);
    expect(payload.role).toBe('student');
  });

  it('throws when verifying a tampered token', () => {
    const token = signToken({ sub: 1, role: 'admin' });
    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;

    expect(() => verifyToken(tampered)).toThrow();
  });
});
