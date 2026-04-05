/**
 * API service layer.
 * Queries use the real backend (persisted to disk).
 * Parking / announcements remain in-memory for demo.
 */

import { pushOccupancy, predictNextAvailability } from '../store/parkingOccupancyStore';
import { addPredictionLog } from '../store/aiPredictionLogStore';
import { getBackendApiUrl } from '../config/env';

const DELAY_MS = 400;
const PARKING_UPDATE_COOLDOWN_MS = 5000;

function delay(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), DELAY_MS);
  });
}

/** Last update timestamp per parking slot id (for duplicate-update throttle). */
const parkingLastUpdate = {};

// --- In-memory mock storage ---

const users = [
  { id: 1, name: 'Demo Student', email: 'student@campus.edu', role: 'student', registrationNumber: 'REG001' },
  { id: 2, name: 'Demo Staff', email: 'staff@campus.edu', role: 'staff', staffId: 'STF001' },
  { id: 3, name: 'Demo Teacher', email: 'teacher@campus.edu', role: 'teaching-staff' },
];

let queries = [
  { id: 1, title: 'Sample query', description: 'Initial mock query.', status: 'Open', createdAt: '2025-02-01T10:00:00' },
];

let announcements = [
  { id: 1, title: 'Welcome notice', description: 'Campus system is live.', category: 'Maintenance / General Notices', postedByRole: 'staff', postedBy: 'Campus Staff', date: '2025-02-01T09:00:00' },
];

let parkingSlots = [
  // Zone 1 — Tech Park Avenue Parking 1 (Bike)
  { id: 'TPA1-01', slotId: 'TPA1-01', area: 'Tech Park Avenue Parking 1', areaName: 'Tech Park Avenue Parking 1', vehicleType: 'Bike', status: 'free', distanceFromGate: 150, areaPriority: 8 },
  { id: 'TPA1-02', slotId: 'TPA1-02', area: 'Tech Park Avenue Parking 1', areaName: 'Tech Park Avenue Parking 1', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 160, areaPriority: 8 },
  { id: 'TPA1-03', slotId: 'TPA1-03', area: 'Tech Park Avenue Parking 1', areaName: 'Tech Park Avenue Parking 1', vehicleType: 'Bike', status: 'free', distanceFromGate: 170, areaPriority: 8 },
  // Zone 2 — Java Canteen Parking (Bike)
  { id: 'JCP-01', slotId: 'JCP-01', area: 'Java Canteen Parking', areaName: 'Java Canteen Parking', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 220, areaPriority: 6 },
  { id: 'JCP-02', slotId: 'JCP-02', area: 'Java Canteen Parking', areaName: 'Java Canteen Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 230, areaPriority: 6 },
  { id: 'JCP-03', slotId: 'JCP-03', area: 'Java Canteen Parking', areaName: 'Java Canteen Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 240, areaPriority: 6 },
  // Zone 3 — Bell Labs Parking (Bike)
  { id: 'BLP-01', slotId: 'BLP-01', area: 'Bell Labs Parking', areaName: 'Bell Labs Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 300, areaPriority: 5 },
  { id: 'BLP-02', slotId: 'BLP-02', area: 'Bell Labs Parking', areaName: 'Bell Labs Parking', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 310, areaPriority: 5 },
  { id: 'BLP-03', slotId: 'BLP-03', area: 'Bell Labs Parking', areaName: 'Bell Labs Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 320, areaPriority: 5 },
  // Zone 4 — Fab Labs Parking (Bike)
  { id: 'FLP-01', slotId: 'FLP-01', area: 'Fab Labs Parking', areaName: 'Fab Labs Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 280, areaPriority: 5 },
  { id: 'FLP-02', slotId: 'FLP-02', area: 'Fab Labs Parking', areaName: 'Fab Labs Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 290, areaPriority: 5 },
  // Zone 5 — Tech Park Ground Parking (Bike/Car)
  { id: 'TPG-01', slotId: 'TPG-01', area: 'Tech Park Ground Parking', areaName: 'Tech Park Ground Parking', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 100, areaPriority: 9 },
  { id: 'TPG-02', slotId: 'TPG-02', area: 'Tech Park Ground Parking', areaName: 'Tech Park Ground Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 110, areaPriority: 9 },
  { id: 'TPG-03', slotId: 'TPG-03', area: 'Tech Park Ground Parking', areaName: 'Tech Park Ground Parking', vehicleType: 'Car', status: 'occupied', distanceFromGate: 120, areaPriority: 9 },
  { id: 'TPG-04', slotId: 'TPG-04', area: 'Tech Park Ground Parking', areaName: 'Tech Park Ground Parking', vehicleType: 'Car', status: 'free', distanceFromGate: 130, areaPriority: 9 },
  // Zone 6 — Tech Park Avenue Parking 2 (Bike)
  { id: 'TPA2-01', slotId: 'TPA2-01', area: 'Tech Park Avenue Parking 2', areaName: 'Tech Park Avenue Parking 2', vehicleType: 'Bike', status: 'free', distanceFromGate: 180, areaPriority: 7 },
  { id: 'TPA2-02', slotId: 'TPA2-02', area: 'Tech Park Avenue Parking 2', areaName: 'Tech Park Avenue Parking 2', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 190, areaPriority: 7 },
  { id: 'TPA2-03', slotId: 'TPA2-03', area: 'Tech Park Avenue Parking 2', areaName: 'Tech Park Avenue Parking 2', vehicleType: 'Bike', status: 'free', distanceFromGate: 200, areaPriority: 7 },
  // Zone 7 — Tech Park Avenue Professor Parking (Car)
  { id: 'TPAP-01', slotId: 'TPAP-01', area: 'Tech Park Avenue Professor Parking', areaName: 'Tech Park Avenue Professor Parking', vehicleType: 'Car', status: 'occupied', distanceFromGate: 140, areaPriority: 7 },
  { id: 'TPAP-02', slotId: 'TPAP-02', area: 'Tech Park Avenue Professor Parking', areaName: 'Tech Park Avenue Professor Parking', vehicleType: 'Car', status: 'free', distanceFromGate: 150, areaPriority: 7 },
  // Zone 8 — Medical College Parking (Car/Bike)
  { id: 'MCP-01', slotId: 'MCP-01', area: 'Medical College Parking', areaName: 'Medical College Parking', vehicleType: 'Car', status: 'free', distanceFromGate: 400, areaPriority: 3 },
  { id: 'MCP-02', slotId: 'MCP-02', area: 'Medical College Parking', areaName: 'Medical College Parking', vehicleType: 'Bike', status: 'free', distanceFromGate: 410, areaPriority: 3 },
  { id: 'MCP-03', slotId: 'MCP-03', area: 'Medical College Parking', areaName: 'Medical College Parking', vehicleType: 'Car', status: 'occupied', distanceFromGate: 420, areaPriority: 3 },
];

// --- Queries (backend-persisted) ---

/**
 * Fetch all queries from the backend.
 * Falls back to [] if backend is offline so the page still renders.
 */
export async function getQueries() {
  const res = await fetch(getBackendApiUrl('/queries'));
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Failed to load queries (${res.status}).`);
  }
  return res.json();
}

/**
 * Submit a new query to the backend.
 * @param {{ title: string, description: string, priority: string }} data
 */
export async function createQuery(data) {
  const res = await fetch(getBackendApiUrl('/queries'), {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message ?? `Failed to submit query (${res.status}).`);
  return body;
}

/**
 * Update the status of a query (staff / admin only).
 * @param {string} id
 * @param {string} status
 * @param {string} callerRole
 */
export async function updateQueryStatus(id, status, callerRole) {
  const res = await fetch(getBackendApiUrl(`/queries/${id}`), {
    method:  'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ status, role: callerRole }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message ?? `Failed to update query (${res.status}).`);
  return body;
}

// --- Teams (backend-persisted) ---

/** Fetch all open teams from the backend. */
export async function getTeams() {
  const res = await fetch(getBackendApiUrl('/teams'));
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Failed to load teams (${res.status}).`);
  }
  return res.json();
}

/** Fetch all students for team matching from the backend. */
export async function getTeamStudents() {
  const res = await fetch(getBackendApiUrl('/teams/students'));
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Failed to load students (${res.status}).`);
  }
  return res.json();
}

const ADMIN_OR_STAFF = ['staff', 'admin'];

// --- Announcements ---

export function getAnnouncements() {
  return delay([...announcements]);
}

export function createAnnouncement(data) {
  const title = typeof data?.title === 'string' ? data.title.trim() : '';
  const description = typeof data?.description === 'string' ? data.description.trim() : '';
  if (!title) throw new Error('Announcement title cannot be empty.');
  if (!description) throw new Error('Announcement content cannot be empty.');
  const id = Math.max(0, ...announcements.map((a) => a.id)) + 1;
  const date = new Date().toISOString();
  const newAnnouncement = { id, ...data, title, description, date };
  announcements = [...announcements, newAnnouncement];
  return delay(newAnnouncement);
}

export function deleteAnnouncement(id, callerRole) {
  if (!ADMIN_OR_STAFF.includes(callerRole)) {
    throw new Error('Only campus staff or admin can delete announcements.');
  }
  const index = announcements.findIndex((a) => a.id === id);
  if (index === -1) return delay(null);
  const removed = announcements[index];
  announcements = announcements.filter((a) => a.id !== id);
  return delay(removed);
}

// --- Parking ---

export function getParkingStatus() {
  return delay([...parkingSlots]);
}

const VALID_PARKING_STATUSES = ['free', 'occupied'];

export function updateParkingSlot(id, status, callerRole) {
  if (!ADMIN_OR_STAFF.includes(callerRole)) {
    throw new Error('Only campus staff or admin can update parking slot status.');
  }
  const normalizedStatus = status?.toLowerCase?.();
  if (!VALID_PARKING_STATUSES.includes(normalizedStatus)) {
    throw new Error("Parking status must be 'free' or 'occupied'.");
  }
  const now = Date.now();
  const last = parkingLastUpdate[id];
  if (last != null && now - last < PARKING_UPDATE_COOLDOWN_MS) {
    throw new Error('Please wait a few seconds before updating this slot again.');
  }
  const index = parkingSlots.findIndex((s) => s.id === id);
  if (index === -1) return delay(null);
  parkingSlots = parkingSlots.map((s) => (s.id === id ? { ...s, status: normalizedStatus } : s));
  parkingLastUpdate[id] = now;
  const occupied = parkingSlots.filter((s) => s.status === 'occupied').length;
  const total = parkingSlots.length;
  if (total > 0) {
    pushOccupancy((occupied / total) * 100);
    const pred = predictNextAvailability();
    if (pred != null) addPredictionLog('prediction', `Next hour parking availability: ${pred}%`);
  }
  return delay(parkingSlots[index]);
}
