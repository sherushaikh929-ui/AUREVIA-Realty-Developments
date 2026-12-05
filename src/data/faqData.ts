export interface FaqItem {
  id: string;
  category:
    | 'Acquisitions & Pricing'
    | 'Architecture & Engineering'
    | 'Sustainability'
    | 'Advisory & Visits';
  question: string;
  answer: string;
}

export const AUREVIA_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Acquisitions & Pricing',
    question: 'How does AUREVIA define Carpet Area versus Super Built-Up Area?',
    answer:
      'Every residence listing discloses exact RERA-style net usable Carpet Area alongside Balcony/Deck Area and Super Built-Up Area. Our interactive floor plans and Cost Estimator allow you to review spatial proportions and itemized charges transparently before booking.',
  },
  {
    id: 'faq-2',
    category: 'Acquisitions & Pricing',
    question: 'Are the pricing, RERA numbers, and completion timelines on this site live?',
    answer:
      'AUREVIA Realty & Developments is a fictional luxury real estate demonstration platform. All pricing figures (e.g., ₹8.90 Cr – ₹38.50 Cr), illustrative RERA identifiers (DEMO-RERA-*), and construction schedules are demonstration data editable via the Admin CRM.',
  },
  {
    id: 'faq-3',
    category: 'Acquisitions & Pricing',
    question: 'Can I estimate Stamp Duty, Registration, GST, and Monthly EMI before enquiring?',
    answer:
      'Yes. Visit our Advisory Workbench (/tools) to configure state/city Stamp Duty presets (Mumbai, Bengaluru, Gurugram, Kochi, Hyderabad), Registration percentages, under-construction GST, and Home Loan EMI scenarios.',
  },
  {
    id: 'faq-4',
    category: 'Architecture & Engineering',
    question: 'What acoustic and thermal standards are used in AUREVIA sky residences?',
    answer:
      'High-rise towers utilize double- or triple-laminated Low-E acoustic glazing rated up to 42 dB sound attenuation, paired with floating floor screeds and vertical limestone shading fins to reduce coastal solar heat gain.',
  },
  {
    id: 'faq-5',
    category: 'Architecture & Engineering',
    question: 'Why does AUREVIA use post-tensioned column-free floor plates?',
    answer:
      'Post-tensioned structural slabs eliminate intrusive interior columns across living salons, creating unbroken 34-to-40-foot spans that maximize natural daylight penetration and flexible interior planning.',
  },
  {
    id: 'faq-6',
    category: 'Sustainability',
    question: 'How are water conservation and indoor air quality engineered?',
    answer:
      'Developments incorporate 100% greywater tertiary treatment for landscape irrigation, deep rainwater recharge wells, high-albedo terrace finishes, MERV-14 air filtration in enclosed lobbies/towers, and EV-ready parking bays.',
  },
  {
    id: 'faq-7',
    category: 'Advisory & Visits',
    question: 'How do I schedule a private site visit or Materiality Studio walkthrough?',
    answer:
      'You can request a preferred date, time window, and guest count directly at the bottom of any Individual Project Detail page (/projects/:slug), or submit a confidential profile through our multi-step Enquire Now portal (/enquire).',
  },
  {
    id: 'faq-8',
    category: 'Advisory & Visits',
    question: 'Do you support NRI and family-office acquisitions?',
    answer:
      'Yes. Our Enquire Now portal allows selecting NRI / Institutional structuring preferences, and our Private Client Advisory desk coordinates virtual architectural walkthroughs, dossier downloads, and remote documentation guidance.',
  },
];
