import { Router } from 'express';

import {
  addMyCert,
  changePassword,
  getMyCerts,
  getMyCertDetail,
  getMyDashboard,
  getTopicQuiz,
  getSavedRoadmaps,
  removeMyCert,
  saveRoadmap,
  setTopicDone,
  submitTopicQuiz,
  unsaveRoadmap,
  updateProfile,
} from '../controllers/me.controller';
import { completeLesson, getCourse, getLesson, submitLessonQuiz } from '../controllers/course.controller';
import { getMyCertificate } from '../controllers/certificate.controller';
import { authenticate } from '../middleware/auth';

export const meRouter = Router();

meRouter.use(authenticate);

meRouter.get('/certs', getMyCerts);
meRouter.post('/certs', addMyCert);
meRouter.get('/certs/:certId', getMyCertDetail);
meRouter.put('/certs/:certId/topics/:topicId', setTopicDone);
meRouter.get('/certs/:certId/topics/:topicId/quiz', getTopicQuiz);
meRouter.post('/certs/:certId/topics/:topicId/quiz', submitTopicQuiz);
meRouter.get('/certs/:certId/course', getCourse);
meRouter.get('/certs/:certId/lessons/:lessonId', getLesson);
meRouter.post('/certs/:certId/lessons/:lessonId/complete', completeLesson);
meRouter.post('/certs/:certId/lessons/:lessonId/quiz', submitLessonQuiz);
meRouter.get('/certs/:certId/certificate', getMyCertificate);
meRouter.delete('/certs/:certId', removeMyCert);

meRouter.get('/roadmaps', getSavedRoadmaps);
meRouter.post('/roadmaps/:id', saveRoadmap);
meRouter.delete('/roadmaps/:id', unsaveRoadmap);

meRouter.get('/dashboard', getMyDashboard);

meRouter.patch('/profile', updateProfile);
meRouter.patch('/password', changePassword);
