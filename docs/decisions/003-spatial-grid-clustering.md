# ADR 003: Spatial 2D Grid Cell Clustering

## Status
Accepted / Implemented

## Context
CityPulse requires automated detection of recurring localized environmental hazards (hotspots) without requiring complex spatial GIS database extensions like PostGIS.

## Decision
Partition geographic coordinate space into fixed 2D grid cells (`0.005°` step size, approx ~550m). Group active unresolved reports by cell key and trigger hotspot clusters when report count $\ge 3$.

## Consequences
### Positive
- $O(N)$ execution speed with zero external GIS binary dependencies.
- Configurable cell size, minimum count, and temporal window.

### Negative / Trade-offs
- Incidents on opposite sides of a grid cell boundary map into adjacent distinct cells rather than a single cluster.
