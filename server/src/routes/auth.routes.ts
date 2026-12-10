import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireStaffAuth, signStaffToken } from '../middleware/auth.js';
import { rateLimitPublic, validateBody } from '../middleware/validate.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

authRouter.post('/login', rateLimitPublic(20, 60_000), validateBody(loginSchema), async (req, res) => {
  try {
    const db = getDb();
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const user = await db.queryOne<{
      id: string;
      email: string;
      full_name: string;
      password_hash: string;
      role: string;
    }>('SELECT id, email, full_name, password_hash, role FROM users WHERE email = $1', [
      email.trim().toLowerCase(),
    ]);

    if (!user || !['admin', 'sales_rep'].includes(user.role)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signStaffToken({
      userId: user.id,
      email: user.email,
      name: user.full_name,
      role: user.role as 'admin' | 'sales_rep',
    });

    res.json({
      token,
      user: {
        email: user.email,
        name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('[auth/login]', err);
    res.status(500).json({ error: 'Authentication service error.' });
  }
});

authRouter.get('/me', requireStaffAuth, (req, res) => {
  res.json({ user: req.staff });
});
