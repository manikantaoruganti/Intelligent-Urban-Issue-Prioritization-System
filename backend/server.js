import express from 'express';
import cors from 'cors';
import issuesRoutes from './routes/issues.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/issues', issuesRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`CityPulse backend running on http://localhost:${PORT}`);
});
