import { Router } from 'express';

import {
  addMyCert,
  changePassword,
  getMyCerts,
  getMyDashboard,
  getSavedRoadmaps,
  removeMyCert,
  saveRoadmap,
  unsaveRoadmap,
  updateMyCertStatus,
  updateProfile,
} from '../controllers/me.controller';
import { authenticate } from '../middleware/auth';

export const meRouter = Router();

meRouter.use(authenticate);

meRouter.get('/certs', getMyCerts);
meRouter.post('/certs', addMyCert);
meRouter.patch('/certs/:certId', updateMyCertStatus);
meRouter.delete('/certs/:certId', removeMyCert);

meRouter.get('/roadmaps', getSavedRoadmaps);
meRouter.post('/roadmaps/:id', saveRoadmap);
meRouter.delete('/roadmaps/:id', unsaveRoadmap);

meRouter.get('/dashboard', getMyDashboard);

meRouter.patch('/profile', updateProfile);
meRouter.patch('/password', changePassword);
