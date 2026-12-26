-- ============================================================================
-- AUREVIA REALTY & DEVELOPMENTS — PostgreSQL / Supabase Schema
-- Complete relational model, Row Level Security (RLS), and Storage setup
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS (RBAC profile mapped to auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'sales_rep', 'viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SALES REPRESENTATIVES
CREATE TABLE IF NOT EXISTS public.sales_representatives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  region TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL,
  city TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'ongoing', 'upcoming')),
  property_type TEXT NOT NULL CHECK (property_type IN ('Sky Residences', 'Luxury Penthouses', 'Integrated Estate', 'Commercial Tower')),
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  completion_year INTEGER,
  num_buildings INTEGER,
  num_units INTEGER,
  construction_progress INTEGER NOT NULL DEFAULT 0 CHECK (construction_progress BETWEEN 0 AND 100),
  current_stage TEXT,
  expected_possession TEXT,
  expected_launch TEXT,
  starting_price_inr BIGINT NOT NULL DEFAULT 0,
  price_display TEXT NOT NULL DEFAULT '',
  carpet_area_range TEXT NOT NULL DEFAULT '',
  rera_number TEXT NOT NULL DEFAULT 'DEMO-RERA-ILLUSTRATIVE',
  hero_image TEXT NOT NULL,
  video_url TEXT,
  brochure_url TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  nearby_landmarks JSONB NOT NULL DEFAULT '[]'::jsonb,
  floor_plans JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PROJECT CONFIGURATIONS
CREATE TABLE IF NOT EXISTS public.project_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  carpet_area_sqft INTEGER NOT NULL,
  super_built_up_sqft INTEGER,
  starting_price_inr BIGINT NOT NULL,
  price_display TEXT NOT NULL,
  facing TEXT,
  availability TEXT NOT NULL DEFAULT 'Available'
);

-- 5. PROJECT AMENITIES
CREATE TABLE IF NOT EXISTS public.project_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT ''
);

-- 6. PROJECT IMAGES
CREATE TABLE IF NOT EXISTS public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Architecture',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 7. CONSTRUCTION UPDATES
CREATE TABLE IF NOT EXISTS public.construction_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  milestone_title TEXT NOT NULL,
  update_date DATE NOT NULL,
  progress_percent INTEGER NOT NULL CHECK (progress_percent BETWEEN 0 AND 100),
  summary TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ENQUIRIES (CRM LEADS)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Personal
  full_name TEXT NOT NULL,
  age_range TEXT,
  gender TEXT,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  current_city TEXT NOT NULL,
  -- Professional (optional)
  occupation TEXT,
  employment_type TEXT,
  annual_income_range TEXT,
  company_name TEXT,
  -- Property preferences
  interested_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  interested_project_name TEXT,
  preferred_location TEXT,
  configuration TEXT,
  budget_range TEXT,
  purchase_purpose TEXT,
  purchase_timeline TEXT,
  financing_preference TEXT,
  -- Consent & CRM workflow
  privacy_consent BOOLEAN NOT NULL DEFAULT FALSE CHECK (privacy_consent = TRUE),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN (
    'New', 'Contacted', 'Interested', 'Site Visit Scheduled', 'Negotiation', 'Converted', 'Lost'
  )),
  assigned_rep_id UUID REFERENCES public.sales_representatives(id) ON DELETE SET NULL,
  source TEXT NOT NULL DEFAULT 'Web Enquiry Form',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. LEAD ACTIVITIES (Internal CRM notes & stage transitions)
CREATE TABLE IF NOT EXISTS public.lead_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  activity_type TEXT NOT NULL DEFAULT 'Note',
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. TESTIMONIALS (Demo customer stories)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  project_name TEXT NOT NULL,
  residence_type TEXT NOT NULL,
  quote TEXT NOT NULL,
  story TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. SITE VISITS
CREATE TABLE IF NOT EXISTS public.site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  project_name TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_slot TEXT NOT NULL,
  guests INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Confirmed', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. EDITABLE COMPANY STATISTICS
CREATE TABLE IF NOT EXISTS public.site_statistics (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  value NUMERIC NOT NULL,
  decimals INTEGER NOT NULL DEFAULT 0,
  prefix TEXT NOT NULL DEFAULT '',
  suffix TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- ============================================================================
-- HELPER FUNCTION & ROW LEVEL SECURITY (RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid()
      AND role IN ('admin', 'sales_rep')
  );
$$;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_representatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.construction_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_statistics ENABLE ROW LEVEL SECURITY;

-- Public read access for showcase content
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (TRUE);
CREATE POLICY "Public read configurations" ON public.project_configurations FOR SELECT USING (TRUE);
CREATE POLICY "Public read amenities" ON public.project_amenities FOR SELECT USING (TRUE);
CREATE POLICY "Public read images" ON public.project_images FOR SELECT USING (TRUE);
CREATE POLICY "Public read updates" ON public.construction_updates FOR SELECT USING (TRUE);
CREATE POLICY "Public read testimonials" ON public.testimonials FOR SELECT USING (TRUE);
CREATE POLICY "Public read statistics" ON public.site_statistics FOR SELECT USING (TRUE);

-- Public write-only submission for leads and site visits (cannot read back other customers' PII)
CREATE POLICY "Public submit enquiry" ON public.enquiries FOR INSERT WITH CHECK (privacy_consent = TRUE);
CREATE POLICY "Public submit site visit" ON public.site_visits FOR INSERT WITH CHECK (TRUE);

-- Staff (Admin / Sales Rep) full access
CREATE POLICY "Staff read own or all users" ON public.users FOR SELECT USING (auth.uid() = id OR public.is_staff());
CREATE POLICY "Staff manage reps" ON public.sales_representatives FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage projects" ON public.projects FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage configurations" ON public.project_configurations FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage amenities" ON public.project_amenities FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage images" ON public.project_images FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage updates" ON public.construction_updates FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage enquiries" ON public.enquiries FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage activities" ON public.lead_activities FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage testimonials" ON public.testimonials FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage site visits" ON public.site_visits FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage statistics" ON public.site_statistics FOR ALL USING (public.is_staff());

-- Schema, table, sequence & helper grants (enforced alongside RLS policies above)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON
  public.projects,
  public.project_configurations,
  public.project_amenities,
  public.project_images,
  public.construction_updates,
  public.testimonials,
  public.site_statistics
TO anon, authenticated;
GRANT INSERT ON public.enquiries, public.site_visits TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff() TO anon, authenticated;

-- Storage Buckets (run in Supabase SQL editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-media', 'project-media', TRUE),
       ('project-brochures', 'project-brochures', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read project media"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('project-media', 'project-brochures'));

CREATE POLICY "Staff upload project media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id IN ('project-media', 'project-brochures') AND public.is_staff());
