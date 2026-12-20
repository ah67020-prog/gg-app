import type { MouseEvent, ReactNode } from 'react';
import {
  Home,
  TrendingUp,
  ShoppingBag,
  ShoppingCart,
  FileText,
  MessageCircle,
  Phone,
  MapPin,
  Globe,
  Shield,
} from 'lucide-react';
import {
  BRANCHES,
  OFFICIAL_WHATSAPP_URL,
  PAGE_SEO,
  getBranchMapsUrl,
  type Lang,
  type PageId,
} from '../data/catalog.ts';
import { COPY, NAV_LABELS } from '../data/translations.ts';
import { BrandMark } from './BrandMark.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface LayoutProps {
  lang: Lang;
  onToggleLang: () => void;
  page: PageId;
  onNavigate: (page: PageId) => void;
  billItemCount: number;
  orderItemCount: number;
  children: ReactNode;
}

const DESKTOP_NAV: PageId[] = ['home', 'mandi', 'products', 'order', 'bill', 'blog', 'tools'];

const FOOTER_LINKS: PageId[] = ['home', 'mandi', 'products', 'export', 'blog', 'order', 'bill', 'whatsapp', 'tools', 'about', 'admin'];

const MOBILE_TABS: Array<{ id: PageId; icon: typeof Home; shortEn: string; shortUr: string }> = [
  { id: 'home', icon: Home, shortEn: 'Home', shortUr: 'ہوم' },
  { id: 'mandi', icon: TrendingUp, shortEn: 'Mandi', shortUr: 'منڈی' },
  { id: 'products', icon: ShoppingBag, shortEn: 'Products', shortUr: 'پروڈکٹس' },
  { id: 'order', icon: ShoppingCart, shortEn: 'Order', shortUr: 'آرڈر' },
  { id: 'bill', icon: FileText, shortEn: 'Bill', shortUr: 'بل' },
];

export function Layout({
  lang,
  onToggleLang,
  page,
  onNavigate,
  billItemCount,
  orderItemCount,
  children,
}: LayoutProps) {
  const isUr = lang === 'ur';

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, target: PageId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col meadow-canvas-bg overflow-x-clip">
      {/* Top navigation bar — strict 3-zone single row, compact on mobile (52px) */}
      <header className="no-print sticky top-0 z-40 h-[52px] lg:h-16 bg-white/94 backdrop-blur-md border-b border-[#d5ecc9]">
        <div className="max-w-7xl mx-auto h-full px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4 lg:gap-6">
          {/* Zone 1: Single wordmark */}
          <a
            href={PAGE_SEO.home.path}
            onClick={(e) => handleNavClick(e, 'home')}
            className="flex items-center gap-1.5 sm:gap-2.5 text-start min-w-0 flex-1 lg:flex-initial min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147425] rounded-lg"
          >
            <BrandMark size={30} className="shrink-0 sm:w-8 sm:h-8" />
            <span className="font-bold text-[13px] sm:text-[17px] tracking-tight text-[#0b3a15] truncate">
              {COPY.brandName[lang]}
            </span>
          </a>

          {/* Zone 2: Clean single-line text nav on desktop */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Main navigation">
            {DESKTOP_NAV.map((item) => {
              const active = page === item;
              const badgeCount =
                item === 'bill' ? billItemCount : item === 'order' ? orderItemCount : 0;
              return (
                <a
                  key={item}
                  href={PAGE_SEO[item].path}
                  onClick={(e) => handleNavClick(e, item)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0e521b] font-semibold'
                      : 'text-[#395b40] hover:text-[#0b3a15]'
                  }`}
                >
                  {NAV_LABELS[item][lang]}
                  {badgeCount > 0 && (
                    <span className="ms-1 text-xs font-mono tabular-nums text-[#0e521b]">
                      ({badgeCount})
                    </span>
                  )}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#147425]" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Top-right Export button + Install App (PWA) + Language toggle */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <a
              href={PAGE_SEO.export.path}
              onClick={(e) => handleNavClick(e, 'export')}
              aria-current={page === 'export' ? 'page' : undefined}
              className={`flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147425] ${
                page === 'export'
                  ? 'bg-[#0e521b] text-[#ffe05a] shadow-sm'
                  : 'bg-[#ffe05a] hover:bg-[#f4c41f] text-[#0b2e10]'
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{NAV_LABELS.export[lang]}</span>
            </a>
            <PWAInstallButton lang={lang} />
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={isUr ? 'Switch language to English' : 'زبان اردو میں تبدیل کریں'}
              className="flex items-center gap-1 h-8 sm:h-9 px-2 sm:px-3 rounded-xl bg-[#ebf7e4] hover:bg-[#daf0cf] border border-[#c5e3b6] text-[#0b3a15] text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147425]"
            >
              <span>{isUr ? 'English' : 'اردو'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>

      {/* Lush emerald pasture footer */}
      <footer className="no-print forest-arch-3d text-white mt-14 pt-12 pb-24 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/15">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <BrandMark size={42} />
                <div>
                  <p className="text-lg font-bold leading-tight">{COPY.brandName[lang]}</p>
                  <p className="text-sm text-[#ffe05a]">ahgrassandsilage.com</p>
                </div>
              </div>
              <p className="text-sm text-white/85 leading-relaxed max-w-sm">
                {COPY.slogan[lang]}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
                {FOOTER_LINKS.map((item) => (
                  <a
                    key={item}
                    href={PAGE_SEO[item].path}
                    rel={item === 'admin' ? 'nofollow' : undefined}
                    onClick={(e) => handleNavClick(e, item)}
                    className="hover:text-[#ffe05a] transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
                  >
                    {item === 'admin' && <Shield className="w-3.5 h-3.5 text-[#ffe05a]" aria-hidden="true" />}
                    <span>{NAV_LABELS[item][lang]}</span>
                  </a>
                ))}
              </div>
            </div>

            {BRANCHES.map((branch) => (
              <div key={branch.id} className="space-y-3">
                <p className="text-sm font-semibold text-[#ffe05a]">
                  {isUr ? branch.labelUr : branch.labelEn}
                </p>
                <p className="text-sm text-white/90 flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#77d442] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{isUr ? branch.addressUr : branch.addressEn}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={`tel:${branch.phone}`}
                    className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-white hover:text-[#ffe05a] transition-colors min-h-[40px]"
                    dir="ltr"
                  >
                    <Phone className="w-4 h-4 text-[#ffe05a]" aria-hidden="true" />
                    <span>{branch.phone}</span>
                  </a>
                  <a
                    href={OFFICIAL_WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b2e10] bg-[#ffe05a] hover:bg-[#f4c41f] px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={getBranchMapsUrl(branch)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#77d442]" aria-hidden="true" />
                    <span>{COPY.ctaDirections[lang]}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/75">
            <p>
              © {new Date().getFullYear()} {COPY.brandName[lang]} · ahgrassandsilage.com
            </p>
            <p>{COPY.footerRights[lang]}</p>
          </div>
        </div>
      </footer>

      {/* Mobile thumb-zone bottom navigation bar (60px height) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 h-[60px] pb-safe bg-white/95 backdrop-blur-md border-t border-[#d5ecc9]"
      >
        <div className="grid grid-cols-5 h-full max-w-lg mx-auto">
          {MOBILE_TABS.map(({ id, icon: Icon, shortEn, shortUr }) => {
            const active = page === id;
            const badgeCount =
              id === 'bill' ? billItemCount : id === 'order' ? orderItemCount : 0;
            return (
              <a
                key={id}
                href={PAGE_SEO[id].path}
                onClick={(e) => handleNavClick(e, id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors cursor-pointer ${
                  active ? 'text-[#0e521b]' : 'text-[#58725d]'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                  {badgeCount > 0 && (
                    <span className="absolute -top-1.5 -end-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#147425] text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                      {badgeCount}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] leading-tight whitespace-nowrap ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {isUr ? shortUr : shortEn}
                </span>
                {active && (
                  <span className="absolute top-0 inset-x-4 h-0.5 rounded-b-full bg-[#147425]" />
                )}
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
