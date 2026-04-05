/**
 * Announcement categories and initial mock announcements (frontend-only).
 * Role-based creation: Teaching Staff → Academic, Club; Campus Staff → Maintenance only.
 */
export const CATEGORIES = {
  CLUB: 'Club Announcements',
  ACADEMIC: 'Academic Announcements',
  MAINTENANCE: 'Maintenance / General Notices',
};

export const ALL_CATEGORIES = [CATEGORIES.CLUB, CATEGORIES.ACADEMIC, CATEGORIES.MAINTENANCE];

export const initialAnnouncements = [
  { id: 1, title: 'Tech Club Meetup – React Workshop', description: 'Join us this Friday for a hands-on React workshop. Bring your laptop. Venue: Lab Block 3.', category: 'Club Announcements', postedByRole: 'teaching-staff', postedBy: 'Teaching Staff', date: '2025-02-08T10:00:00' },
  { id: 2, title: 'Mid-Semester Exam Schedule Released', description: 'The mid-semester examination schedule for all departments is now available on the student portal. Please check your slot and venue.', category: 'Academic Announcements', postedByRole: 'teaching-staff', postedBy: 'Teaching Staff', date: '2025-02-07T14:30:00' },
  { id: 3, title: 'Library HVAC Maintenance', description: 'Library air-conditioning maintenance is scheduled for 12–14 Feb. Library will remain open with limited cooling. Apologies for the inconvenience.', category: 'Maintenance / General Notices', postedByRole: 'staff', postedBy: 'Campus Staff', date: '2025-02-06T09:00:00' },
  { id: 4, title: 'Cultural Fest Registrations Open', description: 'Registrations for Cultural Fest events (dance, music, drama) are now open. Last date: 15 Feb. Contact your club coordinators.', category: 'Club Announcements', postedByRole: 'teaching-staff', postedBy: 'Teaching Staff', date: '2025-02-05T11:00:00' },
  { id: 5, title: 'Water Supply Interruption – Hostel Block A', description: 'Water supply to Hostel Block A will be interrupted on 10 Feb, 6 AM–12 PM, for pipeline repair. Please store water in advance.', category: 'Maintenance / General Notices', postedByRole: 'staff', postedBy: 'Campus Staff', date: '2025-02-04T08:00:00' },
];
