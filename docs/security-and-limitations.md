# Security & Limitations Assessment

## Overview

This document provides a realistic security and technical limitations assessment of the CityPulse platform.

---

## 1. Security Analysis

### Implemented Controls
- **Input Sanitization**: String truncation and bounds checking on incoming request payloads (`environmentalDomain.js`).
- **Coordinate Bounds Validation**: Strict range verification ($\text{Latitude} \in [-90, 90]$, $\text{Longitude} \in [-180, 180]$).
- **Atomic Persistence Writes**: Temporary file buffering with atomic synchronous rename (`fs.renameSync`) to safeguard against data file truncation on process failure.
- **Dynamic CORS Controls**: Configurable origin restriction via `CORS_ORIGIN` env var.
- **Non-Root Docker Execution**: Docker containers execute under restricted user privileges.

### Current Security Limitations
- **Public Unauthenticated Access**: Endpoints operate in open hackathon demo mode; user authentication (JWT/OAuth) and role-based access controls (RBAC) are not currently implemented.
- **Rate Limiting**: No rate-limiting middleware is currently attached to Express endpoints.
- **Metadata Evidence**: Evidence submissions store metadata descriptions only; file binary upload hosting is not implemented.

---

## 2. Technical & Scale Limitations

- **File-Backed JSON Concurrency**: The persistence layer uses synchronous file reading and writing. While optimal for single-instance lightweight deployments, high-concurrency multi-process clusters require migrating to a relational database (e.g., PostgreSQL).
- **Grid Boundary Artifacts**: Spatial grid partitioning (`0.005°` step size) aggregates reports into fixed cells. Incidents located close together across cell boundaries fall into adjacent distinct grid cells.
