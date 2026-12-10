import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface StaffTokenPayload {
  userId: string;
  email: string;
  name: string;
  role: 'admin' | 'sales_rep';
}

declare global {
  namespace Express {
    interface Request {
      staff?: StaffTokenPayload;
    }
  }
}

export function signStaffToken(payload: StaffTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: '12h' });
}

export function requireStaffAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Authentication token required.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as StaffTokenPayload;
    if (!['admin', 'sales_rep'].includes(decoded.role)) {
      res.status(403).json({ error: 'Insufficient staff permissions.' });
      return;
    }
    req.staff = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}
