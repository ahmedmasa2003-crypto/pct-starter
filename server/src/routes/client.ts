import { Router } from 'express';

import {
  exportReport,
  getDashboard,
  getSettings,
  getStudentDetail,
  getStudents,
  regenerateJoinCode,
} from '../controllers/client.controller';
import { authenticate, requireRole } from '../middleware/auth';

export const clientRouter = Router();

clientRouter.use(authenticate, requireRole('client'));

clientRouter.get('/dashboard', getDashboard);
clientRouter.get('/students', getStudents);
clientRouter.get('/students/:id', getStudentDetail);
clientRouter.get('/reports/:type', exportReport);
clientRouter.get('/settings', getSettings);
clientRouter.post('/settings/regenerate-code', regenerateJoinCode);
