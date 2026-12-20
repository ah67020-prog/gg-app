/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  SEED_PRODUCTS,
  type Lang,
  type PageId,
  type ProductCategory,
  type ProductItem,
} from './data/catalog.ts';
import { COPY } from './data/translations.ts';
import {
  deleteBill,
  loadBills,
  loadProducts,
  saveBill,
  saveProductRates,
  type BillLineItem,
  type SavedBill,
} from './lib/storage.ts';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ProductsPage } from './pages/ProductsPage.tsx';
import { BillMakerPage } from './pages/BillMakerPage.tsx';
import { WhatsAppPage } from './pages/WhatsAppPage.tsx';
import { ToolsPage } from './pages/ToolsPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';

const VALID_PAGES: PageId[] = ['home', 'products', 'bill', 'whatsapp', 'tools', 'about'];

function readPageFromPath(): PageId {
  const clean = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (VALID_PAGES.includes(clean as PageId)) return clean as PageId;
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
  const [productsCategory, setProductsCategory] = useState<ProductCategory>('all');
  const [products, setProducts] = useState<ProductItem[]>(SEED_PRODUCTS);
  const [savedBills, setSavedBills] = useState<SavedBill[]>([]);
  const [billItems, setBillItems] = useState<BillLineItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('ah_grass_lang', lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    const onPop = () => setPage(readPageFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    void loadProducts().then(setProducts);
    void loadBills().then(setSavedBills);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2400);
  };

  const navigate = (nextPage: PageId, category?: ProductCategory) => {
    if (category) setProductsCategory(category);
    else if (nextPage === 'products' && page !== 'products') setProductsCategory('all');
    setPage(nextPage);
    const nextPath = nextPage === 'home' ? '/' : `/${nextPage}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProducts = (next: ProductItem[]) => {
    setProducts(next);
    void saveProductRates(next);
  };

  const handleAddToBill = (product: ProductItem) => {
    setBillItems((prev) => {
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
    });
    showToast(COPY.addedToBillToast[lang]);
  };

  const handleSendRationToBill = (items: BillLineItem[]) => {
    setBillItems(items);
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
    >
      {page === 'home' && <HomePage lang={lang} onNavigate={navigate} />}
      {page === 'products' && (
        <ProductsPage
          lang={lang}
          products={products}
          initialCategory={productsCategory}
          onUpdateProducts={handleUpdateProducts}
          onAddToBill={handleAddToBill}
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
