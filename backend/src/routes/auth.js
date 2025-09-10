import { Router } from 'express';
import { signDemoToken } from '../middleware/auth.js';

const router = Router();

router.post('/token', (req, res) => {
  const { username, password } = req.body || {};
  if (process.env.ENABLE_AUTH !== 'true') {
    return res.status(400).json({ error: 'auth deshabilitada (ENABLE_AUTH != true)' });
  }
  const u = process.env.ADMIN_USER || 'admin';
  const p = process.env.ADMIN_PASS || 'admin123';
  if (username === u && password === p) {
    const token = signDemoToken(username);
    return res.json({ token });
  }
  return res.status(401).json({ error: 'credenciales inválidas' });
});

export default router;
