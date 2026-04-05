/**
 * Real-time event simulation engine.
 * Uses service layer and triggers notification/activity callbacks.
 */

import { createQuery, getParkingStatus, updateParkingSlot, createAnnouncement } from './api';
import { logAction } from '../system/auditLog';

const INTERVAL_MS = 15000;

const QUERY_TITLES = [
  'Library access hours',
  'Wi-Fi connectivity issue',
  'Lab equipment request',
  'Canteen feedback',
  'Hostel maintenance',
];

const QUERY_DESCRIPTIONS = [
  'Requesting extended hours for exam preparation.',
  'Unable to connect in Block A. Please look into it.',
  'Need additional equipment for the upcoming project.',
  'Suggestions for improving meal variety.',
  'Water supply issue in the common area.',
];

const ANNOUNCE_TITLES = [
  'Campus maintenance notice',
  'Event registration reminder',
  'Facility update',
  'Schedule change',
  'General notice',
];

const ANNOUNCE_DESCRIPTIONS = [
  'Scheduled maintenance will take place this weekend. Apologies for any inconvenience.',
  'Last date for registration is approaching. Please complete your submissions.',
  'New facilities are now available for use. Check the portal for details.',
  'Please note the updated schedule on the notice board.',
  'All students are requested to follow the updated guidelines.',
];

const CATEGORIES = [
  'Maintenance / General Notices',
  'Club Announcements',
  'Academic Announcements',
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Starts the event simulation engine. Runs every 15 seconds.
 * @param {{ addNotification?: (title: string, message: string, type?: string) => void, addActivity?: (title: string, description: string, type: string) => void }} callbacks - From NotificationContext and ActivityContext
 * @returns {() => void} Cleanup function to stop the engine (clear interval)
 */
export function startEventEngine(callbacks = {}) {
  const { addNotification, addActivity } = callbacks;

  const id = setInterval(async () => {
    const choice = Math.floor(Math.random() * 3);

    try {
      if (choice === 0) {
        const title = pick(QUERY_TITLES);
        const description = pick(QUERY_DESCRIPTIONS);
        const newQuery = await createQuery({ title, description });
        logAction('event-engine', 'staff', 'query_submit', { queryId: newQuery?.id, title, source: 'simulated' });
        addNotification?.('New Query', `${title}: ${description.slice(0, 50)}…`, 'query');
        addActivity?.('Query (simulated)', title, 'query');
      } else if (choice === 1) {
        const slots = await getParkingStatus();
        if (slots.length > 0) {
          const slot = pick(slots);
          const newStatus = slot.status === 'free' ? 'occupied' : 'free';
          const updated = await updateParkingSlot(slot.id, newStatus, 'staff');
          if (updated) logAction('event-engine', 'staff', 'parking_change', { slotId: slot.id, newStatus, source: 'simulated' });
          const slotLabel = slot.slotId || slot.id;
          addNotification?.('Parking Update', `Slot ${slotLabel} is now ${newStatus}.`, 'parking');
          addActivity?.('Parking (simulated)', `Slot ${slotLabel} → ${newStatus}`, 'parking');
        }
      } else {
        const title = pick(ANNOUNCE_TITLES);
        const description = pick(ANNOUNCE_DESCRIPTIONS);
        const category = pick(CATEGORIES);
        await createAnnouncement({
          title,
          description,
          category,
          postedByRole: 'staff',
          postedBy: 'Campus Staff',
        });
        addNotification?.('New Announcement', title, 'announcement');
        addActivity?.('Announcement (simulated)', title, 'announcement');
      }
    } catch {
      // Throttle, validation, or api errors: skip this tick without breaking the interval
    }
  }, INTERVAL_MS);

  return () => clearInterval(id);
}
