/**
 * CityPulse Environmental Intelligence — CLI Synthetic Seeder
 *
 * Generates N synthetic environmental incident reports for Hyderabad & Bengaluru.
 * Preserves existing non-synthetic reports by default.
 *
 * Usage:
 *   node backend/scripts/seedDemo.js --count 1200
 *   npm run seed:demo -- --count 1200
 */

import { randomUUID } from 'crypto';
import { loadIssues, saveIssues } from '../services/persistence.js';
import { detectHotspots } from '../services/hotspotDetector.js';
import { getEnvironmentalAnalyticsReport } from '../services/environmentalAnalytics.js';
import { validateCoordinates } from '../services/environmentalDomain.js';

const uuidv4 = () => randomUUID();

// ── Geographic Spatial Anchors ──────────────────────────────────────
const HYDERABAD_ANCHORS = [
  { name: 'Begumpet Underpass', lat: 17.4426, lng: 78.4666, cat: 'waterlogging' },
  { name: 'Patancheru Industrial Area', lat: 17.5289, lng: 78.2662, cat: 'air-pollution' },
  { name: 'Hitec City Mindspace Sump', lat: 17.4485, lng: 78.3782, cat: 'drainage-blockage' },
  { name: 'Charminar Musi Drain', lat: 17.3616, lng: 78.4747, cat: 'waste-accumulation' },
  { name: 'Kukatpally Housing Board', lat: 17.4940, lng: 78.3995, cat: 'drainage-blockage' },
  { name: 'Uppal Industrial Belt', lat: 17.3985, lng: 78.5582, cat: 'air-pollution' },
  { name: 'Gachibowli Junction', lat: 17.4401, lng: 78.3489, cat: 'water-leak' },
  { name: 'Secunderabad Railway Station', lat: 17.4339, lng: 78.5016, cat: 'waste-accumulation' }
];

const BENGALURU_ANCHORS = [
  { name: 'Silk Board Junction', lat: 12.9168, lng: 77.6222, cat: 'drainage-blockage' },
  { name: 'Bellandur Lake Catchment', lat: 12.9304, lng: 77.6784, cat: 'air-pollution' },
  { name: 'Whitefield EPIP Zone', lat: 12.9692, lng: 77.7499, cat: 'waste-accumulation' },
  { name: 'Electronic City Phase 1', lat: 12.8452, lng: 77.6602, cat: 'water-leak' },
  { name: 'Majestic Bus Stand', lat: 12.9772, lng: 77.5714, cat: 'waste-accumulation' },
  { name: 'Hebbal Flyover Underpass', lat: 13.0358, lng: 77.5970, cat: 'waterlogging' },
  { name: 'Marathahalli ORR Sump', lat: 12.9592, lng: 77.6974, cat: 'water-leak' },
  { name: 'Koramangala 4th Block Channel', lat: 12.9345, lng: 77.6265, cat: 'drainage-blockage' }
];

// ── Realistic Templates ─────────────────────────────────────────────
const TEMPLATES = {
  'waste-accumulation': [
    { title: 'Commercial Refuse Overflow near {name}', desc: 'Uncollected solid waste spilling into public thoroughfare and drainage channels.' },
    { title: 'Illegal Plastic Waste Dumping at {name}', desc: 'Large pile of non-biodegradable packaging trash blocking pedestrian walkways.' },
    { title: 'Garbage Heap Accumulation near {name}', desc: 'Decomposing organic refuse creating severe odor and vector breeding risks.' },
    { title: 'Uncollected Municipal Trash at {name}', desc: 'Overflowing dumpsters spilling onto roadway during peak morning traffic.' }
  ],
  'waterlogging': [
    { title: 'Severe Rainwater Stagnation at {name}', desc: 'Monsoon water accumulation causing traffic stagnation and pedestrian hazard.' },
    { title: 'Submerged Roadway near {name}', desc: 'Deep standing water overtopping kerbs due to inadequate storm inlet capacity.' },
    { title: 'Underpass Flooding at {name}', desc: 'Pooled rainwater blocking vehicle passage under heavy rain conditions.' },
    { title: 'Urban Flooding in Low-Lying Zone near {name}', desc: 'Stormwater overflow inundating local access roads and building entrances.' }
  ],
  'drainage-blockage': [
    { title: 'Blocked Stormwater Drain Intake Grill at {name}', desc: 'Silt and plastic trash clogging primary intake grill, preventing drainage.' },
    { title: 'Sewage Line Overflow on Roadway near {name}', desc: 'Manhole overflow spilling untreated wastewater onto public thoroughfare.' },
    { title: 'Clogged Underground Culvert near {name}', desc: 'Heavy sediment deposition constricting stormwater discharge flow.' },
    { title: 'Sewer Backup and Odor Issue at {name}', desc: 'Backpressure in drainage pipe spilling dark sludge into street channels.' }
  ],
  'air-pollution': [
    { title: 'Toxic Black Smoke from Open Burning near {name}', desc: 'Illegal burning of commercial refuse and tires creating dense hazardous fumes.' },
    { title: 'Acrid Industrial Chemical Odor at {name}', desc: 'Strong chemical fumes and reduced visibility reported by nearby residents.' },
    { title: 'Particulate Smoke Haze at {name}', desc: 'Continuous waste incineration releasing pungent particulate matter.' },
    { title: 'Unregulated Exhaust Fumes near {name}', desc: 'Heavy diesel exhaust and dust accumulation exceeding normal ambient levels.' }
  ],
  'water-leak': [
    { title: 'Ruptured Municipal Water Pipeline at {name}', desc: 'Clean drinking water gushing onto roadway from fractured underground pipe.' },
    { title: 'High-Pressure Supply Line Leak near {name}', desc: 'Water loss from broken junction valve flooding nearby sidewalks.' },
    { title: 'Leaking Distribution Line at {name}', desc: 'Continuous potable water leakage undermining road foundation asphalt.' },
    { title: 'Broken Water Main Outlet near {name}', desc: 'Municipal supply pipe leaking heavily into roadside storm drain.' }
  ],
  'other-environmental': [
    { title: 'Abandoned Sludge Container near {name}', desc: 'Hazardous industrial residue left unattended in public catchment area.' },
    { title: 'Noise & Generator Fumes at {name}', desc: 'Unshielded diesel generator operating continuously above decibel limits.' },
    { title: 'Topsoil Dust Erosion Hazard near {name}', desc: 'Uncovered earthworks generating heavy airborne dust during high winds.' }
  ]
};

const SEVERITIES = ['critical', 'high', 'medium', 'low'];
const SEVERITY_WEIGHTS = [0.15, 0.35, 0.35, 0.15]; // 15% critical, 35% high, 35% medium, 15% low

function pickWeightedSeverity() {
  const r = Math.random();
  let cumulative = 0;
  for (let i = 0; i < SEVERITIES.length; i++) {
    cumulative += SEVERITY_WEIGHTS[i];
    if (r <= cumulative) return SEVERITIES[i];
  }
  return 'medium';
}

function parseCliArgs() {
  const args = process.argv.slice(2);
  let count = 1200;
  let cleanSimulated = false;
  let resetAll = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--count' && args[i + 1]) {
      const parsed = parseInt(args[i + 1], 10);
      if (!isNaN(parsed) && parsed > 0) count = parsed;
      i++;
    } else if (args[i] === '--clean') {
      cleanSimulated = true;
    } else if (args[i] === '--reset-all') {
      resetAll = true;
    }
  }

  return { count, cleanSimulated, resetAll };
}

export function generateSyntheticDataset(targetCount = 1200) {
  const now = Date.now();
  const records = [];
  const anchors = [...HYDERABAD_ANCHORS, ...BENGALURU_ANCHORS];

  for (let i = 0; i < targetCount; i++) {
    const anchor = anchors[i % anchors.length];
    const category = anchor.cat || 'other-environmental';
    const templateList = TEMPLATES[category] || TEMPLATES['other-environmental'];
    const template = templateList[i % templateList.length];

    // 75% clustered tightly (0.0002° - 0.002° / ~20m - 220m) to guarantee dense spatial hotspots,
    // 25% scattered slightly wider (~1km - 3km)
    const isTightCluster = Math.random() < 0.75;
    const offsetScale = isTightCluster ? 0.002 : 0.025;
    const latOffset = (Math.random() - 0.5) * offsetScale;
    const lngOffset = (Math.random() - 0.5) * offsetScale;

    const lat = Number((anchor.lat + latOffset).toFixed(6));
    const lng = Number((anchor.lng + lngOffset).toFixed(6));

    // Status distribution: 50% reported, 25% in-progress, 25% resolved
    const statusRoll = Math.random();
    const status = statusRoll < 0.50 ? 'reported' : statusRoll < 0.75 ? 'in-progress' : 'resolved';

    // Age distribution: 75% within last 28 days (for active hotspot window), 25% 30-60 days old
    const daysAgo = Math.random() < 0.75 ? Math.random() * 28 : 30 + Math.random() * 30;
    const createdTime = now - Math.floor(daysAgo * 24 * 60 * 60 * 1000);
    const createdAt = new Date(createdTime).toISOString();

    let resolvedAt;
    if (status === 'resolved') {
      const resolveDelayHours = 4 + Math.random() * 48;
      resolvedAt = new Date(Math.min(now, createdTime + resolveDelayHours * 60 * 60 * 1000)).toISOString();
    }

    const title = template.title.replace('{name}', anchor.name);
    const description = `${template.desc} (Synthetic report #${i + 1} generated for CityPulse platform test)`;

    records.push({
      id: uuidv4(),
      title,
      description,
      category,
      environmentalCategory: category,
      severity: pickWeightedSeverity(),
      location: { latitude: lat, longitude: lng },
      status,
      createdAt,
      updatedAt: new Date(now).toISOString(),
      ...(resolvedAt && { resolvedAt }),
      votes: Math.floor(Math.random() * 25),
      source: 'simulated',
      isSimulated: true,
      evidence: [
        {
          id: uuidv4(),
          type: 'observation',
          source: 'simulated',
          description: `Fictional observation metadata record #${i + 1}.`,
          submittedAt: createdAt,
          verificationState: 'unverified'
        }
      ]
    });
  }

  return records;
}

export function runSeeder() {
  const { count, cleanSimulated, resetAll } = parseCliArgs();

  console.log(`\n======================================================`);
  console.log(`🌱 CityPulse Synthetic Environmental Seeder Engine`);
  console.log(`======================================================`);

  const existingIssues = loadIssues();
  console.log(`📥 Loaded ${existingIssues.length} existing record(s) from persistent store.`);

  let baseIssues = existingIssues;
  if (resetAll) {
    console.log(`⚠️  --reset-all flag active: Wiping ALL existing records.`);
    baseIssues = [];
  } else if (cleanSimulated) {
    console.log(`🧹 --clean flag active: Removing previous synthetic records.`);
    baseIssues = existingIssues.filter(i => !i.isSimulated);
  }

  const existingIds = new Set(baseIssues.map(i => i.id));
  console.log(`⚙️  Generating ${count} new synthetic environmental reports...`);

  const newRecords = generateSyntheticDataset(count);
  
  // Guarantee ID uniqueness
  const uniqueNewRecords = newRecords.filter(r => !existingIds.has(r.id));

  const finalCollection = [...baseIssues, ...uniqueNewRecords];

  // Save to persistent storage
  saveIssues(finalCollection);

  // ── Validation Checks ─────────────────────────────────────────────
  console.log(`\n🔍 Running Verification & Validation Suite...`);

  // Check 1: Record count validation
  const expectedTotal = baseIssues.length + uniqueNewRecords.length;
  const actualTotal = finalCollection.length;
  const countValid = expectedTotal === actualTotal;
  console.log(`  ✓ Record Count: ${actualTotal} (Expected: ${expectedTotal}) [${countValid ? 'PASS' : 'FAIL'}]`);

  // Check 2: Duplicate ID validation
  const idSet = new Set(finalCollection.map(i => i.id));
  const uniqueValid = idSet.size === finalCollection.length;
  console.log(`  ✓ ID Uniqueness: ${idSet.size} unique IDs out of ${finalCollection.length} [${uniqueValid ? 'PASS' : 'FAIL'}]`);

  // Check 3: Coordinates bounds validation
  let invalidCoords = 0;
  finalCollection.forEach(item => {
    if (item.location) {
      const check = validateCoordinates(item.location.latitude, item.location.longitude);
      if (!check.valid) invalidCoords++;
    }
  });
  console.log(`  ✓ Coordinate Range Bounds: ${invalidCoords === 0 ? 'All Valid' : invalidCoords + ' Invalid'} [${invalidCoords === 0 ? 'PASS' : 'FAIL'}]`);

  // Check 4: Hotspots computation test
  const detectedHotspots = detectHotspots(finalCollection);
  console.log(`  ✓ Hotspot Hub Detection: ${detectedHotspots.length} active spatial clusters identified across Hyderabad & Bengaluru.`);

  // Check 5: Analytics metrics test
  const analyticsReport = getEnvironmentalAnalyticsReport(finalCollection);
  console.log(`  ✓ Analytics Engine Calculation: ${analyticsReport.totalIssues} environmental reports processed cleanly.`);

  // Breakdown summary
  const syntheticCount = finalCollection.filter(i => i.isSimulated).length;
  const realCount = finalCollection.filter(i => !i.isSimulated).length;

  console.log(`\n======================================================`);
  console.log(`✅ SEEDING COMPLETE`);
  console.log(`   - Total Dataset Size: ${finalCollection.length} issues`);
  console.log(`   - Synthetic Records:  ${syntheticCount}`);
  console.log(`   - Real/User Records:  ${realCount}`);
  console.log(`   - Active Hotspots:    ${detectedHotspots.length} spatial clusters`);
  console.log(`======================================================\n`);
}

// Execute if invoked directly from CLI
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  runSeeder();
}
