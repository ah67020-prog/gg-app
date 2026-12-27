/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  PAGE_SEO,
  SEED_MANDI_RATES,
  SEED_PRODUCTS,
  type Lang,
  type MandiHistoryEntry,
  type MandiRateItem,
  type PageId,
  type ProductCategory,
  type ProductItem,
} from './data/catalog.ts';
import { COPY } from './data/translations.ts';
import {
  deleteBill,
  loadBills,
  loadMandiHistory,
  loadMandiRates,
  loadProducts,
  saveBill,
  type BillLineItem,
  type CustomerOrder,
  type SavedBill,
} from './lib/storage.ts';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import type { ExportFocus } from './pages/ExportPage.tsx';

// Code-split secondary routes so initial homepage JS stays fast & lightweight
const MandiRatePage = lazy(() =>
  import('./pages/MandiRatePage.tsx').then((m) => ({ default: m.MandiRatePage }))
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage.tsx').then((m) => ({ default: m.ProductsPage }))
);
const OrderPage = lazy(() =>
  import('./pages/OrderPage.tsx').then((m) => ({ default: m.OrderPage }))
);
const BillMakerPage = lazy(() =>
  import('./pages/BillMakerPage.tsx').then((m) => ({ default: m.BillMakerPage }))
);
const WhatsAppPage = lazy(() =>
  import('./pages/WhatsAppPage.tsx').then((m) => ({ default: m.WhatsAppPage }))
);
const ToolsPage = lazy(() =>
  import('./pages/ToolsPage.tsx').then((m) => ({ default: m.ToolsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage }))
);
const ExportPage = lazy(() =>
  import('./pages/ExportPage.tsx').then((m) => ({ default: m.ExportPage }))
);
const ArabicExportPage = lazy(() =>
  import('./pages/ArabicExportPage.tsx').then((m) => ({ default: m.ArabicExportPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage.tsx').then((m) => ({ default: m.BlogPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage.tsx').then((m) => ({ default: m.AdminPage }))
);

function readExportFocusFromPath(): ExportFocus {
  const clean = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (clean === 'corn-silage-export' || clean === 'corn-silage') return 'corn-silage';
  if (clean === 'rhodes-grass-export' || clean === 'rhodes-grass') return 'rhodes-grass';
  return 'all';
}

function readBlogSlugFromPath(): string | null {
  const clean = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (clean.startsWith('blog/')) {
    return clean.slice(5) || null;
  }
  return null;
}

function readPageFromPath(): PageId {
  const clean = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (clean === 'mandi-rate' || clean === 'mandi') return 'mandi';
  if (clean === 'products') return 'products';
  if (clean === 'order') return 'order';
  if (clean === 'bill') return 'bill';
  if (clean === 'whatsapp') return 'whatsapp';
  if (clean === 'tools') return 'tools';
  if (clean === 'about') return 'about';
  if (clean === 'blog' || clean.startsWith('blog/')) return 'blog';
  if (clean === 'ar/export' || clean === 'ar' || clean === 'export-ar') return 'ar_export';
  if (
    clean === 'export' ||
    clean === 'export-grass' ||
    clean === 'rhodes-grass' ||
    clean === 'rhodes-grass-export' ||
    clean === 'corn-silage' ||
    clean === 'corn-silage-export'
  ) {
    return 'export';
  }
  if (clean === 'admin') return 'admin';
  return 'home';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('ah_grass_lang');
      return saved === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });
  const [page, setPage] = useState<PageId>(() => readPageFromPath());
  const [blogSlug, setBlogSlug] = useState<string | null>(() => readBlogSlugFromPath());
  const [exportFocus, setExportFocus] = useState<ExportFocus>(() => readExportFocusFromPath());
  const [productsCategory, setProductsCategory] = useState<ProductCategory>('all');
  const [products, setProducts] = useState<ProductItem[]>(SEED_PRODUCTS);
  const [mandiRates, setMandiRates] = useState<MandiRateItem[]>(SEED_MANDI_RATES);
  const [mandiHistory, setMandiHistory] = useState<MandiHistoryEntry[]>([]);
  const [savedBills, setSavedBills] = useState<SavedBill[]>([]);
  const [billItems, setBillItems] = useState<BillLineItem[]>([]);
  const [orderCart, setOrderCart] = useState<BillLineItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    const [p, m, h, b] = await Promise.all([
      loadProducts(),
      loadMandiRates(),
      loadMandiHistory(),
      loadBills(),
    ]);
    setProducts(p);
    setMandiRates(m);
    setMandiHistory(h);
    setSavedBills(b);
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  // Language + RTL direction persistence
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('ah_grass_lang', lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  // Dynamic per-page SEO metadata, hreflang, robots & BreadcrumbList JSON-LD for Google / AI Search / social sharing
  useEffect(() => {
    const baseSeo = PAGE_SEO[page];
    const seo =
      page === 'export' && exportFocus === 'corn-silage'
        ? {
            ...baseSeo,
            title: 'Corn Silage Export from Pakistan (HS 2308 · 40ft HQ Container) – A-H Grass & Silage',
            description:
              'Bulk A-quality Corn Silage export from Pakistan: HS Code 2308, 40ft HQ container (22–24 MT MOQ), 750–850 kg jumbo wrapped bales & 60/80/90 kg bundles, FOB Karachi, CNF & EX-FARM (L/C & T/T).',
            path: '/corn-silage-export',
            breadcrumb: 'Corn Silage Export',
            keywords:
              'corn silage export Pakistan, maize silage export Pakistan, corn silage price in Pakistan, HS 2308 silage, 40ft HQ container silage, jumbo silage bales 750kg 850kg, UAE Saudi Arabia Qatar',
          }
        : page === 'export' && exportFocus === 'rhodes-grass'
          ? {
              ...baseSeo,
              title: 'Rhodes Grass Hay Export from Pakistan (Chloris gayana · HS 1214) – A-H Grass & Silage',
              description:
                'Export-grade double-compressed sun-cured Rhodes Grass Hay (Chloris gayana) from Pakistan: HS 1214.90, <12% moisture, 0% admixture, 1,500 MT/month, 20–550 kg bales, 40ft HQ container to UAE, Saudi Arabia & GCC.',
              path: '/rhodes-grass-export',
              breadcrumb: 'Rhodes Grass Export',
              keywords:
                'Rhodes grass export Pakistan, double compressed Rhodes grass bales, Chloris gayana exporter Karachi, Rhodes grass price UAE Dubai Abu Dhabi Sharjah Saudi Arabia, HS 1214.90',
            }
          : baseSeo;
    const fullUrl = `https://ahgrassandsilage.com${seo.path}`;
    document.title = seo.title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', seo.description);
    setMeta('meta[name="keywords"]', seo.keywords);
    setMeta(
      'meta[name="robots"]',
      seo.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    setMeta('meta[property="og:title"]', seo.title);
    setMeta('meta[property="og:description"]', seo.description);
    setMeta('meta[property="og:url"]', fullUrl);
    setMeta('meta[name="twitter:title"]', seo.title);
    setMeta('meta[name="twitter:description"]', seo.description);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', fullUrl);
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => {
      el.setAttribute('href', fullUrl);
    });

    const breadcrumbId = 'ah-route-breadcrumb-jsonld';
    const existingBreadcrumb = document.getElementById(breadcrumbId);
    if (existingBreadcrumb) existingBreadcrumb.remove();

    if (page !== 'home' && page !== 'admin') {
      const script = document.createElement('script');
      script.id = breadcrumbId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://ahgrassandsilage.com/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: seo.breadcrumb,
            item: fullUrl,
          },
        ],
      });
      document.head.appendChild(script);
    }
  }, [page, exportFocus]);

  useEffect(() => {
    const onPop = () => {
      setPage(readPageFromPath());
      setBlogSlug(readBlogSlugFromPath());
      setExportFocus(readExportFocusFromPath());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  };

  const navigate = (nextPage: PageId, category?: ProductCategory) => {
    if (category) setProductsCategory(category);
    else if (nextPage === 'products' && page !== 'products') setProductsCategory('all');
    if (nextPage === 'blog') setBlogSlug(null);
    if (nextPage === 'export') setExportFocus('all');
    setPage(nextPage);
    const nextPath = PAGE_SEO[nextPage].path;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToExportFocus = (nextFocus: ExportFocus) => {
    setPage('export');
    setExportFocus(nextFocus);
    const nextPath =
      nextFocus === 'corn-silage'
        ? '/corn-silage-export'
        : nextFocus === 'rhodes-grass'
          ? '/rhodes-grass-export'
          : '/export';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToBlog = (slug: string | null) => {
    setPage('blog');
    setBlogSlug(slug);
    const nextPath = slug ? `/blog/${slug}` : '/blog';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const upsertCartItem = (prev: BillLineItem[], product: ProductItem): BillLineItem[] => {
    const existing = prev.find((row) => row.productId === product.id);
    if (existing) {
      return prev.map((row) =>
        row.productId === product.id ? { ...row, quantity: row.quantity + 1 } : row
      );
    }
    return [
      ...prev,
      {
        id: `item-${product.id}-${Date.now()}`,
        productId: product.id,
        name: lang === 'ur' ? product.nameUr : product.nameEn,
        unit: lang === 'ur' ? product.unitUr : product.unitEn,
        quantity: 1,
        rate: product.pricePkr,
      },
    ];
  };

  const handleAddToBill = (product: ProductItem) => {
    setBillItems((prev) => upsertCartItem(prev, product));
    showToast(COPY.addedToBillToast[lang]);
  };

  const handleAddToOrder = (product: ProductItem) => {
    setOrderCart((prev) => upsertCartItem(prev, product));
    showToast(COPY.addedToOrderToast[lang]);
  };

  const handleSendRationToBill = (items: BillLineItem[]) => {
    setBillItems(items);
    navigate('bill');
    showToast(COPY.addedToBillToast[lang]);
  };

  const handleConvertOrderToBill = (order: CustomerOrder) => {
    setBillItems(order.items);
    navigate('bill');
    showToast(COPY.addedToBillToast[lang]);
  };

  const handleSaveBill = async (bill: SavedBill) => {
    const next = await saveBill(bill);
    setSavedBills(next);
  };

  const handleDeleteBill = async (id: string) => {
    const next = await deleteBill(id);
    setSavedBills(next);
  };

  return (
    <Layout
      lang={lang}
      onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
      page={page}
      onNavigate={(p) => navigate(p)}
      billItemCount={billItems.length}
      orderItemCount={orderCart.length}
    >
      {page === 'home' && (
        <HomePage lang={lang} mandiRates={mandiRates} onNavigate={navigate} />
      )}
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm font-semibold text-[#3b5e42]">
            {lang === 'ur' ? 'لوڈ ہو رہا ہے...' : 'Loading...'}
          </div>
        }
      >
        {page === 'mandi' && (
          <MandiRatePage
            lang={lang}
            rates={mandiRates}
            history={mandiHistory}
            onNavigate={(p) => navigate(p)}
            onNotify={showToast}
          />
        )}
        {page === 'products' && (
          <ProductsPage
            lang={lang}
            products={products}
            initialCategory={productsCategory}
            cartItems={orderCart}
            onAddToOrder={handleAddToOrder}
            onAddToBill={handleAddToBill}
            onNavigate={(p) => navigate(p)}
            onNotify={showToast}
          />
        )}
        {page === 'order' && (
          <OrderPage
            lang={lang}
            products={products}
            cartItems={orderCart}
            onChangeCart={setOrderCart}
            onNotify={showToast}
          />
        )}
        {page === 'bill' && (
          <BillMakerPage
            lang={lang}
            products={products}
            items={billItems}
            onChangeItems={setBillItems}
            savedBills={savedBills}
            onSaveBill={handleSaveBill}
            onDeleteBill={handleDeleteBill}
            onNotify={showToast}
          />
        )}
        {page === 'whatsapp' && (
          <WhatsAppPage lang={lang} products={products} onNotify={showToast} />
        )}
        {page === 'tools' && (
          <ToolsPage
            lang={lang}
            products={products}
            onSendRationToBill={handleSendRationToBill}
          />
        )}
        {page === 'about' && <AboutPage lang={lang} />}
        {page === 'export' && (
          <ExportPage
            lang={lang}
            focus={exportFocus}
            onSelectFocus={navigateToExportFocus}
            onNavigate={(p) => navigate(p)}
          />
        )}
        {page === 'ar_export' && <ArabicExportPage onNavigate={(p) => navigate(p)} />}
        {page === 'blog' && (
          <BlogPage
            lang={lang}
            slug={blogSlug}
            onSelectArticle={navigateToBlog}
            onNavigate={(p) => navigate(p)}
          />
        )}
        {page === 'admin' && (
          <AdminPage
            lang={lang}
            products={products}
            mandiRates={mandiRates}
            savedBills={savedBills}
            onRefreshData={refreshData}
            onDeleteBill={handleDeleteBill}
            onConvertOrderToBill={handleConvertOrderToBill}
            onNotify={showToast}
          />
        )}
      </Suspense>

      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#0b3a15] text-white text-sm font-semibold shadow-xl border border-[#77d442]/40 whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </Layout>
  );
}
