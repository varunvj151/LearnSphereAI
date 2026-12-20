import express from 'express';
import { TUTOR_MODES, tutor, validateTutorRequest } from './tutor.js';

export function createRateLimiter({ maxRequests = 30, windowMs = 60_000 } = {}) {
  const hits = new Map();
  return function rateLimit(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'local';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now - record.start >= windowMs) {
      hits.set(key, { count: 1, start: now });
      return next();
    }
    if (record.count >= maxRequests) {
      const retryAfterSec = Math.ceil((windowMs - (now - record.start)) / 1000);
      res.setHeader?.('Retry-After', String(retryAfterSec));
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait before asking again.' });
    }
    record.count += 1;
    return next();
  };
}

export function createApp({ env = process.env, fetcher = fetch, rateLimitOpts } = {}) {
  const app = express();
  app.use(express.json({ limit: '24kb' }));

  const tutorLimiter = createRateLimiter(rateLimitOpts);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      mode: env.GEMINI_API_KEY && env.GEMINI_MODEL ? 'live' : 'demo',
      modes: Object.values(TUTOR_MODES).map(({ id, label }) => ({ id, label })),
    });
  });

  app.post('/api/tutor', tutorLimiter, async (req, res) => {
    const validation = validateTutorRequest(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }
    try {
      const result = await tutor(req.body, env, fetcher);
      console.info(
        `[tutor] mode=${result.mode} demo=${result.demo} lesson=${req.body.lessonId || 'n/a'} component=${req.body.componentId || 'none'}`,
      );
      return res.json(result);
    } catch (e) {
      console.error(`[tutor:error] ${e?.message || 'Unknown error'}`);
      const isTimeout = e?.message === 'Provider timeout';
      return res
        .status(isTimeout ? 504 : 502)
        .json({ error: isTimeout ? 'The AI tutor timed out. Please retry.' : 'Tutor request failed.' });
    }
  });

  return app;
}

const isMain = process.argv[1]?.endsWith('server.js');
if (isMain) {
  const port = process.env.PORT || 8787;
  createApp().listen(port, '127.0.0.1', () => {
    console.info(`LearnSphere API listening on http://127.0.0.1:${port}`);
  });
}
