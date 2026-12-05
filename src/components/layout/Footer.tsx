import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Lock } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;

  return (
    <footer className="border-t border-[#C8A96E]/20 bg-[#0C0E12] text-[#F5F1E8]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center border border-[#C8A96E]/60">
                <span className="font-serif text-xl text-[#C8A96E]">A</span>
              </div>
              <div>
                <span className="block font-serif text-xl tracking-[0.28em]">AUREVIA</span>
                <span className="block text-[9px] uppercase tracking-[0.26em] text-[#A5A5A5]">
                  Realty &amp; Developments
                </span>
              </div>
            </div>
            <p className="mt-6 font-serif text-2xl italic text-[#C8A96E]">
              “Building Tomorrow. Creating Legacies.”
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A5A5A5]">
              AUREVIA Realty &amp; Developments is a fictional luxury architectural development
              showcase designed to present residential landmarks, commercial towers, and transparent
              client advisory experiences.
            </p>
          </div>

          {/* Developments */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8A96E]">
              Developments
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#A5A5A5]">
              <li><Link to="/projects" className="hover:text-[#F5F1E8]">All Projects</Link></li>
              <li><Link to="/projects/completed" className="hover:text-[#F5F1E8]">Completed</Link></li>
              <li><Link to="/projects/ongoing" className="hover:text-[#F5F1E8]">Ongoing</Link></li>
              <li><Link to="/projects/upcoming" className="hover:text-[#F5F1E8]">Upcoming</Link></li>
              <li><Link to="/gallery" className="hover:text-[#F5F1E8]">Architectural Gallery</Link></li>
              <li><Link to="/tools" className="hover:text-[#F5F1E8]">EMI &amp; Cost Tools</Link></li>
            </ul>
          </div>

          {/* Corporate */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8A96E]">
              The Firm
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#A5A5A5]">
              <li><Link to="/about" className="hover:text-[#F5F1E8]">About Us &amp; Heritage</Link></li>
              <li><Link to="/experience" className="hover:text-[#F5F1E8]">Our Experience</Link></li>
              <li><Link to="/stories" className="hover:text-[#F5F1E8]">Customer Stories</Link></li>
              <li><Link to="/insights" className="hover:text-[#F5F1E8]">Architectural Insights</Link></li>
              <li><Link to="/faq" className="hover:text-[#F5F1E8]">FAQ</Link></li>
              <li><Link to="/careers" className="hover:text-[#F5F1E8]">Careers</Link></li>
            </ul>
          </div>

          {/* Private Offices */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8A96E]">
              Private Galleries (Demo)
            </h3>
            <div className="mt-5 space-y-4 text-sm text-[#A5A5A5]">
              <div>
                <p className="font-medium text-[#F5F1E8]">Mumbai Flagship House</p>
                <p>Level 18, One Aurevia Plaza, Worli, Mumbai 400018</p>
              </div>
              <div>
                <p className="font-medium text-[#F5F1E8]">Bengaluru Pavilion</p>
                <p>24 Sankey Road, Sadashivanagar, Bengaluru 560080</p>
              </div>
              <Link
                to="/enquire"
                className="inline-flex items-center gap-2 border-b border-[#C8A96E] pb-1 text-xs uppercase tracking-[0.2em] text-[#C8A96E] hover:text-[#F5F1E8]"
              >
                <span>Request Private Consultation</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Demonstration Notice */}
        <div className="mt-16 border-t border-[#F5F1E8]/10 pt-8 text-xs text-[#A5A5A5]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <p>
              © {CURRENT_YEAR} AUREVIA Realty &amp; Developments (Fictional Demonstration
              Brand). All metrics, RERA IDs, testimonials, and residences shown are illustrative.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/privacy-policy" className="hover:text-[#F5F1E8]">
                Privacy Policy
              </Link>
              <Link to="/contact" className="hover:text-[#F5F1E8]">
                Contact
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 text-[#A5A5A5]/80 hover:text-[#C8A96E]"
              >
                <Lock className="h-3 w-3" />
                <span>Staff CRM Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
