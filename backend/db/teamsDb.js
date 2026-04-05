import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEAMS_PATH   = join(__dirname, 'teams.json');
const STUDENTS_PATH = join(__dirname, 'teamStudents.json');

function loadFile(path) {
  if (!existsSync(path)) return [];
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return [];
  }
}

export function getAllTeams() {
  return loadFile(TEAMS_PATH);
}

export function getAllTeamStudents() {
  return loadFile(STUDENTS_PATH);
}
