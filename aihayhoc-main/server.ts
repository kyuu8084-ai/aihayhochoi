import path from 'node:path';
import express from 'express';
import { app } from './src/app.ts';

const PORT = Number(process.env['PORT'] || 3000);

async function startServer() {
  if (process.env['NODE_ENV'] === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OnThi247 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
