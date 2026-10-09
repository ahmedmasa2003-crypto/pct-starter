import type { Request, Response } from 'express';

import * as blueprintRepository from '../repositories/blueprint.repository';

export async function getBlueprints(_req: Request, res: Response): Promise<void> {
  const blueprints = await blueprintRepository.findAll(true);
  res.status(200).json({ blueprints });
}

export async function getBlueprintById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const blueprint = await blueprintRepository.findById(id);
  if (!blueprint) {
    res.status(404).json({ error: 'Blueprint not found' });
    return;
  }
  const certs = await blueprintRepository.findCerts(id);
  res.status(200).json({ blueprint, certs });
}
