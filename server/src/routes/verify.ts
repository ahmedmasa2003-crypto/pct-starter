import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { getCertificateImage, getCertificatePdf, verifyCertificate } from '../controllers/certificate.controller';

// Public (no login) — limited per IP so nobody can try codes in bulk.
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again later.' },
});

export const verifyRouter = Router();

verifyRouter.use(verifyLimiter);
verifyRouter.get('/:code', verifyCertificate);
verifyRouter.get('/:code/certificate.svg', getCertificateImage);
verifyRouter.get('/:code/certificate.pdf', getCertificatePdf);
