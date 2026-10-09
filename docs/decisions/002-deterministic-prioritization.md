# ADR 002: Deterministic Priority Scoring Engine

## Status
Accepted / Implemented

## Context
Municipal reviewers and citizens require full transparency into why specific environmental incidents are prioritized over others. Black-box ML models or non-deterministic algorithms can cause confusion and lack explainability.

## Decision
Implement a deterministic mathematical scoring engine (`backend/services/environmentalScoring.js`) that produces a score between **0 and 100** based on 6 weighted budget factors and status multipliers, returning a human-readable factor breakdown with every calculation.

## Consequences
### Positive
- 100% deterministic, audit-ready, and transparent.
- Provides immediate human-readable explanations in API responses.
- Instant calculation with $O(1)$ complexity per report.

### Negative / Trade-offs
- Static factor weights require manual tuning if domain requirements change.
