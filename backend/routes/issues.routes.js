import express from 'express';
import {
  getAllIssues,
  getIssueById,
  createIssue,
  updateIssueStatus,
  voteIssue,
  getAnalytics
} from '../controllers/issues.controller.js';

const router = express.Router();

router.get('/analytics', getAnalytics);
router.get('/', getAllIssues);
router.get('/:id', getIssueById);
router.post('/', createIssue);
router.patch('/:id/status', updateIssueStatus);
router.post('/:id/vote', voteIssue);

export default router;
