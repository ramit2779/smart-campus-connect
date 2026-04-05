/**
 * seedQueries.js
 * Inserts 20 realistic dummy campus queries into db/queries.json.
 *
 * Usage:
 *   node seedQueries.js            → replaces ALL existing queries
 *   node seedQueries.js --append   → keeps existing queries, adds 20 new ones
 */

import { writeFileSync, readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH   = join(__dirname, 'db', 'queries.json');
const appendMode = process.argv.includes('--append');

// ── 20 realistic campus queries ────────────────────────────────────────────

const seedData = [
  {
    title: 'WiFi not working in Hostel Block A',
    description: 'Internet connectivity has been completely down in Block A since yesterday night. Approximately 120 students are affected. Router on floor 3 appears to have no power.',
    priority: 'High',
    status: 'Open',
  },
  {
    title: 'Cafeteria food quality has deteriorated',
    description: 'The quality of meals served at the main cafeteria has dropped significantly over the past two weeks. Rice is undercooked and dal is frequently watery. Multiple students have raised this verbally.',
    priority: 'Medium',
    status: 'Open',
  },
  {
    title: 'Parking Zone C gate malfunction',
    description: 'The automated boom barrier at Parking Zone C near the engineering block is stuck open. Vehicles are entering without tokens, causing unauthorized parking and congestion.',
    priority: 'High',
    status: 'In Progress',
  },
  {
    title: 'Library AC not functioning on 2nd floor',
    description: 'The air conditioning units on the second floor of the central library have been non-functional for 3 days. The reading hall is uncomfortably warm, especially during afternoon hours.',
    priority: 'Medium',
    status: 'Resolved',
  },
  {
    title: 'Unclean washrooms near Lab Block 3',
    description: 'Washrooms adjacent to Computer Lab Block 3 have not been cleaned since Monday. Strong odour and wet floors are a health hazard. Housekeeping has not responded to verbal requests.',
    priority: 'High',
    status: 'Open',
  },
  {
    title: 'Campus bus route 4 cancelled without notice',
    description: 'Bus route 4 connecting the main gate to the sports complex has been cancelled for the past week without any official notice. Students living in off-campus accommodation are severely affected.',
    priority: 'High',
    status: 'In Progress',
  },
  {
    title: 'Projector in Room 204 not working',
    description: 'The projector in Seminar Hall 204 (Main Academic Block) fails to display output and shows a "No Signal" error. Multiple faculty members have reported this. Lectures are being disrupted.',
    priority: 'Medium',
    status: 'Resolved',
  },
  {
    title: 'Stray dogs near Girls Hostel entrance',
    description: 'A pack of 4–5 stray dogs has been present near the Girls Hostel entrance gate for the past five days. Students feel unsafe, especially after 8 PM. Immediate animal control intervention needed.',
    priority: 'High',
    status: 'Open',
  },
  {
    title: 'Water supply disruption in Boys Hostel Block D',
    description: 'Water supply to Boys Hostel Block D has been irregular since Tuesday morning. Taps run dry between 6 AM–9 AM and 6 PM–8 PM, affecting bathing and daily routines for ~80 residents.',
    priority: 'High',
    status: 'In Progress',
  },
  {
    title: 'Faculty attendance portal showing incorrect data',
    description: 'The online attendance portal is incorrectly showing some students as absent even when they were present and signed the register. Affecting semester eligibility calculations for at least 15 students.',
    priority: 'High',
    status: 'Open',
  },
  {
    title: 'Broken benches in the open-air amphitheatre',
    description: 'Several concrete benches in the amphitheatre have cracked and broken edges that pose an injury risk. The area is used daily by students for informal gatherings and club activities.',
    priority: 'Low',
    status: 'Open',
  },
  {
    title: 'Library book renewal portal down',
    description: 'The online library book renewal portal (library.srmist.edu.in) has been returning a 503 error since Friday. Students cannot renew books and are accumulating late fines unfairly.',
    priority: 'Medium',
    status: 'Resolved',
  },
  {
    title: 'Inadequate lighting in Parking Zone B at night',
    description: 'Parking Zone B near the Management Block has only 2 of 8 street lights working. The area is extremely dark after 7 PM, raising safety concerns for students retrieving vehicles at night.',
    priority: 'Medium',
    status: 'Open',
  },
  {
    title: 'Campus shuttle app showing wrong timings',
    description: 'The shuttle tracking feature in the CampusLink app is displaying incorrect departure times for the evening batch. Students are missing buses as a result. Backend schedule data appears outdated.',
    priority: 'Medium',
    status: 'In Progress',
  },
  {
    title: 'Canteen vendor selling items above MRP',
    description: 'The stationery and snack vendor inside Block 1 canteen is consistently charging above the printed MRP. Multiple students have complained. A price list audit is requested.',
    priority: 'Low',
    status: 'Open',
  },
  {
    title: 'Gym equipment damaged — treadmill belt torn',
    description: 'The treadmill in the main gymnasium has a torn belt and cannot be used safely. The equipment has been in this condition for over two weeks. Students are at risk of injury if used.',
    priority: 'Medium',
    status: 'Resolved',
  },
  {
    title: 'No ramp access near New Academic Block',
    description: 'There is no wheelchair ramp at the entrance of the New Academic Block. A differently-abled student in 3rd year is unable to access classrooms on the ground floor without assistance.',
    priority: 'High',
    status: 'Open',
  },
  {
    title: 'Printing room printer out of order for 2 weeks',
    description: 'The laser printer in the ground floor printing room (opposite Admin office) has been non-functional for 14 days. Students are forced to travel off-campus for printing assignments.',
    priority: 'Low',
    status: 'Open',
  },
  {
    title: 'Mess fee payment portal not accepting UPI',
    description: 'The hostel mess fee payment portal is rejecting all UPI transactions with an "Invalid VPA" error since the latest update. Only card payments are going through, which many students do not have.',
    priority: 'High',
    status: 'In Progress',
  },
  {
    title: 'Unauthorized construction noise during exam hours',
    description: 'Heavy construction work near Block 5 is producing loud noise during the ongoing end-semester examination period. The noise is audible inside examination halls and is disturbing students.',
    priority: 'High',
    status: 'Open',
  },
];

// ── Build records with id + timestamps ────────────────────────────────────

const now = new Date();

const records = seedData.map((q, i) => ({
  id:          uuidv4(),
  title:       q.title,
  description: q.description,
  priority:    q.priority,
  status:      q.status,
  // Spread createdAt across the last 30 days for realistic history
  createdAt:   new Date(now - (19 - i) * 1.5 * 24 * 60 * 60 * 1000).toISOString(),
}));

// ── Write to queries.json ─────────────────────────────────────────────────

let existing = [];
if (appendMode && existsSync(DB_PATH)) {
  try {
    existing = JSON.parse(readFileSync(DB_PATH, 'utf8'));
  } catch {
    existing = [];
  }
}

const final = [...existing, ...records];
writeFileSync(DB_PATH, JSON.stringify(final, null, 2), 'utf8');

const mode = appendMode ? 'appended' : 'inserted (replaced existing)';
console.log(`✅  ${records.length} dummy queries ${mode} successfully.`);
console.log(`📄  Written to: ${DB_PATH}`);
console.log(`📊  Total records in db: ${final.length}`);
console.log('\nStatus breakdown:');
const counts = records.reduce((acc, q) => { acc[q.status] = (acc[q.status] || 0) + 1; return acc; }, {});
Object.entries(counts).forEach(([s, c]) => console.log(`    ${s.padEnd(12)} ${c}`));
