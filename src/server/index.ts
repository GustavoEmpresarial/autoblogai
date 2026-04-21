import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { scheduler } from './services/scheduler';
import { getAuthConfig } from './middleware/auth';

// Start Background Services
scheduler.start();

const app = express();
const { adminTokenSecret } = getAuthConfig();
const PORT = process.env.PORT || 5001;

app.use(express.json());
app.use(cookieParser(adminTokenSecret || undefined));

// ── Global Logger Middleware ────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const date = new Date().toISOString();
    console.log(`[${date}] ${req.method} ${req.path} -> ${res.statusCode} (${duration}ms)`);
    
    if (req.method !== 'GET' && req.body && Object.keys(req.body).length > 0) {
      const logBody = { ...req.body };
      if (logBody.password) logBody.password = '***';
      if (logBody.apiKey) logBody.apiKey = logBody.apiKey.substring(0, 4) + '...';
      console.log(`  📦 Payload: ${JSON.stringify(logBody)}`);
    }
  });
  next();
});

// ── Routers ──────────────────────────────────────────────────
import authRouter from './routes/auth';
import postsRouter from './routes/posts';
import adminRouter from './routes/admin';
import providersRouter from './routes/providers';
import agentsRouter from './routes/agents';
import feedsRouter from './routes/feeds';
import adsRouter from './routes/ads';
import searchRouter from './routes/search';
import notebookRouter from './routes/notebook';
import generatorRouter from './routes/generator';
import streamRouter from './routes/stream';

app.use('/api/auth', authRouter);
app.use('/api/posts', postsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admin/providers', providersRouter);
app.use('/api/admin/agents', agentsRouter);
app.use('/api/admin/feeds', feedsRouter);
app.use('/api/admin/ads', adsRouter);
app.use('/api/admin/search', searchRouter);
app.use('/api/admin/notes', notebookRouter); // Keeping consistent with frontend
app.use('/api/admin/notebook', notebookRouter); // Fallback
app.use('/api/generate', generatorRouter);
app.use('/api/admin/stream', streamRouter);

// Serve frontend static files
const clientDistPath = path.join(process.cwd(), 'dist', 'client');
app.use(express.static(clientDistPath));

// Fallback to index.html for SPA routing
app.get(/^(?!\/api).+/, (req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[Server] Nexus Prime running at http://localhost:${PORT}`);
});
