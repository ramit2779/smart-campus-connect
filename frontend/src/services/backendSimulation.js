/**
 * Backend simulation service layer.
 * In-memory mock storage with async delay. Do not connect to UI until integration.
 */

const DELAY_MS = 400;

function delay(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), DELAY_MS);
  });
}

// --- In-memory mock storage ---

let queries = [];
let announcements = [];
let parkingSlots = [
  { id: 1, name: 'Tech Park Avenue', available: 10, total: 20 },
  { id: 2, name: 'Java Canteen', available: 5, total: 15 },
];

// --- Queries ---

export function getQueries() {
  return delay([...queries]);
}

export function createQuery(data) {
  const id = Math.max(0, ...queries.map((q) => q.id)) + 1;
  const newQuery = { id, ...data, status: data?.status || 'Open' };
  queries = [...queries, newQuery];
  return delay(newQuery);
}

export function updateQueryStatus(id, status) {
  const index = queries.findIndex((q) => q.id === id);
  if (index === -1) return delay(null);
  queries = queries.map((q) => (q.id === id ? { ...q, status } : q));
  return delay(queries[index]);
}

// --- Announcements ---

export function getAnnouncements() {
  return delay([...announcements]);
}

export function createAnnouncement(data) {
  const id = Math.max(0, ...announcements.map((a) => a.id)) + 1;
  const newAnnouncement = { id, ...data };
  announcements = [...announcements, newAnnouncement];
  return delay(newAnnouncement);
}

// --- Parking ---

export function getParkingStatus() {
  return delay([...parkingSlots]);
}

export function updateParkingSlot(id, available) {
  const index = parkingSlots.findIndex((s) => s.id === id);
  if (index === -1) return delay(null);
  parkingSlots = parkingSlots.map((s) =>
    s.id === id ? { ...s, available: Number(available) } : s
  );
  return delay(parkingSlots[index]);
}
