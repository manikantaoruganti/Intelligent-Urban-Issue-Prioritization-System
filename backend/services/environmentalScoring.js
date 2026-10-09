/**
 * CityPulse Environmental Intelligence — Explainable Priority Scoring Module
 *
 * Implements deterministic environmental priority scoring (0–100) with full human-readable factor breakdowns.
 *
 * Scoring Budget (Sum max = 100):
 * - Base severity: max 30
 * - Category impact: max 20
 * - Recurrence: max 15
 * - Age: max 15
 * - Evidence confidence: max 10
 * - Community support: max 10
 *
 * Post-sum status adjustment:
 * - reported: x1.0
 * - in-progress: x0.7
 * - resolved: x0.0
 */

import { SCORING } from '../config/environmentalConfig.js';
import { calculateConfidence } from './evidenceHandler.js';
import { assessRecurrence } from './hotspotDetector.js';
import { isEnvironmentalCategory } from './environmentalDomain.js';

/**
 * Calculate explainable priority score for an issue.
 *
 * @param {object} issue - Target issue object
 * @param {Array} allIssues - Complete issue collection for recurrence context
 * @returns {{
 *   priority: number,
 *   priorityLabel: string,
 *   priorityColor: string,
 *   explanation: Array<{ factor: string, points: number, maxPoints: number, reason: string }>,
 *   confidence: object,
 *   recurrence: object
 * }}
 */
export function calculateEnvironmentalPriority(issue, allIssues = []) {
  const factors = [];

  // 1. Base Severity Score (Max 30)
  const severityPoints = SCORING.severity[issue.severity] || SCORING.severity.medium;
  factors.push({
    factor: 'Base Severity',
    points: severityPoints,
    maxPoints: 30,
    reason: `Reported as ${issue.severity || 'medium'} severity.`
  });

  // 2. Category Impact Score (Max 20)
  const category = issue.environmentalCategory || issue.category;
  let categoryPoints = 10; // neutral default for legacy categories
  if (isEnvironmentalCategory(category)) {
    categoryPoints = SCORING.categoryImpact[category] || 10;
  }
  factors.push({
    factor: 'Category Environmental Impact',
    points: categoryPoints,
    maxPoints: 20,
    reason: `Category "${category.replace(/-/g, ' ')}" impact weighting.`
  });

  // 3. Recurrence Boost (Max 15)
  const recurrenceInfo = assessRecurrence(issue, allIssues);
  let recurrencePoints = 0;
  if (recurrenceInfo.isRecurring) {
    const tier = SCORING.recurrence.tiers.find(t => recurrenceInfo.count >= t.minCount);
    recurrencePoints = tier ? tier.points : 5;
  }
  factors.push({
    factor: 'Geographic Recurrence',
    points: recurrencePoints,
    maxPoints: SCORING.recurrence.maxPoints,
    reason: recurrenceInfo.isRecurring
      ? `Part of a cluster of ${recurrenceInfo.count} similar nearby incidents within ${recurrenceInfo.windowDays} days.`
      : 'No significant nearby recurring incidents detected.'
  });

  // 4. Age (Time Waiting) Score (Max 15)
  let createdMs = new Date(issue.createdAt).getTime();
  if (Number.isNaN(createdMs)) {
    createdMs = Date.now();
  }
  const hoursElapsed = Math.max(0, (Date.now() - createdMs) / (1000 * 60 * 60));
  const agePoints = Math.min(
    Math.round(hoursElapsed * SCORING.age.pointsPerHour),
    SCORING.age.maxPoints
  );
  factors.push({
    factor: 'Awaiting Resolution Time',
    points: agePoints,
    maxPoints: SCORING.age.maxPoints,
    reason: `Pending for ${Math.floor(hoursElapsed)} hours.`
  });

  // 5. Evidence Confidence Score (Max 10)
  const confidenceInfo = calculateConfidence(issue.evidence);
  const evidencePoints = SCORING.evidence.byConfidence[confidenceInfo.level] || 0;
  factors.push({
    factor: 'Evidence & Provenance',
    points: evidencePoints,
    maxPoints: SCORING.evidence.maxPoints,
    reason: confidenceInfo.reasoning
  });

  // 6. Community Support (Max 10)
  const votes = (typeof issue.votes === 'number' && !Number.isNaN(issue.votes)) ? Math.max(0, issue.votes) : 0;
  const communityPoints = Math.min(
    votes * SCORING.community.pointsPerVote,
    SCORING.community.maxPoints
  );
  factors.push({
    factor: 'Community Upvotes',
    points: communityPoints,
    maxPoints: SCORING.community.maxPoints,
    reason: `${votes} community vote(s) recorded.`
  });

  // Sum components
  const rawSum = factors.reduce((sum, f) => sum + f.points, 0);

  // Apply Status Multiplier
  const statusMultiplier = SCORING.statusMultiplier[issue.status] ?? 1.0;
  let finalScore = Math.min(100, Math.max(0, Math.round(rawSum * statusMultiplier)));

  if (issue.status === 'resolved') {
    finalScore = 0;
    factors.push({
      factor: 'Status Adjustment',
      points: -rawSum,
      maxPoints: 0,
      reason: 'Resolved incidents have priority score set to 0.'
    });
  } else if (issue.status === 'in-progress') {
    const reduction = rawSum - finalScore;
    factors.push({
      factor: 'Status Adjustment',
      points: -reduction,
      maxPoints: 0,
      reason: 'In-progress status applies a 30% reduction to reflect active response.'
    });
  }

  // Determine Priority Label and Color
  let priorityLabel = 'Low';
  let priorityColor = 'green';

  if (finalScore >= 80) {
    priorityLabel = 'Critical';
    priorityColor = 'red';
  } else if (finalScore >= 60) {
    priorityLabel = 'High';
    priorityColor = 'orange';
  } else if (finalScore >= 40) {
    priorityLabel = 'Medium';
    priorityColor = 'yellow';
  }

  return {
    priority: finalScore,
    priorityLabel,
    priorityColor,
    explanation: factors,
    confidence: confidenceInfo,
    recurrence: recurrenceInfo
  };
}

