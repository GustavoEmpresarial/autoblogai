import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { logEvents } from '../utils/events';

const router = Router();

router.get('/', authMiddleware, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  // @ts-ignore - flushHeaders exists in express
  res.flushHeaders();

  const onLog = (data: any) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  logEvents.on('log', onLog);

  req.on('close', () => {
    logEvents.off('log', onLog);
  });
});

export default router;
