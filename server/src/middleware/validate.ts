import type { NextFunction, Request, Response } from 'express';
import { z, type ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }
    req.body = parsed.data;
    next();
  };
}

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimitPublic(maxRequests = 30, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const bucket = ipBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      ipBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  ageRange: z.string().max(40).optional(),
  gender: z.string().max(40).optional(),
  mobile: z.string().trim().min(8).max(24),
  email: z.string().trim().email().max(150),
  currentCity: z.string().trim().min(2).max(80),
  occupation: z.string().max(100).optional(),
  employmentType: z.string().max(80).optional(),
  annualIncomeRange: z.string().max(80).optional(),
  companyName: z.string().max(120).optional(),
  interestedProjectId: z.string().max(80).optional(),
  interestedProjectName: z.string().max(120).default('General Portfolio'),
  preferredLocation: z.string().max(80).default(''),
  configuration: z.string().max(120).default(''),
  budgetRange: z.string().max(80).default(''),
  purchasePurpose: z.string().max(120).default(''),
  purchaseTimeline: z.string().max(80).default(''),
  financingPreference: z.string().max(80).default(''),
  privacyConsent: z.literal(true),
  source: z.string().max(120).default('Web Enquiry Form'),
});

export const siteVisitSchema = z.object({
  projectId: z.string().max(80).default(''),
  projectName: z.string().min(2).max(120),
  visitorName: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(8).max(24),
  email: z.string().trim().email().max(150),
  preferredDate: z.string().min(4).max(30),
  preferredSlot: z.string().min(3).max(60),
  guests: z.coerce.number().int().min(1).max(12).default(1),
  notes: z.string().max(400).optional(),
});
