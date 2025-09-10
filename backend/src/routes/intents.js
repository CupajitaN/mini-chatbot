import { Router } from 'express';
import db from '../db.js';
import { optionalJwt } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT id, pregunta, respuesta, tags FROM intents ORDER BY id').all();
  res.json(rows);
});

const IntentSchema = z.object({
  pregunta: z.string().min(1).max(255),
  respuesta: z.string().min(1).max(2000),
  tags: z.string().max(255).optional().nullable()
});

router.post('/', optionalJwt, (req, res) => {
  const parsed = IntentSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'payload inválido', issues: parsed.error.issues });
  }

  const { pregunta, respuesta, tags } = parsed.data;

  const exists = db.prepare(
    'SELECT id FROM intents WHERE lower(pregunta)=lower(?) LIMIT 1'
  ).get(pregunta);
  if (exists) {
    return res.status(409).json({ error: 'ya existe una intención con esa pregunta' });
  }

  const stmt = db.prepare('INSERT INTO intents (pregunta, respuesta, tags) VALUES (?, ?, ?)');
  const info = stmt.run(pregunta, respuesta, tags || null);
  return res.status(201).json({ id: info.lastInsertRowid, pregunta, respuesta, tags: tags || null });
});

export default router;
