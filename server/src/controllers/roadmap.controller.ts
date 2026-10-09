import type { Request, Response } from 'express';

import * as roadmapRepository from '../repositories/roadmap.repository';

export async function getRoadmaps(req: Request, res: Response): Promise<void> {
  const domainId = req.query.domain ? Number(req.query.domain) : undefined;
  const roadmaps = await roadmapRepository.findAll(domainId);
  res.status(200).json({ roadmaps });
}

export async function getRoadmapById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const roadmap = await roadmapRepository.findById(id);
  if (!roadmap) {
    res.status(404).json({ error: 'Roadmap not found' });
    return;
  }
  const steps = await roadmapRepository.findSteps(id);
  res.status(200).json({ roadmap, steps });
}
