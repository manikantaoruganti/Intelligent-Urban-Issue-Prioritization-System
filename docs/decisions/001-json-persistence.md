# ADR 001: JSON File Persistence

## Status
Accepted / Implemented

## Context
CityPulse required a self-contained persistence storage mechanism to avoid cloud database dependencies, API key requirements, and hosting costs for local hackathon evaluations.

## Decision
Use a file-backed JSON storage system (`backend/data/issues.json`) managed via `backend/services/persistence.js`. File write operations employ an atomic temporary file buffer (`issues.json.tmp`) and synchronous rename (`fs.renameSync`) to eliminate corruption risks during write failures.

## Consequences
### Positive
- Zero external database setup or cloud cost.
- Instant setup and portability.
- Fast execution for single-instance applications.

### Negative / Trade-offs
- Concurrency is bound to process single-threading. Multi-process clusters cannot safely perform concurrent writes without a database lock or migrating to PostgreSQL.
