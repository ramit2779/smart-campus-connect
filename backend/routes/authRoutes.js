import { Router } from 'express';
import users from '../data/users.js';
import { comparePassword } from '../utils/hash.js';
import { generateToken } from '../utils/token.js';

const router = Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user || !comparePassword(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });
  return res.json({ token });
});

export default router;
