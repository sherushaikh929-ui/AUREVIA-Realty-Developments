export type ProjectStatus = 'completed' | 'ongoing' | 'upcoming';

export type PropertyType =
  | 'Sky Residences'
  | 'Luxury Penthouses'
  | 'Integrated Estate'
  | 'Commercial Tower';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Site Visit Scheduled'
  | 'Negotiation'
  | 'Converted'
  | 'Lost';

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Interested',
  'Site Visit Scheduled',
  'Negotiation',
  'Converted',
  'Lost',
];

export interface ProjectConfiguration {
  id: string;
  name: string;
  carpetAreaSqft: number;
  superBuiltUpSqft: number;
  startingPriceInr: number;
  priceDisplay: string;
  facing: string;
  availability: 'Available' | 'Limited' | 'Sold Out' | 'Pre-Launch';
}

export interface ProjectAmenity {
  id: string;
  category: 'Wellness' | 'Sky Club' | 'Architecture' | 'Sustainability' | 'Concierge';
  title: string;
  description: string;
}

export interface ProjectImage {
  id: string;
  imageUrl: string;
  caption: string;
  category: 'Exterior' | 'Interiors' | 'Amenities' | 'Arrival';
}

export interface ConstructionUpdate {
  id: string;
  milestoneTitle: string;
  updateDate: string;
  progressPercent: number;
  summary: string;
  imageUrl?: string;
}

export interface FloorPlanSpec {
  id: string;
  configurationName: string;
  carpetAreaSqft: number;
  balconyAreaSqft: number;
  wings: string;
  rooms: { name: string; dimensions: string }[];
}

export interface NearbyLandmark {
  name: string;
  category: 'Transit' | 'Education' | 'Healthcare' | 'Business' | 'Lifestyle';
  distance: string;
  driveTime: string;
  xPercent: number;
  yPercent: number;
}

export interface ServiceFacilityGroup {
  category:
    | 'Swimming Pool & Aquatics'
    | 'Gym, Fitness & Wellness'
    | 'Concierge & Hospitality'
    | 'Security & Residence Inclusions';
  items: string[];
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  location: string;
  city: string;
  status: ProjectStatus;
  propertyType: PropertyType;
  tagline: string;
  description: string;
  completionYear?: number;
  numBuildings: number;
  numUnits: number;
  constructionProgress: number;
  currentStage: string;
  expectedPossession?: string;
  expectedLaunch?: string;
  startingPriceInr: number;
  priceDisplay: string;
  carpetAreaRange: string;
  reraNumber: string;
  heroImage: string;
  videoLabel: string;
  brochureTitle: string;
  brochureContent?: string;
  latitude: number;
  longitude: number;
  featured: boolean;
  highlights: string[];
  priceInclusions?: string[];
  servicesAndFacilities?: ServiceFacilityGroup[];
  configurations: ProjectConfiguration[];
  amenities: ProjectAmenity[];
  images: ProjectImage[];
  constructionUpdates: ConstructionUpdate[];
  floorPlans: FloorPlanSpec[];
  nearbyLandmarks: NearbyLandmark[];
}

export interface SiteStatistic {
  id: string;
  label: string;
  sublabel: string;
  value: number;
  decimals: number;
  prefix: string;
  suffix: string;
  sortOrder: number;
}

export interface LeadActivity {
  id: string;
  enquiryId: string;
  authorName: string;
  activityType: 'Note' | 'Status Change' | 'Call' | 'Site Visit';
  note: string;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  fullName: string;
  ageRange?: string;
  gender?: string;
  mobile: string;
  email: string;
  currentCity: string;
  occupation?: string;
  employmentType?: string;
  annualIncomeRange?: string;
  companyName?: string;
  interestedProjectId?: string;
  interestedProjectName: string;
  preferredLocation: string;
  configuration: string;
  budgetRange: string;
  purchasePurpose: string;
  purchaseTimeline: string;
  financingPreference: string;
  privacyConsent: boolean;
  status: LeadStatus;
  assignedRepId?: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  activities: LeadActivity[];
}

export interface SalesRepresentative {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  region: string;
  active: boolean;
}

export interface Testimonial {
  id: string;
  customerName: string;
  designation: string;
  projectName: string;
  residenceType: string;
  quote: string;
  story: string;
  rating: number;
  isDemo: boolean;
}

export interface SiteVisit {
  id: string;
  projectId: string;
  projectName: string;
  visitorName: string;
  mobile: string;
  email: string;
  preferredDate: string;
  preferredSlot: string;
  guests: number;
  notes?: string;
  status: 'Requested' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface BlogArticle {
  id: string;
  slug: string;
  category: 'Architecture' | 'Sustainability' | 'Market Intelligence' | 'Craftsmanship';
  title: string;
  excerpt: string;
  readTime: string;
  publishedDate: string;
  author: string;
  authorRole: string;
  coverImage: string;
  content: string[];
}

export interface AnalyticsEvent {
  id: string;
  eventName: string;
  category: string;
  label: string;
  timestamp: string;
}
