import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import db from '../db.js';
import { combinedScore } from '../services/similarity.js';
import { z } from 'zod';

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false
});

const ChatSchema = z.object({
  message: z.string().trim().min(1).max(200)
});

router.post('/', chatLimiter, async (req, res) => {
  const start = Date.now();
  const parsed = ChatSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'message inválido', issues: parsed.error.issues });
  }
  const { message } = parsed.data;

  const work = () => {
    const intents = db.prepare('SELECT id, pregunta, respuesta FROM intents').all();

    const withScores = intents.map(it => ({
      ...it,
      score: combinedScore(message, it.pregunta)
    })).sort((a, b) => b.score - a.score);

    const seen = new Set();
    const unique = withScores.filter(it => {
      const key = it.pregunta.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const best = unique[0];
    const suggestions = unique.slice(0, 3).map(s => ({
      id: s.id,
      pregunta: s.pregunta,
      score: Number(s.score.toFixed(3))
    }));

    const threshold = 0.38; 
    const elapsed = Date.now() - start;

    if (best && best.score >= threshold) {
      return { ok: true, intentId: best.id, answer: best.respuesta, latency_ms: elapsed, understood: true, suggestions };
    }
    return { ok: true, understood: false, answer: 'No comprendí tu consulta. ¿Quizás quisiste decir una de estas?', suggestions, latency_ms: elapsed };
  };

  const timeoutMs = 4500; // SLA < 5s
  try {
    const result = await Promise.race([
      Promise.resolve().then(work),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs))
    ]);
    return res.json(result);
  } catch (e) {
    if (e.message === 'timeout') {
      return res.status(504).json({ ok: false, error: 'timeout', message: 'La respuesta tardó más de 4.5s. Inténtalo de nuevo.' });
    }
    return res.status(500).json({ ok: false, error: 'unexpected', message: 'Error inesperado' });
  }
});

export default router;
