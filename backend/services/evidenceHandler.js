/**
 * CityPulse Environmental Intelligence — Evidence & Provenance Service
 *
 * Manages evidence metadata and computes confidence scores.
 *
 * Evidence records store metadata only — no binary files are uploaded
 * or hosted.  This keeps the system self-contained and avoids external
 * storage dependencies.
 *
 * ── Confidence Levels ───────────────────────────────────────────────
 *   verified       – An official or sensor source has a 'verified' record.
 *   corroborated   – ≥ 3 independent non-simulated reports exist.
 *   single_report  – 1–2 non-simulated reports exist.
 *   unconfirmed    – No evidence, or only simulated records.
 *
 * Important: Confidence reflects how well-supported a *report* is.
 * It does NOT assert that an environmental hazard threshold has been
 * measured or exceeded.
 * ─────────────────────────────────────────────────────────────────────
 */

import { v4 as uuidv4 } from 'uuid';
import { EVIDENCE, LIMITS } from '../config/environmentalConfig.js';

// ── Validation ──────────────────────────────────────────────────────

/**
 * Validate evidence metadata input.
 * @returns {{ valid: boolean, errors?: string[] }}
 */
export function validateEvidenceInput(input) {
  const errors = [];

  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Evidence must be a JSON object'] };
  }

  if (!input.type || !EVIDENCE.validTypes.includes(input.type)) {
    errors.push(`type must be one of: ${EVIDENCE.validTypes.join(', ')}`);
  }
  if (!input.source || !EVIDENCE.validSources.includes(input.source)) {
    errors.push(`source must be one of: ${EVIDENCE.validSources.join(', ')}`);
  }
  if (input.description !== undefined) {
    if (typeof input.description !== 'string') {
      errors.push('description must be a string');
    } else if (input.description.length > LIMITS.maxEvidenceDescriptionLength) {
      errors.push(`description must not exceed ${LIMITS.maxEvidenceDescriptionLength} characters`);
    }
  }
  if (input.sourceAttribution !== undefined && typeof input.sourceAttribution !== 'string') {
    errors.push('sourceAttribution must be a string');
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true };
}

// ── Record Creation ─────────────────────────────────────────────────

/**
 * Create a validated, normalized evidence record.
 * Public evidence submissions are restricted to 'citizen' or 'simulated' sources.
 *
 * @returns {{ success: true, record: object } | { success: false, errors: string[] }}
 */
export function createEvidenceRecord(input, isInternalWorkflow = false) {
  const check = validateEvidenceInput(input);
  if (!check.valid) return { success: false, errors: check.errors };

  // Public submissions cannot spoof official or sensor sources
  let source = input.source;
  if (!isInternalWorkflow && (source === 'official' || source === 'sensor')) {
    source = 'citizen';
  }

  const record = {
    id:                uuidv4(),
    type:              input.type,
    source,
    description:       (input.description || '').trim().slice(0, LIMITS.maxEvidenceDescriptionLength),
    submittedAt:       new Date().toISOString(),
    // Citizen & simulated evidence start as 'unverified'; official is 'pending' review
    verificationState: (isInternalWorkflow && source === 'official') ? 'pending' : 'unverified'
  };

  if (input.sourceAttribution) {
    record.sourceAttribution = input.sourceAttribution.trim().slice(0, 200);
  }

  return { success: true, record };
}


// ── Confidence Calculation ──────────────────────────────────────────

/**
 * Aggregate confidence from an issue's evidence records.
 *
 * @param {Array} evidenceList – the `evidence` array on an issue (may be
 *                               undefined / empty / missing).
 * @returns {{ level: string, score: number, reasoning: string }}
 */
export function calculateConfidence(evidenceList) {
  if (!Array.isArray(evidenceList) || evidenceList.length === 0) {
    return {
      level:     'unconfirmed',
      score:     0,
      reasoning: 'No evidence records attached to this incident.'
    };
  }

  // 1. Check for an official / sensor record that has been verified.
  const verifiedRecord = evidenceList.find(
    e => (e.source === 'official' || e.source === 'sensor') &&
         e.verificationState === 'verified'
  );

  if (verifiedRecord) {
    const attr = verifiedRecord.sourceAttribution
      ? ` (${verifiedRecord.sourceAttribution})`
      : '';
    return {
      level:     'verified',
      score:     100,
      reasoning: `Report corroborated by ${verifiedRecord.source} source${attr}.`
    };
  }

  // 2. Count non-simulated independent reports.
  const realCount = evidenceList.filter(e => e.source !== 'simulated').length;
  const { corroborated, single_report } = EVIDENCE.confidenceRules;

  if (realCount >= corroborated.minIndependentReports) {
    return {
      level:     'corroborated',
      score:     70,
      reasoning: `${realCount} independent report(s) corroborate this incident.`
    };
  }

  if (realCount >= single_report.minIndependentReports) {
    return {
      level:     'single_report',
      score:     30,
      reasoning: `Based on ${realCount} report(s); awaiting additional corroboration.`
    };
  }

  return {
    level:     'unconfirmed',
    score:     0,
    reasoning: 'Only simulated evidence records present; no citizen or official reports.'
  };
}
