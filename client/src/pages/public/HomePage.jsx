import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Languages, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import MarketplaceProductCard from '../../components/MarketplaceProductCard';
import { KolamDivider, KolamLogo } from '../../components/KolamLogo';
import {
  DEFAULT_AVATAR_IMAGE,
  DEFAULT_PRODUCT_IMAGE,
  HERO_AJRAKH_IMAGE,
  HERO_POTS_IMAGE,
  HERO_WEAVER_IMAGE,
} from '../../lib/assets';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [stories, setStories] = useState([]);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/products/categories').catch(() => ({ categories: [] })),
      apiFetch('/api/products?sort=newest').catch(() => ({ products: [] })),
      apiFetch('/api/artisans/stories').catch(() => ({ stories: [] })),
    ]).then(([catData, prodData, storyData]) => {
      setCategories(catData.categories || []);
      setProducts((prodData.products || []).slice(0, 6));
      setStories((storyData.stories || []).slice(0, 3));
    });
  }, []);

  return (
    <div className="space-y-10 pb-10 sm:space-y-14 sm:pb-14">
      {/* Tamil Kolam & Jharokha Heritage Hero */}
      <section className="relative overflow-hidden border-b-2 border-sindoor/15 bg-gradient-to-br from-[#FBF4E7] via-[#F6E8CE] to-[#EED9B7]">
        <div className="kolam-bg pointer-events-none absolute inset-0 opacity-[0.09]" />

        <div className="pointer-events-none absolute -right-24 -top-24 opacity-[0.1] sm:-right-20 sm:-top-20 sm:opacity-[0.12]">
          <KolamLogo variant="raw" className="h-[240px] w-[240px] sm:h-[380px] sm:w-[380px]" />
        </div>
        <div className="pointer-events-none absolute -bottom-24 -left-20 hidden opacity-[0.08] sm:block">
          <KolamLogo variant="raw" className="h-[280px] w-[280px]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-7 px-4 py-7 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:py-16">
          <div className="space-y-4 sm:space-y-6 lg:col-span-7">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-sindoor/25 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-sindoor shadow-sm sm:gap-2.5 sm:px-4 sm:text-[11px]">
              <KolamLogo variant="raw" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="truncate">வணக்கம் · नमस्ते · All-India Craft Bazaar</span>
            </div>

            <h1 className="font-serif text-[28px] font-bold leading-[1.15] tracking-tight text-earth sm:text-5xl sm:leading-[1.12]">
              From India&apos;s Villages to Your Home —{' '}
              <span className="text-sindoor">Namma Marabu</span> Heritage Crafts
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-stone-800 sm:text-base">
              Born in Tamil Nadu for all of Bharat, nammaMarabu (நம்ம மரபு) connects rural
              potters, handloom weavers, woodcarvers, and metalcraft masters from every Indian
              state directly with buyers—backed by verified government cards and multilingual AI.
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                to="/marketplace"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sindoor px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-maroon sm:px-6"
              >
                <span>Explore Craft Bazaar</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/map"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-sindoor/30 bg-white px-5 py-3 text-sm font-semibold text-sindoor shadow-sm hover:bg-khadi"
              >
                <Compass className="h-4 w-4" />
                <span>Nearby Artisans Map</span>
              </Link>
            </div>
          </div>

          {/* Arched Heritage Craft Showcase */}
          <div className="grid grid-cols-12 items-end gap-2.5 sm:gap-3.5 lg:col-span-5">
            <div className="col-span-7">
              <div className="overflow-hidden rounded-t-[84px] rounded-b-2xl border-2 border-sindoor/30 bg-white p-1 shadow-xl sm:rounded-t-[130px] sm:p-1.5">
                <img
                  src={HERO_POTS_IMAGE}
                  alt="Handmade Indian earthenware pots"
                  className="aspect-[4/5] w-full rounded-t-[76px] rounded-b-xl object-cover sm:rounded-t-[120px]"
                />
              </div>
            </div>
            <div className="col-span-5 space-y-2.5 sm:space-y-3">
              <div className="overflow-hidden rounded-t-[56px] rounded-b-2xl border-2 border-sindoor/30 bg-white p-1 shadow-lg sm:rounded-t-[80px]">
                <img
                  src={HERO_WEAVER_IMAGE}
                  alt="Traditional handloom weaver"
                  className="aspect-[3/4] w-full rounded-t-[50px] rounded-b-xl object-cover sm:rounded-t-[72px]"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border-2 border-sindoor/30 bg-white p-1 shadow-lg">
                <img
                  src={HERO_AJRAKH_IMAGE}
                  alt="Hand block-printed textile"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* High-Contrast Maroon Heritage Promise Strip */}
        <div className="bg-gradient-to-r from-[#5B120C] via-[#8C1D13] to-[#5B120C] py-4 text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 sm:grid-cols-3 sm:px-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#FDE68A]" />
              <div className="text-xs">
                <span className="font-bold text-white">PAHCHAN &amp; Handloom Verified</span>
                <span className="block text-[#F5E6D3]">Existing gov credentials verified by Admin</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Languages className="h-5 w-5 shrink-0 text-[#FDE68A]" />
              <div className="text-xs">
                <span className="font-bold text-white">தமிழ் &amp; 9+ Languages + AI</span>
                <span className="block text-[#F5E6D3]">List in Tamil, Hindi, Bengali, Telugu &amp; more</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 shrink-0 text-[#FDE68A]" />
              <div className="text-xs">
                <span className="font-bold text-white">நம்ம ஊர் மரபு · Direct Craft Stories</span>
                <span className="block text-[#F5E6D3]">Zero middlemen · Preserving family lineages</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:space-y-14 sm:px-6">
        {/* Craft Categories */}
        {categories.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-sindoor">
                  கைவினை மரபு · Heritage Craft Traditions
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-earth sm:text-3xl">
                  Shop by Craft Tradition
                </h2>
              </div>
              <Link to="/marketplace" className="text-xs font-bold text-sindoor hover:underline">
                View All Crafts →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/marketplace?categoryId=${cat.id}`}
                  className="desi-frame group overflow-hidden rounded-2xl border-t-4 border-t-sindoor bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-sand">
                    <img
                      src={cat.image_url || DEFAULT_PRODUCT_IMAGE}
                      alt={cat.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3.5">
                    <h3 className="font-serif text-sm font-bold text-earth group-hover:text-sindoor sm:text-base">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-stone-600">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <KolamDivider label="நம்ம மரபு · Handcrafted Heritage" />

        {/* Featured Handmade Products */}
        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-sindoor">
                புதிய படைப்புகள் · Direct from Village Workshops
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-earth sm:text-3xl">
                Featured Handmade Treasures
              </h2>
            </div>
            <Link to="/marketplace" className="text-xs font-bold text-sindoor hover:underline">
              Browse Full Bazaar →
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-sindoor/15 bg-white p-10 text-center text-sm text-stone-600">
              No published products yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <MarketplaceProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* Artisan Stories Spotlight */}
        {stories.length > 0 && (
          <>
            <KolamDivider label="கலைஞர் மரபு · Artisan Parampara" />
            <section className="space-y-4 sm:space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-sindoor">
                    கலைஞர் கதைகள் · Living Heritage
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-earth sm:text-3xl">
                    Stories Behind the Hands
                  </h2>
                </div>
                <Link to="/stories" className="text-xs font-bold text-sindoor hover:underline">
                  Read All Stories →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {stories.map((s) => (
                  <Link
                    key={s.id}
                    to={`/artisans/${s.id}`}
                    className="desi-frame rounded-2xl border-l-4 border-l-sindoor bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={s.profiles?.avatar_url || DEFAULT_AVATAR_IMAGE}
                        alt={s.profiles?.full_name}
                        className="h-14 w-14 rounded-full border-2 border-sindoor/40 object-cover"
                      />
                      <div>
                        <h3 className="font-serif text-lg font-bold text-earth">
                          {s.profiles?.full_name}
                        </h3>
                        <p className="text-xs font-semibold text-sindoor">
                          {s.craft_specialization}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-3 text-xs italic leading-relaxed text-stone-700">
                      &ldquo;{s.story_personal_journey || s.story_family_history || s.bio}&rdquo;
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
