import type { Request, Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as userCertRepository from '../repositories/user-cert.repository';
import { renderCertificatePdf } from '../utils/certificate-pdf';
import { renderCertificateSvg } from '../utils/certificate-svg';
import { normalizeVerificationCode, VERIFICATION_CODE_PATTERN } from '../utils/verification-code';

// PCT certificates of completion. A certificate exists once a reviewer has
// approved the course (status "completed"); approving also created its
// unique verification code.

function toPublicCertificate(row: userCertRepository.CertificateRecord) {
  // Public on purpose: name, course, provider, date and code — exactly what
  // is printed on the certificate. Never the email or any other account data.
  return {
    student_name: row.student_name,
    certification_name: row.certification_name,
    provider: row.provider,
    completed_at: row.completed_at,
    verification_code: row.verification_code,
  };
}

// GET /api/me/certs/:certId/certificate — the signed-in student's own certificate.
export async function getMyCertificate(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const certificationId = Number(req.params.certId);
  let row = await userCertRepository.findCertificate(req.user.id, certificationId);
  if (!row || row.status !== 'completed') {
    res.status(404).json({ error: 'No certificate yet: the course must be finished and approved first' });
    return;
  }
  if (!row.verification_code) {
    await userCertRepository.ensureVerificationCode(row.id);
    row = await userCertRepository.findCertificate(req.user.id, certificationId);
  }
  res.status(200).json({ certificate: row ? toPublicCertificate(row) : null });
}

async function findByCodeOr404(req: Request, res: Response) {
  const code = normalizeVerificationCode(String(req.params.code ?? ''));
  const row = VERIFICATION_CODE_PATTERN.test(code) ? await userCertRepository.findCertificateByCode(code) : null;
  if (!row) {
    res.status(404).json({ valid: false, error: 'No certificate found with this code' });
    return null;
  }
  return row;
}

// GET /api/verify/:code — public: anyone (e.g. an employer) can check a code.
export async function verifyCertificate(req: Request, res: Response): Promise<void> {
  const row = await findByCodeOr404(req, res);
  if (!row) return;
  res.status(200).json({ valid: true, certificate: toPublicCertificate(row) });
}

// GET /api/verify/:code/certificate.svg — public: the certificate image.
// Reachable only with the code, like a shareable badge link.
export async function getCertificateImage(req: Request, res: Response): Promise<void> {
  const row = await findByCodeOr404(req, res);
  if (!row) return;
  const svg = renderCertificateSvg({
    studentName: row.student_name,
    certificationName: row.certification_name,
    provider: row.provider,
    completedAt: row.completed_at,
    verificationCode: row.verification_code ?? '',
  });
  res
    .status(200)
    .type('image/svg+xml')
    .set('Content-Disposition', `inline; filename="PCT-certificate-${row.verification_code}.svg"`)
    .send(svg);
}

// GET /api/verify/:code/certificate.pdf — public: the certificate as a PDF to save.
export async function getCertificatePdf(req: Request, res: Response): Promise<void> {
  const row = await findByCodeOr404(req, res);
  if (!row) return;
  const pdf = await renderCertificatePdf({
    studentName: row.student_name,
    certificationName: row.certification_name,
    provider: row.provider,
    completedAt: row.completed_at,
    verificationCode: row.verification_code ?? '',
  });
  res
    .status(200)
    .type('application/pdf')
    .set('Content-Disposition', `attachment; filename="PCT-certificate-${row.verification_code}.pdf"`)
    .send(pdf);
}
