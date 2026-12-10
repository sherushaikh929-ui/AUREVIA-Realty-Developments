import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import type { DbClient } from './database.js';
import {
  SEED_ENQUIRIES,
  SEED_SALES_REPS,
  SEED_SITE_VISITS,
  SEED_STATISTICS,
  SEED_TESTIMONIALS,
} from './initialData.js';
import projectsData from './projectsSeed.json' with { type: 'json' };

export async function seedDatabase(db: DbClient): Promise<void> {
  // 1. Ensure initial staff admin user exists
  const existingAdmin = await db.queryOne<{ id: string }>(
    'SELECT id FROM users WHERE email = $1',
    [env.adminSeedEmail],
  );
  if (!existingAdmin) {
    const hash = await bcrypt.hash(env.adminSeedPassword, 10);
    await db.execute(
      `INSERT INTO users (id, email, full_name, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin')`,
      ['user-admin-1', env.adminSeedEmail, env.adminSeedName, hash],
    );
  }

  // 2. Seed Site Statistics if empty
  const statsCount = await db.queryOne<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM site_statistics',
  );
  if (Number(statsCount?.count ?? 0) === 0) {
    for (const s of SEED_STATISTICS) {
      await db.execute(
        `INSERT INTO site_statistics (id, label, sublabel, value, decimals, prefix, suffix, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [s.id, s.label, s.sublabel, s.value, s.decimals, s.prefix, s.suffix, s.sortOrder],
      );
    }
  }

  // 3. Seed Sales Representatives if empty
  const repsCount = await db.queryOne<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM sales_representatives',
  );
  if (Number(repsCount?.count ?? 0) === 0) {
    for (const r of SEED_SALES_REPS) {
      await db.execute(
        `INSERT INTO sales_representatives (id, name, title, email, phone, region, active)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [r.id, r.name, r.title, r.email, r.phone, r.region, r.active],
      );
    }
  }

  // 4. Seed Projects and child tables if empty
  const projCount = await db.queryOne<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM projects',
  );
  if (Number(projCount?.count ?? 0) === 0) {
    for (const p of projectsData) {
      await db.execute(
        `INSERT INTO projects (
          id, slug, name, subtitle, location, city, status, property_type, tagline, description,
          completion_year, num_buildings, num_units, construction_progress, current_stage,
          expected_possession, expected_launch, starting_price_inr, price_display, carpet_area_range,
          rera_number, hero_image, video_label, brochure_title, latitude, longitude, featured,
          highlights, price_inclusions, services_and_facilities, nearby_landmarks, floor_plans
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15,
          $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26, $27,
          $28, $29, $30, $31, $32
        )`,
        [
          p.id,
          p.slug,
          p.name,
          p.subtitle,
          p.location,
          p.city,
          p.status,
          p.propertyType,
          p.tagline,
          p.description,
          p.completionYear ?? null,
          p.numBuildings,
          p.numUnits,
          p.constructionProgress,
          p.currentStage,
          p.expectedPossession ?? null,
          p.expectedLaunch ?? null,
          p.startingPriceInr,
          p.priceDisplay,
          p.carpetAreaRange,
          p.reraNumber,
          p.heroImage,
          p.videoLabel,
          p.brochureTitle,
          p.latitude,
          p.longitude,
          p.featured,
          JSON.stringify(p.highlights || []),
          JSON.stringify(p.priceInclusions || []),
          JSON.stringify(p.servicesAndFacilities || []),
          JSON.stringify(p.nearbyLandmarks || []),
          JSON.stringify(p.floorPlans || []),
        ],
      );

      for (const c of p.configurations) {
        await db.execute(
          `INSERT INTO project_configurations (
            id, project_id, name, carpet_area_sqft, super_built_up_sqft,
            starting_price_inr, price_display, facing, availability
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            c.id,
            p.id,
            c.name,
            c.carpetAreaSqft,
            c.superBuiltUpSqft,
            c.startingPriceInr,
            c.priceDisplay,
            c.facing,
            c.availability,
          ],
        );
      }

      for (const a of p.amenities) {
        await db.execute(
          `INSERT INTO project_amenities (id, project_id, category, title, description)
           VALUES ($1, $2, $3, $4, $5)`,
          [a.id, p.id, a.category, a.title, a.description],
        );
      }

      for (let i = 0; i < p.images.length; i++) {
        const img = p.images[i];
        await db.execute(
          `INSERT INTO project_images (id, project_id, image_url, caption, category, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [img.id, p.id, img.imageUrl, img.caption, img.category, i],
        );
      }

      for (const u of p.constructionUpdates) {
        await db.execute(
          `INSERT INTO construction_updates (
            id, project_id, milestone_title, update_date, progress_percent, summary, image_url
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            u.id,
            p.id,
            u.milestoneTitle,
            u.updateDate,
            u.progressPercent,
            u.summary,
            'imageUrl' in u ? u.imageUrl : null,
          ],
        );
      }
    }
  }

  // 5. Seed Testimonials if empty
  const testCount = await db.queryOne<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM testimonials',
  );
  if (Number(testCount?.count ?? 0) === 0) {
    for (const t of SEED_TESTIMONIALS) {
      await db.execute(
        `INSERT INTO testimonials (
          id, customer_name, designation, project_id, project_name,
          residence_type, quote, story, rating, is_demo
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          t.id,
          t.customerName,
          t.designation,
          t.projectId,
          t.projectName,
          t.residenceType,
          t.quote,
          t.story,
          t.rating,
          t.isDemo,
        ],
      );
    }
  }

  // 6. Seed Enquiries & Activities if empty
  const enqCount = await db.queryOne<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM enquiries',
  );
  if (Number(enqCount?.count ?? 0) === 0) {
    for (const e of SEED_ENQUIRIES) {
      await db.execute(
        `INSERT INTO enquiries (
          id, full_name, age_range, gender, mobile, email, current_city,
          occupation, employment_type, annual_income_range, company_name,
          interested_project_id, interested_project_name, preferred_location,
          configuration, budget_range, purchase_purpose, purchase_timeline,
          financing_preference, privacy_consent, status, assigned_rep_id,
          source, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11,
          $12, $13, $14,
          $15, $16, $17, $18,
          $19, $20, $21, $22,
          $23, $24, $25
        )`,
        [
          e.id,
          e.fullName,
          e.ageRange ?? null,
          e.gender ?? null,
          e.mobile,
          e.email,
          e.currentCity,
          e.occupation ?? null,
          e.employmentType ?? null,
          e.annualIncomeRange ?? null,
          e.companyName ?? null,
          e.interestedProjectId ?? null,
          e.interestedProjectName,
          e.preferredLocation,
          e.configuration,
          e.budgetRange,
          e.purchasePurpose,
          e.purchaseTimeline,
          e.financingPreference,
          e.privacyConsent,
          e.status,
          e.assignedRepId ?? null,
          e.source,
          e.createdAt,
          e.updatedAt,
        ],
      );

      for (const act of e.activities) {
        await db.execute(
          `INSERT INTO lead_activities (id, enquiry_id, author_name, activity_type, note, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [act.id, e.id, act.authorName, act.activityType, act.note, act.createdAt],
        );
      }
    }
  }

  // 7. Seed Site Visits if empty
  const svCount = await db.queryOne<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM site_visits',
  );
  if (Number(svCount?.count ?? 0) === 0) {
    for (const v of SEED_SITE_VISITS) {
      await db.execute(
        `INSERT INTO site_visits (
          id, project_id, project_name, visitor_name, mobile, email,
          preferred_date, preferred_slot, guests, notes, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          v.id,
          v.projectId,
          v.projectName,
          v.visitorName,
          v.mobile,
          v.email,
          v.preferredDate,
          v.preferredSlot,
          v.guests,
          v.notes,
          v.status,
          v.createdAt,
        ],
      );
    }
  }
}
