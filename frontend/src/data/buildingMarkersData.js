/**
 * Building marker data for campus map (Mapples view).
 * Coordinates approximate to SRM KTR campus.
 */
export const buildingMarkers = [
  { id: "main-block", name: "Main Block", position: [12.8232, 80.0442], description: "Central academic block. Hosts departments, classrooms, and faculty offices.", floors: "G+3", highlights: "Classrooms, Admin" },
  { id: "hi-tech-block", name: "Hi-Tech Block", position: [12.8238, 80.0448], description: "IT and computing labs, smart classrooms, and tech-enabled learning spaces.", floors: "G+4", highlights: "Labs, CS/IT" },
  { id: "crc-block", name: "CRC Block", position: [12.8242, 80.0440], description: "Conference and research center. Seminar halls and research facilities.", floors: "G+3", highlights: "Seminars, Research" },
  { id: "library", name: "Library", position: [12.8228, 80.0438], description: "Central library with reading halls, digital section, and study areas.", floors: "G+2", highlights: "Books, Study" },
  { id: "university-building", name: "University Building", position: [12.8230, 80.0452], description: "University administrative and academic wing. Exam halls and offices.", floors: "G+4", highlights: "Admin, Exams" },
  { id: "tech-park", name: "Tech Park", position: [12.8240, 80.0450], description: "Technology park. Innovation labs and industry collaboration spaces.", floors: "G+3", highlights: "Innovation, Labs" },
  { id: "bio-tech", name: "Bio Tech", position: [12.8235, 80.0455], description: "Biotechnology and life sciences block. Labs and research facilities.", floors: "G+3", highlights: "Biotech, Labs" },
  { id: "mba-block", name: "MBA Block", position: [12.8225, 80.0445], description: "Faculty of Management. MBA classrooms and business labs.", floors: "G+3", highlights: "Management" },
  { id: "auditorium", name: "Auditorium", position: [12.8222, 80.0440], description: "Main auditorium for events, convocations, and large gatherings.", floors: "G+1", highlights: "Events" },
  { id: "canteen-block", name: "Canteen Block", position: [12.8236, 80.0435], description: "Campus food court and canteen. Multiple dining options.", floors: "G+1", highlights: "Food, Dining" },
  { id: "hostels", name: "Hostels", position: [12.8218, 80.0448], description: "Student hostels. Residential blocks with common facilities.", floors: "Multiple", highlights: "Residential" },
];

export const SRM_KTR_CENTER = [12.8230, 80.0444];

export default buildingMarkers;
