import express from 'express';
import cors from 'cors';
import issuesRoutes from './routes/issues.routes.js';
import environmentalRoutes from './routes/environmental.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

// Configure CORS dynamically based on CORS_ORIGIN env var
const corsOrigin = process.env.CORS_ORIGIN;
if (corsOrigin) {
  const allowedOrigins = corsOrigin.includes(',')
    ? corsOrigin.split(',').map(o => o.trim())
    : corsOrigin === '*' ? '*' : corsOrigin;
  app.use(cors({ origin: allowedOrigins }));
} else {
  app.use(cors());
}

app.use(express.json());

app.use('/api/issues', issuesRoutes);
app.use('/api/environmental', environmentalRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, HOST, () => {
  console.log(`CityPulse backend running on http://${HOST}:${PORT}`);
});


