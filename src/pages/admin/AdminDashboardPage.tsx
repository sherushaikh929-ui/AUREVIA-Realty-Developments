import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Sliders,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { dataService, type AdminSession } from '../../services/dataService';
import {
  LEAD_STATUSES,
  type Enquiry,
  type LeadStatus,
  type Project,
  type ProjectStatus,
  type PropertyType,
  type SalesRepresentative,
  type SiteStatistic,
  type SiteVisit,
} from '../../types';
import { getAnalyticsLog } from '../../utils/analytics';
import { SEOHead } from '../../components/common/SEOHead';

type AdminTab = 'overview' | 'leads' | 'visits' | 'projects' | 'stats';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reps, setReps] = useState<SalesRepresentative[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);
  const [stats, setStats] = useState<SiteStatistic[]>([]);

  // CRM Filters & Selected Lead
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [projectFilter, setProjectFilter] = useState<string>('All');
  const [selectedLead, setSelectedLead] = useState<Enquiry | null>(null);
  const [noteInput, setNoteInput] = useState('');

  // Project Editor / Creator State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isNewProjectModal, setIsNewProjectModal] = useState(false);
  const [milestoneProject, setMilestoneProject] = useState<Project | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestonePct, setMilestonePct] = useState(50);
  const [milestoneDate, setMilestoneDate] = useState('2026-12-05');
  const [milestoneSummary, setMilestoneSummary] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  useEffect(() => {
    dataService.getAdminSession().then((sess) => {
      if (!sess) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setSession(sess);
      Promise.all([
        dataService.getEnquiries(),
        dataService.getSalesReps(),
        dataService.getProjects(),
        dataService.getSiteVisits(),
        dataService.getStatistics(),
      ]).then(([enq, repList, projList, visits, statList]) => {
        setEnquiries(enq);
        setReps(repList);
        setProjects(projList);
        setSiteVisits(visits);
        setStats(statList);
      });
    });
  }, [navigate]);

  const metrics = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'New').length;
    const qualifiedCount = enquiries.filter((e) =>
      ['Interested', 'Site Visit Scheduled', 'Negotiation'].includes(e.status),
    ).length;
    const convertedCount = enquiries.filter((e) => e.status === 'Converted').length;
    const conversionRate = total > 0 ? ((convertedCount / total) * 100).toFixed(1) : '0.0';
    return {
      total,
      newCount,
      qualifiedCount,
      siteVisitsCount: siteVisits.length,
      convertedCount,
      conversionRate,
    };
  }, [enquiries, siteVisits]);

  const filteredLeads = useMemo(() => {
    return enquiries.filter((e) => {
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (projectFilter !== 'All' && e.interestedProjectName !== projectFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          e.fullName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.mobile.toLowerCase().includes(q) ||
          e.currentCity.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enquiries, statusFilter, projectFilter, searchTerm]);

  const pipelineCounts = useMemo(
    () =>
      LEAD_STATUSES.map((s) => ({
        status: s,
        count: enquiries.filter((e) => e.status === s).length,
      })),
    [enquiries],
  );

  const projectDemand = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of enquiries) {
      map.set(e.interestedProjectName, (map.get(e.interestedProjectName) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [enquiries]);

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    const updated = await dataService.updateEnquiry(leadId, { status: newStatus });
    const withLog = await dataService.addLeadActivity(leadId, {
      authorName: session?.name || 'Admin',
      activityType: 'Status Change',
      note: `Lead status updated to ${newStatus}.`,
    });
    setEnquiries(withLog || updated);
    const refreshed = (withLog || updated).find((item) => item.id === leadId) || null;
    setSelectedLead(refreshed);
  };

  const handleRepChange = async (leadId: string, repId: string) => {
    const updated = await dataService.updateEnquiry(leadId, { assignedRepId: repId });
    setEnquiries(updated);
    setSelectedLead(updated.find((item) => item.id === leadId) || null);
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !noteInput.trim()) return;
    const updated = await dataService.addLeadActivity(selectedLead.id, {
      authorName: session?.name || 'Admin',
      activityType: 'Note',
      note: noteInput.trim(),
    });
    setEnquiries(updated);
    setSelectedLead(updated.find((item) => item.id === selectedLead.id) || null);
    setNoteInput('');
  };

  const handleProjectImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    const url = await dataService.uploadMediaFile(file, 'project-media');
    setEditingProject({ ...editingProject, heroImage: url });
  };

  const handleProjectBrochureUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;
    await dataService.uploadMediaFile(file, 'project-brochures');
    setEditingProject({ ...editingProject, brochureTitle: file.name });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const updated = await dataService.upsertProject(editingProject);
    setProjects(updated);
    setEditingProject(null);
    setIsNewProjectModal(false);
    setSaveNotice(`Saved project "${editingProject.name}"`);
    setTimeout(() => setSaveNotice(''), 3000);
  };

  const handleSaveMilestone = async (e: FormEvent) => {
    e.preventDefault();
    if (!milestoneProject || !milestoneTitle.trim()) return;
    const updated = await dataService.addConstructionUpdate(milestoneProject.id, {
      milestoneTitle: milestoneTitle.trim(),
      updateDate: milestoneDate,
      progressPercent: milestonePct,
      summary: milestoneSummary.trim() || 'Scheduled engineering milestone logged.',
    });
    setProjects(updated);
    setMilestoneProject(null);
    setMilestoneTitle('');
    setMilestoneSummary('');
    setSaveNotice('Construction progress update published.');
    setTimeout(() => setSaveNotice(''), 3000);
  };

  const handleSaveStats = async () => {
    const updated = await dataService.updateStatistics(stats);
    setStats(updated);
    setSaveNotice('Homepage animated statistics updated.');
    setTimeout(() => setSaveNotice(''), 3000);
  };

  const openNewProject = () => {
    const id = `proj-${Date.now()}`;
    setEditingProject({
      id,
      slug: `aurevia-project-${Date.now().toString().slice(-4)}`,
      name: 'AUREVIA NEW LANDMARK',
      subtitle: 'Luxury Sky Residences',
      location: 'Worli, Mumbai',
      city: 'Mumbai',
      status: 'upcoming',
      propertyType: 'Sky Residences',
      tagline: 'Sculpted stone residences designed for timeless urban poise.',
      description: 'New luxury architectural concept created via AUREVIA Admin CMS.',
      numBuildings: 1,
      numUnits: 48,
      constructionProgress: 5,
      currentStage: 'Pre-Launch Masterplanning',
      expectedLaunch: 'Q4 2027 (Proposed)',
      startingPriceInr: 120000000,
      priceDisplay: '₹12.00 Cr onwards (Demo)',
      carpetAreaRange: '3,100 – 4,800 sq. ft.',
      reraNumber: 'DEMO-RERA-NEW-ILLUSTRATIVE',
      heroImage: '/images/upcoming-towers.jpg',
      videoLabel: 'Concept Film Preview',
      brochureTitle: 'Project Concept Dossier',
      latitude: 19.01,
      longitude: 72.82,
      featured: true,
      highlights: ['Private lift lobby', '12 ft clear ceiling height'],
      configurations: [
        {
          id: `cfg-${Date.now()}`,
          name: '4 BHK Sky Residence',
          carpetAreaSqft: 3400,
          superBuiltUpSqft: 4500,
          startingPriceInr: 120000000,
          priceDisplay: '₹12.00 Cr',
          facing: 'Panoramic',
          availability: 'Pre-Launch',
        },
      ],
      amenities: [
        {
          id: `am-${Date.now()}`,
          category: 'Sky Club',
          title: 'Private Horizon Pool',
          description: 'Heated infinity lap pool.',
        },
      ],
      images: [
        {
          id: `img-${Date.now()}`,
          imageUrl: '/images/upcoming-towers.jpg',
          caption: 'Primary architectural elevation',
          category: 'Exterior',
        },
      ],
      constructionUpdates: [],
      floorPlans: [],
      nearbyLandmarks: [],
    });
    setIsNewProjectModal(true);
  };

  if (!session) return null;

  const analyticsEvents = getAnalyticsLog();

  return (
    <div className="min-h-screen bg-[#101216] text-[#F5F1E8]">
      <SEOHead
        title="Executive CRM & CMS Dashboard"
        description="Protected AUREVIA CRM and project management workspace."
        canonicalPath="/admin"
      />

      {/* Top Executive Bar */}
      <header className="border-b border-[#C8A96E]/25 bg-[#0C0E12] px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-9 w-9 items-center justify-center border border-[#C8A96E]">
              <span className="font-serif text-lg text-[#C8A96E]">A</span>
            </div>
            <div>
              <h1 className="font-serif text-xl tracking-wider text-[#F5F1E8]">
                AUREVIA Executive CRM
              </h1>
              <p className="text-[11px] text-[#A5A5A5]">
                Signed in as {session.name} •{' '}
                <span className="text-[#C8A96E]">
                  {session.mode === 'supabase'
                    ? 'Supabase Live'
                    : session.mode === 'rest-api'
                      ? 'REST API + Database Live'
                      : 'Local Demo Sandbox'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {saveNotice && (
              <span className="border border-[#C8A96E]/50 bg-[#191D24] px-3 py-1.5 text-xs text-[#C8A96E]">
                {saveNotice}
              </span>
            )}
            {session.mode === 'rest-api' && (
              <a
                href="/api/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#C8A96E]/45 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>API Explorer</span>
              </a>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 border border-[#F5F1E8]/20 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[#F5F1E8] hover:border-[#C8A96E]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Public Site</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await dataService.signOutAdmin();
                navigate('/admin/login');
              }}
              className="inline-flex items-center gap-1.5 border border-rose-500/40 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto mt-4 flex max-w-[1440px] flex-wrap gap-2">
          {[
            { key: 'overview', label: 'Analytics & Overview', icon: BarChart3 },
            { key: 'leads', label: `Leads & CRM (${enquiries.length})`, icon: Users },
            { key: 'visits', label: `Site Visits (${siteVisits.length})`, icon: CalendarCheck },
            { key: 'projects', label: `Projects & Construction (${projects.length})`, icon: Building2 },
            { key: 'stats', label: 'Counter Stats', icon: Sliders },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key as AdminTab)}
                className={`inline-flex items-center gap-2 border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'border-[#C8A96E] bg-[#C8A96E] font-semibold text-[#101216]'
                    : 'border-[#F5F1E8]/10 bg-[#191D24] text-[#A5A5A5] hover:text-[#F5F1E8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8">
        {/* TAB 1: ANALYTICS & OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Total Enquiries', val: metrics.total },
                { label: 'New Leads', val: metrics.newCount },
                { label: 'Qualified Leads', val: metrics.qualifiedCount },
                { label: 'Site Visits', val: metrics.siteVisitsCount },
                { label: 'Converted Leads', val: metrics.convertedCount },
                { label: 'Conversion Rate', val: `${metrics.conversionRate}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="border border-[#F5F1E8]/10 bg-[#191D24] p-5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                    {kpi.label}
                  </span>
                  <p className="mt-2 font-serif text-4xl text-[#C8A96E]">{kpi.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Pipeline Chart */}
              <div className="border border-[#F5F1E8]/10 bg-[#191D24] p-6 lg:col-span-7">
                <h2 className="font-serif text-2xl text-[#F5F1E8]">Lead Pipeline Distribution</h2>
                <div className="mt-6 space-y-4">
                  {pipelineCounts.map((item) => {
                    const max = Math.max(...pipelineCounts.map((p) => p.count), 1);
                    const pct = (item.count / max) * 100;
                    return (
                      <div key={item.status}>
                        <div className="flex justify-between text-xs">
                          <span className="text-[#F5F1E8]">{item.status}</span>
                          <span className="font-mono text-[#C8A96E]">{item.count}</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full bg-[#101216]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.7 }}
                            className="h-full bg-[#C8A96E]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Project Demand + Telemetry */}
              <div className="space-y-6 lg:col-span-5">
                <div className="border border-[#F5F1E8]/10 bg-[#191D24] p-6">
                  <h2 className="font-serif text-2xl text-[#F5F1E8]">Demand by Development</h2>
                  <div className="mt-5 space-y-3">
                    {projectDemand.map((pd) => (
                      <div
                        key={pd.name}
                        className="flex items-center justify-between border-b border-[#F5F1E8]/10 pb-2 text-xs"
                      >
                        <span className="text-[#F5F1E8]">{pd.name}</span>
                        <span className="font-mono text-[#C8A96E]">{pd.count} leads</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-[#F5F1E8]/10 bg-[#191D24] p-6">
                  <h2 className="font-serif text-2xl text-[#F5F1E8]">
                    Marketing &amp; Conversion Event Log
                  </h2>
                  <p className="mt-1 text-xs text-[#A5A5A5]">
                    GA4 / GTM / Meta Pixel ready `dataLayer` events captured this session:
                  </p>
                  <div className="mt-4 max-h-44 space-y-2 overflow-y-auto text-xs">
                    {analyticsEvents.length === 0 ? (
                      <p className="text-[#A5A5A5]">No interaction events recorded yet.</p>
                    ) : (
                      analyticsEvents.slice(0, 8).map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between border border-[#F5F1E8]/5 bg-[#101216] px-3 py-2"
                        >
                          <span className="font-mono text-[#C8A96E]">{ev.eventName}</span>
                          <span className="truncate pl-3 text-[#A5A5A5]">{ev.label}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LEADS & CRM */}
        {tab === 'leads' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#F5F1E8]/10 bg-[#191D24] p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#A5A5A5]" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search client, mobile, city..."
                    className="border border-[#F5F1E8]/15 bg-[#101216] py-2 pl-9 pr-3 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2 text-xs text-[#F5F1E8]"
                >
                  <option value="All">All Statuses</option>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                  className="border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2 text-xs text-[#F5F1E8]"
                >
                  <option value="All">All Projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={async () => {
                  const [freshLeads, freshVisits] = await Promise.all([
                    dataService.getEnquiries(),
                    dataService.getSiteVisits(),
                  ]);
                  setEnquiries(freshLeads);
                  setSiteVisits(freshVisits);
                  setSaveNotice('Inbox refreshed.');
                  setTimeout(() => setSaveNotice(''), 2500);
                }}
                className="inline-flex items-center gap-2 border border-[#F5F1E8]/20 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[#F5F1E8] hover:border-[#C8A96E]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => dataService.exportEnquiriesCSV(filteredLeads, reps)}
                className="inline-flex items-center gap-2 border border-[#C8A96E] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV / Excel</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="overflow-x-auto border border-[#F5F1E8]/10 bg-[#191D24] lg:col-span-7">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-[#F5F1E8]/10 text-[10px] uppercase tracking-[0.18em] text-[#C8A96E]">
                    <tr>
                      <th className="px-4 py-3.5">Client</th>
                      <th className="px-4 py-3.5">Project</th>
                      <th className="px-4 py-3.5">Budget</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Advisor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F1E8]/10">
                    {filteredLeads.map((lead) => {
                      const advisor = reps.find((r) => r.id === lead.assignedRepId);
                      const active = selectedLead?.id === lead.id;
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => setSelectedLead(lead)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#C8A96E]/15' : 'hover:bg-[#101216]/60'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[#F5F1E8]">{lead.fullName}</p>
                            <p className="text-[11px] text-[#A5A5A5]">
                              {lead.mobile} • {lead.currentCity}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-[#F5F1E8]">
                            {lead.interestedProjectName}
                          </td>
                          <td className="px-4 py-3.5 text-[#A5A5A5]">{lead.budgetRange}</td>
                          <td className="px-4 py-3.5">
                            <span className="border border-[#C8A96E]/45 px-2 py-0.5 text-[10px] uppercase text-[#C8A96E]">
                              {lead.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-[#A5A5A5]">
                            {advisor?.name || 'Unassigned'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Lead Inspector Drawer */}
              <div className="border border-[#C8A96E]/30 bg-[#191D24] p-6 lg:col-span-5">
                {!selectedLead ? (
                  <p className="py-12 text-center text-xs uppercase tracking-[0.2em] text-[#A5A5A5]">
                    Select a lead row to inspect customer details, assign advisor &amp; log notes.
                  </p>
                ) : (
                  <div className="space-y-5">
                    <div className="border-b border-[#F5F1E8]/10 pb-4">
                      <span className="font-mono text-[10px] text-[#C8A96E]">
                        {selectedLead.id} • {selectedLead.source}
                      </span>
                      <h3 className="mt-1 font-serif text-2xl text-[#F5F1E8]">
                        {selectedLead.fullName}
                      </h3>
                      <p className="text-xs text-[#A5A5A5]">
                        {selectedLead.email} • {selectedLead.mobile} • {selectedLead.currentCity}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Lead Status
                        </label>
                        <select
                          value={selectedLead.status}
                          onChange={(e) =>
                            handleStatusChange(selectedLead.id, e.target.value as LeadStatus)
                          }
                          className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#101216] px-2.5 py-2 text-xs text-[#F5F1E8]"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                          Assigned Sales Rep
                        </label>
                        <select
                          value={selectedLead.assignedRepId || ''}
                          onChange={(e) => handleRepChange(selectedLead.id, e.target.value)}
                          className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#101216] px-2.5 py-2 text-xs text-[#F5F1E8]"
                        >
                          <option value="">Unassigned</option>
                          {reps.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="border border-[#F5F1E8]/10 bg-[#101216] p-3.5 text-xs text-[#A5A5A5]">
                      <p>
                        <strong className="text-[#F5F1E8]">Interest:</strong>{' '}
                        {selectedLead.interestedProjectName} ({selectedLead.configuration})
                      </p>
                      <p className="mt-1">
                        <strong className="text-[#F5F1E8]">Timeline:</strong>{' '}
                        {selectedLead.purchaseTimeline} • {selectedLead.financingPreference}
                      </p>
                      {selectedLead.occupation && (
                        <p className="mt-1">
                          <strong className="text-[#F5F1E8]">Profile:</strong>{' '}
                          {selectedLead.occupation} ({selectedLead.employmentType})
                        </p>
                      )}
                    </div>

                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input
                        type="text"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder="Add internal CRM note..."
                        className="flex-1 border border-[#F5F1E8]/15 bg-[#101216] px-3 py-2 text-xs text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-[#C8A96E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#101216]"
                      >
                        Log
                      </button>
                    </form>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#C8A96E]">
                        Internal Activity Log
                      </p>
                      <div className="mt-2 max-h-48 space-y-2 overflow-y-auto text-xs">
                        {selectedLead.activities.length === 0 ? (
                          <p className="text-[#A5A5A5]">No notes logged yet.</p>
                        ) : (
                          selectedLead.activities.map((act) => (
                            <div
                              key={act.id}
                              className="border border-[#F5F1E8]/10 bg-[#101216] p-2.5"
                            >
                              <div className="flex justify-between text-[10px] text-[#C8A96E]">
                                <span>
                                  {act.authorName} • {act.activityType}
                                </span>
                                <span className="text-[#A5A5A5]">
                                  {new Date(act.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="mt-1 text-[#F5F1E8]">{act.note}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SITE VISITS */}
        {tab === 'visits' && (
          <div className="overflow-x-auto border border-[#F5F1E8]/10 bg-[#191D24]">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-[#F5F1E8]/10 text-[10px] uppercase tracking-[0.2em] text-[#C8A96E]">
                <tr>
                  <th className="px-5 py-4">Visitor</th>
                  <th className="px-5 py-4">Project</th>
                  <th className="px-5 py-4">Date &amp; Slot</th>
                  <th className="px-5 py-4">Guests</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E8]/10">
                {siteVisits.map((v) => (
                  <tr key={v.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#F5F1E8]">{v.visitorName}</p>
                      <p className="text-[#A5A5A5]">
                        {v.mobile} • {v.email}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[#F5F1E8]">{v.projectName}</td>
                    <td className="px-5 py-4 font-mono text-[#F5F1E8]">
                      {v.preferredDate} • {v.preferredSlot}
                    </td>
                    <td className="px-5 py-4">{v.guests}</td>
                    <td className="px-5 py-4">
                      <select
                        value={v.status}
                        onChange={async (e) => {
                          const updated = await dataService.updateSiteVisitStatus(
                            v.id,
                            e.target.value as SiteVisit['status'],
                          );
                          setSiteVisits(updated);
                        }}
                        className="border border-[#F5F1E8]/15 bg-[#101216] px-2.5 py-1.5 text-xs text-[#C8A96E]"
                      >
                        <option>Requested</option>
                        <option>Confirmed</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: PROJECTS & CONSTRUCTION CMS */}
        {tab === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl text-[#F5F1E8]">
                Developments &amp; Upcoming Pipeline
              </h2>
              <button
                type="button"
                onClick={openNewProject}
                className="inline-flex items-center gap-2 bg-[#C8A96E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216]"
              >
                <Plus className="h-4 w-4" />
                <span>Create Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <div key={p.id} className="border border-[#F5F1E8]/10 bg-[#191D24] p-5">
                  <img
                    src={p.heroImage}
                    alt={p.name}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#C8A96E]">
                    <span>{p.status}</span>
                    <span>{p.constructionProgress}% Complete</span>
                  </div>
                  <h3 className="mt-1 font-serif text-2xl text-[#F5F1E8]">{p.name}</h3>
                  <p className="text-xs text-[#A5A5A5]">{p.location}</p>
                  <p className="mt-2 text-xs text-[#F5F1E8]">{p.priceDisplay}</p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(p);
                        setIsNewProjectModal(false);
                      }}
                      className="border border-[#F5F1E8]/20 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#F5F1E8] hover:border-[#C8A96E]"
                    >
                      Edit Details
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMilestoneProject(p);
                        setMilestonePct(p.constructionProgress);
                      }}
                      className="border border-[#C8A96E]/55 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#C8A96E] hover:bg-[#C8A96E] hover:text-[#101216]"
                    >
                      Update Progress
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: EDITABLE HOMEPAGE STATISTICS */}
        {tab === 'stats' && (
          <div className="max-w-3xl border border-[#F5F1E8]/10 bg-[#191D24] p-7">
            <h2 className="font-serif text-3xl text-[#F5F1E8]">
              Homepage Animated Counter Figures
            </h2>
            <p className="mt-1 text-xs text-[#A5A5A5]">
              Update any demonstration figure below and click Save to reflect live on the homepage
              count-up animation.
            </p>

            <div className="mt-6 space-y-4">
              {stats.map((s, idx) => (
                <div
                  key={s.id}
                  className="grid grid-cols-1 gap-3 border border-[#F5F1E8]/10 bg-[#101216] p-4 sm:grid-cols-4"
                >
                  <div>
                    <label className="text-[10px] uppercase text-[#A5A5A5]">Label</label>
                    <input
                      type="text"
                      value={s.label}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx] = { ...s, label: e.target.value };
                        setStats(copy);
                      }}
                      className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-2.5 py-1.5 text-xs text-[#F5F1E8]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#A5A5A5]">Prefix</label>
                    <input
                      type="text"
                      value={s.prefix}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx] = { ...s, prefix: e.target.value };
                        setStats(copy);
                      }}
                      className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-2.5 py-1.5 text-xs text-[#F5F1E8]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#A5A5A5]">Target Value</label>
                    <input
                      type="number"
                      step={s.decimals > 0 ? 0.1 : 1}
                      value={s.value}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx] = { ...s, value: Number(e.target.value) };
                        setStats(copy);
                      }}
                      className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-2.5 py-1.5 font-mono text-xs text-[#C8A96E]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#A5A5A5]">Suffix</label>
                    <input
                      type="text"
                      value={s.suffix}
                      onChange={(e) => {
                        const copy = [...stats];
                        copy[idx] = { ...s, suffix: e.target.value };
                        setStats(copy);
                      }}
                      className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-2.5 py-1.5 text-xs text-[#F5F1E8]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSaveStats}
              className="mt-6 bg-[#C8A96E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216]"
            >
              Save Statistics
            </button>
          </div>
        )}
      </main>

      {/* Edit / Create Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={handleSaveProject}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#C8A96E]/40 bg-[#101216] p-7"
          >
            <div className="flex items-center justify-between border-b border-[#F5F1E8]/10 pb-4">
              <h3 className="font-serif text-2xl text-[#F5F1E8]">
                {isNewProjectModal ? 'Create New Development' : `Edit ${editingProject.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="text-[#A5A5A5] hover:text-[#F5F1E8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">Project Name</label>
                <input
                  type="text"
                  required
                  value={editingProject.name}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">URL Slug</label>
                <input
                  type="text"
                  required
                  value={editingProject.slug}
                  onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 font-mono text-xs text-[#F5F1E8]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">Status</label>
                <select
                  value={editingProject.status}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      status: e.target.value as ProjectStatus,
                    })
                  }
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                >
                  <option value="completed">completed</option>
                  <option value="ongoing">ongoing</option>
                  <option value="upcoming">upcoming</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">Property Type</label>
                <select
                  value={editingProject.propertyType}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      propertyType: e.target.value as PropertyType,
                    })
                  }
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                >
                  <option>Sky Residences</option>
                  <option>Luxury Penthouses</option>
                  <option>Integrated Estate</option>
                  <option>Commercial Tower</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">Location</label>
                <input
                  type="text"
                  value={editingProject.location}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, location: e.target.value })
                  }
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">City</label>
                <input
                  type="text"
                  value={editingProject.city}
                  onChange={(e) => setEditingProject({ ...editingProject, city: e.target.value })}
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">
                  Price Display (Demo)
                </label>
                <input
                  type="text"
                  value={editingProject.priceDisplay}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, priceDisplay: e.target.value })
                  }
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">
                  Progress % (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editingProject.constructionProgress}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      constructionProgress: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 font-mono text-xs text-[#F5F1E8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase text-[#A5A5A5]">Tagline</label>
                <input
                  type="text"
                  value={editingProject.tagline}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, tagline: e.target.value })
                  }
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">
                  Upload Hero Image
                </label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 border border-dashed border-[#C8A96E]/50 bg-[#191D24] px-3 py-2 text-xs text-[#C8A96E]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Select Image File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProjectImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">
                  Upload Brochure File
                </label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 border border-dashed border-[#C8A96E]/50 bg-[#191D24] px-3 py-2 text-xs text-[#C8A96E]">
                  <Upload className="h-3.5 w-3.5" />
                  <span className="truncate">{editingProject.brochureTitle}</span>
                  <input
                    type="file"
                    accept=".pdf,.html"
                    onChange={handleProjectBrochureUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="border border-[#F5F1E8]/20 px-5 py-2.5 text-xs uppercase text-[#A5A5A5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#C8A96E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#101216]"
              >
                Save Development
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Construction Milestone Update Modal */}
      {milestoneProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <form
            onSubmit={handleSaveMilestone}
            className="w-full max-w-md border border-[#C8A96E]/40 bg-[#101216] p-7"
          >
            <h3 className="font-serif text-2xl text-[#F5F1E8]">
              Update Progress — {milestoneProject.name}
            </h3>
            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">
                  Milestone Title
                </label>
                <input
                  type="text"
                  required
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="e.g. Level 36 Facade Glazing Complete"
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-[#A5A5A5]">
                    Completion %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={milestonePct}
                    onChange={(e) => setMilestonePct(Number(e.target.value))}
                    className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 font-mono text-xs text-[#C8A96E]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-[#A5A5A5]">Date</label>
                  <input
                    type="date"
                    value={milestoneDate}
                    onChange={(e) => setMilestoneDate(e.target.value)}
                    className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#A5A5A5]">Summary</label>
                <textarea
                  rows={3}
                  value={milestoneSummary}
                  onChange={(e) => setMilestoneSummary(e.target.value)}
                  className="mt-1 w-full border border-[#F5F1E8]/15 bg-[#191D24] px-3 py-2 text-xs text-[#F5F1E8]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setMilestoneProject(null)}
                className="border border-[#F5F1E8]/20 px-4 py-2 text-xs text-[#A5A5A5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#C8A96E] px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#101216]"
              >
                Publish Milestone
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
