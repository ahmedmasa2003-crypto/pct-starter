import request from 'supertest';

import { createApp } from '../app';
import * as userCertRepository from '../repositories/user-cert.repository';
import { escapeXml, renderCertificateSvg } from '../utils/certificate-svg';
import { generateVerificationCode, VERIFICATION_CODE_PATTERN } from '../utils/verification-code';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/user-cert.repository');

const mockedUserCertRepo = jest.mocked(userCertRepository);
const studentAuthHeader = `Bearer ${signToken({ sub: 1, role: 'student' })}`;

const CERTIFICATE = {
  id: 3,
  user_id: 1,
  certification_id: 5,
  status: 'completed',
  completed_at: '2026-12-01',
  verification_code: 'PCT-7KQ2M-X9D4R',
  student_name: 'Sara Ahmed',
  certification_name: 'Microsoft Certified: Azure AI Fundamentals',
  provider: 'Microsoft',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('verification codes', () => {
  it('look like PCT-XXXXX-XXXXX and are different every time', () => {
    const codes = new Set(Array.from({ length: 200 }, generateVerificationCode));
    expect(codes.size).toBe(200);
    for (const code of codes) expect(code).toMatch(VERIFICATION_CODE_PATTERN);
  });
});

describe('GET /api/verify/:code (public)', () => {
  it('confirms a valid code without login, and never reveals the email', async () => {
    mockedUserCertRepo.findCertificateByCode.mockResolvedValue(CERTIFICATE as never);
    const response = await request(createApp()).get('/api/verify/pct-7kq2m-x9d4r');
    expect(response.status).toBe(200);
    expect(response.body.valid).toBe(true);
    expect(response.body.certificate).toMatchObject({
      student_name: 'Sara Ahmed',
      certification_name: 'Microsoft Certified: Azure AI Fundamentals',
      verification_code: 'PCT-7KQ2M-X9D4R',
    });
    expect(JSON.stringify(response.body)).not.toContain('email');
    // Typed in lower case — it is normalised before the lookup.
    expect(mockedUserCertRepo.findCertificateByCode).toHaveBeenCalledWith('PCT-7KQ2M-X9D4R');
  });

  it('says "not valid" for an unknown code', async () => {
    mockedUserCertRepo.findCertificateByCode.mockResolvedValue(null);
    const response = await request(createApp()).get('/api/verify/PCT-AAAAA-BBBBB');
    expect(response.status).toBe(404);
    expect(response.body.valid).toBe(false);
  });

  it('rejects a badly formed code without touching the database', async () => {
    const response = await request(createApp()).get('/api/verify/not-a-code');
    expect(response.status).toBe(404);
    expect(mockedUserCertRepo.findCertificateByCode).not.toHaveBeenCalled();
  });
});

describe('GET /api/verify/:code/certificate.svg (public image)', () => {
  it('returns the certificate as an SVG image', async () => {
    mockedUserCertRepo.findCertificateByCode.mockResolvedValue(CERTIFICATE as never);
    const response = await request(createApp()).get('/api/verify/PCT-7KQ2M-X9D4R/certificate.svg');
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('image/svg+xml');
    const svg = response.text ?? String(response.body);
    expect(svg).toContain('CERTIFICATE OF COMPLETION');
    expect(svg).toContain('Sara Ahmed');
    expect(svg).toContain('PCT-7KQ2M-X9D4R');
    expect(svg).not.toMatch(/[؀-ۿ]/);
  });

  it('escapes names so they cannot inject code into the image', () => {
    const svg = renderCertificateSvg({
      studentName: '<script>alert(1)</script>',
      certificationName: 'A & B',
      provider: 'X',
      completedAt: null,
      verificationCode: 'PCT-AAAAA-BBBBB',
    });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
    expect(escapeXml('"&\'')).toBe('&quot;&amp;&apos;');
  });
});

describe('GET /api/verify/:code/certificate.pdf (public PDF)', () => {
  it('returns the certificate as a downloadable PDF', async () => {
    mockedUserCertRepo.findCertificateByCode.mockResolvedValue(CERTIFICATE as never);
    const response = await request(createApp())
      .get('/api/verify/PCT-7KQ2M-X9D4R/certificate.pdf')
      .buffer(true)
      .parse((res, done) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => done(null, Buffer.concat(chunks)));
      });
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/pdf');
    expect(response.headers['content-disposition']).toContain('PCT-certificate-PCT-7KQ2M-X9D4R.pdf');
    expect((response.body as Buffer).subarray(0, 5).toString()).toBe('%PDF-');
  });

  it('answers 404 for an unknown code', async () => {
    mockedUserCertRepo.findCertificateByCode.mockResolvedValue(null);
    const response = await request(createApp()).get('/api/verify/PCT-AAAAA-BBBBB/certificate.pdf');
    expect(response.status).toBe(404);
  });
});

describe('GET /api/me/certs/:certId/certificate', () => {
  it('requires login', async () => {
    const response = await request(createApp()).get('/api/me/certs/5/certificate');
    expect(response.status).toBe(401);
  });

  it('has no certificate before the course is approved', async () => {
    mockedUserCertRepo.findCertificate.mockResolvedValue({ ...CERTIFICATE, status: 'pending_review' } as never);
    const response = await request(createApp())
      .get('/api/me/certs/5/certificate')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(404);
  });

  it("returns the student's own certificate once approved", async () => {
    mockedUserCertRepo.findCertificate.mockResolvedValue(CERTIFICATE as never);
    const response = await request(createApp())
      .get('/api/me/certs/5/certificate')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(200);
    expect(response.body.certificate.verification_code).toBe('PCT-7KQ2M-X9D4R');
    expect(mockedUserCertRepo.findCertificate).toHaveBeenCalledWith(1, 5);
  });

  it('creates a missing code for an older completed certification', async () => {
    mockedUserCertRepo.findCertificate
      .mockResolvedValueOnce({ ...CERTIFICATE, verification_code: null } as never)
      .mockResolvedValueOnce(CERTIFICATE as never);
    const response = await request(createApp())
      .get('/api/me/certs/5/certificate')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.ensureVerificationCode).toHaveBeenCalledWith(3);
  });
});
