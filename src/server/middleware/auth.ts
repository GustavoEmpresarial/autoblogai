import { Request, Response, NextFunction } from 'express';
import db from '../db';

export const hasValidAdminCookie = (req: Request) => {
  const adminTokenSecret = process.env.ADMIN_TOKEN_SECRET?.trim() || '';
  const token = req.signedCookies?.admin_token;
  return token === 'authenticated';
};

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const adminPassword = process.env.ADMIN_PASSWORD?.trim() || '';
  const adminTokenSecret = process.env.ADMIN_TOKEN_SECRET?.trim() || '';
  const authConfigured = Boolean(adminPassword && adminTokenSecret);

  if (!authConfigured) {
    return res.status(503).json({ success: false, error: 'Autenticação admin não configurada no servidor' });
  }

  if (!hasValidAdminCookie(req)) {
    return res.status(401).json({ success: false, error: 'Não autorizado' });
  }
  next();
};

export const getAuthConfig = () => {
  const adminPassword = process.env.ADMIN_PASSWORD?.trim() || '';
  const adminTokenSecret = process.env.ADMIN_TOKEN_SECRET?.trim() || '';
  const authConfigured = Boolean(adminPassword && adminTokenSecret);
  
  return {
    adminPassword,
    adminTokenSecret,
    authConfigured
  };
};
