/**
 * CityPulse Environmental Intelligence — Domain Validation & Normalization
 *
 * Validates and normalizes environmental issue input. Provides category
 * classification, string sanitization, and coordinate validation while
 * maintaining full backward compatibility with legacy CityPulse categories.
 */

import {
  ENVIRONMENTAL_CATEGORIES,
  ALL_CATEGORIES,
  VALID_SEVERITIES,
  VALID_STATUSES,
  LIMITS,
  EVIDENCE
} from '../config/environmentalConfig.js';

/**
 * Check whether a category belongs to the environmental domain.
 * @param {string} category – canonical category slug
 * @returns {boolean}
 */
export function isEnvironmentalCategory(category) {
  return ENVIRONMENTAL_CATEGORIES.includes(category);
}

/**
 * Normalize a raw category string to a canonical slug.
 * Returns the slug if recognised, or null if unrecognised.
 *
 * The alias map is intentionally narrow — only well-known synonyms are
 * accepted to avoid mapping unrelated categories to the wrong bucket.
 */
export function normalizeCategory(raw) {
  if (!raw || typeof raw !== 'string') return null;

  const slug = raw.trim().toLowerCase().replace(/[\s_]+/g, '-');
  if (ALL_CATEGORIES.includes(slug)) return slug;

  const ALIASES = {
    'waste':          'waste-accumulation',
    'garbage':        'waste-accumulation',
    'litter':         'waste-accumulation',
    'trash':          'waste-accumulation',
    'flooding':       'waterlogging',
    'flood':          'waterlogging',
    'water-logging':  'waterlogging',
    'leak':           'water-leak',
    'water-leakage':  'water-leak',
    'pipe-leak':      'water-leak',
    'pollution':      'air-pollution',
    'air-quality':    'air-pollution',
    'smog':           'air-pollution',
    'drainage':       'drainage-blockage',
    'drain':          'drainage-blockage',
    'blocked-drain':  'drainage-blockage',
    'clogged-drain':  'drainage-blockage',
    'sewer':          'drainage-blockage',
    'environmental':  'other-environmental',
    // Legacy aliases
    'road':    'road-damage',
    'pothole': 'road-damage',
    'water':   'water-issue',
    'safety':  'public-safety',
    'clean':   'cleanliness'
  };

  return ALIASES[slug] || null;
}

/**
 * Trim whitespace and truncate to maxLength.
 * Returns '' for non-string input.
 */
export function sanitizeString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/**
 * Validate geographic coordinates.
 *
 * (0, 0) is accepted but flagged as `provided: false` — the existing
 * schema uses it as a sentinel for "no location given".
 *
 * @returns {{ valid: boolean, provided?: boolean, reason?: string }}
 */
export function validateCoordinates(latitude, longitude) {
  if (latitude === undefined && longitude === undefined) {
    return { valid: true, provided: false };
  }
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return { valid: false, reason: 'Coordinates must be numbers' };
  }
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return { valid: false, reason: 'Coordinates must not be NaN' };
  }
  if (latitude < LIMITS.latitude.min || latitude > LIMITS.latitude.max) {
    return { valid: false, reason: `Latitude must be between ${LIMITS.latitude.min} and ${LIMITS.latitude.max}` };
  }
  if (longitude < LIMITS.longitude.min || longitude > LIMITS.longitude.max) {
    return { valid: false, reason: `Longitude must be between ${LIMITS.longitude.min} and ${LIMITS.longitude.max}` };
  }

  const isZeroSentinel = (latitude === 0 && longitude === 0);
  return { valid: true, provided: !isZeroSentinel };
}

/**
 * Validate an environmental-report creation payload.
 *
 * Returns `{ valid: false, errors }` on failure, or
 * `{ valid: true, sanitized }` on success.
 *
 * The sanitized object contains cleaned user inputs but **not** generated
 * fields (id, timestamps, votes, status). The controller adds those.
 *
 * This function rejects non-environmental categories — callers wanting
 * to file a legacy issue should use the existing POST /api/issues endpoint.
 */
export function validateEnvironmentalInput(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  // ── Title (required) ──
  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.push('title is required and must be a non-empty string');
  } else if (data.title.trim().length > LIMITS.maxTitleLength) {
    errors.push(`title must not exceed ${LIMITS.maxTitleLength} characters`);
  }

  // ── Category (required, must be environmental) ──
  const category = normalizeCategory(data.category);
  if (!category) {
    errors.push(
      `category must be one of: ${ALL_CATEGORIES.join(', ')}. Got: "${data.category}"`
    );
  } else if (!isEnvironmentalCategory(category)) {
    errors.push(
      `Environmental reports require an environmental category ` +
      `(${ENVIRONMENTAL_CATEGORIES.join(', ')}). ` +
      `Got legacy category "${category}". Use POST /api/issues instead.`
    );
  }

  // ── Severity (required) ──
  if (!data.severity || !VALID_SEVERITIES.includes(data.severity)) {
    errors.push(`severity must be one of: ${VALID_SEVERITIES.join(', ')}`);
  }

  // ── Description (optional) ──
  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push('description must be a string');
  }

  // ── Location (optional) ──
  if (data.location) {
    const coords = validateCoordinates(data.location.latitude, data.location.longitude);
    if (!coords.valid) {
      errors.push(coords.reason);
    }
  }

  // ── Source (optional, public submissions locked to citizen or simulated) ──
  let source = 'citizen';
  if (data.source === 'simulated' || data.isSimulated === true) {
    source = 'simulated';
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // ── Build sanitized payload (no client-controlled priority, status, or verification fields) ──
  const sanitized = {
    title:       sanitizeString(data.title, LIMITS.maxTitleLength),
    description: sanitizeString(data.description || '', LIMITS.maxDescriptionLength),
    category,
    severity:    data.severity,
    location:    data.location
      ? { latitude: data.location.latitude ?? 0, longitude: data.location.longitude ?? 0 }
      : { latitude: 0, longitude: 0 },
    source,
    evidence: [],
    ...(source === 'simulated' && { isSimulated: true })
  };

  return { valid: true, sanitized };
}

/**
 * Validate a status value.
 * @returns {{ valid: boolean, reason?: string }}
 */
export function validateStatus(status) {
  if (!VALID_STATUSES.includes(status)) {
    return { valid: false, reason: `Status must be one of: ${VALID_STATUSES.join(', ')}` };
  }
  return { valid: true };
}

