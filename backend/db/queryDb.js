/**
 * JSON-backed query store.
 * Persists to db/queries.json so data survives server restarts.
 * Follows the same pattern as facultyDb.js.
 */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'queries.json');

const VALID_STATUSES  = ['Open', 'In Progress', 'Resolved'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High'];

/** Load queries from disk; return [] if file is missing or corrupt. */
function load() {
  if (!existsSync(DB_PATH)) return [];
  try {
    return JSON.parse(readFileSync(DB_PATH, 'utf8'));
  } catch {
    return [];
  }
}

/** Persist the in-memory list back to disk. */
function save(queries) {
  writeFileSync(DB_PATH, JSON.stringify(queries, null, 2), 'utf8');
}

/** Return a shallow copy of all queries, newest-first. */
export function getAllQueries() {
  const queries = load();
  return [...queries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/** Return one query by id, or null. */
export function getQueryById(id) {
  return load().find((q) => q.id === id) ?? null;
}

/**
 * Create and persist a new query.
 * @param {{ title: string, description: string, priority?: string }} data
 * @returns {object} The created query.
 */
export function createQuery(data) {
  const title       = typeof data?.title === 'string'       ? data.title.trim()       : '';
  const description = typeof data?.description === 'string' ? data.description.trim() : '';
  const priority    = VALID_PRIORITIES.includes(data?.priority) ? data.priority : 'Low';

  if (!title)       throw Object.assign(new Error('Query title is required.'),       { status: 400 });
  if (!description) throw Object.assign(new Error('Query description is required.'), { status: 400 });

  const queries = load();
  const query = {
    id:          uuidv4(),
    title,
    description,
    priority,
    status:      'Open',
    createdAt:   new Date().toISOString(),
  };
  queries.push(query);
  save(queries);
  return query;
}

/**
 * Update status of an existing query.
 * @param {string} id
 * @param {string} status  — must be one of VALID_STATUSES
 * @returns {object|null}  Updated query or null if not found.
 */
export function updateQueryStatus(id, status) {
  if (!VALID_STATUSES.includes(status)) {
    throw Object.assign(
      new Error(`Status must be one of: ${VALID_STATUSES.join(', ')}`),
      { status: 400 }
    );
  }
  const queries = load();
  const index = queries.findIndex((q) => q.id === id);
  if (index === -1) return null;
  queries[index] = { ...queries[index], status };
  save(queries);
  return queries[index];
}
