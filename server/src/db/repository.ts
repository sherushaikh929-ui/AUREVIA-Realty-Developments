import { getDb } from './database.js';

function parseJson<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  return raw as T;
}

function toBool(raw: unknown): boolean {
  return raw === true || raw === 1 || raw === '1' || raw === 'true';
}

export async function listProjects() {
  const db = getDb();
  const rows = await db.query<Record<string, unknown>>(
    'SELECT * FROM projects ORDER BY featured DESC, name ASC',
  );
  const configs = await db.query<Record<string, unknown>>('SELECT * FROM project_configurations');
  const amenities = await db.query<Record<string, unknown>>('SELECT * FROM project_amenities');
  const images = await db.query<Record<string, unknown>>(
    'SELECT * FROM project_images ORDER BY sort_order ASC',
  );
  const updates = await db.query<Record<string, unknown>>(
    'SELECT * FROM construction_updates ORDER BY update_date DESC',
  );

  return rows.map((r) => {
    const pid = String(r.id);
    return {
      id: pid,
      slug: String(r.slug),
      name: String(r.name),
      subtitle: String(r.subtitle || ''),
      location: String(r.location),
      city: String(r.city),
      status: String(r.status),
      propertyType: String(r.property_type),
      tagline: String(r.tagline || ''),
      description: String(r.description || ''),
      completionYear: r.completion_year ? Number(r.completion_year) : undefined,
      numBuildings: Number(r.num_buildings ?? 1),
      numUnits: Number(r.num_units ?? 1),
      constructionProgress: Number(r.construction_progress ?? 0),
      currentStage: String(r.current_stage || ''),
      expectedPossession: r.expected_possession ? String(r.expected_possession) : undefined,
      expectedLaunch: r.expected_launch ? String(r.expected_launch) : undefined,
      startingPriceInr: Number(r.starting_price_inr ?? 0),
      priceDisplay: String(r.price_display || ''),
      carpetAreaRange: String(r.carpet_area_range || ''),
      reraNumber: String(r.rera_number || ''),
      heroImage: String(r.hero_image),
      videoLabel: String(r.video_label || ''),
      brochureTitle: String(r.brochure_title || ''),
      brochureContent: r.brochure_url ? String(r.brochure_url) : undefined,
      latitude: Number(r.latitude ?? 19.01),
      longitude: Number(r.longitude ?? 72.82),
      featured: toBool(r.featured),
      highlights: parseJson<string[]>(r.highlights, []),
      priceInclusions: parseJson<string[]>(r.price_inclusions, []),
      servicesAndFacilities: parseJson<unknown[]>(r.services_and_facilities, []),
      nearbyLandmarks: parseJson<unknown[]>(r.nearby_landmarks, []),
      floorPlans: parseJson<unknown[]>(r.floor_plans, []),
      configurations: configs
        .filter((c) => String(c.project_id) === pid)
        .map((c) => ({
          id: String(c.id),
          name: String(c.name),
          carpetAreaSqft: Number(c.carpet_area_sqft),
          superBuiltUpSqft: Number(c.super_built_up_sqft),
          startingPriceInr: Number(c.starting_price_inr),
          priceDisplay: String(c.price_display),
          facing: String(c.facing || ''),
          availability: String(c.availability || 'Available'),
        })),
      amenities: amenities
        .filter((a) => String(a.project_id) === pid)
        .map((a) => ({
          id: String(a.id),
          category: String(a.category),
          title: String(a.title),
          description: String(a.description || ''),
        })),
      images: images
        .filter((i) => String(i.project_id) === pid)
        .map((i) => ({
          id: String(i.id),
          imageUrl: String(i.image_url),
          caption: String(i.caption || ''),
          category: String(i.category || 'Exterior'),
        })),
      constructionUpdates: updates
        .filter((u) => String(u.project_id) === pid)
        .map((u) => ({
          id: String(u.id),
          milestoneTitle: String(u.milestone_title),
          updateDate: String(u.update_date),
          progressPercent: Number(u.progress_percent),
          summary: String(u.summary || ''),
          imageUrl: u.image_url ? String(u.image_url) : undefined,
        })),
    };
  });
}

export async function listEnquiries() {
  const db = getDb();
  const rows = await db.query<Record<string, unknown>>(
    'SELECT * FROM enquiries ORDER BY created_at DESC',
  );
  const acts = await db.query<Record<string, unknown>>(
    'SELECT * FROM lead_activities ORDER BY created_at DESC',
  );

  return rows.map((e) => {
    const eid = String(e.id);
    return {
      id: eid,
      fullName: String(e.full_name),
      ageRange: e.age_range ? String(e.age_range) : undefined,
      gender: e.gender ? String(e.gender) : undefined,
      mobile: String(e.mobile),
      email: String(e.email),
      currentCity: String(e.current_city),
      occupation: e.occupation ? String(e.occupation) : undefined,
      employmentType: e.employment_type ? String(e.employment_type) : undefined,
      annualIncomeRange: e.annual_income_range ? String(e.annual_income_range) : undefined,
      companyName: e.company_name ? String(e.company_name) : undefined,
      interestedProjectId: e.interested_project_id ? String(e.interested_project_id) : undefined,
      interestedProjectName: String(e.interested_project_name || 'General Portfolio'),
      preferredLocation: String(e.preferred_location || ''),
      configuration: String(e.configuration || ''),
      budgetRange: String(e.budget_range || ''),
      purchasePurpose: String(e.purchase_purpose || ''),
      purchaseTimeline: String(e.purchase_timeline || ''),
      financingPreference: String(e.financing_preference || ''),
      privacyConsent: toBool(e.privacy_consent),
      status: String(e.status),
      assignedRepId: e.assigned_rep_id ? String(e.assigned_rep_id) : undefined,
      source: String(e.source || 'Web Enquiry Form'),
      createdAt: String(e.created_at),
      updatedAt: String(e.updated_at),
      activities: acts
        .filter((a) => String(a.enquiry_id) === eid)
        .map((a) => ({
          id: String(a.id),
          enquiryId: eid,
          authorName: String(a.author_name),
          activityType: String(a.activity_type),
          note: String(a.note),
          createdAt: String(a.created_at),
        })),
    };
  });
}
