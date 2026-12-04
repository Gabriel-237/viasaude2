import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import historyRouter from './routes/history.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  // Cabeçalhos de segurança + CSP restritiva (só o que o dashboard realmente usa).
  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:'],
        'connect-src': ["'self'", 'https://apidadosabertos.saude.gov.br', 'https://cdn.jsdelivr.net'],
        'object-src': ["'none'"],
        'frame-ancestors': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'upgrade-insecure-requests': null
      }
    }
  }));

  // CORS: apenas origens autorizadas. Requisições same-origin não precisam dele.
  app.use('/api', cors({
    origin: (origin, cb) => cb(null, !origin || config.allowedOrigins.includes(origin)),
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Accept'],
    maxAge: 600
  }));

  // Defesa extra contra CSRF: rejeita escrita vinda de outra origem.
  app.use('/api', (req, res, next) => {
    const origin = req.get('origin');
    if (!origin || req.method === 'GET') return next();
    let sameHost = false;
    try { sameHost = new URL(origin).host === req.get('host'); } catch { /* origem malformada */ }
    if (sameHost || config.allowedOrigins.includes(origin)) return next();
    return res.status(403).json({ error: 'Origem não autorizada.' });
  });

  app.use('/api', rateLimit({
    windowMs: 60_000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'Muitas requisições. Tente novamente em instantes.' }
  }));
  const writeLimiter = rateLimit({
    windowMs: 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'Limite de gravações atingido. Aguarde um minuto.' }
  });

  app.use(express.json({ limit: '20kb', type: 'application/json' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/history', (req, res, next) => (req.method === 'GET' ? next() : writeLimiter(req, res, next)));
  app.use('/api/history', historyRouter);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

  // Front-end compilado (npm run build).
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false, maxAge: config.isProd ? '1h' : 0 }));
    app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
  }

  // Tratamento de erro: log sem dados sensíveis, resposta genérica ao cliente.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Requisição grande demais.' });
    console.error('[erro]', err.code || '', err.message);
    res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  });

  return app;
}
