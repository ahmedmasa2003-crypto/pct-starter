import { Router } from 'express';

import { getBlueprintById, getBlueprints } from '../controllers/blueprint.controller';
import { authenticate } from '../middleware/auth';

export const blueprintRouter = Router();

blueprintRouter.get('/', authenticate, getBlueprints);
blueprintRouter.get('/:id', authenticate, getBlueprintById);
