/**
 * Role-based dashboard configuration.
 * Maps roles to KPIs and modules for dashboard display.
 *
 * Student: parking, announcements, team suggestions (Form Teams) + Raise Query.
 * Teaching staff: queries from students, announcements management + Analytics.
 * Campus staff: system health (widget), parking control, analytics + Manage Queries.
 */

export default {
  student: {
    kpis: [
      { id: 'totalQueriesRaised', label: 'Total Queries Raised' },
      { id: 'openQueries', label: 'Open Queries' },
      { id: 'parkingAvailability', label: 'Parking Availability' },
      { id: 'teamMatches', label: 'Team Matches' },
    ],
    modules: [
      { title: 'Raise Query', description: 'Submit queries and get support from campus staff', icon: '❓', route: '/raise-query' },
      { title: 'Form Teams', description: 'Create and manage project teams', icon: '👥', route: '/form-teams' },
      { title: 'View Announcements', description: 'Campus-wide notices and bulletins', icon: '📢', route: '/announcements' },
      { title: 'Parking', description: 'View campus parking availability', icon: '🚗', route: '/parking' },
    ],
  },
  teachingStaff: {
    kpis: [
      { id: 'queriesToReview', label: 'Queries to Review' },
      { id: 'announcementsPosted', label: 'Announcements Posted' },
      { id: 'activeStudents', label: 'Active Students' },
      { id: 'recentActivityCount', label: 'Recent Activity Count' },
    ],
    modules: [
      { title: 'View Queries', description: 'View and respond to student queries', icon: '❓', route: '/raise-query' },
      { title: 'Post Announcement', description: 'Publish academic and club announcements', icon: '📢', route: '/announcements' },
      { title: 'View Analytics', description: 'Visual and statistical insights', icon: '📊', route: '/analytics' },
    ],
  },
  campusStaff: {
    kpis: [
      { id: 'parkingSlotsManaged', label: 'Parking Slots Managed' },
      { id: 'openCampusIssues', label: 'Open Campus Issues' },
      { id: 'resolvedToday', label: 'Resolved Today' },
      { id: 'systemAlerts', label: 'System Alerts' },
    ],
    modules: [
      { title: 'Manage Parking', description: 'Update parking slot availability', icon: '🚗', route: '/parking' },
      { title: 'Manage Queries', description: 'Update query status and resolve issues', icon: '❓', route: '/raise-query' },
      { title: 'View Analytics', description: 'Visual and statistical insights', icon: '📊', route: '/analytics' },
    ],
  },
};
