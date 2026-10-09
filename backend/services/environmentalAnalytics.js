/**
 * CityPulse Environmental Intelligence — Environmental Analytics Service
 *
 * Produces aggregates, trends, resolution metrics, and data quality summaries
 * for environmental incidents while preserving established API response structures.
 */

import { detectHotspots } from './hotspotDetector.js';
import { calculateEnvironmentalPriority } from './environmentalScoring.js';
import { isEnvironmentalCategory } from './environmentalDomain.js';
import { calculateConfidence } from './evidenceHandler.js';

/**
 * Generate comprehensive environmental analytics report.
 *
 * @param {Array} issues - Array of all issues from persistence
 * @returns {object} Analytics response structure
 */
export function getEnvironmentalAnalyticsReport(issues = []) {
  const totalIssues = issues.length;

  const byCategory = {};
  const byEnvironmentalCategory = {};
  const bySeverity = { critical: 0, high: 0, medium: 0, low: 0 };
  const byStatus = { reported: 0, 'in-progress': 0, resolved: 0 };
  const verificationDistribution = { verified: 0, corroborated: 0, single_report: 0, unconfirmed: 0 };

  let totalSimulated = 0;
  let totalUserReported = 0;
  let totalResolutionTimeMs = 0;
  let resolvedCount = 0;

  const resolvedByCategory = {};
  const totalByCategory = {};

  issues.forEach(issue => {
    // Basic Category breakdown
    const cat = issue.category || 'other-environmental';
    byCategory[cat] = (byCategory[cat] || 0) + 1;
    totalByCategory[cat] = (totalByCategory[cat] || 0) + 1;

    // Environmental Category breakdown
    const envCat = issue.environmentalCategory || (isEnvironmentalCategory(cat) ? cat : null);
    if (envCat) {
      byEnvironmentalCategory[envCat] = (byEnvironmentalCategory[envCat] || 0) + 1;
    }

    // Severity breakdown
    if (bySeverity[issue.severity] !== undefined) {
      bySeverity[issue.severity] += 1;
    }

    // Status breakdown
    if (byStatus[issue.status] !== undefined) {
      byStatus[issue.status] += 1;
    }

    // Synthetic vs Real count
    if (issue.isSimulated) {
      totalSimulated += 1;
    } else {
      totalUserReported += 1;
    }

    // Verification confidence distribution
    const confidence = calculateConfidence(issue.evidence);
    if (verificationDistribution[confidence.level] !== undefined) {
      verificationDistribution[confidence.level] += 1;
    }

    // Resolution time tracking
    if (issue.status === 'resolved') {
      resolvedCount += 1;
      resolvedByCategory[cat] = (resolvedByCategory[cat] || 0) + 1;

      if (issue.createdAt && issue.resolvedAt) {
        const start = new Date(issue.createdAt).getTime();
        const end = new Date(issue.resolvedAt).getTime();
        if (!Number.isNaN(start) && !Number.isNaN(end) && end >= start) {
          totalResolutionTimeMs += (end - start);
        }
      }
    }
  });


  // Calculate average priority
  const totalPriority = issues.reduce((sum, issue) => {
    const scored = calculateEnvironmentalPriority(issue, issues);
    return sum + scored.priority;
  }, 0);

  const avgPriority = totalIssues > 0 ? Math.round(totalPriority / totalIssues) : 0;
  const resolveRate = totalIssues > 0 ? Math.round((byStatus.resolved / totalIssues) * 100) : 0;
  const avgResolutionHours = resolvedCount > 0 ? Math.round((totalResolutionTimeMs / (1000 * 60 * 60 * resolvedCount)) * 10) / 10 : 0;

  // Compute resolution rates by category
  const resolutionRateByCategory = {};
  Object.keys(totalByCategory).forEach(cat => {
    const total = totalByCategory[cat];
    const res = resolvedByCategory[cat] || 0;
    resolutionRateByCategory[cat] = Math.round((res / total) * 100);
  });

  // Active Hotspots
  const hotspots = detectHotspots(issues);

  // Daily report trends (last 7 days)
  const now = new Date();
  const dailyTrends = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const countOnDay = issues.filter(issue => {
      if (!issue.createdAt) return false;
      return issue.createdAt.startsWith(dateStr);
    }).length;

    const resolvedOnDay = issues.filter(issue => {
      if (issue.status !== 'resolved' || !issue.resolvedAt) return false;
      return issue.resolvedAt.startsWith(dateStr);
    }).length;

    dailyTrends.push({
      date: dateStr,
      reported: countOnDay,
      resolved: resolvedOnDay
    });
  }

  return {
    totalIssues,
    totalUserReported,
    totalSimulated,
    resolved: byStatus.resolved,
    resolveRate,
    avgPriority,
    avgResolutionHours,
    byCategory,
    byEnvironmentalCategory,
    bySeverity,
    byStatus,
    resolutionRateByCategory,
    verificationDistribution,
    activeHotspotCount: hotspots.length,
    dailyTrends
  };
}
