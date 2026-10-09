import { Router } from 'express';

import { getRoadmapById, getRoadmaps } from '../controllers/roadmap.controller';
import { authenticate } from '../middleware/auth';

export const roadmapRouter = Router();

roadmapRouter.get('/', authenticate, getRoadmaps);
roadmapRouter.get('/:id', authenticate, getRoadmapById);
