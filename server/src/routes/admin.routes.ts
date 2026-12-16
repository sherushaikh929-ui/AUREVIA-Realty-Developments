import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { listEnquiries, listProjects } from '../db/repository.js';
import { requireStaffAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

export const adminRouter = Router();
adminRouter.use(requireStaffAuth);

fs.mkdirSync(env.uploadsDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
});

// --- ENQUIRIES / CRM ---
adminRouter.get('/enquiries', async (_req, res) => {
  try {
    const list = await listEnquiries();
    res.json(list);
  } catch (err) {
    console.error('[GET /admin/enquiries]', err);
    res.status(500).json({ error: 'Failed to fetch enquiries.' });
  }
});

const patchEnquirySchema = z.object({
  status: z
    .enum([
      'New',
      'Contacted',
      'Interested',
      'Site Visit Scheduled',
      'Negotiation',
      'Converted',
      'Lost',
    ])
    .optional(),
  assignedRepId: z.string().nullable().optional(),
});

adminRouter.patch('/enquiries/:id', validateBody(patchEnquirySchema), async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { status, assignedRepId } = req.body as z.infer<typeof patchEnquirySchema>;
    const now = new Date().toISOString();

    if (status) {
      await db.execute('UPDATE enquiries SET status = $1, updated_at = $2 WHERE id = $3', [
        status,
        now,
        id,
      ]);
    }
    if (assignedRepId !== undefined) {
      await db.execute('UPDATE enquiries SET assigned_rep_id = $1, updated_at = $2 WHERE id = $3', [
        assignedRepId || null,
        now,
        id,
      ]);
    }

    const updated = await listEnquiries();
    res.json(updated);
  } catch (err) {
    console.error('[PATCH /admin/enquiries/:id]', err);
    res.status(500).json({ error: 'Failed to update enquiry.' });
  }
});

const activitySchema = z.object({
  authorName: z.string().min(1).max(100),
  activityType: z.enum(['Note', 'Status Change', 'Call', 'Site Visit']).default('Note'),
  note: z.string().min(1).max(1000),
});

adminRouter.post('/enquiries/:id/activities', validateBody(activitySchema), async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const body = req.body as z.infer<typeof activitySchema>;
    const now = new Date().toISOString();

    await db.execute(
      `INSERT INTO lead_activities (id, enquiry_id, author_name, activity_type, note, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [`act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, id, body.authorName, body.activityType, body.note, now],
    );
    await db.execute('UPDATE enquiries SET updated_at = $1 WHERE id = $2', [now, id]);

    const updated = await listEnquiries();
    res.status(201).json(updated);
  } catch (err) {
    console.error('[POST /admin/enquiries/:id/activities]', err);
    res.status(500).json({ error: 'Failed to log activity.' });
  }
});

adminRouter.get('/enquiries/export', async (_req, res) => {
  try {
    const db = getDb();
    const enquiries = await listEnquiries();
    const reps = await db.query<{ id: string; name: string }>(
      'SELECT id, name FROM sales_representatives',
    );
    const esc = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const headers = [
      'Reference ID',
      'Full Name',
      'Mobile',
      'Email',
      'Current City',
      'Project',
      'Configuration',
      'Budget Range',
      'Timeline',
      'Status',
      'Assigned Advisor',
      'Source',
      'Created At',
    ];
    const rows = enquiries.map((e) => {
      const advisor = reps.find((r) => r.id === e.assignedRepId)?.name || 'Unassigned';
      return [
        e.id,
        e.fullName,
        e.mobile,
        e.email,
        e.currentCity,
        e.interestedProjectName,
        e.configuration,
        e.budgetRange,
        e.purchaseTimeline,
        e.status,
        advisor,
        e.source,
        e.createdAt,
      ]
        .map(esc)
        .join(',');
    });
    const csv = [headers.map(esc).join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="aurevia-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    );
    res.send(csv);
  } catch (err) {
    console.error('[GET /admin/enquiries/export]', err);
    res.status(500).json({ error: 'Failed to export CSV.' });
  }
});

// --- SALES REPS & SITE VISITS ---
adminRouter.get('/sales-reps', async (_req, res) => {
  try {
    const db = getDb();
    const rows = await db.query<Record<string, unknown>>('SELECT * FROM sales_representatives');
    res.json(
      rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        title: String(r.title),
        email: String(r.email),
        phone: String(r.phone || ''),
        region: String(r.region || ''),
        active: r.active === true || r.active === 1,
      })),
    );
  } catch (err) {
    console.error('[GET /admin/sales-reps]', err);
    res.status(500).json({ error: 'Failed to load sales representatives.' });
  }
});

adminRouter.get('/site-visits', async (_req, res) => {
  try {
    const db = getDb();
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM site_visits ORDER BY created_at DESC',
    );
    res.json(
      rows.map((v) => ({
        id: String(v.id),
        projectId: String(v.project_id || ''),
        projectName: String(v.project_name),
        visitorName: String(v.visitor_name),
        mobile: String(v.mobile),
        email: String(v.email),
        preferredDate: String(v.preferred_date),
        preferredSlot: String(v.preferred_slot),
        guests: Number(v.guests ?? 1),
        notes: v.notes ? String(v.notes) : undefined,
        status: String(v.status),
        createdAt: String(v.created_at),
      })),
    );
  } catch (err) {
    console.error('[GET /admin/site-visits]', err);
    res.status(500).json({ error: 'Failed to fetch site visits.' });
  }
});

const patchVisitSchema = z.object({
  status: z.enum(['Requested', 'Confirmed', 'Completed', 'Cancelled']),
});

adminRouter.patch('/site-visits/:id', validateBody(patchVisitSchema), async (req, res) => {
  try {
    const db = getDb();
    const { status } = req.body as z.infer<typeof patchVisitSchema>;
    await db.execute('UPDATE site_visits SET status = $1 WHERE id = $2', [
      status,
      req.params.id,
    ]);
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM site_visits ORDER BY created_at DESC',
    );
    res.json(
      rows.map((v) => ({
        id: String(v.id),
        projectId: String(v.project_id || ''),
        projectName: String(v.project_name),
        visitorName: String(v.visitor_name),
        mobile: String(v.mobile),
        email: String(v.email),
        preferredDate: String(v.preferred_date),
        preferredSlot: String(v.preferred_slot),
        guests: Number(v.guests ?? 1),
        notes: v.notes ? String(v.notes) : undefined,
        status: String(v.status),
        createdAt: String(v.created_at),
      })),
    );
  } catch (err) {
    console.error('[PATCH /admin/site-visits/:id]', err);
    res.status(500).json({ error: 'Failed to update site visit.' });
  }
});

// --- PROJECTS & CONSTRUCTION UPDATES ---
adminRouter.put('/projects/:id', async (req, res) => {
  try {
    const db = getDb();
    const p = req.body;
    const now = new Date().toISOString();
    const existing = await db.queryOne<{ id: string }>(
      'SELECT id FROM projects WHERE id = $1',
      [req.params.id],
    );

    if (existing) {
      await db.execute(
        `UPDATE projects SET
          slug = $1, name = $2, subtitle = $3, location = $4, city = $5,
          status = $6, property_type = $7, tagline = $8, description = $9,
          construction_progress = $10, current_stage = $11, price_display = $12,
          starting_price_inr = $13, carpet_area_range = $14, hero_image = $15,
          brochure_title = $16, featured = $17, updated_at = $18
         WHERE id = $19`,
        [
          p.slug,
          p.name,
          p.subtitle || '',
          p.location,
          p.city,
          p.status,
          p.propertyType,
          p.tagline || '',
          p.description || '',
          Number(p.constructionProgress ?? 0),
          p.currentStage || '',
          p.priceDisplay || '',
          Number(p.startingPriceInr ?? 0),
          p.carpetAreaRange || '',
          p.heroImage,
          p.brochureTitle || '',
          Boolean(p.featured),
          now,
          req.params.id,
        ],
      );
    } else {
      await db.execute(
        `INSERT INTO projects (
          id, slug, name, subtitle, location, city, status, property_type,
          tagline, description, num_buildings, num_units, construction_progress,
          current_stage, expected_launch, starting_price_inr, price_display,
          carpet_area_range, rera_number, hero_image, video_label, brochure_title,
          latitude, longitude, featured, highlights, price_inclusions,
          services_and_facilities, nearby_landmarks, floor_plans, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13,
          $14, $15, $16, $17,
          $18, $19, $20, $21, $22,
          $23, $24, $25, $26, $27,
          $28, $29, $30, $31, $32
        )`,
        [
          p.id || req.params.id,
          p.slug,
          p.name,
          p.subtitle || '',
          p.location,
          p.city,
          p.status,
          p.propertyType,
          p.tagline || '',
          p.description || '',
          Number(p.numBuildings ?? 1),
          Number(p.numUnits ?? 1),
          Number(p.constructionProgress ?? 0),
          p.currentStage || '',
          p.expectedLaunch ?? null,
          Number(p.startingPriceInr ?? 0),
          p.priceDisplay || '',
          p.carpetAreaRange || '',
          p.reraNumber || 'DEMO-RERA-NEW-ILLUSTRATIVE',
          p.heroImage,
          p.videoLabel || 'Concept Preview',
          p.brochureTitle || 'Project Dossier',
          Number(p.latitude ?? 19.01),
          Number(p.longitude ?? 72.82),
          Boolean(p.featured),
          JSON.stringify(p.highlights || []),
          JSON.stringify(p.priceInclusions || []),
          JSON.stringify(p.servicesAndFacilities || []),
          JSON.stringify(p.nearbyLandmarks || []),
          JSON.stringify(p.floorPlans || []),
          now,
          now,
        ],
      );
    }

    const updated = await listProjects();
    res.json(updated);
  } catch (err) {
    console.error('[PUT /admin/projects/:id]', err);
    res.status(500).json({ error: 'Failed to save project.' });
  }
});

const milestoneSchema = z.object({
  milestoneTitle: z.string().min(2).max(160),
  updateDate: z.string().min(4).max(30),
  progressPercent: z.coerce.number().int().min(0).max(100),
  summary: z.string().max(600).default(''),
  imageUrl: z.string().optional(),
});

adminRouter.post('/projects/:id/updates', validateBody(milestoneSchema), async (req, res) => {
  try {
    const db = getDb();
    const body = req.body as z.infer<typeof milestoneSchema>;
    const projectId = req.params.id;
    const now = new Date().toISOString();

    await db.execute(
      `INSERT INTO construction_updates (
        id, project_id, milestone_title, update_date, progress_percent, summary, image_url, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        `cu-${Date.now()}`,
        projectId,
        body.milestoneTitle,
        body.updateDate,
        body.progressPercent,
        body.summary,
        body.imageUrl ?? null,
        now,
      ],
    );

    await db.execute(
      `UPDATE projects SET construction_progress = $1, current_stage = $2, updated_at = $3 WHERE id = $4`,
      [body.progressPercent, body.milestoneTitle, now, projectId],
    );

    const updated = await listProjects();
    res.status(201).json(updated);
  } catch (err) {
    console.error('[POST /admin/projects/:id/updates]', err);
    res.status(500).json({ error: 'Failed to add construction update.' });
  }
});

// --- STATISTICS ---
const statsArraySchema = z.array(
  z.object({
    id: z.string(),
    label: z.string(),
    sublabel: z.string().optional().default(''),
    value: z.coerce.number(),
    decimals: z.coerce.number().int().min(0).max(4).default(0),
    prefix: z.string().default(''),
    suffix: z.string().default(''),
    sortOrder: z.coerce.number().int().default(0),
  }),
);

adminRouter.put('/statistics', validateBody(statsArraySchema), async (req, res) => {
  try {
    const db = getDb();
    const list = req.body as z.infer<typeof statsArraySchema>;
    for (const s of list) {
      await db.execute(
        `UPDATE site_statistics SET label = $1, sublabel = $2, value = $3, decimals = $4, prefix = $5, suffix = $6, sort_order = $7 WHERE id = $8`,
        [s.label, s.sublabel, s.value, s.decimals, s.prefix, s.suffix, s.sortOrder, s.id],
      );
    }
    res.json(list);
  } catch (err) {
    console.error('[PUT /admin/statistics]', err);
    res.status(500).json({ error: 'Failed to update statistics.' });
  }
});

// --- CAREER APPLICATIONS ---
adminRouter.get('/careers', async (_req, res) => {
  try {
    const db = getDb();
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM career_applications ORDER BY created_at DESC',
    );
    res.json(
      rows.map((c) => ({
        id: String(c.id),
        roleTitle: String(c.role_title),
        fullName: String(c.full_name),
        email: String(c.email),
        portfolioUrl: c.portfolio_url ? String(c.portfolio_url) : undefined,
        coverNote: c.cover_note ? String(c.cover_note) : undefined,
        createdAt: String(c.created_at),
      })),
    );
  } catch (err) {
    console.error('[GET /admin/careers]', err);
    res.status(500).json({ error: 'Failed to load career applications.' });
  }
});

// --- MEDIA UPLOAD ---
adminRouter.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded.' });
    return;
  }
  const filename = path.basename(req.file.path);
  res.status(201).json({
    url: `/uploads/${filename}`,
    originalName: req.file.originalname,
    size: req.file.size,
  });
});
