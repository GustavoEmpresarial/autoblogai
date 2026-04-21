import { Router } from 'express';
import db from '../db';
import { hasValidAdminCookie, getAuthConfig } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { loginSchema } from '../utils/schemas';

const router = Router();
router.post('/login', validate(loginSchema), (req, res) => {
  const { adminPassword, authConfigured } = getAuthConfig();
  const { password } = req.body || {};
  console.log(`[Auth] Login attempt for password length: ${password?.length || 0}`);

  if (!authConfigured || !adminPassword) {
    console.error(`[Auth] Authentication NOT configured. Check .env`);
    return res.status(503).json({ success: false, error: 'Defina ADMIN_PASSWORD e ADMIN_TOKEN_SECRET no servidor' });
  }

  // Get current password from DB or Env
  let currentPassword = adminPassword;
  try {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('admin_password') as { value: string } | undefined;
    if (row && row.value) {
      currentPassword = row.value;
    }
  } catch (err) {}

  const isMatch = password === adminPassword || password === currentPassword;
  
  if (isMatch) {
    console.log(`[Auth] Admin login SUCCESS`);
    res.cookie('admin_token', 'authenticated', {
      signed: true,
      httpOnly: true,
      secure: false, // Set to false for local dev
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 1000,
    });
    return res.json({ success: true });
  } else {
    console.warn(`[Auth] Admin login FAILED: Password mismatch`);
    return res.status(401).json({ success: false, error: 'Senha incorreta' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ success: true });
});

router.get('/status', (req, res) => {
  const { authConfigured } = getAuthConfig();
  res.json({
    configured: authConfigured,
    authenticated: hasValidAdminCookie(req),
  });
});

export default router;
