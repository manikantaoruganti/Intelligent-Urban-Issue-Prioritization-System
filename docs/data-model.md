# Data Model & Persistence Specification

## Overview

CityPulse stores issue records in a clean JSON schema managed by `backend/services/persistence.js`.

---

## 1. Issue Entity Schema

| Field | Data Type | Required | Description & Constraints |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Yes | Unique UUID v4 string identifier. |
| `title` | `string` | Yes | Non-empty string summary (1–200 characters). |
| `description` | `string` | No | Detailed explanation string (max 2000 characters). |
| `category` | `string` | Yes | Normalized category slug (e.g. `waste-accumulation`, `waterlogging`, `road-damage`). |
| `severity` | `string` | Yes | Severity level (`low`, `medium`, `high`, `critical`). |
| `status` | `string` | Yes | Resolution lifecycle state (`reported`, `in-progress`, `resolved`). |
| `location` | `object` | No | Object `{ latitude: number, longitude: number }`. Sentinels `(0, 0)` represent unprovided location. |
| `votes` | `number` | Yes | Non-negative integer tracking community upvotes. |
| `evidence` | `array` | No | Array of evidence metadata objects attached to the issue. |
| `createdAt` | `string` | Yes | ISO 8601 creation timestamp string. |
| `updatedAt` | `string` | Yes | ISO 8601 last modification timestamp string. |
| `resolvedAt` | `string` | No | ISO 8601 resolution timestamp string (present only when status is `resolved`). |
| `source` | `string` | No | Report origin (`citizen`, `simulated`, `official`, `sensor`). |
| `isSimulated` | `boolean` | No | Boolean flag marking demo sample data. |

---

## 2. Evidence Metadata Schema

| Field | Data Type | Required | Description & Constraints |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Yes | Unique UUID v4 string identifier. |
| `type` | `string` | Yes | Type of record (`photo_observation`, `field_report`, `sensor_reading`, `official_notice`). |
| `source` | `string` | Yes | Submitter source (`citizen`, `official`, `sensor`, `simulated`). |
| `description` | `string` | No | Descriptive text (max 500 characters). |
| `submittedAt` | `string` | Yes | ISO 8601 timestamp string. |
| `verificationState` | `string` | Yes | Verification state (`unverified`, `pending`, `verified`). |
| `sourceAttribution` | `string` | No | Optional attribution source string (max 200 characters). |

---

## 3. Storage & Atomic Writes

Storage is implemented in `backend/services/persistence.js`:
- File location is specified by `process.env.DATA_FILE` (default: `backend/data/issues.json`).
- Write operations write full JSON payloads to a temporary file (`issues.json.tmp`) first, followed by a synchronous atomic rename (`fs.renameSync`) to eliminate corruption risks during write failures.
