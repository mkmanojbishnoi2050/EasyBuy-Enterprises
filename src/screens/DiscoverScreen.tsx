import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { CategoryShortcuts } from '../components/CategoryShortcuts';
import { StorefrontFooter } from '../components/StorefrontFooter';

const CONCERNS = [
  { concern: 'Dark Spots', productName: 'Saffron & Niacinamide Cream', price: 699, productId: 'saffron-cream' },
  { concern: 'Acne & Oil', productName: 'Niacinamide Glow Serum', price: 599, productId: 'niacinamide-serum' },
  { concern: 'Tanning', productName: 'Botanical De-Tan Pack', price: 499, productId: 'detan-pack' },
  { concern: 'Hair Fall', productName: 'Rosemary Hair Density Serum', price: 749, productId: 'rosemary-serum' },
  { concern: 'Dry Skin', productName: 'Saffron & Niacinamide Cream', price: 699, productId: 'saffron-cream' },
  { concern: 'Dullness', productName: 'Niacinamide Glow Serum', price: 599, productId: 'niacinamide-serum' },
];

const INGREDIENTS = [
  {
    tag: 'BRIGHTENING',
    title: '10% Niacinamide',
    sub: 'Pore & spot care',
    bg: 'bg-trending-bg',
    tagColor: 'text-trending-title',
    productId: 'niacinamide-serum',
  },
  {
    tag: 'AYURVEDIC GLOW',
    title: 'Kashmiri Saffron',
    sub: 'Radiance & tone',
    bg: 'bg-light-tertiary-container',
    tagColor: 'text-light-tertiary',
    productId: 'saffron-cream',
  },
  {
    tag: 'SCALP DENSITY',
    title: 'Rosemary Oil',
    sub: 'Root nourishment',
    bg: 'bg-light-surface-container-low',
    tagColor: 'text-light-on-surface-variant',
    productId: 'rosemary-serum',
  },
  {
    tag: 'GENTLE DE-TAN',
    title: 'Licorice & Oats',
    sub: 'Sun-tan recovery',
    bg: 'bg-light-surface-container-low',
    tagColor: 'text-light-on-surface-variant',
    productId: 'detan-pack',
  },
];

export function DiscoverScreen() {
  const { bagCount, setBagModalOpen, setScanModalOpen, setStudioMenuOpen, addToBag, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [selectedConcern, setSelectedConcern] = useState(CONCERNS[0]);

  const query = search.trim().toLowerCase();
  const filteredIngredients = INGREDIENTS.filter(
    (item) =>
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.tag.toLowerCase().includes(query) ||
      item.sub.toLowerCase().includes(query)
  );

  return (
    <div className="flex flex-col flex-1">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">Discover</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScanModalOpen(true)}
            className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              face_retouching_natural
            </span>
            <span>AI Scan</span>
          </button>
          <button
            type="button"
            onClick={() => setStudioMenuOpen(true)}
            aria-label="Open LUMEA Studio tools"
            className="lg:hidden w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              apps
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBagModalOpen(true)}
            aria-label="Shopping Bag"
            className="relative w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              shopping_bag
            </span>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm flex items-center justify-center tabular-nums">
              {bagCount}
            </span>
          </button>
        </div>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-6">
        {/* Search Bar */}
        <div className="relative">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search concerns, ingredients, reels..."
            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-4 py-2.5 font-body text-body-sm text-light-on-surface"
          />
        </div>

        {/* AI Skin Analysis Hero Card */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex items-center gap-3 p-3.5">
          <SafeImage
            src={IMAGES.aiScanPreview}
            alt="AI Skin Analysis preview"
            className="w-20 h-20 rounded-md object-cover shrink-0"
          />
          <div className="flex-1 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-tertiary">AI SKIN CONSULTANT</span>
            <h2 className="font-title text-title-md text-light-on-surface">Find Your Exact Routine</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Cosmetic selfie guidance with explicit consent.
            </p>
            <button
              type="button"
              onClick={() => navigate('face-scan')}
              className="self-start mt-0.5 rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-sm"
            >
              Start Skin Scan
            </button>
          </div>
        </section>

        {/* Shop by Skin Concern */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Shop by Concern</h2>
            <span className="font-label text-label-sm text-light-tertiary">{selectedConcern.concern}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {CONCERNS.map((c) => {
              const active = selectedConcern.concern === c.concern;
              return (
                <button
                  key={c.concern}
                  type="button"
                  onClick={() => setSelectedConcern(c)}
                  className={`rounded-full px-3 py-1.5 font-label text-label-sm transition-colors ${
                    active ? 'bg-lime-accent text-on-lime-accent' : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  {c.concern}
                </button>
              );
            })}
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-3.5 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface">{selectedConcern.productName}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                Best match for {selectedConcern.concern} · ₹{selectedConcern.price}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('product', { productId: selectedConcern.productId })}
              className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-3.5 py-2 font-label text-label-sm"
            >
              View
            </button>
          </div>
        </section>

        {/* Trending Ingredients */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Trending Ingredients</h2>
          {filteredIngredients.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No matching ingredients found for &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredIngredients.map((ing) => (
                <button
                  key={ing.title}
                  type="button"
                  onClick={() => navigate('product', { productId: ing.productId })}
                  className={`rounded-lg ${ing.bg} p-3.5 flex flex-col gap-1 text-left`}
                >
                  <span className={`font-label text-label-sm ${ing.tagColor}`}>{ing.tag}</span>
                  <h3 className="font-title text-title-md text-light-on-surface">{ing.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{ing.sub}</p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Curated Beauty Reels */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Curated Reels</h2>
            <button
              type="button"
              onClick={() => navigate('community')}
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
            >
              See Community
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {[
              { handle: '@ananya.glow', title: '3-Step Glow', img: IMAGES.heroGlow },
              { handle: '@meera.care', title: 'Scalp Massage', img: IMAGES.hairElixir },
              { handle: '@kavya.skin', title: 'De-Tan Sunday', img: IMAGES.detanPack },
            ].map((reel) => (
              <button
                key={reel.title}
                type="button"
                onClick={() => navigate('reels')}
                className="shrink-0 w-40 rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden text-left"
              >
                <div className="relative h-48">
                  <SafeImage src={reel.img} alt={reel.title} className="w-full h-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-md">
                      <span
                        className="material-symbols-outlined text-title-lg"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </span>
                  </span>
                </div>
                <div className="p-2.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">{reel.handle}</span>
                  <p className="font-title text-title-md text-light-on-surface">{reel.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Curated Routines */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Recommended Routines</h2>
            <button
              type="button"
              onClick={() => navigate('bundle-builder')}
              className="font-label text-label-sm text-trending-title"
            >
              Build Custom →
            </button>
          </div>
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-tertiary">AM · 4 STEPS</span>
              <h3 className="font-title text-title-md text-light-on-surface">Morning Glass-Skin Routine</h3>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                ₹2,246 · Cleanser + Serum + Cream + SPF
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                addToBag({ name: 'Morning Glass-Skin Routine', price: 2246, meta: 'AM · 4 Steps' })
              }
              className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-2 font-label text-label-sm"
            >
              Add
            </button>
          </div>
        </section>
        <CategoryShortcuts title="Shop by Category" />

        <StorefrontFooter />
      </main>
    </div>
  );
}
