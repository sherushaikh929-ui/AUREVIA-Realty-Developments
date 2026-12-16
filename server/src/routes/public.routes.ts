import { Router } from 'express';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { listProjects } from '../db/repository.js';
import {
  careerSchema,
  enquirySchema,
  rateLimitPublic,
  siteVisitSchema,
  validateBody,
} from '../middleware/validate.js';

async function notifyAdminWebhook(eventType: string, payload: Record<string, unknown>) {
  if (!env.notifyWebhookUrl) return;
  try {
    await fetch(env.notifyWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, timestamp: new Date().toISOString(), ...payload }),
    });
  } catch (err) {
    console.warn('[notifyWebhook] Failed:', err instanceof Error ? err.message : err);
  }
}

export const publicRouter = Router();

publicRouter.get('/health', async (_req, res) => {
  try {
    const db = getDb();
    await db.query('SELECT 1 AS ok');
    res.json({
      status: 'ok',
      service: 'AUREVIA REST API',
      database: db.mode,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err instanceof Error ? err.message : 'Database check failed',
    });
  }
});

publicRouter.get('/projects', async (_req, res) => {
  try {
    const projects = await listProjects();
    res.json(projects);
  } catch (err) {
    console.error('[GET /projects]', err);
    res.status(500).json({ error: 'Failed to load projects.' });
  }
});

publicRouter.get('/projects/:slug', async (req, res) => {
  try {
    const projects = await listProjects();
    const project = projects.find((p) => p.slug === req.params.slug);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json(project);
  } catch (err) {
    console.error('[GET /projects/:slug]', err);
    res.status(500).json({ error: 'Failed to load project dossier.' });
  }
});

publicRouter.get('/statistics', async (_req, res) => {
  try {
    const db = getDb();
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM site_statistics ORDER BY sort_order ASC',
    );
    res.json(
      rows.map((s) => ({
        id: String(s.id),
        label: String(s.label),
        sublabel: String(s.sublabel || ''),
        value: Number(s.value),
        decimals: Number(s.decimals ?? 0),
        prefix: String(s.prefix || ''),
        suffix: String(s.suffix || ''),
        sortOrder: Number(s.sort_order ?? 0),
      })),
    );
  } catch (err) {
    console.error('[GET /statistics]', err);
    res.status(500).json({ error: 'Failed to load statistics.' });
  }
});

publicRouter.get('/testimonials', async (_req, res) => {
  try {
    const db = getDb();
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM testimonials ORDER BY created_at ASC',
    );
    res.json(
      rows.map((t) => ({
        id: String(t.id),
        customerName: String(t.customer_name),
        designation: String(t.designation),
        projectName: String(t.project_name),
        residenceType: String(t.residence_type),
        quote: String(t.quote),
        story: String(t.story || ''),
        rating: Number(t.rating ?? 5),
        isDemo: t.is_demo === true || t.is_demo === 1,
      })),
    );
  } catch (err) {
    console.error('[GET /testimonials]', err);
    res.status(500).json({ error: 'Failed to load testimonials.' });
  }
});

publicRouter.post(
  '/enquiries',
  rateLimitPublic(25, 60_000),
  validateBody(enquirySchema),
  async (req, res) => {
    try {
      const db = getDb();
      const body = req.body;
      const referenceId = `AUR-${Date.now().toString().slice(-6)}`;
      const now = new Date().toISOString();

      await db.execute(
        `INSERT INTO enquiries (
          id, full_name, age_range, gender, mobile, email, current_city,
          occupation, employment_type, annual_income_range, company_name,
          interested_project_id, interested_project_name, preferred_location,
          configuration, budget_range, purchase_purpose, purchase_timeline,
          financing_preference, privacy_consent, status, source, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11,
          $12, $13, $14,
          $15, $16, $17, $18,
          $19, $20, 'New', $21, $22, $23
        )`,
        [
          referenceId,
          body.fullName,
          body.ageRange ?? null,
          body.gender ?? null,
          body.mobile,
          body.email,
          body.currentCity,
          body.occupation ?? null,
          body.employmentType ?? null,
          body.annualIncomeRange ?? null,
          body.companyName ?? null,
          body.interestedProjectId || null,
          body.interestedProjectName,
          body.preferredLocation,
          body.configuration,
          body.budgetRange,
          body.purchasePurpose,
          body.purchaseTimeline,
          body.financingPreference,
          true,
          body.source,
          now,
          now,
        ],
      );

      const noteText =
        body.message && body.message.trim()
          ? `Customer Message (${body.source}): ${body.message.trim()}`
          : `Enquiry captured via ${body.source}.`;

      await db.execute(
        `INSERT INTO lead_activities (id, enquiry_id, author_name, activity_type, note, created_at)
         VALUES ($1, $2, 'Customer', 'Note', $3, $4)`,
        [`act-${Date.now()}`, referenceId, noteText, now],
      );

      void notifyAdminWebhook('new_enquiry', {
        referenceId,
        fullName: body.fullName,
        mobile: body.mobile,
        email: body.email,
        project: body.interestedProjectName,
        source: body.source,
        message: body.message || body.purchasePurpose,
      });

      res.status(201).json({ referenceId, persistedTo: db.mode });
    } catch (err) {
      console.error('[POST /enquiries]', err);
      res.status(500).json({ error: 'Failed to submit enquiry.' });
    }
  },
);

publicRouter.post(
  '/site-visits',
  rateLimitPublic(25, 60_000),
  validateBody(siteVisitSchema),
  async (req, res) => {
    try {
      const db = getDb();
      const body = req.body;
      const referenceId = `SV-${Date.now().toString().slice(-5)}`;
      const now = new Date().toISOString();

      await db.execute(
        `INSERT INTO site_visits (
          id, project_id, project_name, visitor_name, mobile, email,
          preferred_date, preferred_slot, guests, notes, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Requested', $11)`,
        [
          referenceId,
          body.projectId || null,
          body.projectName,
          body.visitorName,
          body.mobile,
          body.email,
          body.preferredDate,
          body.preferredSlot,
          body.guests,
          body.notes ?? null,
          now,
        ],
      );

      res.status(201).json({ referenceId, persistedTo: db.mode });
    } catch (err) {
      console.error('[POST /site-visits]', err);
      res.status(500).json({ error: 'Failed to book site visit.' });
    }
  },
);

publicRouter.post(
  '/careers',
  rateLimitPublic(20, 60_000),
  validateBody(careerSchema),
  async (req, res) => {
    try {
      const db = getDb();
      const body = req.body;
      const referenceId = `CAR-${Date.now().toString().slice(-5)}`;
      const now = new Date().toISOString();

      await db.execute(
        `INSERT INTO career_applications (id, role_title, full_name, email, portfolio_url, cover_note, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          referenceId,
          body.roleTitle,
          body.fullName,
          body.email,
          body.portfolioUrl ?? null,
          body.coverNote ?? null,
          now,
        ],
      );

      res.status(201).json({ referenceId, persistedTo: db.mode });
    } catch (err) {
      console.error('[POST /careers]', err);
      res.status(500).json({ error: 'Failed to submit application.' });
    }
  },
);
