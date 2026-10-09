/**
 * CityPulse Environmental Intelligence — Environmental Routes
 *
 * Defines REST endpoints for environmental analytics, hotspots, explanations, and evidence.
 */

import express from 'express';
import {
  getHotspots,
  getEnvironmentalAnalytics,
  getIssuePriorityExplanation,
  addEvidence,
  createEnvironmentalIssue
} from '../controllers/environmental.controller.js';

const router = express.Router();

router.get('/hotspots', getHotspots);
router.get('/analytics', getEnvironmentalAnalytics);
router.get('/issues/:id/explanation', getIssuePriorityExplanation);
router.post('/issues/:id/evidence', addEvidence);
router.post('/issues', createEnvironmentalIssue);

export default router;
