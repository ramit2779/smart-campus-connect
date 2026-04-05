import { Router } from 'express';
import { getAllTeams, getAllTeamStudents } from '../db/teamsDb.js';

const router = Router();

/** GET /api/teams — return all open teams */
router.get('/', (req, res, next) => {
  try {
    res.json(getAllTeams());
  } catch (err) {
    next(err);
  }
});

/** GET /api/teams/students — return all students for team matching */
router.get('/students', (req, res, next) => {
  try {
    res.json(getAllTeamStudents());
  } catch (err) {
    next(err);
  }
});

export default router;
