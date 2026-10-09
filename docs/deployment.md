# CityPulse Deployment Guide

## Overview

This guide covers local containerized execution with Docker Compose as well as cloud deployment to Render and Netlify.

---

## 1. Local Containerized Deployment (Docker Compose)

The primary entry point for containerized execution is the canonical `compose.yaml` in the project root.

### Commands

1. **Build Services**:
   ```bash
   docker compose build
   ```
2. **Launch Services in Background**:
   ```bash
   docker compose up -d
   ```
3. **Stop Services**:
   ```bash
   docker compose down
   ```

### Ports & Access Points
- **Frontend SPA**: `http://localhost:80`
- **Backend Health Check**: `http://localhost:3001/api/health`

---

## 2. Render + Netlify Cloud Deployment

### Backend Service (Render)
1. Log in to [Render](https://render.com) and create a **New Web Service**.
2. Connect your Git repository.
3. Configure settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Set Environment Variables:
   - `PORT`: `3001`
   - `NODE_ENV`: `production`
   - `CORS_ORIGIN`: `https://your-netlify-app.netlify.app`
5. Configure Health Check Path: `/api/health`.

### Frontend Application (Netlify)
1. Log in to [Netlify](https://netlify.com) and select **Add New Site** $\rightarrow$ **Import from existing project**.
2. Configure settings:
   - **Base Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Publish Directory**: `frontend/dist`
3. Set Environment Variable:
   - `VITE_API_URL`: `https://your-render-backend.onrender.com/api`
