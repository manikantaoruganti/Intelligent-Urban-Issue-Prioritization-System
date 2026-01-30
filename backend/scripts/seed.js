import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../data/issues.json');

const sampleIssues = [
  {
    title: 'Large pothole on Main Street',
    description: 'Dangerous pothole near the intersection of Main and 5th Ave that has been growing larger',
    category: 'road-damage',
    severity: 'high'
  },
  {
    title: 'Broken street light at park entrance',
    description: 'Street light near the main park entrance has been non-functional for weeks',
    category: 'infrastructure',
    severity: 'medium'
  },
  {
    title: 'Water leak in downtown area',
    description: 'Water main leaking on Broadway causing wet pavement',
    category: 'water-issue',
    severity: 'high'
  },
  {
    title: 'Excessive litter on beach',
    description: 'Trash and plastic waste accumulating on main beach area',
    category: 'cleanliness',
    severity: 'medium'
  },
  {
    title: 'Traffic congestion during peak hours',
    description: 'Heavy traffic backup on Highway 101 between exits 42-45',
    category: 'traffic',
    severity: 'medium'
  },
  {
    title: 'Vandalism on school wall',
    description: 'Graffiti covering large portion of elementary school exterior wall',
    category: 'cleanliness',
    severity: 'low'
  },
  {
    title: 'Faulty traffic signal',
    description: 'Traffic signal at Oak and Center not cycling properly',
    category: 'traffic',
    severity: 'critical'
  },
  {
    title: 'Inadequate street lighting',
    description: 'Dark areas in residential neighborhood increasing safety concerns',
    category: 'public-safety',
    severity: 'high'
  },
  {
    title: 'Crowded bus stop',
    description: 'Bus shelter overcrowded during morning hours, need additional capacity',
    category: 'traffic',
    severity: 'low'
  },
  {
    title: 'Water quality issues',
    description: 'Discolored water reported by residents in apartment complex',
    category: 'water-issue',
    severity: 'critical'
  }
];

function createSampleIssues() {
  const issues = sampleIssues.map(issue => ({
    id: uuidv4(),
    title: issue.title,
    description: issue.description,
    category: issue.category,
    severity: issue.severity,
    location: {
      latitude: 40.7128 + (Math.random() - 0.5) * 0.1,
      longitude: -74.0060 + (Math.random() - 0.5) * 0.1
    },
    status: ['reported', 'in-progress', 'resolved'][Math.floor(Math.random() * 3)],
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    votes: Math.floor(Math.random() * 20)
  }));

  fs.writeFileSync(DATA_FILE, JSON.stringify(issues, null, 2));
  console.log(`✅ Seeded ${issues.length} sample issues`);
}

createSampleIssues();
