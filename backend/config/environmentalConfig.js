/**
 * CityPulse Environmental Intelligence — Configuration Module
 *
 * All environmental scoring weights, hotspot parameters, recurrence thresholds,
 * and validation limits are defined here. Values can be overridden via environment
 * variables where noted. All overrides are validated at module load time.
 *
 * ── Scoring Budget ──────────────────────────────────────────────────
 *
 *   Factor               Max Points
 *   ─────────────────    ──────────
 *   Base severity            30
 *   Category impact          20
 *   Recurrence boost         15
 *   Age (time waiting)       15
 *   Evidence confidence      10
 *   Community support        10
 *   ─────────────────    ──────────
 *   Maximum possible        100
 *
 *   Post-sum status multiplier:
 *     reported    → ×1.0
 *     in-progress → ×0.7
 *     resolved    → ×0.0
 * ─────────────────────────────────────────────────────────────────────
 */

// ── Category Definitions ────────────────────────────────────────────

export const ENVIRONMENTAL_CATEGORIES = Object.freeze([
  'waste-accumulation',
  'waterlogging',
  'water-leak',
  'air-pollution',
  'drainage-blockage',
  'other-environmental'
]);

/** Legacy categories from the original CityPulse system. */
export const LEGACY_CATEGORIES = Object.freeze([
  'road-damage',
  'cleanliness',
  'water-issue',
  'traffic',
  'public-safety',
  'infrastructure',
  'utilities'
]);

export const ALL_CATEGORIES = Object.freeze([
  ...ENVIRONMENTAL_CATEGORIES,
  ...LEGACY_CATEGORIES
]);

export const VALID_SEVERITIES = Object.freeze(['critical', 'high', 'medium', 'low']);

export const VALID_STATUSES = Object.freeze(['reported', 'in-progress', 'resolved']);

// ── Scoring Configuration ───────────────────────────────────────────

export const SCORING = Object.freeze({
  severity: Object.freeze({
    critical: 30,
    high: 22,
    medium: 15,
    low: 7
  }),

  /**
   * Environmental category impact scores.
   * Higher values reflect greater potential public-health or infrastructure impact.
   * These are only applied to environmental categories; legacy categories
   * receive a neutral default (10) when processed by the environmental engine.
   */
  categoryImpact: Object.freeze({
    'air-pollution':        18,
    'water-leak':           16,
    'waterlogging':         15,
    'drainage-blockage':    14,
    'waste-accumulation':   12,
    'other-environmental':  10
  }),

  recurrence: Object.freeze({
    maxPoints: 15,
    /** Evaluated top-down; first match wins. */
    tiers: Object.freeze([
      { minCount: 5, points: 15 },
      { minCount: 3, points: 10 },
      { minCount: 2, points: 5 }
    ])
  }),

  age: Object.freeze({
    pointsPerHour: 0.5,
    maxPoints: 15
  }),

  evidence: Object.freeze({
    maxPoints: 10,
    byConfidence: Object.freeze({
      verified:      10,
      corroborated:   7,
      single_report:  3,
      unconfirmed:    0
    })
  }),

  community: Object.freeze({
    pointsPerVote: 1,
    maxPoints: 10
  }),

  statusMultiplier: Object.freeze({
    'reported':    1.0,
    'in-progress': 0.7,
    'resolved':    0.0
  })
});

// ── Environment-variable helpers ────────────────────────────────────

function safeFloat(envVar, defaultVal, min, max) {
  if (!process.env[envVar]) return defaultVal;
  const val = parseFloat(process.env[envVar]);
  if (Number.isNaN(val) || val < min || val > max) {
    throw new Error(
      `Env ${envVar} must be a number in [${min}, ${max}], got: "${process.env[envVar]}"`
    );
  }
  return val;
}

function safeInt(envVar, defaultVal, min, max) {
  if (!process.env[envVar]) return defaultVal;
  const val = parseInt(process.env[envVar], 10);
  if (Number.isNaN(val) || val < min || val > max) {
    throw new Error(
      `Env ${envVar} must be an integer in [${min}, ${max}], got: "${process.env[envVar]}"`
    );
  }
  return val;
}

// ── Hotspot Configuration ───────────────────────────────────────────

export const HOTSPOT = Object.freeze({
  /** Grid cell size in degrees. ~0.005° ≈ 550 m at Indian latitudes. */
  cellSizeDegrees: safeFloat('HOTSPOT_CELL_SIZE', 0.005, 0.001, 1.0),
  /** Minimum active issues in a cell to qualify as a hotspot. */
  minClusterSize:  safeInt('HOTSPOT_MIN_CLUSTER', 3, 2, 100),
  /** Only issues created within this window are considered. */
  windowDays:      safeInt('HOTSPOT_WINDOW_DAYS', 30, 1, 365)
});

// ── Recurrence Configuration ────────────────────────────────────────

export const RECURRENCE = Object.freeze({
  /** Search radius in km for finding similar incidents. */
  radiusKm:   safeFloat('RECURRENCE_RADIUS_KM', 0.5, 0.01, 50),
  /** Time window in days. */
  windowDays: safeInt('RECURRENCE_WINDOW_DAYS', 30, 1, 365),
  /** Minimum nearby similar issues to flag as recurring. */
  minCount:   safeInt('RECURRENCE_MIN_COUNT', 2, 1, 100)
});

// ── Evidence Configuration ──────────────────────────────────────────

export const EVIDENCE = Object.freeze({
  validTypes:              Object.freeze(['photo', 'observation', 'sensor_reading', 'official_report']),
  validSources:            Object.freeze(['citizen', 'sensor', 'official', 'simulated']),
  validVerificationStates: Object.freeze(['unverified', 'pending', 'verified', 'disputed']),

  confidenceRules: Object.freeze({
    /** An official or sensor record with verificationState === 'verified'. */
    verified:      { requiresOfficialOrSensor: true },
    /** At least 3 non-simulated independent reports. */
    corroborated:  { minIndependentReports: 3 },
    /** At least 1 non-simulated report. */
    single_report: { minIndependentReports: 1 }
  })
});

// ── Validation Limits ───────────────────────────────────────────────

export const LIMITS = Object.freeze({
  maxTitleLength:               200,
  maxDescriptionLength:        2000,
  maxEvidenceDescriptionLength: 500,
  maxEvidencePerIssue:           20,
  latitude:  Object.freeze({ min: -90,  max: 90  }),
  longitude: Object.freeze({ min: -180, max: 180 })
});
