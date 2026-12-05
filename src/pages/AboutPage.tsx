import { Link } from 'react-router-dom';
import { Award, Building, Leaf, ShieldCheck } from 'lucide-react';
import {
  PageShell,
  RevealBlock,
  RevealImage,
  SectionEyebrow,
} from '../components/motion/MotionPrimitives';
import { SEOHead } from '../components/common/SEOHead';

const TIMELINE = [
  {
    year: '2001',
    title: 'Foundation of the Architectural Practice (Illustrative)',
    detail:
      'Established as a boutique urban design and stone-masonry developer in South Mumbai with a focus on low-rise heritage residences.',
  },
  {
    year: '2009',
    title: 'Expansion into Integrated Estates',
    detail:
      'Commissioned the firm’s first multi-acre botanical residential enclave in Bengaluru, introducing passive courtyard cooling.',
  },
  {
    year: '2016',
    title: 'High-Rise Engineering Division',
    detail:
      'Adopted post-tensioned column-free floor plates and unitized triple-glazed facades across coastal skyscrapers.',
  },
  {
    year: '2023',
    title: 'Aurevia Verdant Handover',
    detail:
      'Delivered 96 courtyard residences in Sadashivanagar with 78% open botanical sanctuary.',
  },
  {
    year: '2024',
    title: 'Completion of Aurevia Celestia',
    detail:
      'Twin 54-storey Worli coastal towers completed featuring a 55th-floor cantilevered sky pool.',
  },
  {
    year: '2026+',
    title: 'Next-Generation Sky Mansions & Grade-A Landmarks',
    detail:
      'Advancing Aurevia Sovereign, Monolith, Horizon, and Atelier across Mumbai, NCR, Kochi, and Hyderabad.',
  },
];

const LEADERSHIP = [
  {
    name: 'Vikramjit Singhania (Fictional)',
    role: 'Founder & Executive Chairman',
    bio: 'Leads corporate stewardship, architectural vision, and institutional capital governance across all AUREVIA developments.',
  },
  {
    name: 'Ar. Raghavendra Kulkarni (Fictional)',
    role: 'Chief Architectural Director',
    bio: 'Oversees masterplanning, facade proportioning, and material research with international design ateliers.',
  },
  {
    name: 'Meera Chatterjee (Fictional)',
    role: 'Managing Director — Engineering & Delivery',
    bio: 'Directs structural safety, acoustic quality assurance, and milestone execution across high-rise towers.',
  },
];

export function AboutPage() {
  return (
    <PageShell>
      <SEOHead
        title="About Us — Heritage & Corporate Identity"
        description="Discover the story, leadership, animated timeline, sustainability principles, and construction standards of AUREVIA Realty & Developments."
        canonicalPath="/about"
      />

      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#F5F1E8]/10 bg-[#101216] pb-20 pt-36">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <RevealBlock>
            <SectionEyebrow label="Corporate Identity" />
            <h1 className="mt-5 max-w-4xl font-serif text-5xl font-normal leading-[1.06] text-[#F5F1E8] sm:text-6xl">
              Crafting Quiet Landmarks Built to Outlast Generations.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A5A5A5]">
              AUREVIA Realty &amp; Developments is presented as an international luxury real estate
              development house grounded in architectural discipline, structural transparency, and
              human-scale sanctuary. All corporate history, leadership names, and accolades below
              are fictional demonstration content.
            </p>
          </RevealBlock>
        </div>
      </section>

      {/* Story + Photography */}
      <section className="bg-[#14171D] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <RevealImage
                src="/images/marble-lobby.jpg"
                alt="AUREVIA travertine arrival hall"
                aspectClass="aspect-[16/11]"
              />
            </div>
            <div className="lg:col-span-6">
              <RevealBlock>
                <SectionEyebrow label="Our Story & Philosophy" />
                <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8]">
                  Restraint Is the Ultimate Expression of Luxury
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#A5A5A5]">
                  Where speculative developments chase ornamental excess, AUREVIA begins with site
                  microclimate, proportion, and natural stone. Every floor plate is studied for
                  cross-ventilation, acoustic hush, and unbroken views before a single facade line
                  is drawn.
                </p>
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="border border-[#F5F1E8]/10 bg-[#101216] p-5">
                    <h3 className="font-serif text-xl text-[#C8A96E]">Vision</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A5A5A5]">
                      To define architectural permanence across India’s gateway cities through
                      low-density, daylight-rich communities.
                    </p>
                  </div>
                  <div className="border border-[#F5F1E8]/10 bg-[#101216] p-5">
                    <h3 className="font-serif text-xl text-[#C8A96E]">Mission</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A5A5A5]">
                      To pair museum-caliber craftsmanship with absolute financial, regulatory, and
                      construction transparency.
                    </p>
                  </div>
                </div>
              </RevealBlock>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Development Journey Timeline */}
      <section className="border-y border-[#F5F1E8]/10 bg-[#101216] py-24 lg:py-32">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8 lg:px-12">
          <div className="text-center">
            <SectionEyebrow label="Development Journey (Demo)" align="center" />
            <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8] sm:text-5xl">
              25+ Years of Evolving Craft
            </h2>
          </div>

          <div className="relative mt-16 space-y-10 before:absolute before:left-4 before:top-2 before:h-[calc(100%-16px)] before:w-px before:bg-[#C8A96E]/35 md:before:left-1/2">
            {TIMELINE.map((item, idx) => (
              <RevealBlock
                key={item.year}
                delay={idx * 0.08}
                className={`relative flex flex-col gap-4 pl-12 md:w-1/2 md:pl-0 ${
                  idx % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:ml-auto md:pl-12'
                }`}
              >
                <span
                  className={`absolute left-2 top-1.5 h-4 w-4 border border-[#C8A96E] bg-[#101216] md:top-1.5 ${
                    idx % 2 === 0 ? 'md:left-auto md:-right-2' : 'md:-left-2'
                  }`}
                />
                <span className="font-mono text-sm font-medium tracking-[0.22em] text-[#C8A96E]">
                  {item.year}
                </span>
                <h3 className="font-serif text-2xl text-[#F5F1E8]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[#A5A5A5]">{item.detail}</p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Founder & Leadership */}
      <section className="bg-[#191D24] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <SectionEyebrow label="Leadership" />
          <h2 className="mt-4 font-serif text-4xl text-[#F5F1E8]">
            Stewards of the Practice
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {LEADERSHIP.map((leader, idx) => (
              <RevealBlock
                key={leader.name}
                delay={idx * 0.08}
                className="border border-[#F5F1E8]/10 bg-[#101216] p-8"
              >
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96E]">
                  {leader.role}
                </p>
                <h3 className="mt-2 font-serif text-2xl text-[#F5F1E8]">{leader.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-[#A5A5A5]">{leader.bio}</p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Construction Standards, Sustainability, Awards & CSR */}
      <section className="border-t border-[#F5F1E8]/10 bg-[#101216] py-20 lg:py-28">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <RevealBlock className="border border-[#F5F1E8]/10 bg-[#191D24]/60 p-8">
              <Building className="h-6 w-6 text-[#C8A96E]" strokeWidth={1.4} />
              <h3 className="mt-5 font-serif text-3xl text-[#F5F1E8]">Construction Standards</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">
                Every structural element undergoes multi-stage concrete cube strength verification,
                wind-tunnel facade testing, seismic Zone-IV/III resilience engineering, and
                42 dB acoustic lamination across residential curtain walls.
              </p>
            </RevealBlock>

            <RevealBlock delay={0.08} className="border border-[#F5F1E8]/10 bg-[#191D24]/60 p-8">
              <Leaf className="h-6 w-6 text-[#C8A96E]" strokeWidth={1.4} />
              <h3 className="mt-5 font-serif text-3xl text-[#F5F1E8]">Sustainability &amp; ESG</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">
                On-site rainwater harvesting, 100% greywater tertiary treatment, high-albedo roofs,
                indigenous tree canopy preservation, and EV charging readiness in every residential bay.
              </p>
            </RevealBlock>

            <RevealBlock delay={0.14} className="border border-[#F5F1E8]/10 bg-[#191D24]/60 p-8">
              <Award className="h-6 w-6 text-[#C8A96E]" strokeWidth={1.4} />
              <h3 className="mt-5 font-serif text-3xl text-[#F5F1E8]">
                Illustrative Recognition (Demo)
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">
                Demonstrative recognitions for architectural excellence, passive solar design, and
                workplace safety across residential and commercial categories. (No real-world award
                claims are implied.)
              </p>
            </RevealBlock>

            <RevealBlock delay={0.2} className="border border-[#F5F1E8]/10 bg-[#191D24]/60 p-8">
              <ShieldCheck className="h-6 w-6 text-[#C8A96E]" strokeWidth={1.4} />
              <h3 className="mt-5 font-serif text-3xl text-[#F5F1E8]">
                Corporate Social Responsibility
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">
                Supporting site-artisan skill certification, safe residential housing and crèche
                facilities for construction families, and neighborhood urban tree-canopy corridors.
              </p>
            </RevealBlock>
          </div>

          <div className="mt-14 text-center">
            <Link
              to="/projects"
              className="inline-block bg-[#C8A96E] px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493]"
            >
              Explore Our Developments
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
