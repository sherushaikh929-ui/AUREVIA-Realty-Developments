import { PageShell, RevealBlock, SectionEyebrow } from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

export function PrivacyPolicyPage() {
  return (
    <PageShell>
      <SEOHead
        title="Privacy Policy & Demonstration Notice"
        description="Privacy Policy, data minimization standards, consent practices, and demonstration disclosures for AUREVIA Realty & Developments."
        canonicalPath="/privacy-policy"
      />

      <section className="border-b border-[#F5F1E8]/10 bg-[#101216] pb-14 pt-36">
        <div className="mx-auto max-w-[960px] px-5 sm:px-8">
          <RevealBlock>
            <SectionEyebrow label="Governance & Compliance" />
            <h1 className="mt-4 font-serif text-5xl text-[#F5F1E8]">Privacy Policy</h1>
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#A5A5A5]">
              Effective: December 2026 • Applicable to AUREVIA Demonstration Platform
            </p>
          </RevealBlock>
        </div>
      </section>

      <section className="bg-[#14171D] py-16 lg:py-24">
        <div className="mx-auto max-w-[960px] space-y-10 px-5 text-sm leading-relaxed text-[#A5A5A5] sm:px-8">
          <div>
            <h2 className="font-serif text-2xl text-[#F5F1E8]">1. Demonstration &amp; Fictional Entity Notice</h2>
            <p className="mt-3">
              AUREVIA Realty &amp; Developments is a fictional luxury real estate development
              brand created for digital product demonstration. All project listings, RERA numbers,
              pricing estimates, financial figures, customer testimonials, and timelines are
              illustrative only and do not represent a real estate offering or statutory filing.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-[#F5F1E8]">2. Data Minimization &amp; Purpose Limitation</h2>
            <p className="mt-3">
              When you submit an enquiry or site-visit request, only information relevant to
              property consultation (such as your name, city, verified contact details, and project
              preferences) is required. Optional demographic or professional fields—such as gender,
              company name, or annual income bracket—are strictly non-compulsory.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-[#F5F1E8]">3. Explicit Consent &amp; Access Controls</h2>
            <p className="mt-3">
              Submissions require explicit opt-in consent. In production Supabase deployments,
              customer enquiries and site-visit bookings are protected by PostgreSQL Row Level
              Security (RLS) so public visitors cannot read other users’ enquiries or administrative
              data; only authenticated staff roles may access the CRM dashboard.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-[#F5F1E8]">4. Analytics &amp; Marketing Tags</h2>
            <p className="mt-3">
              The platform provides readiness hooks for Google Analytics 4, Google Tag Manager, and
              Meta Pixel (`VITE_GA4_MEASUREMENT_ID`, `VITE_GTM_CONTAINER_ID`, `VITE_META_PIXEL_ID`),
              which remain inactive unless explicitly configured by the deployment owner.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
