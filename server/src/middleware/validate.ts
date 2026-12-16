import type { NextFunction, Request, Response } from 'express';
import { z, type ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues.map((i) => `${i.path.join('.') || 'field'}: ${i.message}`).join('; '),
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

export function rateLimitPublic(maxRequests = 40, windowMs = 60_000) {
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
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  ageRange: z.string().max(40).nullish(),
  gender: z.string().max(40).nullish(),
  mobile: z.string().trim().min(8, 'Enter a valid mobile number').max(24),
  email: z.string().trim().email('Enter a valid email address').max(150),
  currentCity: z.string().trim().min(2, 'Please provide your city').max(80),
  occupation: z.string().max(100).nullish(),
  employmentType: z.string().max(80).nullish(),
  annualIncomeRange: z.string().max(80).nullish(),
  companyName: z.string().max(120).nullish(),
  interestedProjectId: z.string().max(80).nullish(),
  interestedProjectName: z.string().max(120).optional().default('General Portfolio'),
  preferredLocation: z.string().max(80).optional().default(''),
  configuration: z.string().max(120).optional().default(''),
  budgetRange: z.string().max(80).optional().default(''),
  purchasePurpose: z.string().max(2000).optional().default(''),
  purchaseTimeline: z.string().max(80).optional().default(''),
  financingPreference: z.string().max(80).optional().default(''),
  message: z.string().max(2000).nullish(),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: 'Privacy policy consent is required.' }),
  }),
  source: z.string().max(120).optional().default('Web Enquiry Form'),
});

export const siteVisitSchema = z.object({
  projectId: z.string().max(80).optional().default(''),
  projectName: z.string().min(2).max(120),
  visitorName: z.string().trim().min(2, 'Visitor name is required').max(120),
  mobile: z.string().trim().min(8, 'Enter a valid mobile number').max(24),
  email: z.string().trim().email('Enter a valid email address').max(150),
  preferredDate: z.string().min(4, 'Preferred date is required').max(30),
  preferredSlot: z.string().min(3).max(60),
  guests: z.coerce.number().int().min(1).max(12).default(1),
  notes: z.string().max(1000).nullish(),
});

export const careerSchema = z.object({
  roleTitle: z.string().trim().min(2).max(150),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Enter a valid email address').max(150),
  portfolioUrl: z.string().max(300).nullish(),
  coverNote: z.string().max(2000).nullish(),
});
