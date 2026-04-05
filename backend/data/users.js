import { hashPassword } from '../utils/hash.js';

/** Seed password from env only; no hardcoded credentials. Set SEED_ADMIN_PASSWORD in .env for demo/admin login. */
const seedPassword = process.env.SEED_ADMIN_PASSWORD || '';
const passwordHash = seedPassword ? hashPassword(seedPassword) : hashPassword('__DISABLED_SET_SEED_ADMIN_PASSWORD__');
const users = [
  { id: 1, name: 'Jashanveer Mandhan', email: 'jm5794@srmist.edu.in', password: passwordHash, role: 'admin' },
  { id: 2, name: 'Ramit', email: 'rs7887@srmist.edu.in', password: passwordHash, role: 'admin' }
];

export default users;
