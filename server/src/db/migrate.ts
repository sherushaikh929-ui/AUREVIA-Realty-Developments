import type { DbClient } from './database.js';

/**
 * Runs idempotent DDL migrations compatible with both PostgreSQL and SQLite.
 */
export async function runMigrations(db: DbClient): Promise<void> {
  const isPg = db.mode === 'postgres';
  const boolCol = isPg ? 'BOOLEAN NOT NULL DEFAULT FALSE' : 'INTEGER NOT NULL DEFAULT 0';
  const boolTrue = isPg ? 'BOOLEAN NOT NULL DEFAULT TRUE' : 'INTEGER NOT NULL DEFAULT 1';
  const int64Col = isPg ? 'BIGINT NOT NULL DEFAULT 0' : 'INTEGER NOT NULL DEFAULT 0';
  const floatCol = isPg ? 'DOUBLE PRECISION' : 'REAL';
  const jsonCol = isPg ? 'JSONB NOT NULL' : 'TEXT NOT NULL';
  const tsCol = isPg ? 'TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP' : 'TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP';

  const ddl = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'sales_rep', 'viewer')),
      created_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS sales_representatives (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      active ${boolTrue},
      created_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL,
      city TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('completed', 'ongoing', 'upcoming')),
      property_type TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      completion_year INTEGER,
      num_buildings INTEGER NOT NULL DEFAULT 1,
      num_units INTEGER NOT NULL DEFAULT 1,
      construction_progress INTEGER NOT NULL DEFAULT 0 CHECK (construction_progress BETWEEN 0 AND 100),
      current_stage TEXT NOT NULL DEFAULT '',
      expected_possession TEXT,
      expected_launch TEXT,
      starting_price_inr ${int64Col},
      price_display TEXT NOT NULL DEFAULT '',
      carpet_area_range TEXT NOT NULL DEFAULT '',
      rera_number TEXT NOT NULL DEFAULT 'DEMO-RERA-ILLUSTRATIVE',
      hero_image TEXT NOT NULL,
      video_label TEXT NOT NULL DEFAULT '',
      brochure_title TEXT NOT NULL DEFAULT '',
      brochure_url TEXT,
      latitude ${floatCol} NOT NULL DEFAULT 19.01,
      longitude ${floatCol} NOT NULL DEFAULT 72.82,
      featured ${boolCol},
      highlights ${jsonCol},
      price_inclusions ${jsonCol},
      services_and_facilities ${jsonCol},
      nearby_landmarks ${jsonCol},
      floor_plans ${jsonCol},
      created_at ${tsCol},
      updated_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS project_configurations (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      carpet_area_sqft INTEGER NOT NULL,
      super_built_up_sqft INTEGER NOT NULL,
      starting_price_inr ${int64Col},
      price_display TEXT NOT NULL,
      facing TEXT NOT NULL DEFAULT '',
      availability TEXT NOT NULL DEFAULT 'Available'
    );

    CREATE TABLE IF NOT EXISTS project_amenities (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS project_images (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Exterior',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS construction_updates (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      milestone_title TEXT NOT NULL,
      update_date TEXT NOT NULL,
      progress_percent INTEGER NOT NULL CHECK (progress_percent BETWEEN 0 AND 100),
      summary TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      created_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      age_range TEXT,
      gender TEXT,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      current_city TEXT NOT NULL,
      occupation TEXT,
      employment_type TEXT,
      annual_income_range TEXT,
      company_name TEXT,
      interested_project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
      interested_project_name TEXT NOT NULL DEFAULT 'General Portfolio',
      preferred_location TEXT NOT NULL DEFAULT '',
      configuration TEXT NOT NULL DEFAULT '',
      budget_range TEXT NOT NULL DEFAULT '',
      purchase_purpose TEXT NOT NULL DEFAULT '',
      purchase_timeline TEXT NOT NULL DEFAULT '',
      financing_preference TEXT NOT NULL DEFAULT '',
      privacy_consent ${boolCol},
      status TEXT NOT NULL DEFAULT 'New' CHECK (status IN (
        'New', 'Contacted', 'Interested', 'Site Visit Scheduled', 'Negotiation', 'Converted', 'Lost'
      )),
      assigned_rep_id TEXT REFERENCES sales_representatives(id) ON DELETE SET NULL,
      source TEXT NOT NULL DEFAULT 'Web Enquiry Form',
      created_at ${tsCol},
      updated_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS lead_activities (
      id TEXT PRIMARY KEY,
      enquiry_id TEXT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      activity_type TEXT NOT NULL DEFAULT 'Note',
      note TEXT NOT NULL,
      created_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      designation TEXT NOT NULL,
      project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
      project_name TEXT NOT NULL,
      residence_type TEXT NOT NULL,
      quote TEXT NOT NULL,
      story TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
      is_demo ${boolTrue},
      created_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS site_visits (
      id TEXT PRIMARY KEY,
      project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
      project_name TEXT NOT NULL,
      visitor_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_slot TEXT NOT NULL,
      guests INTEGER NOT NULL DEFAULT 1,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Confirmed', 'Completed', 'Cancelled')),
      created_at ${tsCol}
    );

    CREATE TABLE IF NOT EXISTS site_statistics (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      sublabel TEXT NOT NULL DEFAULT '',
      value ${floatCol} NOT NULL DEFAULT 0,
      decimals INTEGER NOT NULL DEFAULT 0,
      prefix TEXT NOT NULL DEFAULT '',
      suffix TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS career_applications (
      id TEXT PRIMARY KEY,
      role_title TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      portfolio_url TEXT,
      cover_note TEXT,
      created_at ${tsCol}
    );
  `;

  await db.execRaw(ddl);
}
