# CityPulse - Smart Urban Issue Management

A hackathon-grade, full-stack application for reporting and prioritizing urban issues with intelligent decision-making. Built with React, Node.js, and a custom priority scoring algorithm.

## Features

- **Citizen Issue Reporting**: Multi-category support (Road Damage, Cleanliness, Water Issues, Traffic, Public Safety)
- **Intelligent Priority Engine**: Multi-factor scoring algorithm analyzing severity, category impact, frequency, and age
- **Admin Dashboard**: Live issue tracking with color-coded urgency indicators
- **Status Workflow**: Track issues from Reported → In Progress → Resolved
- **Analytics Dashboard**: Real-time insights into issue distribution and resolution metrics
- **Voting System**: Citizens can support issues to increase priority

## Architecture

### Frontend
- React 18 + TypeScript
- Tailwind CSS for styling
- Lucide React for icons
- Real-time data updates with polling

### Backend
- Node.js + Express
- JSON-based persistence (zero cloud dependencies)
- RESTful API
- CORS enabled

### Intelligence
- Custom Priority Engine (`backend/services/priorityEngine.js`)
  - Weighted category importance (Safety 1.5x, Infrastructure 1.2x)
  - Severity-based scoring
  - Time-based aging boost
  - Frequency analysis from similar issues

## Getting Started

### Prerequisites
- Node.js (v16+)
- npm

### Installation

1. **Install Frontend Dependencies**
```bash
npm install
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
cd ..
```

### Running Locally

**Terminal 1 - Start Backend**
```bash
cd backend
npm run seed      # Load sample data
npm start         # Runs on http://localhost:3001
```

**Terminal 2 - Start Frontend**
```bash
npm run dev       # Runs on http://localhost:5173
```

Visit `http://localhost:5173` to see the application.

## API Endpoints

### Issues
- `GET /api/issues` - Get all issues (sorted by priority)
- `GET /api/issues/:id` - Get single issue
- `POST /api/issues` - Create new issue
- `PATCH /api/issues/:id/status` - Update issue status
- `POST /api/issues/:id/vote` - Vote on an issue

### Analytics
- `GET /api/issues/analytics` - Get analytics data

## Priority Scoring Algorithm

The priority engine calculates scores (0-100) based on:

1. **Severity Weight** (Base Score): Critical=100, High=75, Medium=50, Low=25
2. **Category Multiplier**: Public Safety=1.5x, Infrastructure=1.2x, Utilities=1.3x, Traffic=1.1x, Cleanliness=1.0x
3. **Time Boost**: +0.5 per hour old (capped at +30)
4. **Frequency Boost**: +3 per similar open issue (capped at +25)
5. **Status Adjustment**: In-progress issues get 30% reduction

## Project Structure

```
citypulse/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ReportForm.tsx      # Issue submission form
│   │   │   ├── Dashboard.tsx       # Issue tracker grid
│   │   │   ├── IssueCard.tsx       # Individual issue display
│   │   │   └── Analytics.tsx       # Statistics & charts
│   │   ├── services/
│   │   │   └── api.ts              # API client
│   │   └── App.tsx                 # Main app with tabs
│   └── index.html
├── backend/
│   ├── server.js                   # Express server entry
│   ├── routes/
│   │   └── issues.routes.js        # API routes
│   ├── controllers/
│   │   └── issues.controller.js    # Business logic
│   ├── services/
│   │   └── priorityEngine.js       # Priority algorithm
│   ├── data/
│   │   └── issues.json             # Data storage
│   └── scripts/
│       └── seed.js                 # Sample data generator
└── README.md
```

## Deployment

### Frontend (Netlify)
```bash
npm run build
# Deploy the 'dist' folder to Netlify
```

### Backend (Render)
```bash
# Set environment variables:
# PORT=3001

# Push to GitHub, connect Render, deploy
# Use: npm install && npm start
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express, uuid
- **Data**: JSON file storage
- **Icons**: Lucide React
- **No external APIs or paid services**

## Development

### Building
```bash
npm run build
```

### Type Checking
```bash
npm run typecheck
```

### Linting
```bash
npm run lint
```

## Zero-Cost Infrastructure

This application:
- ❌ No external APIs
- ❌ No cloud databases
- ❌ No API keys required
- ❌ No billing risk
- ✅ Fully self-contained
- ✅ Deployable to free tiers

## License

MIT
