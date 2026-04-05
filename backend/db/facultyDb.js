/**
 * JSON-backed faculty data engine.
 * Provides indexed filter+search+pagination — no external DB required.
 * Replace faculty.json with real export from SRM admin portal when available.
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(__dirname, 'faculty.json'), 'utf8');

/** In-memory store — loaded once on startup */
const ALL_FACULTY = JSON.parse(raw);

/** Pre-built filter index for O(1) distinct-value lookups */
const INDEX = {
  campuses:     [...new Set(ALL_FACULTY.map(f => f.campus))].sort(),
  colleges:     [...new Set(ALL_FACULTY.map(f => f.college))].sort(),
  departments:  [...new Set(ALL_FACULTY.map(f => f.department))].sort(),
  faculty_types:[...new Set(ALL_FACULTY.map(f => f.faculty_type))].sort(),
  designations: [...new Set(ALL_FACULTY.map(f => f.designation))].sort(),
};

/**
 * Query faculty with optional filters, search, and pagination.
 * @param {object} params
 * @param {string} [params.campus]
 * @param {string} [params.college]
 * @param {string} [params.department]
 * @param {string} [params.faculty_type]
 * @param {string} [params.designation]
 * @param {string} [params.search]       — fuzzy match on name/email/specialization
 * @param {number} [params.page=1]
 * @param {number} [params.limit=20]
 * @returns {{ data: object[], total: number, page: number, pages: number, filters: object }}
 */
export function queryFaculty({ campus, college, department, faculty_type, designation, search, page = 1, limit = 20 } = {}) {
  let results = ALL_FACULTY;

  if (campus)       results = results.filter(f => f.campus === campus);
  if (college)      results = results.filter(f => f.college === college);
  if (department)   results = results.filter(f => f.department === department);
  if (faculty_type) results = results.filter(f => f.faculty_type === faculty_type);
  if (designation)  results = results.filter(f => f.designation === designation);

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(f =>
      f.name.toLowerCase().includes(q) ||
      f.email.toLowerCase().includes(q) ||
      (f.specialization || '').toLowerCase().includes(q) ||
      f.department.toLowerCase().includes(q)
    );
  }

  const total = results.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), pages);
  const offset = (safePage - 1) * limit;
  const data = results.slice(offset, offset + limit);

  return { data, total, page: safePage, pages, filters: INDEX };
}

/** Return all distinct filter values (for populating dropdowns) */
export function getFilterIndex() {
  return INDEX;
}

/** Direct ID lookup */
export function getFacultyById(id) {
  return ALL_FACULTY.find(f => f.id === id) ?? null;
}
