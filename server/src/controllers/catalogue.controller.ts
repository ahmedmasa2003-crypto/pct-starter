import type { Request, Response } from 'express';

import * as certificationRepository from '../repositories/certification.repository';
import * as domainRepository from '../repositories/domain.repository';
import { certificationFiltersSchema } from '../schemas/certification.schema';

export async function getDomains(_req: Request, res: Response): Promise<void> {
  const domains = await domainRepository.findAll();
  res.status(200).json({ domains });
}

export async function getCertifications(req: Request, res: Response): Promise<void> {
  const parsed = certificationFiltersSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid query', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const certifications = await certificationRepository.findAll(parsed.data);
  res.status(200).json({ certifications });
}

export async function getCertificationById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const certification = await certificationRepository.findById(id);
  if (!certification) {
    res.status(404).json({ error: 'Certification not found' });
    return;
  }
  res.status(200).json({ certification });
}
