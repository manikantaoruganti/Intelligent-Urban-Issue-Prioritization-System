# Local Development Guide

## Overview

Instructions for developers setting up, running, and modifying the CityPulse platform locally.

---

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

---

## Local Development Setup

1. **Install Dependencies**:
   ```bash
   cd frontend && npm install && cd ..
   cd backend && npm install && cd ..
   ```

2. **Seed Initial Sample Data**:
   ```bash
   cd backend
   npm run seed
   cd ..
   ```

3. **Start Backend Server**:
   ```bash
   cd backend
   npm start
   # Listens on http://localhost:3001
   ```

4. **Start Frontend Dev Server** (in a separate terminal):
   ```bash
   cd frontend
   npm run dev
   # Accessible at http://localhost:5173
   ```
