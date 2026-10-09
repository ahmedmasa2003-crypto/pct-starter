import { Router } from 'express';

import { getCertificationById, getCertifications, getDomains } from '../controllers/catalogue.controller';
import { authenticate } from '../middleware/auth';

export const catalogueRouter = Router();

catalogueRouter.get('/domains', authenticate, getDomains);
catalogueRouter.get('/certifications', authenticate, getCertifications);
catalogueRouter.get('/certifications/:id', authenticate, getCertificationById);
