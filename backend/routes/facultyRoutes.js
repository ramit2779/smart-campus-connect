import express from 'express';
import { queryFaculty, getFilterIndex, getFacultyById } from '../db/facultyDb.js';

const router = express.Router();

/**
 * GET /api/faculty
 * Query params: campus, college, department, faculty_type, designation, search, page, limit
 * Returns: { data, total, page, pages, filters }
 */
router.get('/', (req, res) => {
  const { campus, college, department, faculty_type, designation, search } = req.query;
  const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const result = queryFaculty({ campus, college, department, faculty_type, designation, search, page, limit });
  res.json(result);
});

/** GET /api/faculty/filters — distinct dropdown values */
router.get('/filters', (req, res) => {
  res.json(getFilterIndex());
});

/** GET /api/faculty/:id */
router.get('/:id', (req, res) => {
  const member = getFacultyById(parseInt(req.params.id, 10));
  if (!member) return res.status(404).json({ message: 'Faculty member not found.' });
  res.json(member);
});

export default router;
