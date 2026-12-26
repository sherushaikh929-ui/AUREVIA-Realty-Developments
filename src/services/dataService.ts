import {
  INITIAL_ENQUIRIES,
  INITIAL_PROJECTS,
  INITIAL_SALES_REPS,
  INITIAL_SITE_VISITS,
  INITIAL_STATISTICS,
  INITIAL_TESTIMONIALS,
} from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ConstructionUpdate,
  Enquiry,
  LeadActivity,
  LeadStatus,
  Project,
  SalesRepresentative,
  SiteStatistic,
  SiteVisit,
  Testimonial,
} from '../types';

const KEYS = {
  projects: 'aurevia_db_projects_v2',
  stats: 'aurevia_db_stats_v1',
  enquiries: 'aurevia_db_enquiries_v1',
  reps: 'aurevia_db_reps_v1',
  testimonials: 'aurevia_db_testimonials_v1',
  siteVisits: 'aurevia_db_site_visits_v1',
  adminSession: 'aurevia_admin_session_v1',
  apiToken: 'aurevia_api_jwt_v1',
};

const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) || '/api').replace(/\/$/, '');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toUuidOrNull(value?: string | null): string | null {
  return value && UUID_RE.test(value) ? value : null;
}

let apiHealthyCache: boolean | null = null;
let apiHealthCheckedAt = 0;
let apiHealthPromise: Promise<boolean> | null = null;

async function isRestApiAvailable(forceRecheck = false): Promise<boolean> {
  if (isSupabaseConfigured) return false;
  const isStale = Date.now() - apiHealthCheckedAt > 8000;
  if (!forceRecheck && apiHealthyCache === true) return true;
  if (!forceRecheck && apiHealthyCache === false && !isStale) return false;

  if (!apiHealthPromise || forceRecheck || isStale) {
    apiHealthPromise = fetch(`${API_BASE}/health`, { method: 'GET' })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          apiHealthyCache = false;
          apiHealthCheckedAt = Date.now();
          return false;
        }
        const data = (await res.json().catch(() => null)) as
          | { status?: string; service?: string }
          | null;
        const valid = data?.status === 'ok' && data?.service === 'AUREVIA REST API';
        apiHealthyCache = valid;
        apiHealthCheckedAt = Date.now();
        return valid;
      })
      .catch(() => {
        apiHealthyCache = false;
        apiHealthCheckedAt = Date.now();
        return false;
      });
  }
  return apiHealthPromise;
}

function getApiToken(): string | null {
  try {
    return sessionStorage.getItem(KEYS.apiToken);
  } catch {
    return null;
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getApiToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    if (res.status === 405) {
      apiHealthyCache = false;
      apiHealthCheckedAt = Date.now();
      throw new Error(
        'API endpoint rejected POST (HTTP 405). Ensure the Express backend server is running rather than static-only hosting.',
      );
    }
    const errBody = await res.json().catch(() => ({}));
    throw new Error((errBody as { error?: string }).error || `API error ${res.status}`);
  }
  return (await res.json()) as T;
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage limits gracefully
  }
}

export type BackendMode = 'supabase' | 'rest-api' | 'demo-local';

export interface AdminSession {
  email: string;
  name: string;
  role: 'admin' | 'sales_rep';
  mode: BackendMode;
}

export const dataService = {
  getBackendMode(): BackendMode {
    if (isSupabaseConfigured) return 'supabase';
    if (apiHealthyCache === true) return 'rest-api';
    return 'demo-local';
  },

  async detectBackendMode(): Promise<BackendMode> {
    if (isSupabaseConfigured) return 'supabase';
    const ok = await isRestApiAvailable();
    return ok ? 'rest-api' : 'demo-local';
  },

  // --- PUBLIC PORTFOLIO READS ---
  async getProjects(): Promise<Project[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('projects')
        .select('*, project_configurations(*), project_amenities(*), project_images(*), construction_updates(*)')
        .order('featured', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          subtitle: row.subtitle,
          location: row.location,
          city: row.city,
          status: row.status,
          propertyType: row.property_type,
          tagline: row.tagline,
          description: row.description,
          completionYear: row.completion_year ?? undefined,
          numBuildings: row.num_buildings ?? 1,
          numUnits: row.num_units ?? 1,
          constructionProgress: row.construction_progress ?? 0,
          currentStage: row.current_stage ?? '',
          expectedPossession: row.expected_possession ?? undefined,
          expectedLaunch: row.expected_launch ?? undefined,
          startingPriceInr: Number(row.starting_price_inr ?? 0),
          priceDisplay: row.price_display,
          carpetAreaRange: row.carpet_area_range,
          reraNumber: row.rera_number,
          heroImage: row.hero_image,
          videoLabel: row.video_url || `${row.name} Architectural Film`,
          brochureTitle: row.brochure_url || `${row.name} — Dossier`,
          latitude: row.latitude ?? 19.01,
          longitude: row.longitude ?? 72.82,
          featured: Boolean(row.featured),
          highlights: Array.isArray(row.highlights) ? row.highlights : [],
          nearbyLandmarks: Array.isArray(row.nearby_landmarks) ? row.nearby_landmarks : [],
          floorPlans: Array.isArray(row.floor_plans) ? row.floor_plans : [],
          configurations: (row.project_configurations || []).map((c: Record<string, unknown>) => ({
            id: String(c.id),
            name: String(c.name),
            carpetAreaSqft: Number(c.carpet_area_sqft),
            superBuiltUpSqft: Number(c.super_built_up_sqft || c.carpet_area_sqft),
            startingPriceInr: Number(c.starting_price_inr),
            priceDisplay: String(c.price_display),
            facing: String(c.facing || 'Panoramic'),
            availability: (c.availability as Project['configurations'][0]['availability']) || 'Available',
          })),
          amenities: (row.project_amenities || []).map((a: Record<string, unknown>) => ({
            id: String(a.id),
            category: (a.category as Project['amenities'][0]['category']) || 'Architecture',
            title: String(a.title),
            description: String(a.description || ''),
          })),
          images: (row.project_images || []).map((img: Record<string, unknown>) => ({
            id: String(img.id),
            imageUrl: String(img.image_url),
            caption: String(img.caption || ''),
            category: (img.category as Project['images'][0]['category']) || 'Exterior',
          })),
          constructionUpdates: (row.construction_updates || []).map((u: Record<string, unknown>) => ({
            id: String(u.id),
            milestoneTitle: String(u.milestone_title),
            updateDate: String(u.update_date),
            progressPercent: Number(u.progress_percent),
            summary: String(u.summary || ''),
            imageUrl: u.image_url ? String(u.image_url) : undefined,
          })),
        }));
      }
    }

    if (await isRestApiAvailable()) {
      try {
        return await apiFetch<Project[]>('/projects');
      } catch {
        // Fallback to local seed
      }
    }

    return readLocal<Project[]>(KEYS.projects, INITIAL_PROJECTS);
  },

  async getProjectBySlug(slug: string): Promise<Project | undefined> {
    if (await isRestApiAvailable()) {
      try {
        return await apiFetch<Project>(`/projects/${encodeURIComponent(slug)}`);
      } catch {
        // Fallback
      }
    }
    const projects = await this.getProjects();
    return projects.find((p) => p.slug === slug);
  },

  async getStatistics(): Promise<SiteStatistic[]> {
    if (supabase) {
      const { data, error } = await supabase.from('site_statistics').select('*').order('sort_order');
      if (!error && data && data.length > 0) {
        return data.map((s) => ({
          id: s.id,
          label: s.label,
          sublabel: 'Portfolio figure',
          value: Number(s.value),
          decimals: s.decimals,
          prefix: s.prefix,
          suffix: s.suffix,
          sortOrder: s.sort_order,
        }));
      }
    }

    if (await isRestApiAvailable()) {
      try {
        return await apiFetch<SiteStatistic[]>('/statistics');
      } catch {
        // Fallback
      }
    }

    return readLocal<SiteStatistic[]>(KEYS.stats, INITIAL_STATISTICS);
  },

  async updateStatistics(stats: SiteStatistic[]): Promise<SiteStatistic[]> {
    if (supabase) {
      const { error } = await supabase.from('site_statistics').upsert(
        stats.map((s) => ({
          id: s.id,
          label: s.label,
          value: s.value,
          decimals: s.decimals,
          prefix: s.prefix,
          suffix: s.suffix,
          sort_order: s.sortOrder,
        })),
      );
      if (!error) return stats;
      console.error('[AUREVIA Supabase] updateStatistics failed:', error.message);
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<SiteStatistic[]>('/admin/statistics', {
        method: 'PUT',
        body: JSON.stringify(stats),
      });
    }

    writeLocal(KEYS.stats, stats);
    return stats;
  },

  async getTestimonials(): Promise<Testimonial[]> {
    if (supabase) {
      const { data, error } = await supabase.from('testimonials').select('*');
      if (!error && data && data.length > 0) {
        return data.map((t) => ({
          id: t.id,
          customerName: t.customer_name,
          designation: t.designation,
          projectName: t.project_name,
          residenceType: t.residence_type,
          quote: t.quote,
          story: t.story,
          rating: t.rating,
          isDemo: Boolean(t.is_demo),
        }));
      }
    }

    if (await isRestApiAvailable()) {
      try {
        return await apiFetch<Testimonial[]>('/testimonials');
      } catch {
        // Fallback
      }
    }

    return readLocal<Testimonial[]>(KEYS.testimonials, INITIAL_TESTIMONIALS);
  },

  // --- PUBLIC WRITE-ONLY SUBMISSIONS ---
  async submitEnquiry(
    payload: Omit<Enquiry, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'activities'> & {
      message?: string;
    },
  ): Promise<{ referenceId: string; persistedTo?: string }> {
    if (supabase) {
      const referenceId = `AUR-${Date.now().toString().slice(-6)}`;
      const { error } = await supabase.from('enquiries').insert({
        full_name: payload.fullName,
        age_range: payload.ageRange,
        gender: payload.gender,
        mobile: payload.mobile,
        email: payload.email,
        current_city: payload.currentCity,
        occupation: payload.occupation,
        employment_type: payload.employmentType,
        annual_income_range: payload.annualIncomeRange,
        company_name: payload.companyName,
        interested_project_id: toUuidOrNull(payload.interestedProjectId),
        interested_project_name: payload.interestedProjectName,
        preferred_location: payload.preferredLocation,
        configuration: payload.configuration,
        budget_range: payload.budgetRange,
        purchase_purpose: payload.purchasePurpose,
        purchase_timeline: payload.purchaseTimeline,
        financing_preference: payload.financingPreference,
        privacy_consent: payload.privacyConsent,
        source: payload.source,
      });
      if (!error) return { referenceId, persistedTo: 'supabase' };
      console.error('[AUREVIA Supabase] submitEnquiry failed:', error.message);
    }

    if (await isRestApiAvailable(true)) {
      try {
        return await apiFetch<{ referenceId: string; persistedTo?: string }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } catch (err) {
        // Only fall back locally if the host rejected POST (405) as a static site;
        // rethrow genuine 400 validation errors so the user can fix invalid inputs.
        if (!(err instanceof Error && err.message.includes('HTTP 405'))) {
          throw err;
        }
      }
    }

    const referenceId = `AUR-${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();
    const existing = readLocal<Enquiry[]>(KEYS.enquiries, INITIAL_ENQUIRIES);
    const created: Enquiry = {
      ...payload,
      id: referenceId,
      status: 'New',
      createdAt: now,
      updatedAt: now,
      activities: [
        {
          id: `act-${Date.now()}`,
          enquiryId: referenceId,
          authorName: 'Customer',
          activityType: 'Note',
          note: payload.message?.trim()
            ? `Customer Message (${payload.source}): ${payload.message.trim()}`
            : `Enquiry captured via ${payload.source}.`,
          createdAt: now,
        },
      ],
    };
    writeLocal(KEYS.enquiries, [created, ...existing]);
    return { referenceId, persistedTo: 'local-demo' };
  },

  async submitSiteVisit(
    payload: Omit<SiteVisit, 'id' | 'status' | 'createdAt'>,
  ): Promise<{ referenceId: string; persistedTo?: string }> {
    if (supabase) {
      const referenceId = `SV-${Date.now().toString().slice(-5)}`;
      const { error } = await supabase.from('site_visits').insert({
        project_id: toUuidOrNull(payload.projectId),
        project_name: payload.projectName,
        visitor_name: payload.visitorName,
        mobile: payload.mobile,
        email: payload.email,
        preferred_date: payload.preferredDate,
        preferred_slot: payload.preferredSlot,
        guests: payload.guests,
        notes: payload.notes,
      });
      if (!error) return { referenceId, persistedTo: 'supabase' };
      console.error('[AUREVIA Supabase] submitSiteVisit failed:', error.message);
    }

    if (await isRestApiAvailable(true)) {
      try {
        return await apiFetch<{ referenceId: string; persistedTo?: string }>('/site-visits', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } catch (err) {
        if (!(err instanceof Error && err.message.includes('HTTP 405'))) {
          throw err;
        }
      }
    }

    const referenceId = `SV-${Date.now().toString().slice(-5)}`;
    const now = new Date().toISOString();
    const existing = readLocal<SiteVisit[]>(KEYS.siteVisits, INITIAL_SITE_VISITS);
    const created: SiteVisit = {
      ...payload,
      id: referenceId,
      status: 'Requested',
      createdAt: now,
    };
    writeLocal(KEYS.siteVisits, [created, ...existing]);
    return { referenceId, persistedTo: 'local-demo' };
  },

  async submitCareerApplication(payload: {
    roleTitle: string;
    fullName: string;
    email: string;
    portfolioUrl?: string;
    coverNote?: string;
  }): Promise<{ referenceId: string }> {
    if (await isRestApiAvailable(true)) {
      try {
        return await apiFetch<{ referenceId: string }>('/careers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } catch (err) {
        if (!(err instanceof Error && err.message.includes('HTTP 405'))) {
          throw err;
        }
      }
    }
    return { referenceId: `CAR-${Date.now().toString().slice(-5)}` };
  },

  // --- ADMIN AUTHENTICATION ---
  async getAdminSession(): Promise<AdminSession | null> {
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        return {
          email: data.session.user.email || 'staff@aurevia',
          name: data.session.user.user_metadata?.full_name || 'Aurevia Director',
          role: 'admin',
          mode: 'supabase',
        };
      }
      return null;
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      try {
        const res = await apiFetch<{ user: { email: string; name: string; role: 'admin' | 'sales_rep' } }>(
          '/auth/me',
        );
        return { ...res.user, mode: 'rest-api' };
      } catch {
        sessionStorage.removeItem(KEYS.apiToken);
        return null;
      }
    }

    try {
      const raw = sessionStorage.getItem(KEYS.adminSession);
      return raw ? (JSON.parse(raw) as AdminSession) : null;
    } catch {
      return null;
    }
  },

  async signInWithSupabase(email: string, password: string): Promise<{ session?: AdminSession; error?: string }> {
    if (!supabase) {
      return { error: 'Supabase environment variables are not configured.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { error: error?.message || 'Invalid credentials.' };
    }
    const session: AdminSession = {
      email: data.user.email || email,
      name: data.user.user_metadata?.full_name || email.split('@')[0],
      role: 'admin',
      mode: 'supabase',
    };
    return { session };
  },

  async signInWithRestApi(
    email: string,
    password: string,
  ): Promise<{ session?: AdminSession; error?: string }> {
    try {
      const data = await apiFetch<{
        token: string;
        user: { email: string; name: string; role: 'admin' | 'sales_rep' };
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      sessionStorage.setItem(KEYS.apiToken, data.token);
      return { session: { ...data.user, mode: 'rest-api' } };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Login failed.' };
    }
  },

  async enterDemoAdminSession(operatorName = 'Director — Demo Workspace'): Promise<AdminSession> {
    const session: AdminSession = {
      email: 'demo-director@aurevia.local',
      name: operatorName,
      role: 'admin',
      mode: 'demo-local',
    };
    sessionStorage.setItem(KEYS.adminSession, JSON.stringify(session));
    return session;
  },

  async signOutAdmin(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    }
    sessionStorage.removeItem(KEYS.apiToken);
    sessionStorage.removeItem(KEYS.adminSession);
  },

  // --- ADMIN CRM & CMS OPERATIONS ---
  async getEnquiries(): Promise<Enquiry[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*, lead_activities(*)')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((e) => ({
          id: e.id,
          fullName: e.full_name,
          ageRange: e.age_range ?? undefined,
          gender: e.gender ?? undefined,
          mobile: e.mobile,
          email: e.email,
          currentCity: e.current_city,
          occupation: e.occupation ?? undefined,
          employmentType: e.employment_type ?? undefined,
          annualIncomeRange: e.annual_income_range ?? undefined,
          companyName: e.company_name ?? undefined,
          interestedProjectId: e.interested_project_id ?? undefined,
          interestedProjectName: e.interested_project_name || 'General Portfolio',
          preferredLocation: e.preferred_location || '',
          configuration: e.configuration || '',
          budgetRange: e.budget_range || '',
          purchasePurpose: e.purchase_purpose || '',
          purchaseTimeline: e.purchase_timeline || '',
          financingPreference: e.financing_preference || '',
          privacyConsent: Boolean(e.privacy_consent),
          status: e.status as LeadStatus,
          assignedRepId: e.assigned_rep_id ?? undefined,
          source: e.source,
          createdAt: e.created_at,
          updatedAt: e.updated_at,
          activities: (e.lead_activities || []).map((a: Record<string, unknown>) => ({
            id: String(a.id),
            enquiryId: String(a.enquiry_id),
            authorName: String(a.author_name),
            activityType: (a.activity_type as LeadActivity['activityType']) || 'Note',
            note: String(a.note),
            createdAt: String(a.created_at),
          })),
        }));
      }
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<Enquiry[]>('/admin/enquiries');
    }

    return readLocal<Enquiry[]>(KEYS.enquiries, INITIAL_ENQUIRIES);
  },

  async updateEnquiry(
    id: string,
    patch: Partial<Pick<Enquiry, 'status' | 'assignedRepId'>>,
  ): Promise<Enquiry[]> {
    const now = new Date().toISOString();
    if (supabase) {
      const { error } = await supabase
        .from('enquiries')
        .update({
          ...(patch.status ? { status: patch.status } : {}),
          ...(patch.assignedRepId !== undefined ? { assigned_rep_id: toUuidOrNull(patch.assignedRepId) } : {}),
          updated_at: now,
        })
        .eq('id', id);
      if (!error) return await this.getEnquiries();
      console.error('[AUREVIA Supabase] updateEnquiry failed:', error.message);
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<Enquiry[]>(`/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    }

    const list = readLocal<Enquiry[]>(KEYS.enquiries, INITIAL_ENQUIRIES);
    const updated = list.map((item) =>
      item.id === id ? { ...item, ...patch, updatedAt: now } : item,
    );
    writeLocal(KEYS.enquiries, updated);
    return updated;
  },

  async addLeadActivity(
    enquiryId: string,
    activity: Omit<LeadActivity, 'id' | 'enquiryId' | 'createdAt'>,
  ): Promise<Enquiry[]> {
    const now = new Date().toISOString();
    const newActivity: LeadActivity = {
      id: `act-${Date.now()}`,
      enquiryId,
      authorName: activity.authorName,
      activityType: activity.activityType,
      note: activity.note,
      createdAt: now,
    };

    if (supabase) {
      const { error } = await supabase.from('lead_activities').insert({
        enquiry_id: enquiryId,
        author_name: activity.authorName,
        activity_type: activity.activityType,
        note: activity.note,
      });
      if (!error) return await this.getEnquiries();
      console.error('[AUREVIA Supabase] addLeadActivity failed:', error.message);
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<Enquiry[]>(`/admin/enquiries/${encodeURIComponent(enquiryId)}/activities`, {
        method: 'POST',
        body: JSON.stringify(activity),
      });
    }

    const list = readLocal<Enquiry[]>(KEYS.enquiries, INITIAL_ENQUIRIES);
    const updated = list.map((item) =>
      item.id === enquiryId
        ? { ...item, updatedAt: now, activities: [newActivity, ...item.activities] }
        : item,
    );
    writeLocal(KEYS.enquiries, updated);
    return updated;
  },

  async getSalesReps(): Promise<SalesRepresentative[]> {
    if (supabase) {
      const { data, error } = await supabase.from('sales_representatives').select('*');
      if (!error && data && data.length > 0) {
        return data.map((r) => ({
          id: r.id,
          name: r.name,
          title: r.title,
          email: r.email,
          phone: r.phone || '',
          region: r.region || '',
          active: Boolean(r.active),
        }));
      }
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<SalesRepresentative[]>('/admin/sales-reps');
    }

    return readLocal<SalesRepresentative[]>(KEYS.reps, INITIAL_SALES_REPS);
  },

  async getSiteVisits(): Promise<SiteVisit[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('site_visits')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((v) => ({
          id: v.id,
          projectId: v.project_id || '',
          projectName: v.project_name,
          visitorName: v.visitor_name,
          mobile: v.mobile,
          email: v.email,
          preferredDate: v.preferred_date,
          preferredSlot: v.preferred_slot,
          guests: v.guests,
          notes: v.notes ?? undefined,
          status: v.status,
          createdAt: v.created_at,
        }));
      }
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<SiteVisit[]>('/admin/site-visits');
    }

    return readLocal<SiteVisit[]>(KEYS.siteVisits, INITIAL_SITE_VISITS);
  },

  async updateSiteVisitStatus(id: string, status: SiteVisit['status']): Promise<SiteVisit[]> {
    if (supabase) {
      const { error } = await supabase.from('site_visits').update({ status }).eq('id', id);
      if (!error) return await this.getSiteVisits();
      console.error('[AUREVIA Supabase] updateSiteVisitStatus failed:', error.message);
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<SiteVisit[]>(`/admin/site-visits/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }

    const list = readLocal<SiteVisit[]>(KEYS.siteVisits, INITIAL_SITE_VISITS);
    const updated = list.map((v) => (v.id === id ? { ...v, status } : v));
    writeLocal(KEYS.siteVisits, updated);
    return updated;
  },

  async upsertProject(project: Project): Promise<Project[]> {
    if (supabase) {
      const projectUuid = toUuidOrNull(project.id);
      const { error } = await supabase.from('projects').upsert(
        {
          ...(projectUuid ? { id: projectUuid } : {}),
          slug: project.slug,
          name: project.name,
          subtitle: project.subtitle,
          location: project.location,
          city: project.city,
          status: project.status,
          property_type: project.propertyType,
          tagline: project.tagline,
          description: project.description,
          completion_year: project.completionYear ?? null,
          num_buildings: project.numBuildings,
          num_units: project.numUnits,
          construction_progress: project.constructionProgress,
          current_stage: project.currentStage,
          expected_possession: project.expectedPossession ?? null,
          expected_launch: project.expectedLaunch ?? null,
          starting_price_inr: project.startingPriceInr,
          price_display: project.priceDisplay,
          carpet_area_range: project.carpetAreaRange,
          rera_number: project.reraNumber,
          hero_image: project.heroImage,
          featured: project.featured,
          highlights: project.highlights,
          nearby_landmarks: project.nearbyLandmarks,
          floor_plans: project.floorPlans,
        },
        { onConflict: 'slug' },
      );
      if (!error) return await this.getProjects();
      console.error('[AUREVIA Supabase] upsertProject failed:', error.message);
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<Project[]>(`/admin/projects/${encodeURIComponent(project.id)}`, {
        method: 'PUT',
        body: JSON.stringify(project),
      });
    }

    const existing = readLocal<Project[]>(KEYS.projects, INITIAL_PROJECTS);
    const exists = existing.some((p) => p.id === project.id);
    const updated = exists
      ? existing.map((p) => (p.id === project.id ? project : p))
      : [project, ...existing];
    writeLocal(KEYS.projects, updated);
    return updated;
  },

  async addConstructionUpdate(
    projectId: string,
    update: Omit<ConstructionUpdate, 'id'>,
  ): Promise<Project[]> {
    const newUpdate: ConstructionUpdate = { ...update, id: `cu-${Date.now()}` };
    const projectUuid = toUuidOrNull(projectId);
    if (supabase && projectUuid) {
      const { error } = await supabase.from('construction_updates').insert({
        project_id: projectUuid,
        milestone_title: update.milestoneTitle,
        update_date: update.updateDate,
        progress_percent: update.progressPercent,
        summary: update.summary,
        image_url: update.imageUrl ?? null,
      });
      await supabase
        .from('projects')
        .update({ construction_progress: update.progressPercent, current_stage: update.milestoneTitle })
        .eq('id', projectUuid);
      if (!error) return await this.getProjects();
      console.error('[AUREVIA Supabase] addConstructionUpdate failed:', error.message);
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      return await apiFetch<Project[]>(`/admin/projects/${encodeURIComponent(projectId)}/updates`, {
        method: 'POST',
        body: JSON.stringify(update),
      });
    }

    const existing = readLocal<Project[]>(KEYS.projects, INITIAL_PROJECTS);
    const updated = existing.map((p) =>
      p.id === projectId
        ? {
            ...p,
            constructionProgress: update.progressPercent,
            currentStage: update.milestoneTitle,
            constructionUpdates: [newUpdate, ...p.constructionUpdates],
          }
        : p,
    );
    writeLocal(KEYS.projects, updated);
    return updated;
  },

  async uploadMediaFile(file: File, bucket: 'project-media' | 'project-brochures'): Promise<string> {
    if (supabase) {
      const path = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        return data.publicUrl;
      }
    }

    if ((await isRestApiAvailable()) && getApiToken()) {
      const form = new FormData();
      form.append('file', file);
      const res = await apiFetch<{ url: string }>('/admin/upload', {
        method: 'POST',
        body: form,
      });
      return res.url;
    }

    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
  },

  exportEnquiriesCSV(enquiries: Enquiry[], reps: SalesRepresentative[]): void {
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
    const escape = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = enquiries.map((e) => {
      const repName = reps.find((r) => r.id === e.assignedRepId)?.name || 'Unassigned';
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
        repName,
        e.source,
        e.createdAt,
      ]
        .map(escape)
        .join(',');
    });
    const csv = [headers.map(escape).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aurevia-crm-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  },

  downloadProjectBrochure(project: Project): void {
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${project.brochureTitle}</title>
<style>
  body { font-family: Georgia, serif; background: #101216; color: #F5F1E8; padding: 48px; max-width: 820px; margin: auto; line-height: 1.6; }
  .brand { color: #C8A96E; letter-spacing: 0.28em; font-size: 12px; text-transform: uppercase; font-family: sans-serif; }
  h1 { font-size: 42px; margin: 12px 0 4px; font-weight: 500; }
  .sub { color: #A5A5A5; font-size: 18px; margin-bottom: 24px; }
  .meta { border-top: 1px solid rgba(200,169,110,0.35); border-bottom: 1px solid rgba(200,169,110,0.35); padding: 18px 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; font-family: sans-serif; font-size: 13px; }
  .label { color: #A5A5A5; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; }
  .val { color: #F5F1E8; font-weight: 600; margin-top: 4px; }
  h2 { color: #C8A96E; font-size: 22px; margin-top: 32px; border-bottom: 1px solid rgba(245,241,232,0.12); padding-bottom: 6px; }
  ul { padding-left: 20px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-family: sans-serif; font-size: 13px; }
  th, td { text-align: left; padding: 10px; border-bottom: 1px solid rgba(245,241,232,0.12); }
  th { color: #C8A96E; font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; }
  .disclaimer { margin-top: 40px; padding: 16px; border: 1px solid rgba(200,169,110,0.3); font-family: sans-serif; font-size: 11px; color: #A5A5A5; }
</style>
</head>
<body>
  <div class="brand">AUREVIA REALTY &amp; DEVELOPMENTS • PRIVATE DOSSIER</div>
  <h1>${project.name}</h1>
  <div class="sub">${project.subtitle} — ${project.location}</div>
  <div class="meta">
    <div><div class="label">Status</div><div class="val">${project.status.toUpperCase()} (${project.constructionProgress}%)</div></div>
    <div><div class="label">Indicative Pricing</div><div class="val">${project.priceDisplay}</div></div>
    <div><div class="label">Carpet Area</div><div class="val">${project.carpetAreaRange}</div></div>
  </div>
  <h2>Architectural Overview</h2>
  <p>${project.description}</p>
  <h2>Signature Highlights</h2>
  <ul>${project.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
  <h2>Residence Configurations (Illustrative)</h2>
  <table>
    <thead><tr><th>Configuration</th><th>Carpet Area</th><th>Orientation</th><th>Indicative Price</th></tr></thead>
    <tbody>${project.configurations
      .map(
        (c) =>
          `<tr><td>${c.name}</td><td>${c.carpetAreaSqft.toLocaleString('en-IN')} sq. ft.</td><td>${c.facing}</td><td>${c.priceDisplay}</td></tr>`,
      )
      .join('')}</tbody>
  </table>
  <div class="disclaimer">
    <strong>Demonstration Disclosure:</strong> ${project.reraNumber}. AUREVIA Realty &amp; Developments is a fictional luxury developer showcase. All specifications, pricing, and completion timelines in this downloadable dossier are illustrative demonstration content.
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.slug}-aurevia-brochure.html`;
    link.click();
    URL.revokeObjectURL(url);
  },
};
