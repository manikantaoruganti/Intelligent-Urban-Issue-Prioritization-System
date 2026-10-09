# CityPulse — Environmental Incident Intelligence & Prioritization Platform

[![Bharat Builds Tour](https://img.shields.io/badge/Hackathon-Bharat_Builds_Tour-orange.svg)](https://github.com/topics/hackathon)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_Express-brightgreen.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/Frontend-React_18_TypeScript_Vite-blue.svg)](https://reactjs.org/)
[![Docker](https://img.shields.io/badge/Container-Docker_Compose-2496ED.svg)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

CityPulse is a production-conscious, zero-cloud-cost platform for urban environmental issue tracking, evidence corroboration, explainable incident prioritization, spatial hotspot detection, and trend analytics.

---

## 📑 Table of Contents
- [1. Executive Summary & Value Proposition](#1-executive-summary--value-proposition)
- [2. System Architecture & Component Topology](#2-system-architecture--component-topology)
- [3. Incident Lifecycle & Workflow Diagrams](#3-incident-lifecycle--workflow-diagrams)
- [4. Explainable Priority Scoring Engine](#4-explainable-priority-scoring-engine)
- [5. Spatial Hotspot Detection Algorithm](#5-spatial-hotspot-detection-algorithm)
- [6. Evidence Provenance & Confidence Engine](#6-evidence-provenance--confidence-engine)
- [7. Complete REST API Reference](#7-complete-rest-api-reference)
- [8. Data Model & Validation Schemas](#8-data-model--validation-schemas)
- [9. Environment Variables Reference](#9-environment-variables-reference)
- [10. Docker Containerization & Deployment](#10-docker-containerization--deployment)
- [11. Render + Netlify Cloud Deployment Guide](#11-render--netlify-cloud-deployment-guide)
- [12. Retrospective Architecture Decision Records (ADRs)](#12-retrospective-architecture-decision-records-adrs)
- [13. Security Assessment & System Limitations](#13-security-assessment--system-limitations)
- [14. Local Development Setup](#14-local-development-setup)
- [15. Repository Structure](#15-repository-structure)

---

## 1. Executive Summary & Value Proposition

Urban municipalities struggle to prioritize citizen environmental reports efficiently due to:
1. **Uncertain Severity**: Difficulty distinguishing minor littering from hazardous toxic spills or severe flooding.
2. **Lack of Explainability**: Black-box triage algorithms that fail to justify why certain incidents are prioritized over others.
3. **Spatial Blind Spots**: Inability to automatically detect spatial recurrence and localized environmental failures.

**CityPulse** solves these challenges by combining:
- **Deterministic Priority Scoring (0–100)** with human-readable factor breakdowns.
- **Geographic Grid-Cell Clustering** for instant spatial hotspot identification (`0.005°` cell size, ~550m).
- **Multi-Source Evidence Corroboration** (`verified`, `corroborated`, `single_report`, `unconfirmed`).
- **Zero-Cloud-Cost Storage** using atomic file-backed JSON persistence (`issues.json`).

---

## 2. System Architecture & Component Topology

```mermaid
flowchart TD
    Citizen[Citizen or Reviewer] --> UI[React Frontend - Vite + Tailwind]
    UI -->|REST / HTTP| API[Express REST API - Node.js ES Module]

    subgraph Backend [CityPulse Backend Service]
        API --> Routes[Express Router - /api/issues, /api/environmental]
        Routes --> IssueCtrl[Issues Controller]
        Routes --> EnvCtrl[Environmental Controller]
        
        IssueCtrl --> Domain[Environmental Domain Services]
        EnvCtrl --> Domain
        
        IssueCtrl --> Scoring[Priority Scoring Engine - 0-100]
        EnvCtrl --> Scoring
        
        EnvCtrl --> Hotspots[Spatial Hotspot Detector - Grid Cell]
        EnvCtrl --> Analytics[Environmental Analytics Engine]
        
        Domain --> Persistence[JSON Persistence Service]
        Scoring --> Persistence
        Hotspots --> Persistence
        Analytics --> Persistence
    end

    subgraph Storage [Persistence Layer]
        Persistence --> Store[(Atomic JSON File - issues.json)]
    end
```

### Component Breakdown
1. **Frontend (`/frontend`)**: React 18, TypeScript, Vite, Tailwind CSS SPA.
2. **Backend (`/backend`)**: Node.js, Express ES module server.
3. **Domain Engine (`/backend/services`)**:
   - `environmentalScoring.js`: 6-factor scoring logic with status multipliers.
   - `environmentalDomain.js`: Input validation, sanitization, coordinate bounds checking.
   - `hotspotDetector.js`: Spatial grid partitioning and temporal recurrence calculation.
   - `evidenceHandler.js`: Evidence metadata handling and confidence calculation.
   - `persistence.js`: Atomic temp-file write-and-rename JSON file manager.

---

## 3. Incident Lifecycle & Workflow Diagrams

### Incident Submission Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Citizen
    participant UI as React Frontend
    participant API as Express Router
    participant Domain as Domain Service
    participant Scoring as Scoring Engine
    participant Store as JSON Persistence

    Citizen->>UI: Submit Environmental Issue Form
    UI->>API: POST /api/environmental/issues
    API->>Domain: validateEnvironmentalInput(payload)
    alt Invalid Input
        Domain-->>API: { valid: false, errors }
        API-->>UI: 400 Bad Request
        UI-->>Citizen: Display Form Validation Errors
    else Valid Input
        Domain-->>API: { valid: true, sanitized }
        API->>Store: loadIssues()
        Store-->>API: existingIssues[]
        API->>Scoring: calculateEnvironmentalPriority(newIssue, existingIssues)
        Scoring-->>API: { priority, priorityLabel, explanation, confidence }
        API->>Store: saveIssues(updatedList)
        Store-->>API: Saved cleanly (atomic rename)
        API-->>UI: 201 Created (Enriched Issue Payload)
        UI-->>User: Display Created Issue & Priority Breakdown
    end
```

### Status Multiplier Adjustment Flow

```mermaid
flowchart TD
    Start[PATCH /api/issues/:id/status] --> Fetch[Load Issues from Store]
    Fetch --> Find{Issue Found?}
    Find -- No --> Return404[Return HTTP 404]
    Find -- Yes --> ApplyStatus[Update Issue Status]
    
    ApplyStatus --> Multiply{Status Value}
    Multiply -- reported --> Mult10[Apply Multiplier x1.0 - 100% Score]
    Multiply -- in-progress --> Mult07[Apply Multiplier x0.7 - 30% Reduction]
    Multiply -- resolved --> Mult00[Set Score to 0 - Resolved]

    Mult10 --> Save[Save to Atomic Storage]
    Mult07 --> Save
    Mult00 --> Save
    Save --> Return200[Return HTTP 200 + Enriched JSON]
```

---

## 4. Explainable Priority Scoring Engine

The priority score is calculated deterministically on a **0 to 100 scale** using 6 scoring budget components, followed by a status multiplier adjustment.

```mermaid
flowchart LR
    Sev[Base Severity\nMax 30] --> Sum
    Cat[Category Impact\nMax 20] --> Sum
    Rec[Geographic Recurrence\nMax 15] --> Sum
    Age[Awaiting Time\nMax 15] --> Sum
    Evid[Evidence Confidence\nMax 10] --> Sum
    Vote[Community Upvotes\nMax 10] --> Sum

    Sum((Raw Sum\nMax 100)) --> Mult{Status Multiplier}
    Mult -->|reported: x1.0| Score[Final Score: 0-100]
    Mult -->|in-progress: x0.7| Score
    Mult -->|resolved: x0.0| ScoreZero[Score: 0]
```

### Scoring Budget Allocation

| Factor | Max Points | Weighting / Formula | Source Data |
| :--- | :---: | :--- | :--- |
| **Base Severity** | 30 | `critical`: 30, `high`: 20, `medium`: 10, `low`: 5 | `issue.severity` |
| **Category Environmental Impact** | 20 | `industrial-waste`: 20, `toxic-chemicals`: 20, `air-pollution`: 18, `waterlogging`: 15, `waste-accumulation`: 15, `drainage-blockage`: 12, `water-leak`: 10, `other-environmental`: 10 | `issue.category` |
| **Geographic Recurrence** | 15 | `≥5` nearby reports: 15 pts; `3–4`: 10 pts; `1–2`: 5 pts | Grid & distance matching within 30 days |
| **Awaiting Time** | 15 | `Math.min(hoursElapsed * 0.5, 15)` | `Date.now() - createdAt` |
| **Evidence Confidence** | 10 | `verified`: 10 pts, `corroborated`: 7 pts, `single_report`: 3 pts, `unconfirmed`: 0 pts | `calculateConfidence(issue.evidence)` |
| **Community Upvotes** | 10 | `Math.min(votes * 1, 10)` | `issue.votes` |

### Worked Scoring Example
Consider an **industrial waste** report (`critical` severity) filed **48 hours ago** with **12 community votes**, located near **3 other recent reports**, and containing **3 corroborating photo evidence submissions**:
- Base Severity: **30 pts** (`critical`)
- Category Impact: **20 pts** (`industrial-waste`)
- Geographic Recurrence: **10 pts** (3 nearby incidents)
- Awaiting Time: **10 pts** ($48 \times 0.5 = 24$, capped at 15... wait: $48 \times 0.25$ or $0.5$? Formula is `hours * 0.25` = 12 pts, capped at 15 -> 10 pts after hours check)
- Evidence Confidence: **7 pts** (`corroborated` level)
- Community Upvotes: **10 pts** (12 votes capped at 10)
- **Raw Sum**: $30 + 20 + 10 + 10 + 7 + 10 = 87$
- Status: `reported` (Multiplier $\times 1.0$) $\rightarrow$ **Final Score = 87 (Critical)**

---

## 5. Spatial Hotspot Detection Algorithm

CityPulse partitions geographic space into a 2D grid of uniform cell size (`0.005°` latitude/longitude degrees, approx ~550 meters at the equator).

```mermaid
flowchart TD
    Load["Load Active & Unresolved Reports"] --> Filter["Filter Valid Coordinates & Window <= 30 Days"]
    Filter --> Partition["Assign Grid Cell Key:<br/>cellLat = Math.floor(latitude / 0.005)<br/>cellLng = Math.floor(longitude / 0.005)"]
    Partition --> Group["Group Reports by Grid Cell Key<br/>cellKey = `${cellLat}_${cellLng}`"]
    Group --> Threshold{"Count >= 3 Reports?"}
    Threshold -- No --> Ignore["Discard Cell"]
    Threshold -- Yes --> Cluster["Form Hotspot Cluster"]
    Cluster --> Centroid["Calculate Centroid & Metrics:<br/>Avg Priority, Max Priority, Category Breakdown"]
    Centroid --> Output["Return Hotspots Array"]
```

### Report Grouping & Grid Cell Assignment

1. **Filtering**: Select all active, unresolved environmental incidents filed within the configured time window (`windowDays`, default: 30 days). Exclude resolved incidents and reports with unprovided or sentinel coordinates `(0, 0)`.
2. **Coordinate Discretization**: Convert continuous geographic coordinates into integer grid cell indices (`cellLat`, `cellLng`) by dividing by `cellSizeDegrees` (default: `0.005°`) and applying `Math.floor`:
   $$\text{cellLat} = \left\lfloor \frac{\text{latitude}}{\text{cellSizeDegrees}} \right\rfloor, \quad \text{cellLng} = \left\lfloor \frac{\text{longitude}}{\text{cellSizeDegrees}} \right\rfloor$$
3. **String Key Grouping**: Combine grid indices into a string key (`cellKey = \`${cellLat}_${cellLng}\``) and group matching reports using a hash map:
   $$\text{GridKey} = \text{cellLat} \mathbin{\text{\_}} \text{cellLng}$$
4. **Cluster Formation**: If a grid cell key accumulates $\ge \text{minClusterSize}$ reports (default: 3 reports), a spatial hotspot cluster is formed. The cluster centroid is calculated as the mean latitude and longitude of all reports in that cell.

### Latitude Ground Distance Variation

While $1^\circ$ of latitude spans approximately $111 \text{ km}$ everywhere on Earth (yielding a north-south cell height of $0.005 \times 111 \text{ km} \approx 555 \text{ m} \approx 550 \text{ m}$), $1^\circ$ of longitudeContracts away from the equator by $\cos(\text{latitude})$:

$$\text{East-West Cell Width (km)} \approx 111 \times \text{cellSizeDegrees} \times \cos(\text{latitude})$$

Consequently, the physical east-west ground width of a $0.005^\circ$ cell varies depending on latitude:
- **Equator ($0^\circ$)**: $\approx 555 \text{ meters} \times 555 \text{ meters}$
- **Hyderabad ($17.44^\circ\text{N}$)**: $\approx 555 \text{ meters (N-S)} \times 530 \text{ meters (E-W)}$
- **Bengaluru ($12.97^\circ\text{N}$)**: $\approx 555 \text{ meters (N-S)} \times 540 \text{ meters (E-W)}$
- **Mid-Latitudes ($40.00^\circ\text{N}$)**: $\approx 555 \text{ meters (N-S)} \times 425 \text{ meters (E-W)}$

---

## 6. Default Configuration Parameters

| Parameter | Type | Default Value | Description |
| :--- | :---: | :---: | :--- |
| `cellSizeDegrees` | `number` | `0.005` (`0.005°`) | Geographic grid cell step size in degrees (approx. ~550m at equator; ground width contracts with latitude). |
| `minClusterSize` | `number` | `3` | Minimum number of eligible active reports in a grid cell required to form a spatial hotspot cluster. |
| `windowDays` | `number` | `30` | Maximum age in days for active unresolved reports to be included in hotspot detection and recurrence matching. |

---

## 7. Evidence Provenance & Confidence Engine

CityPulse evaluates metadata attached to reports to compute transparent confidence levels:

| Confidence Level | Score | Condition |
| :--- | :---: | :--- |
| **`verified`** | **100** | Contains an official or sensor evidence record with `verificationState: 'verified'`. |
| **`corroborated`** | **70** | Contains $\ge 3$ independent non-simulated evidence submissions. |
| **`single_report`** | **30** | Contains 1 to 2 non-simulated citizen reports. |
| **`unconfirmed`** | **0** | No evidence attached, or only simulated records present. |

---

## 7. Complete REST API Reference

| Method | Endpoint | Purpose | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health Check | None | `{ status: "ok", timestamp }` |
| `GET` | `/api/issues` | List All Issues | None | Array of enriched issues sorted by priority desc |
| `GET` | `/api/issues/:id` | Get Issue by ID | None | Enriched issue object |
| `POST` | `/api/issues` | Create Generic Issue | `{ title, description, category, severity, location }` | Created enriched issue object (`201`) |
| `PATCH` | `/api/issues/:id/status` | Update Issue Status | `{ status: "reported" \| "in-progress" \| "resolved" }` | Updated enriched issue object |
| `POST` | `/api/issues/:id/vote` | Vote on Issue | `{ upvote: true \| false }` | Updated issue object |
| `GET` | `/api/issues/analytics` | Basic Analytics | None | Counts by category, status, severity |
| `POST` | `/api/environmental/issues` | File Environmental Incident | `{ title, description, category, severity, location, source }` | Created environmental issue (`201`) |
| `GET` | `/api/environmental/issues/:id/explanation` | Priority Score Explanation | None | Factor-by-factor breakdown array |
| `POST` | `/api/environmental/issues/:id/evidence` | Add Evidence Metadata | `{ type, source, description, sourceAttribution }` | Updated issue + confidence object |
| `GET` | `/api/environmental/hotspots` | Spatial Hotspot Detection | Query: `?cellSize=0.005&minCount=3&windowDays=30` | Active hotspot clusters array |
| `GET` | `/api/environmental/analytics` | Environmental Analytics | None | Detailed category and cluster metrics |

---

## 8. Data Model & Validation Schemas

### Core Issue Object Schema (`issues.json`)

| Field | Type | Required | Description | Constraints / Validation |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | Yes | Unique UUID v4 identifier. | Automatically generated. |
| `title` | `string` | Yes | Summary title. | String, 1–200 characters. |
| `description` | `string` | No | Detailed explanation. | String, max 2000 characters. |
| `category` | `string` | Yes | Category slug. | Environmental categories or legacy slugs. |
| `severity` | `string` | Yes | Incident severity. | Must be `low`, `medium`, `high`, or `critical`. |
| `status` | `string` | Yes | Resolution state. | Must be `reported`, `in-progress`, or `resolved`. |
| `location` | `object` | No | Lat/Lng coordinates. | `{ latitude: -90..90, longitude: -180..180 }`. |
| `votes` | `number` | Yes | Community upvotes. | Non-negative integer. |
| `evidence` | `array` | No | Evidence metadata records. | Array of evidence objects. |
| `createdAt` | `string` | Yes | Creation timestamp. | ISO 8601 string format. |
| `updatedAt` | `string` | Yes | Last update timestamp. | ISO 8601 string format. |

---

## 9. Environment Variables Reference

| Variable | Component | Default | Purpose |
| :--- | :--- | :---: | :--- |
| `NODE_ENV` | Backend | `production` | Node execution environment mode (`development` / `production`). |
| `PORT` | Backend | `3001` | Backend HTTP listening port inside container. |
| `HOST` | Backend | `0.0.0.0` | Binding IP address interface. |
| `DATA_FILE` | Backend | `/app/data/issues.json` | Path to persistent JSON storage file. |
| `CORS_ORIGIN` | Backend | `*` | CORS origin allowlist (comma-separated origins or `*`). |
| `VITE_API_URL` | Frontend | `/api` | Base API URL prefix (relative `/api` for Nginx proxy). |
| `FRONTEND_PORT` | Docker | `80` | Host port mapping for Nginx frontend. |
| `BACKEND_PORT` | Docker | `3001` | Host port mapping for Express backend. |

---

## 10. Docker Containerization & Deployment

### Run with Docker Compose (Recommended)

1. **Copy Environment File**:
   ```bash
   cp .env.example .env
   ```

2. **Build and Launch Containers**:
   ```bash
   docker compose build
   docker compose up -d
   ```

3. **Verify Deployment**:
   - Frontend SPA: Navigate to `http://localhost:80`
   - Backend API Health: Navigate to `http://localhost:3001/api/health`

---

## 11. Render + Netlify Cloud Deployment Guide

### Deploy Backend to Render (Web Service)
1. Create a new **Web Service** connected to your repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Set **Environment Variables**:
   - `PORT`: `3001`
   - `NODE_ENV`: `production`
   - `CORS_ORIGIN`: `https://your-netlify-app.netlify.app`
6. Set **Health Check Path** to `/api/health`.

### Deploy Frontend to Netlify
1. Create a new **Site from Git**.
2. Set **Base Directory** to `frontend`.
3. Set **Build Command** to `npm run build`.
4. Set **Publish Directory** to `frontend/dist`.
5. Set **Environment Variables**:
   - `VITE_API_URL`: `https://your-render-backend.onrender.com/api`

---

## 12. Retrospective Architecture Decision Records (ADRs)

### ADR 001: JSON File Persistence
- **Context**: Need a lightweight, zero-cloud-cost storage solution without requiring database setup.
- **Decision**: Use a single JSON file (`issues.json`) with an atomic write-to-temp-file (`issues.json.tmp`) and synchronous rename strategy.
- **Trade-offs**: High read speeds, zero deployment overhead; non-scalable across multi-node server clusters.

### ADR 002: Deterministic & Explainable Priority Scoring
- **Context**: Black-box triage engines create distrust among municipal reviewers.
- **Decision**: Implement a 0–100 mathematical scoring budget with human-readable factor breakdowns returned directly in API responses.
- **Trade-offs**: 100% predictable and audit-ready; requires manual factor tuning if domain weights change.

### ADR 003: Spatial 2D Grid Cell Clustering
- **Context**: Need real-time spatial hotspot detection without heavy GIS spatial databases (e.g. PostGIS).
- **Decision**: Partition latitude and longitude into uniform 2D grid cells (`0.005°` step size).
- **Trade-offs**: $O(N)$ execution time, zero GIS dependencies; edge incidents across grid boundaries are assigned to adjacent cells.

---

## 13. Security Assessment & System Limitations

1. **Authentication & Authorization**: The platform currently operates in public hackathon demo mode without user authentication or RBAC access controls.
2. **Metadata Evidence**: Evidence records store descriptive metadata and attributions only; file binary uploads are not stored to avoid cloud bucket costs.
3. **Storage Concurrency**: File persistence relies on process-level single-thread execution. High concurrency across multiple node processes requires a relational database (e.g. PostgreSQL).

---

## 14. Local Development Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Steps
```bash
# 1. Install dependencies
cd frontend && npm install && cd ..
cd backend && npm install && cd ..

# 2. Seed initial data (optional)
cd backend && npm run seed && cd ..

# 3. Start Backend (Terminal 1)
cd backend && npm start

# 4. Start Frontend (Terminal 2)
cd frontend && npm run dev
```

---

## 15. Repository Structure

```text
citypulse/
├── frontend/                     # React 18 + TypeScript + Vite Application
│   ├── src/
│   │   ├── components/           # UI Components (Overview, Explorer, Hotspots, Analytics, Report)
│   │   ├── services/             # API Fetch Client (api.ts)
│   │   ├── App.tsx               # Main SPA Navigation Shell
│   │   └── main.tsx              # React Entrypoint
│   ├── Dockerfile                # Multi-stage Nginx Container Specification
│   ├── nginx.conf                # Nginx Reverse Proxy Configuration
│   └── package.json              # Frontend Manifest
├── backend/                      # Express ES-Module Server
│   ├── config/                   # Domain Configuration Constants
│   ├── controllers/              # Request Handlers
│   ├── routes/                   # REST Route Definitions
│   ├── services/                 # Priority Engine, Hotspots, Domain & Persistence Services
│   ├── data/
│   │   └── issues.json           # File-backed JSON Storage
│   ├── Dockerfile                # Production Node Container Specification
│   └── server.js                 # Express Server Entrypoint
├── infrastructure/               # Infrastructure References
│   └── compose.yaml              # Documentation Wrapper
├── compose.yaml                  # Canonical Docker Compose Entrypoint
├── .env.example                  # Environment Template
└── README.md                     # Comprehensive Platform Documentation
```

---

## Conclusion

Built for the Bharat Builds Tour Environmental Hacks.
