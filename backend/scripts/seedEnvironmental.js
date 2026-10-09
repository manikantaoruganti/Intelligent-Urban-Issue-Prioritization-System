/**
 * CityPulse Environmental Intelligence — Synthetic Seed Generator
 *
 * Generates clearly labelled fictional environmental dataset located in
 * Hyderabad and Bengaluru for demonstration and development purposes.
 *
 * Rules:
 * - Every synthetic record has `isSimulated: true`.
 * - Evidence attached is explicitly source: 'simulated'.
 * - Coordinates are plausible fictional locations in Hyderabad & Bengaluru.
 */

import { v4 as uuidv4 } from 'uuid';
import { loadIssues, saveIssues } from '../services/persistence.js';

const SIMULATED_SAMPLES = [
  // --- Cluster 1: Hyderabad Begumpet Spatial Cluster (4 active unresolved reports within ~250m) ---
  {
    title: 'Severe Waterlogging at Begumpet Flyover Underpass',
    description: 'Monsoon water accumulation causing traffic stagnation and drainage overflow near Begumpet metro station.',
    category: 'waterlogging',
    severity: 'critical',
    location: { latitude: 17.4415, longitude: 78.4655 }, // Hyderabad (Begumpet)
    city: 'Hyderabad',
    status: 'in-progress',
    hoursOld: 12
  },
  {
    title: 'Blocked Stormwater Drain near Begumpet Metro Exit 2',
    description: 'Heavy silt and plastic waste blocking primary drain intake, exacerbating underpass flooding.',
    category: 'drainage-blockage',
    severity: 'high',
    location: { latitude: 17.4422, longitude: 78.4662 }, // ~90m from report 1
    city: 'Hyderabad',
    status: 'reported',
    hoursOld: 18
  },
  {
    title: 'Garbage Overflow and Silt Dumping in Begumpet Drain Channel',
    description: 'Uncollected commercial refuse spilling into storm channel near Begumpet commercial strip.',
    category: 'waste-accumulation',
    severity: 'medium',
    location: { latitude: 17.4430, longitude: 78.4670 }, // ~190m from report 1
    city: 'Hyderabad',
    status: 'reported',
    hoursOld: 24
  },
  {
    title: 'Clean Water Main Leak on Begumpet Service Road',
    description: 'Ruptured municipal water pipe flooding pedestrian walkways and reducing local water pressure.',
    category: 'water-leak',
    severity: 'medium',
    location: { latitude: 17.4438, longitude: 78.4678 }, // ~280m from report 1
    city: 'Hyderabad',
    status: 'reported',
    hoursOld: 36
  },

  // --- Cluster 2: Bengaluru Silk Board Junction Spatial Cluster (3 active unresolved reports within ~170m) ---
  {
    title: 'Clogged Stormwater Drain at Silk Board Junction',
    description: 'Blockage in major stormwater channel causing severe water stagnation during heavy rainfall.',
    category: 'drainage-blockage',
    severity: 'critical',
    location: { latitude: 12.9165, longitude: 77.6215 }, // Bengaluru (Silk Board)
    city: 'Bengaluru',
    status: 'reported',
    hoursOld: 8
  },
  {
    title: 'Stagnant Water and Garbage Accumulation near Silk Board Bus Stop',
    description: 'Pooled rainwater mixed with uncollected solid waste creating sanitation risk for commuters.',
    category: 'waste-accumulation',
    severity: 'high',
    location: { latitude: 12.9172, longitude: 77.6228 }, // ~160m from report 5
    city: 'Bengaluru',
    status: 'reported',
    hoursOld: 16
  },
  {
    title: 'Sewage Line Overflow on Silk Board Service Road',
    description: 'Manhole overflow spilling untreated wastewater onto public thoroughfare near Silk Board flyover.',
    category: 'waterlogging',
    severity: 'high',
    location: { latitude: 12.9180, longitude: 77.6238 }, // ~270m from report 5
    city: 'Bengaluru',
    status: 'in-progress',
    hoursOld: 30
  },

  // --- Isolated Unresolved Incidents (Below cluster threshold) ---
  {
    title: 'Industrial Chemical Odor and Air Fumes in Patancheru',
    description: 'Citizen reports of strong acrid chemical fumes and reduced air quality near industrial zone.',
    category: 'air-pollution',
    severity: 'high',
    location: { latitude: 17.5289, longitude: 78.2662 }, // Isolated Hyderabad
    city: 'Hyderabad',
    status: 'reported',
    hoursOld: 48
  },
  {
    title: 'Toxic Black Smoke from Open Burning in Bellandur',
    description: 'Fumes from illegal open burning of commercial trash near lake catchment boundary.',
    category: 'air-pollution',
    severity: 'high',
    location: { latitude: 12.9304, longitude: 77.6784 }, // Isolated Bengaluru
    city: 'Bengaluru',
    status: 'reported',
    hoursOld: 60
  },

  // --- Resolved Incident (Excluded from active spatial hotspots) ---
  {
    title: 'Construction Debris Dumped on ORR Marathahalli Sump',
    description: 'Illegal dumping of concrete waste obstructing drainage inlet (Resolved by municipal crew).',
    category: 'waste-accumulation',
    severity: 'medium',
    location: { latitude: 12.9592, longitude: 77.6974 },
    city: 'Bengaluru',
    status: 'resolved',
    hoursOld: 72
  }
];

export function seedEnvironmentalData() {
  const existing = loadIssues();

  // Filter out previous simulated records to allow clean re-seeding without wiping real user reports
  const realIssues = existing.filter(i => !i.isSimulated);

  const now = Date.now();
  const simulatedRecords = SIMULATED_SAMPLES.map(sample => {
    const hours = sample.hoursOld || 12;
    const createdDate = new Date(now - hours * 60 * 60 * 1000).toISOString();
    const resolvedDate = sample.status === 'resolved'
      ? new Date(now - (hours - 10) * 60 * 60 * 1000).toISOString()
      : undefined;

    return {
      id: uuidv4(),
      title: sample.title,
      description: sample.description,
      category: sample.category,
      environmentalCategory: sample.category,
      severity: sample.severity,
      location: sample.location,
      status: sample.status,
      createdAt: createdDate,
      updatedAt: new Date().toISOString(),
      ...(resolvedDate && { resolvedAt: resolvedDate }),
      votes: Math.floor(Math.random() * 15) + 1,
      isSimulated: true,
      evidence: [
        {
          id: uuidv4(),
          type: 'observation',
          source: 'simulated',
          description: `Simulated environmental record generated for ${sample.city} hackathon demo.`,
          submittedAt: createdDate,
          verificationState: 'unverified'
        }
      ]
    };
  });

  const updatedIssues = [...realIssues, ...simulatedRecords];
  saveIssues(updatedIssues);
  console.log(`✅ Successfully seeded ${simulatedRecords.length} synthetic environmental records (Hyderabad & Bengaluru). Preserved ${realIssues.length} real reports.`);
}

// Execute if run directly
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  seedEnvironmentalData();
}
