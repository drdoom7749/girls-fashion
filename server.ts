import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handlePurchasesApi } from './server/purchasesApi.ts';
import { handleCompareApi } from './server/compareApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Delegate all /api/* routes to shared handlers (also used by Netlify Functions)
  app.all('/api/*', async (req: Request, res: Response) => {
    if (req.path === '/api/compare' || req.path === '/api/compare/') {
      const result = await handleCompareApi({
        method: req.method,
        body: req.body,
      });
      res.status(result.status).json(result.data);
      return;
    }

    const result = await handlePurchasesApi({
      method: req.method,
      pathname: req.path,
      authHeader: req.headers.authorization,
      body: req.body,
    });
    res.status(result.status).json(result.data);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const supaConfigured = Boolean((process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim());
    console.log(
      `[glamora] Server running on http://0.0.0.0:${PORT} (mode=${IS_PROD ? 'prod' : 'dev'}, supabaseConfigured=${supaConfigured})`,
    );
  });
}

void startServer();
