# Environment Variable Reference

## Overview

CityPulse supports dynamic configuration via environment variables for both backend server behavior and frontend API client target endpoints.

---

## Environment Variables Table

| Variable | Component | Required | Default | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `NODE_ENV` | Backend | No | `production` | Node execution environment mode (`development` or `production`). |
| `PORT` | Backend | No | `3001` | HTTP listening port for Express backend server. |
| `HOST` | Backend | No | `0.0.0.0` | Server interface binding IP address. |
| `DATA_FILE` | Backend | No | `/app/data/issues.json` | Absolute or relative path to JSON file storage. |
| `CORS_ORIGIN` | Backend | No | `*` | Allowed origins string for CORS middleware (comma-separated or `*`). |
| `VITE_API_URL` | Frontend | No | `/api` | Base API target URL for frontend fetch client (`api.ts`). |
| `FRONTEND_PORT` | Docker | No | `80` | Host port mapping for Nginx frontend container in Docker Compose. |
| `BACKEND_PORT` | Docker | No | `3001` | Host port mapping for Express backend container in Docker Compose. |

---

## Security Note

Vite environment variables prefixed with `VITE_` are embedded into static JavaScript bundles during build time and are publicly visible in browser client code. Never store secrets, private API keys, or database passwords in `VITE_` variables.
