/**
 * CityPulse Environmental Intelligence — Hotspot & Recurrence Detector
 *
 * Provides deterministic geographic clustering and recurrence detection for
 * environmental incidents using Haversine distance and spatial grid cell partitioning.
 *
 * Important:
 * - (0,0) coordinate is a sentinel value for "no location" and is excluded.
 * - Resolved incidents are excluded from active hotspot & recurrence counting.
 * - Explanations explicitly state complaint counts rather than confirming environmental contamination.
 */

import { HOTSPOT, RECURRENCE } from '../config/environmentalConfig.js';
import { validateCoordinates } from './environmentalDomain.js';
import { calculateEnvironmentalPriority } from './environmentalScoring.js';

/**
 * Calculate Haversine distance between two (lat, lng) points in kilometers.
 */
export function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Assess if an issue is recurring based on nearby active incidents of the same category
 * within a configured time window and radius.
 *
 * @param {object} issue - Target issue
 * @param {Array} allIssues - Complete issue list
 * @param {object} [config] - Recurrence parameters override
 * @returns {{ isRecurring: boolean, count: number, windowDays: number, radiusKm: number, matchingIssueIds: string[] }}
 */
export function assessRecurrence(issue, allIssues = [], config = RECURRENCE) {
  const coordCheck = validateCoordinates(issue.location?.latitude, issue.location?.longitude);
  if (!coordCheck.valid || !coordCheck.provided) {
    return {
      isRecurring: false,
      count: 0,
      windowDays: config.windowDays,
      radiusKm: config.radiusKm,
      matchingIssueIds: []
    };
  }

  const issueCategory = issue.environmentalCategory || issue.category;
  let issueDate = new Date(issue.createdAt).getTime();
  if (Number.isNaN(issueDate)) issueDate = Date.now();
  const windowMs = config.windowDays * 24 * 60 * 60 * 1000;

  const matches = allIssues.filter(other => {
    if (other.id === issue.id) return false;
    if (other.status === 'resolved') return false; // exclude resolved

    const otherCat = other.environmentalCategory || other.category;
    if (otherCat !== issueCategory) return false;

    const otherCoord = validateCoordinates(other.location?.latitude, other.location?.longitude);
    if (!otherCoord.valid || !otherCoord.provided) return false;

    let otherDate = new Date(other.createdAt).getTime();
    if (Number.isNaN(otherDate)) otherDate = Date.now();

    if (Math.abs(issueDate - otherDate) > windowMs) return false;

    const distance = calculateHaversineDistanceKm(
      issue.location.latitude,
      issue.location.longitude,
      other.location.latitude,
      other.location.longitude
    );

    return distance <= config.radiusKm;
  });

  const count = matches.length + 1; // include current issue
  const isRecurring = count >= config.minCount;

  return {
    isRecurring,
    count,
    windowDays: config.windowDays,
    radiusKm: config.radiusKm,
    matchingIssueIds: matches.map(m => m.id)
  };
}

/**
 * Detect spatial hotspots of unresolved incidents using grid cell partitioning.
 *
 * @param {Array} issues - Array of issue objects
 * @param {object} [config] - Hotspot parameters override
 * @returns {Array} List of detected Hotspot objects
 */
export function detectHotspots(issues = [], config = HOTSPOT) {
  const now = Date.now();
  const windowDays = (config && typeof config.windowDays === 'number') ? config.windowDays : HOTSPOT.windowDays;
  const minClusterSize = (config && typeof config.minClusterSize === 'number') ? config.minClusterSize : HOTSPOT.minClusterSize;
  const cellSize = (config && typeof config.cellSizeDegrees === 'number') ? config.cellSizeDegrees : HOTSPOT.cellSizeDegrees;

  const windowMs = windowDays * 24 * 60 * 60 * 1000;

  // Filter to active, unresolved issues with valid non-zero coordinates within time window
  const activeIssues = (Array.isArray(issues) ? issues : []).filter(issue => {
    if (!issue || typeof issue !== 'object') return false;
    if (issue.status === 'resolved') return false; // exclude resolved incidents

    const coordCheck = validateCoordinates(issue.location?.latitude, issue.location?.longitude);
    if (!coordCheck.valid || !coordCheck.provided) return false;

    let createdMs = new Date(issue.createdAt).getTime();
    if (Number.isNaN(createdMs)) createdMs = now;
    return (now - createdMs) <= windowMs;
  });

  // Group into spatial grid cells
  const grid = new Map();

  activeIssues.forEach(issue => {
    const lat = issue.location.latitude;
    const lng = issue.location.longitude;

    const cellLat = Math.floor(lat / cellSize);
    const cellLng = Math.floor(lng / cellSize);
    const cellKey = `${cellLat}_${cellLng}`;

    if (!grid.has(cellKey)) {
      grid.set(cellKey, []);
    }
    grid.get(cellKey).push(issue);
  });

  const hotspots = [];

  grid.forEach((cellIssues, cellKey) => {
    if (cellIssues.length < minClusterSize) return;

    // Compute centroid
    const totalLat = cellIssues.reduce((sum, i) => sum + i.location.latitude, 0);
    const totalLng = cellIssues.reduce((sum, i) => sum + i.location.longitude, 0);
    const centroid = {
      latitude: Number((totalLat / cellIssues.length).toFixed(6)),
      longitude: Number((totalLng / cellIssues.length).toFixed(6))
    };

    // Determine category breakdown, priority statistics & severity tier
    const categoryCounts = {};
    let hasCritical = false;
    let totalPriority = 0;
    let highestPriority = 0;

    cellIssues.forEach(i => {
      const cat = i.environmentalCategory || i.category || 'other-environmental';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      if (i.severity === 'critical') hasCritical = true;

      const scored = calculateEnvironmentalPriority(i, issues);
      totalPriority += scored.priority;
      if (scored.priority > highestPriority) {
        highestPriority = scored.priority;
      }
    });

    const avgPriority = cellIssues.length > 0 ? Math.round(totalPriority / cellIssues.length) : 0;

    let dominantCategory = 'other-environmental';
    let maxCount = 0;
    Object.entries(categoryCounts).forEach(([cat, cnt]) => {
      if (cnt > maxCount) {
        maxCount = cnt;
        dominantCategory = cat;
      }
    });

    // Assess severity tier
    let hotspotSeverity = 'low';
    if (cellIssues.length >= 5 || hasCritical) {
      hotspotSeverity = 'high';
    } else if (cellIssues.length >= 3) {
      hotspotSeverity = 'medium';
    }

    hotspots.push({
      id: `hotspot-${cellKey}`,
      centroid,
      location: centroid,
      issueCount: cellIssues.length,
      dominantCategory,
      severity: hotspotSeverity,
      categoryCounts,
      avgPriority,
      highestPriority,
      issueIds: cellIssues.map(i => i.id),
      explanation: `Geographic cluster of ${cellIssues.length} unresolved citizen reports within ~${Math.round(cellSize * 111 * 1000)}m spatial area.`
    });
  });

  // Sort hotspots deterministically by issue count descending, then avg priority descending, then ID ascending
  return hotspots.sort((a, b) => b.issueCount - a.issueCount || b.avgPriority - a.avgPriority || a.id.localeCompare(b.id));
}

