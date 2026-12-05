import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { EASE_LUXURY } from '../motion/constants';
import { trackEvent } from '../../utils/analytics';

const DEVELOPMENT_LINKS = [
  { label: 'All Developments', desc: 'Complete architectural portfolio', to: '/projects' },
  { label: 'Completed Landmarks', desc: 'Delivered & occupied residences', to: '/projects/completed' },
  { label: 'Ongoing Developments', desc: 'Active construction & live milestones', to: '/projects/ongoing' },
  { label: 'Upcoming Launches', desc: 'Pre-launch priority registrations', to: '/projects/upcoming' },
  { label: 'Visual Gallery', desc: 'Curated architectural & interior plates', to: '/gallery' },
  { label: 'Calculators & Compare', desc: 'EMI, stamp duty & comparison desk', to: '/tools' },
];

const FIRM_LINKS = [
  { label: 'About AUREVIA', desc: 'Story, leadership & heritage timeline', to: '/about' },
  { label: 'Our Experience', desc: 'Materiality, craft & structural rigor', to: '/experience' },
  { label: 'Customer Stories', desc: 'Illustrative homeowner perspectives', to: '/stories' },
  { label: 'Insights & Journal', desc: 'Architectural & market perspectives', to: '/insights' },
  { label: 'Frequently Asked Questions', desc: 'Specs, RERA, pricing & site visits', to: '/faq' },
  { label: 'Careers', desc: 'Join our studio & engineering teams', to: '/careers' },
];

export function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuState, setMenuState] = useState<{
    path: string;
    openMenu: 'developments' | 'firm' | null;
    mobileOpen: boolean;
  }>({ path: location.pathname, openMenu: null, mobileOpen: false });

  const openMenu = menuState.path === location.pathname ? menuState.openMenu : null;
  const mobileOpen = menuState.path === location.pathname ? menuState.mobileOpen : false;

  const setOpenMenu = (menu: 'developments' | 'firm' | null) =>
    setMenuState((prev) => ({
      path: location.pathname,
      openMenu: menu,
      mobileOpen: prev.path === location.pathname ? prev.mobileOpen : false,
    }));

  const setMobileOpen = (updater: boolean | ((prev: boolean) => boolean)) =>
    setMenuState((prev) => {
      const currentMobile = prev.path === location.pathname ? prev.mobileOpen : false;
      const nextMobile = typeof updater === 'function' ? updater(currentMobile) : updater;
      return { path: location.pathname, openMenu: null, mobileOpen: nextMobile };
    });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isAdminRoute = location.pathname.startsWith('/admin');
  if (isAdminRoute) return null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || openMenu
          ? 'border-b border-[#F5F1E8]/10 bg-[#101216]/92 backdrop-blur-xl'
          : 'bg-gradient-to-b from-[#101216]/85 via-[#101216]/45 to-transparent'
      }`}
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="mx-auto flex h-20 max-w-[1380px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Monogram */}
        <Link
          to="/"
          className="group flex items-center gap-3.5 focus:outline-none"
          aria-label="AUREVIA Realty & Developments Home"
        >
          <div className="flex h-9 w-9 items-center justify-center border border-[#C8A96E]/60 transition-colors duration-300 group-hover:border-[#C8A96E]">
            <span className="font-serif text-lg tracking-wider text-[#C8A96E]">A</span>
          </div>
          <div className="leading-none">
            <span className="block font-serif text-lg tracking-[0.28em] text-[#F5F1E8]">
              AUREVIA
            </span>
            <span className="mt-1 block text-[9px] uppercase tracking-[0.26em] text-[#A5A5A5]">
              Realty &amp; Developments
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          <Link
            to="/"
            className={`text-xs uppercase tracking-[0.2em] transition-colors ${
              location.pathname === '/' ? 'text-[#C8A96E]' : 'text-[#F5F1E8]/85 hover:text-[#C8A96E]'
            }`}
          >
            Home
          </Link>

          {/* Developments Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('developments')}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'developments' ? null : 'developments')}
              className={`flex items-center gap-1.5 py-2 text-xs uppercase tracking-[0.2em] transition-colors ${
                location.pathname.startsWith('/projects') || location.pathname === '/tools'
                  ? 'text-[#C8A96E]'
                  : 'text-[#F5F1E8]/85 hover:text-[#C8A96E]'
              }`}
            >
              Developments
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  openMenu === 'developments' ? 'rotate-180 text-[#C8A96E]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openMenu === 'developments' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.24, ease: EASE_LUXURY }}
                  className="absolute left-0 top-full mt-2 w-80 border border-[#C8A96E]/25 bg-[#101216]/98 p-3 shadow-2xl backdrop-blur-2xl"
                >
                  {DEVELOPMENT_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group block border-b border-[#F5F1E8]/5 px-3.5 py-3 last:border-b-0 hover:bg-[#191D24]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#F5F1E8] transition-colors group-hover:text-[#C8A96E]">
                          {item.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#C8A96E] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                      <p className="mt-1 text-[11px] text-[#A5A5A5]">{item.desc}</p>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Firm Dropdown */}
          <div className="relative" onMouseEnter={() => setOpenMenu('firm')}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'firm' ? null : 'firm')}
              className={`flex items-center gap-1.5 py-2 text-xs uppercase tracking-[0.2em] transition-colors ${
                ['/about', '/experience', '/stories', '/insights', '/careers'].includes(location.pathname)
                  ? 'text-[#C8A96E]'
                  : 'text-[#F5F1E8]/85 hover:text-[#C8A96E]'
              }`}
            >
              The Firm
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  openMenu === 'firm' ? 'rotate-180 text-[#C8A96E]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {openMenu === 'firm' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.24, ease: EASE_LUXURY }}
                  className="absolute left-0 top-full mt-2 w-80 border border-[#C8A96E]/25 bg-[#101216]/98 p-3 shadow-2xl backdrop-blur-2xl"
                >
                  {FIRM_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group block border-b border-[#F5F1E8]/5 px-3.5 py-3 last:border-b-0 hover:bg-[#191D24]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#F5F1E8] transition-colors group-hover:text-[#C8A96E]">
                          {item.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#C8A96E] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                      <p className="mt-1 text-[11px] text-[#A5A5A5]">{item.desc}</p>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/gallery"
            className={`text-xs uppercase tracking-[0.2em] transition-colors ${
              location.pathname === '/gallery' ? 'text-[#C8A96E]' : 'text-[#F5F1E8]/85 hover:text-[#C8A96E]'
            }`}
          >
            Gallery
          </Link>

          <Link
            to="/faq"
            className={`text-xs uppercase tracking-[0.2em] transition-colors ${
              location.pathname === '/faq' ? 'text-[#C8A96E]' : 'text-[#F5F1E8]/85 hover:text-[#C8A96E]'
            }`}
          >
            FAQ
          </Link>

          <Link
            to="/contact"
            className={`text-xs uppercase tracking-[0.2em] transition-colors ${
              location.pathname === '/contact' ? 'text-[#C8A96E]' : 'text-[#F5F1E8]/85 hover:text-[#C8A96E]'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Persistent CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            to="/enquire"
            onClick={() => trackEvent('cta_click', 'Navigation', 'Header Enquire Now')}
            className="group relative hidden overflow-hidden border border-[#C8A96E] bg-[#C8A96E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#101216] transition-all duration-300 hover:bg-transparent hover:text-[#C8A96E] sm:inline-flex sm:items-center sm:gap-2"
          >
            <span>Enquire Now</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#F5F1E8]/20 text-[#F5F1E8] lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: EASE_LUXURY }}
            className="overflow-hidden border-t border-[#F5F1E8]/10 bg-[#101216] lg:hidden"
          >
            <div className="max-h-[82vh] space-y-6 overflow-y-auto px-6 py-8">
              <div>
                <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#C8A96E]">
                  Developments
                </p>
                <div className="space-y-2.5">
                  {DEVELOPMENT_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block py-1.5 font-serif text-xl text-[#F5F1E8] hover:text-[#C8A96E]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#F5F1E8]/10 pt-5">
                <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#C8A96E]">
                  The Firm
                </p>
                <div className="space-y-2.5">
                  {FIRM_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block py-1.5 font-serif text-xl text-[#F5F1E8] hover:text-[#C8A96E]"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/contact"
                    className="block py-1.5 font-serif text-xl text-[#F5F1E8] hover:text-[#C8A96E]"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/enquire"
                  className="flex w-full items-center justify-center gap-2 bg-[#C8A96E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216]"
                >
                  <span>Enquire Now</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
