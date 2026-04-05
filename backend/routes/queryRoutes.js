import { Router } from 'express';
import { getAllQueries, getQueryById, createQuery, updateQueryStatus } from '../db/queryDb.js';

const router = Router();

/** GET /api/queries — return all queries, newest first */
router.get('/', (req, res, next) => {
  try {
    res.json(getAllQueries());
  } catch (err) {
    next(err);
  }
});

/** GET /api/queries/:id — return a single query */
router.get('/:id', (req, res, next) => {
  try {
    const query = getQueryById(req.params.id);
    if (!query) return res.status(404).json({ success: false, message: 'Query not found.' });
    res.json(query);
  } catch (err) {
    next(err);
  }
});

/** POST /api/queries — create a new query */
router.post('/', (req, res, next) => {
  try {
    const query = createQuery(req.body);
    res.status(201).json(query);
  } catch (err) {
    next(err);
  }
});

/** PATCH /api/queries/:id — update status */
router.patch('/:id', (req, res, next) => {
  try {
    const { status, role } = req.body;

    if (!['staff', 'admin'].includes(role)) {
      return res.status(403).json({ success: false, message: 'Only campus staff or admin can update query status.' });
    }

    const updated = updateQueryStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ success: false, message: 'Query not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
