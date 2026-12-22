import { useEffect, type MouseEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShoppingCart,
  Sprout,
} from 'lucide-react';
import { BLOG_ARTICLES, getBlogBySlug, type BlogArticle } from '../data/blogs.ts';
import {
  buildOfficialWhatsAppUrl,
  PAGE_SEO,
  type Lang,
  type PageId,
} from '../data/catalog.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface BlogPageProps {
  lang: Lang;
  slug: string | null;
  onSelectArticle: (slug: string | null) => void;
  onNavigate: (page: PageId) => void;
}

const BLOG_SCHEMA_ID = 'ah-blog-article-jsonld';

export function BlogPage({ lang, slug, onSelectArticle, onNavigate }: BlogPageProps) {
  const isUr = lang === 'ur';
  const ArrowIcon = isUr ? ArrowLeft : ArrowRight;
  const BackArrow = isUr ? ArrowRight : ArrowLeft;
  const activeArticle: BlogArticle | undefined = slug ? getBlogBySlug(slug) : undefined;

  // Dynamic per-article SEO metadata + BlogPosting JSON-LD
  useEffect(() => {
    const existing = document.getElementById(BLOG_SCHEMA_ID);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = BLOG_SCHEMA_ID;
    script.type = 'application/ld+json';

    if (activeArticle) {
      const fullUrl = `https://ahgrassandsilage.com/blog/${activeArticle.slug}`;
      document.title = `${activeArticle.titleEn} – A-H Grass & Silage`;
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', activeArticle.metaDescription);
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', fullUrl);

      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BlogPosting',
            headline: activeArticle.titleEn,
            description: activeArticle.metaDescription,
            image: `https://ahgrassandsilage.com${activeArticle.image}`,
            datePublished: activeArticle.publishedDate,
            dateModified: activeArticle.publishedDate,
            inLanguage: ['en-PK', 'ur-PK'],
            mainEntityOfPage: fullUrl,
            author: {
              '@type': 'Organization',
              name: 'A-H Grass & Silage',
              url: 'https://ahgrassandsilage.com/',
            },
            publisher: { '@id': 'https://ahgrassandsilage.com/#organization' },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ahgrassandsilage.com/' },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://ahgrassandsilage.com/blog' },
              { '@type': 'ListItem', position: 3, name: activeArticle.titleEn, item: fullUrl },
            ],
          },
        ],
      });
    } else {
      script.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'A-H Grass & Silage — Dairy Fodder & Silage Knowledge Hub',
        url: 'https://ahgrassandsilage.com/blog',
        publisher: { '@id': 'https://ahgrassandsilage.com/#organization' },
        blogPost: BLOG_ARTICLES.map((a) => ({
          '@type': 'BlogPosting',
          headline: a.titleEn,
          url: `https://ahgrassandsilage.com/blog/${a.slug}`,
          datePublished: a.publishedDate,
          image: `https://ahgrassandsilage.com${a.image}`,
        })),
      });
    }

    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [activeArticle]);

  const handleArticleLink = (event: MouseEvent<HTMLAnchorElement>, targetSlug: string | null) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onSelectArticle(targetSlug);
  };

  const handlePageLink = (event: MouseEvent<HTMLAnchorElement>, target: PageId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(target);
  };

  if (activeArticle) {
    const otherArticles = BLOG_ARTICLES.filter((a) => a.slug !== activeArticle.slug);
    const waInquiry = isUr
      ? `السلام علیکم! میں نے "${activeArticle.titleUr}" مضمون پڑھا۔ مجھے کارن سائیلیج / روڈس گراس کے ریٹ اور آرڈر کی تفصیل چاہیے۔`
      : `Assalam-o-Alaikum! I just read "${activeArticle.titleEn}" on ahgrassandsilage.com and would like Corn Silage / Rhodes Grass rates & order details.`;

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <a
          href="/blog"
          onClick={(e) => handleArticleLink(e, null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#147425] hover:text-[#0b3a15]"
        >
          <BackArrow className="w-4 h-4" aria-hidden="true" />
          <span>{isUr ? 'تمام گائیڈز دیکھیں' : 'Back to All Silage Guides'}</span>
        </a>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#147425]">
            <span className="px-2.5 py-1 rounded-lg bg-[#ebf7e4] border border-[#cde4c0]">
              {isUr ? activeArticle.categoryUr : activeArticle.categoryEn}
            </span>
            <span className="inline-flex items-center gap-1 text-[#4b6a51]">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {activeArticle.publishedDate}
            </span>
            <span className="inline-flex items-center gap-1 text-[#4b6a51]">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {isUr ? activeArticle.readTimeUr : activeArticle.readTimeEn}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15] leading-tight">
            {isUr ? activeArticle.titleUr : activeArticle.titleEn}
          </h1>

          <p className="text-base sm:text-lg text-[#395b40] leading-relaxed">
            {isUr ? activeArticle.excerptUr : activeArticle.excerptEn}
          </p>

          <div className="card-3d rounded-3xl overflow-hidden aspect-[16/9] bg-[#ebf7e4]">
            <SafeImage
              src={activeArticle.image}
              alt={activeArticle.imageAlt}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </header>

        {/* Key Takeaways Box */}
        <section className="rounded-3xl bg-[#ebf7e4] border border-[#c5e3b6] p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#0b3a15] inline-flex items-center gap-2">
            <Sprout className="w-5 h-5 text-[#147425]" aria-hidden="true" />
            <span>{isUr ? 'اہم نکات' : 'Key Takeaways for Dairy Farms'}</span>
          </h2>
          <ul className="space-y-2.5 text-sm text-[#24432a] leading-relaxed">
            {(isUr ? activeArticle.keyTakeawaysUr : activeArticle.keyTakeawaysEn).map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Target Benchmarks Table */}
        <section className="card-3d rounded-3xl p-5 sm:p-7 space-y-4">
          <h2 className="text-xl font-bold text-[#0b3a15]">
            {isUr ? 'معیاری سائیلیج کے اہم پیمانے' : 'Target Quality Benchmarks'}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b-2 border-[#cde4c0] text-[#0b3a15]">
                  <th className="py-2.5 px-3 text-start font-bold">{isUr ? 'پیمانہ' : 'Parameter'}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{isUr ? 'معیاری ہدف' : 'Target Range'}</th>
                  <th className="py-2.5 px-3 text-start font-bold">{isUr ? 'اہمیت' : 'Why It Matters'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4f0dc] text-[#2f4f35]">
                {activeArticle.metricsTable.map((row) => (
                  <tr key={row.metricEn}>
                    <td className="py-2.5 px-3 font-semibold text-[#0b3a15]">
                      {isUr ? row.metricUr : row.metricEn}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#147425]">
                      {isUr ? row.targetUr : row.targetEn}
                    </td>
                    <td className="py-2.5 px-3">{isUr ? row.whyUr : row.whyEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Full Article Sections */}
        <div className="space-y-6">
          {activeArticle.sections.map((section) => (
            <section key={section.headingEn} className="card-3d rounded-3xl p-6 sm:p-7 space-y-3.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0b3a15]">
                {isUr ? section.headingUr : section.headingEn}
              </h2>
              {(isUr ? section.paragraphsUr : section.paragraphsEn).map((para) => (
                <p key={para} className="text-[15px] text-[#2f4f35] leading-relaxed">
                  {para}
                </p>
              ))}
              {(isUr ? section.bulletsUr : section.bulletsEn) && (
                <ul className="space-y-2 pt-1 text-sm text-[#2f4f35] leading-relaxed">
                  {(isUr ? section.bulletsUr! : section.bulletsEn!).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Recommended Karachi Ration & Feed Raw Material Partner — AB Trader */}
        <section className="rounded-3xl bg-[#f4faf1] border border-[#cde4c0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
              {isUr ? 'کراچی ڈیری راشن اور فیڈ پارٹنر' : 'Karachi Dairy Ration & Feed Partner'}
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b3a15]">
              {isUr
                ? 'ونڈا را مٹیریل اور کاؤ میٹس — AB Trader (بھینس کالونی، کراچی)'
                : 'Pair Your Silage with Quality Feed Raw Materials — AB Trader (abtrader.pk)'}
            </h2>
            <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
              {isUr ? (
                <>
                  معیاری کارن سائیلیج اور روڈس گراس کے ساتھ متوازن ڈیری راشن (چوکر، سویا بین میل، سرسوں کھل، مکئی، گندم اور کاؤ میٹس) کے لیے بھینس کالونی کراچی کے معتبر ہول سیل سپلائر{' '}
                  <a
                    href="https://abtrader.pk/"
                    target="_blank"
                    rel="noopener"
                    className="font-bold text-[#0e521b] underline hover:text-[#147425]"
                  >
                    AB Trader (abtrader.pk)
                  </a>{' '}
                  سے رابطہ کریں۔
                </>
              ) : (
                <>
                  To balance your daily Corn Silage and Rhodes Grass ration with trusted dairy concentrate raw materials—including wheat, maize, chokar, soybean meal, sarso khal, and durable cow mats—check reputed Bhains Colony, Karachi wholesale supplier{' '}
                  <a
                    href="https://abtrader.pk/"
                    target="_blank"
                    rel="noopener"
                    className="font-bold text-[#0e521b] underline hover:text-[#147425]"
                  >
                    AB Trader (abtrader.pk)
                  </a>
                  .
                </>
              )}
            </p>
          </div>
          <a
            href="https://abtrader.pk/"
            target="_blank"
            rel="noopener"
            className="min-h-[42px] px-4 rounded-xl bg-white border border-[#cde4c0] hover:bg-[#ebf7e4] text-[#0b3a15] text-xs sm:text-sm font-bold inline-flex items-center justify-center whitespace-nowrap self-start sm:self-auto"
          >
            abtrader.pk
          </a>
        </section>

        {/* Order CTA Band */}
        <section className="forest-arch-3d rounded-3xl p-6 sm:p-8 text-white space-y-4 text-center">
          <h2 className="text-2xl font-extrabold text-[#ffe05a]">
            {isUr
              ? 'کراچی میں اے کوالٹی کارن سائیلیج اور روڈس گراس آرڈر کریں'
              : 'Order Lab-Grade Corn Silage & Rhodes Grass in Karachi'}
          </h2>
          <p className="text-sm text-white/90 max-w-2xl mx-auto">
            {isUr
              ? '60، 80، 90 کلو بنڈل، بوری یا 36 تا 1,000 کلو کسٹم وزن آن لائن آرڈر کریں یا واٹس ایپ پر رابطہ کریں۔'
              : 'Order airtight 60/80/90 kg bundles, Bori, or custom weights (36–1,000 kg) directly online or via WhatsApp.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href={PAGE_SEO.order.path}
              onClick={(e) => handlePageLink(e, 'order')}
              className="btn-3d-gold min-h-[46px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'آن لائن آرڈر کریں' : 'Order Online (Custom Weight)'}</span>
            </a>
            <a
              href={buildOfficialWhatsAppUrl(waInquiry)}
              target="_blank"
              rel="noreferrer"
              className="btn-3d-green min-h-[46px] px-5 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'واٹس ایپ پر ریٹ پوچھیں' : 'Ask Rates on WhatsApp'}</span>
            </a>
          </div>
        </section>

        {/* Related Articles */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#0b3a15]">
            {isUr ? 'مزید مفید گائیڈز' : 'More Silage & Fodder Guides'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {otherArticles.map((art) => (
              <a
                key={art.slug}
                href={`/blog/${art.slug}`}
                onClick={(e) => handleArticleLink(e, art.slug)}
                className="card-3d rounded-2xl p-5 space-y-2 group block"
              >
                <p className="text-xs font-semibold text-[#147425]">
                  {isUr ? art.categoryUr : art.categoryEn} · {isUr ? art.readTimeUr : art.readTimeEn}
                </p>
                <h3 className="text-base font-bold text-[#0b3a15] group-hover:text-[#147425] transition-colors">
                  {isUr ? art.titleUr : art.titleEn}
                </h3>
                <p className="text-xs text-[#4b6a51] line-clamp-2">
                  {isUr ? art.excerptUr : art.excerptEn}
                </p>
              </a>
            ))}
          </div>
        </section>
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <header className="space-y-2.5 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-[#147425] inline-flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>{isUr ? 'ڈیری نالج ہب · اے ایچ گھاس اینڈ سائیلیج' : 'Dairy Fodder & Silage Knowledge Hub'}</span>
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0b3a15]">
          {isUr
            ? 'سائیلیج اور چارے کی مکمل گائیڈز (بلاگ)'
            : 'How to Make & Feed Quality Silage — Practical Guides'}
        </h1>
        <p className="text-sm sm:text-base text-[#3b5e42] leading-relaxed">
          {isUr
            ? 'زیادہ دودھ کی پیداوار، کم اخراجات اور پھپھوندی سے پاک سائیلیج بنانے، ذخیرہ کرنے اور جانوروں کو کھلانے کے عملی طریقے۔'
            : 'Practical, science-backed guides for Pakistani dairy farms on making high-return silage, step-by-step fermentation, dry matter testing, and balancing rations with Rhodes Grass Hay.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BLOG_ARTICLES.map((article) => (
          <a
            key={article.slug}
            href={`/blog/${article.slug}`}
            onClick={(e) => handleArticleLink(e, article.slug)}
            className="card-3d rounded-3xl overflow-hidden flex flex-col group text-start"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#ebf7e4]">
              <SafeImage
                src={article.image}
                alt={article.imageAlt}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
            <div className="p-5 sm:p-6 flex-1 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#147425]">
                <span>{isUr ? article.categoryUr : article.categoryEn}</span>
                <span className="text-[#4b6a51]">{isUr ? article.readTimeUr : article.readTimeEn}</span>
              </div>
              <h2 className="text-lg font-bold text-[#0b3a15] leading-snug group-hover:text-[#147425] transition-colors">
                {isUr ? article.titleUr : article.titleEn}
              </h2>
              <p className="text-xs sm:text-sm text-[#4b6a51] leading-relaxed flex-1">
                {isUr ? article.excerptUr : article.excerptEn}
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#147425] pt-2">
                <span>{isUr ? 'مکمل مضمون پڑھیں' : 'Read Full Guide'}</span>
                <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </a>
        ))}
      </div>

      {/* Blog Hub Partner Mention — AB Trader */}
      <section className="card-3d rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
            {isUr ? 'کراچی ڈیری فیڈ پارٹنر' : 'Karachi Dairy Feed Ecosystem'}
          </p>
          <p className="text-xs sm:text-sm text-[#436449] leading-relaxed">
            {isUr ? (
              <>
                سائیلیج اور ہرے چارے کے ساتھ چوکر، سویا بین میل، سرسوں کھل، گندم اور کاؤ میٹس کے لیے بھینس کالونی کراچی میں{' '}
                <a
                  href="https://abtrader.pk/"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#0e521b] underline hover:text-[#147425]"
                >
                  AB Trader (abtrader.pk)
                </a>{' '}
                وزٹ کریں۔
              </>
            ) : (
              <>
                Looking for wholesale cattle feed raw materials (wheat, maize, chokar, soybean meal, sarso khal) and cow mats in Bhains Colony, Karachi to pair with our Corn Silage? Visit{' '}
                <a
                  href="https://abtrader.pk/"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#0e521b] underline hover:text-[#147425]"
                >
                  AB Trader (abtrader.pk)
                </a>
                .
              </>
            )}
          </p>
        </div>
        <a
          href="https://abtrader.pk/"
          target="_blank"
          rel="noopener"
          className="min-h-[42px] px-4 rounded-xl bg-[#ebf7e4] hover:bg-[#d7ecd0] border border-[#cde4c0] text-[#0b3a15] text-xs sm:text-sm font-bold inline-flex items-center justify-center whitespace-nowrap self-start sm:self-auto"
        >
          Visit abtrader.pk
        </a>
      </section>
    </div>
  );
}
