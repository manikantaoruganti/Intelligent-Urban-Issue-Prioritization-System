/**
 * CityPulse Environmental Intelligence — Environmental Controller
 *
 * Express controller handling environmental endpoints:
 * - GET  /api/environmental/hotspots
 * - GET  /api/environmental/analytics
 * - GET  /api/environmental/issues/:id/explanation
 * - POST /api/environmental/issues/:id/evidence
 * - POST /api/environmental/issues
 */

import { v4 as uuidv4 } from 'uuid';
import { loadIssues, saveIssues } from '../services/persistence.js';
import { detectHotspots } from '../services/hotspotDetector.js';
import { getEnvironmentalAnalyticsReport } from '../services/environmentalAnalytics.js';
import { calculateEnvironmentalPriority } from '../services/environmentalScoring.js';
import { validateEnvironmentalInput, validateStatus } from '../services/environmentalDomain.js';
import { createEvidenceRecord, calculateConfidence } from '../services/evidenceHandler.js';

/**
 * Enrich an issue with environmental priority, explanation, hotspot, and confidence metadata.
 */
function enrichEnvironmentalIssue(issue, allIssues) {
  const scoringResult = calculateEnvironmentalPriority(issue, allIssues);
  const hotspots = detectHotspots(allIssues);

  // Check if issue is inside any detected hotspot
  const activeHotspot = hotspots.find(h => h.issueIds.includes(issue.id));

  return {
    ...issue,
    priority: scoringResult.priority,
    priorityLabel: scoringResult.priorityLabel,
    priorityColor: scoringResult.priorityColor,
    priorityExplanation: scoringResult.explanation,
    confidence: scoringResult.confidence,
    isRecurring: scoringResult.recurrence.isRecurring,
    recurrenceCount: scoringResult.recurrence.count,
    hotspotId: activeHotspot ? activeHotspot.id : null,
    evidenceCount: Array.isArray(issue.evidence) ? issue.evidence.length : 0
  };
}

/**
 * GET /api/environmental/hotspots
 */
export const getHotspots = (req, res) => {
  try {
    const issues = loadIssues();

    // Parse optional query filters safely
    let minClusterSize;
    let windowDays;

    if (req.query.minCluster) {
      const parsed = parseInt(req.query.minCluster, 10);
      if (!Number.isNaN(parsed) && parsed >= 2 && parsed <= 50) {
        minClusterSize = parsed;
      }
    }

    if (req.query.windowDays) {
      const parsed = parseInt(req.query.windowDays, 10);
      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 365) {
        windowDays = parsed;
      }
    }

    const configOverride = {
      ...(minClusterSize && { minClusterSize }),
      ...(windowDays && { windowDays })
    };

    const hotspots = detectHotspots(issues, Object.keys(configOverride).length ? configOverride : undefined);
    res.json(hotspots);
  } catch (error) {
    console.error('Error fetching hotspots:', error);
    res.status(500).json({ error: 'Failed to compute environmental hotspots' });
  }
};

/**
 * GET /api/environmental/analytics
 */
export const getEnvironmentalAnalytics = (req, res) => {
  try {
    const issues = loadIssues();
    const report = getEnvironmentalAnalyticsReport(issues);
    res.json(report);
  } catch (error) {
    console.error('Error computing environmental analytics:', error);
    res.status(500).json({ error: 'Failed to compute environmental analytics' });
  }
};

/**
 * GET /api/environmental/issues/:id/explanation
 */
export const getIssuePriorityExplanation = (req, res) => {
  try {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid issue ID parameter' });
    }

    const issues = loadIssues();
    const issue = issues.find(i => i.id === id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const scoringResult = calculateEnvironmentalPriority(issue, issues);
    res.json({
      issueId: issue.id,
      title: issue.title,
      category: issue.environmentalCategory || issue.category,
      severity: issue.severity,
      status: issue.status,
      priority: scoringResult.priority,
      priorityLabel: scoringResult.priorityLabel,
      priorityColor: scoringResult.priorityColor,
      confidence: scoringResult.confidence,
      recurrence: scoringResult.recurrence,
      explanation: scoringResult.explanation
    });
  } catch (error) {
    console.error('Error fetching priority explanation:', error);
    res.status(500).json({ error: 'Failed to generate priority explanation' });
  }
};

/**
 * POST /api/environmental/issues/:id/evidence
 */
export const addEvidence = (req, res) => {
  try {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid issue ID parameter' });
    }

    const issues = loadIssues();
    const issue = issues.find(i => i.id === id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Public API calls enforce isInternalWorkflow = false to prevent official/sensor source spoofing
    const evidenceResult = createEvidenceRecord(req.body, false);
    if (!evidenceResult.success) {
      return res.status(400).json({ errors: evidenceResult.errors });
    }

    if (!Array.isArray(issue.evidence)) {
      issue.evidence = [];
    }

    issue.evidence.push(evidenceResult.record);
    issue.updatedAt = new Date().toISOString();

    saveIssues(issues);

    const enriched = enrichEnvironmentalIssue(issue, issues);
    res.status(201).json({
      message: 'Evidence metadata attached successfully',
      evidence: evidenceResult.record,
      issue: enriched
    });
  } catch (error) {
    console.error('Error attaching evidence:', error);
    res.status(500).json({ error: 'Failed to attach evidence' });
  }
};

/**
 * POST /api/environmental/issues
 */
export const createEnvironmentalIssue = (req, res) => {
  try {
    const validation = validateEnvironmentalInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ errors: validation.errors });
    }

    const { sanitized } = validation;

    const newIssue = {
      id: uuidv4(),
      title: sanitized.title,
      description: sanitized.description,
      category: sanitized.category,
      environmentalCategory: sanitized.category,
      severity: sanitized.severity,
      location: sanitized.location,
      status: 'reported',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      votes: 0,
      evidence: sanitized.evidence || [],
      isSimulated: sanitized.isSimulated || false
    };

    const issues = loadIssues();
    issues.push(newIssue);
    saveIssues(issues);

    const enriched = enrichEnvironmentalIssue(newIssue, issues);
    res.status(201).json(enriched);
  } catch (error) {
    console.error('Error creating environmental issue:', error);
    res.status(500).json({ error: 'Failed to create environmental issue' });
  }
};

