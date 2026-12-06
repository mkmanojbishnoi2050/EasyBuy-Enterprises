import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IMAGES, Product } from '../data/lumeaData';
import { MedusaCollection } from '../services/medusa';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { CategoryShortcuts } from '../components/CategoryShortcuts';
import { StorefrontFooter } from '../components/StorefrontFooter';
import { copyTextSafe } from '../utils/share';

function getCollectionImage(col: MedusaCollection, products: Product[]): string {
  const matchedProduct = products.find((p) => p.collectionId === col.id && p.image);
  if (matchedProduct) return matchedProduct.image;

  const key = `${col.handle} ${col.title}`.toLowerCase();
  if (key.includes('serum') || key.includes('ampoule') || key.includes('acne') || key.includes('spot')) {
    return key.includes('hair') ? IMAGES.hairElixir : IMAGES.catFaceSerums;
  }
  if (key.includes('hair') || key.includes('shampoo') || key.includes('scalp')) {
    return key.includes('serum') ? IMAGES.hairElixir : IMAGES.catHairCare;
  }
  if (key.includes('tan') || key.includes('ubtan') || key.includes('mask') || key.includes('exfoliat')) {
    return IMAGES.catDetanCare;
  }
  if (key.includes('kit') || key.includes('combo') || key.includes('routine') || key.includes('gift')) {
    return IMAGES.journalRoutine;
  }
  if (key.includes('sun') || key.includes('bright') || key.includes('whiten')) {
    return IMAGES.saffronCream;
  }
  if (key.includes('wash') || key.includes('cleanser') || key.includes('toner') || key.includes('mist')) {
    return IMAGES.niacinamideSerum;
  }
  return IMAGES.catFaceCreams;
}

const CATEGORY_OFFER_DEFS = [
  {
    handle: 'face-serums',
    badge: 'UP TO 40% OFF',
    title: 'Face Serums',
    subtitle: '10% Niacinamide, Vitamin C & Glow Drops',
    cta: 'Shop Serums',
    tone: 'bg-light-tertiary-container text-light-on-tertiary-container',
    badgeClass: 'bg-lime-accent text-on-lime-accent',
    img: IMAGES.catFaceSerums,
  },
  {
    handle: 'face-creams-moisturizers',
    badge: 'EXTRA 20% · GLOW20',
    title: 'Barrier Creams',
    subtitle: 'Night Creams & Saffron Brightening',
    cta: 'Shop Creams',
    tone: 'bg-trending-bg text-light-on-surface',
    badgeClass: 'bg-light-primary text-light-on-primary',
    img: IMAGES.catFaceCreams,
  },
  {
    handle: 'de-tan-packs-kits',
    badge: 'COMBO SAVER',
    title: 'De-Tan & Glow',
    subtitle: 'Sun-Tan Removal Packs & Body Duos',
    cta: 'Shop De-Tan',
    tone: 'bg-light-secondary-container text-light-on-secondary-container',
    badgeClass: 'bg-light-secondary text-light-on-secondary',
    img: IMAGES.catDetanCare,
  },
  {
    handle: 'hair-oils',
    badge: 'BESTSELLERS',
    title: 'Hair Growth Oils',
    subtitle: 'Rosemary, Hibiscus & Scalp Elixirs',
    cta: 'Shop Haircare',
    tone: 'bg-light-surface-container-low text-light-on-surface',
    badgeClass: 'bg-lime-accent text-on-lime-accent',
    img: IMAGES.catHairCare,
  },
];

export function ShopScreen() {
  const {
    region,
    collections,
    products,
    selectedShopCollectionId: selectedCollectionId,
    setSelectedShopCollectionId: setSelectedCollectionId,
    shopSearchQuery,
    setShopSearchQuery,
    catalogProducts,
    catalogTotalCount,
    catalogLoading,
    hasMoreCatalog,
    loadCatalogProducts,
    loadMoreCatalog,
    bagCount,
    bagSubtotal,
    setBagModalOpen,
    wishlist,
    toggleWishlist,
    setQuickViewProductId,
    setHomeMode,
    addToBag,
    navigate,
    openPolicy,
    showToast,
  } = useApp();

  const [search, setSearch] = useState(shopSearchQuery);
  const [sortBy, setSortBy] = useState<'featured' | 'low' | 'discount' | 'rated'>('featured');
  const [priceCap, setPriceCap] = useState<'all' | 'under299' | 'under499' | 'bigsave'>('all');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [showAllCollectionsGrid, setShowAllCollectionsGrid] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [countdown, setCountdown] = useState(() => {
    const windowMs = 6 * 60 * 60 * 1000;
    const totalSec = Math.max(0, Math.floor((windowMs - (Date.now() % windowMs)) / 1000));
    return {
      hrs: String(Math.floor(totalSec / 3600)).padStart(2, '0'),
      mins: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
      secs: String(totalSec % 60).padStart(2, '0'),
    };
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      const windowMs = 6 * 60 * 60 * 1000;
      const totalSec = Math.max(0, Math.floor((windowMs - (Date.now() % windowMs)) / 1000));
      setCountdown({
        hrs: String(Math.floor(totalSec / 3600)).padStart(2, '0'),
        mins: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
        secs: String(totalSec % 60).padStart(2, '0'),
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const topSellingRef = useRef<HTMLElement>(null);
  const offersRef = useRef<HTMLElement>(null);
  const collectionsRef = useRef<HTMLElement>(null);
  const catalogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (shopSearchQuery !== search) {
      setSearch(shopSearchQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopSearchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShopSearchQuery(search);
      loadCatalogProducts({
        collectionId: selectedCollectionId,
        q: search.trim() || undefined,
      });
    }, 280);
    return () => clearTimeout(timer);
  }, [selectedCollectionId, search, loadCatalogProducts, setShopSearchQuery]);

  const topSellingProducts = useMemo(() => {
    const pool = [...products].filter((p) => p.price > 0);
    pool.sort((a, b) => {
      const aSave = a.mrp > a.price ? (a.mrp - a.price) / a.mrp : 0;
      const bSave = b.mrp > b.price ? (b.mrp - b.price) / b.mrp : 0;
      return bSave - aSave;
    });
    return pool.slice(0, 8);
  }, [products]);

  const visibleProducts = useMemo(() => {
    const list = catalogProducts.filter((p) => {
      const wishMatch = !wishlistOnly || wishlist.includes(p.id);
      const priceMatch =
        priceCap === 'all'
          ? true
          : priceCap === 'under299'
            ? p.price <= 299
            : priceCap === 'under499'
              ? p.price <= 499
              : p.mrp > p.price && (p.mrp - p.price) / p.mrp >= 0.35;
      return wishMatch && priceMatch;
    });
    if (sortBy === 'low') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'discount') {
      return [...list].sort((a, b) => (b.mrp - b.price) - (a.mrp - a.price));
    }
    if (sortBy === 'rated') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [catalogProducts, sortBy, priceCap, wishlistOnly, wishlist]);

  const regionCountry = region?.name || 'India';
  const freeGiftRemaining = Math.max(0, 999 - bagSubtotal);
  const hasActiveFilters = Boolean(search.trim() || selectedCollectionId || priceCap !== 'all' || wishlistOnly);

  const handleSelectCollection = (colId: string | null, scrollToCatalog = false) => {
    setWishlistOnly(false);
    setSelectedCollectionId(colId);
    if (scrollToCatalog) {
      setTimeout(() => {
        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const handleQuickBuy = (prod: Product) => {
    addToBag({
      name: prod.name,
      price: prod.price,
      meta: `${prod.sizeLabel} · ${prod.discountBadge}`,
      image: prod.image,
      variantId: prod.defaultVariantId,
      productId: prod.id,
    });
    navigate('checkout');
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Top Header: Social / Shop Segmented Pill (Shop Active) + Wishlist & Bag */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Mode switch" className="inline-flex items-center rounded-full bg-light-surface-container p-1">
          <button
            type="button"
            onClick={() => {
              setHomeMode('social');
              navigate('home');
            }}
            className="inline-flex items-center gap-1.5 rounded-full text-light-on-surface-variant px-3.5 py-1.5 font-label text-label-md hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              group
            </span>
            <span>Social</span>
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface text-light-on-surface shadow-sm px-3.5 py-1.5 font-label text-label-md">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              shopping_basket
            </span>
            <span>Shop</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setWishlistOnly((v) => !v);
              showToast(!wishlistOnly ? 'Showing saved wishlist items' : 'Showing all products');
            }}
            aria-label="Wishlist"
            className={`relative w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
              wishlistOnly ? 'bg-light-secondary text-light-on-secondary' : 'bg-light-surface text-light-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={wishlistOnly ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              favorite
            </span>
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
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

      {/* Search Input, Quick Section Jump Links & All Medusa Collection Filter Chips */}
      <section aria-label="Search and quick navigation" className="px-4 pt-1 pb-3 flex flex-col gap-2.5">
        <div className="relative">
          <span
            className="material-symbols-outlined text-title-lg text-light-on-surface-variant absolute left-3.5 top-2.5"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search niacinamide, vitamin c, de-tan, hair oil..."
            className="w-full rounded-full border border-light-outline-variant bg-light-surface pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant"
          />
        </div>

        {/* Easy Navigation Quick-Jump Bar */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => topSellingRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3 py-1 font-label text-label-sm inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              local_fire_department
            </span>
            <span>Top Selling</span>
          </button>
          <button
            type="button"
            onClick={() => offersRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="shrink-0 rounded-full bg-light-tertiary-container text-light-on-tertiary-container px-3 py-1 font-label text-label-sm inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              sell
            </span>
            <span>Category Offers</span>
          </button>
          <button
            type="button"
            onClick={() => collectionsRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="shrink-0 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface px-3 py-1 font-label text-label-sm"
          >
            Collections ({collections.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setPriceCap((prev) => (prev === 'under499' ? 'all' : 'under499'));
              catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`shrink-0 rounded-full px-3 py-1 font-label text-label-sm ${
              priceCap === 'under499'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface border border-light-outline-variant text-light-on-surface'
            }`}
          >
            Under ₹499
          </button>
          <button
            type="button"
            onClick={() => navigate('bundle-builder')}
            className="shrink-0 rounded-full bg-trending-bg text-trending-title px-3 py-1 font-label text-label-sm"
          >
            Build Combo
          </button>
        </div>

        {/* All Medusa Collections Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => handleSelectCollection(null)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-colors ${
              selectedCollectionId === null
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface border border-light-outline-variant text-light-on-surface'
            }`}
          >
            All ({catalogTotalCount > 24 && selectedCollectionId === null ? `${catalogTotalCount}+` : 'All'})
          </button>
          {collections.map((col) => {
            const active = selectedCollectionId === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => handleSelectCollection(active ? null : col.id, true)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface border border-light-outline-variant text-light-on-surface'
                }`}
              >
                {col.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-5 pb-8 flex flex-col gap-6">
        {/* Futuristic Live Limited Offer Hero */}
        <section
          aria-label="Live limited offer and coupon vault"
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#101315] via-[#151D18] to-[#0B1710] text-white p-5 sm:p-6 flex flex-col gap-4 border border-white/10 shadow-lg"
        >
          {/* Ambient radial glow & architectural micro-grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 w-64 h-64 rounded-full bg-lime-accent/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-light-tertiary/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[radial-gradient(#9ED368_1px,transparent_1px)] [background-size:18px_18px]"
          />

          {/* Top Live Limited-Offer Telemetry Line */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 font-label text-label-sm tracking-wide text-lime-accent">
              <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                bolt
              </span>
              <span className="whitespace-nowrap">Live Limited Offer</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="text-white/80 whitespace-nowrap">20% Off + Free Gift</span>
            </div>
            <span className="font-mono text-[11px] tracking-wider text-white/75 tabular-nums whitespace-nowrap">
              Batch Drop #04 · 84% Claimed
            </span>
          </div>

          {/* Main Asymmetric Futuristic Grid */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1.35fr_0.95fr] gap-4 items-stretch">
            {/* Left: Offer Copy + Interactive Vault Actions */}
            <div className="flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <h1 className="font-display text-[24px] leading-[30px] sm:text-[26px] sm:leading-[32px] font-bold tracking-tight text-white text-balance">
                  Extra 20% Off + Free Mini Cleanser
                </h1>
                <p className="font-body text-body-sm sm:text-body-md text-white/75 text-pretty">
                  Unlock limited-window skincare savings with code{' '}
                  <span className="font-mono font-semibold text-lime-accent">GLOW20</span>{' '}
                  and a complimentary Oat Mini on orders ₹999+.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyTextSafe('GLOW20');
                    setCopiedCode(true);
                    showToast(ok ? 'Coupon GLOW20 copied to clipboard!' : 'Coupon GLOW20 ready at checkout!');
                    setTimeout(() => setCopiedCode(false), 2600);
                  }}
                  className="min-h-[44px] rounded-full bg-lime-accent text-on-lime-accent px-5 py-2.5 font-label text-label-md inline-flex items-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                    {copiedCode ? 'check_circle' : 'content_copy'}
                  </span>
                  <span>{copiedCode ? 'GLOW20 Copied' : 'Copy GLOW20'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPriceCap('bigsave');
                    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    showToast('Filtered to Limited Offer deals (35%+ Off)');
                  }}
                  className="min-h-[44px] rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white px-4 py-2.5 font-label text-label-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Claim Drop Picks</span>
                  <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>

            {/* Right: Frosted Glass Live Countdown Module */}
            <div className="rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/15 p-3.5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2 text-white/75 font-label text-label-sm">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="material-symbols-outlined text-body-md text-lime-accent" aria-hidden="true">
                    timer
                  </span>
                  <span>Offer Ends In</span>
                </span>
                <span className="font-mono text-[11px] text-lime-accent tabular-nums whitespace-nowrap">
                  Limited Run
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { val: countdown.hrs, label: 'HRS' },
                  { val: countdown.mins, label: 'MIN' },
                  { val: countdown.secs, label: 'SEC' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-lg bg-black/35 border border-white/10 py-2 px-1 flex flex-col items-center justify-center"
                  >
                    <span className="font-mono text-[20px] leading-6 font-bold text-white tabular-nums">
                      {unit.val}
                    </span>
                    <span className="font-label text-[10px] tracking-widest text-white/55 mt-0.5">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-label text-[11px] text-white/70 tabular-nums">
                  <span>Drop Stock Reserved</span>
                  <span className="text-lime-accent">84%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-lime-accent/80 to-lime-accent" />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Live Free Gift Unlock Bar */}
          <div className="relative z-10 rounded-xl bg-white/[0.05] border border-white/10 px-3.5 py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 font-label text-label-sm text-white">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <span className="material-symbols-outlined text-body-md text-lime-accent shrink-0" aria-hidden="true">
                  redeem
                </span>
                <span className="truncate">
                  {freeGiftRemaining === 0
                    ? 'Free Oat Mini Cleanser Unlocked in Bag!'
                    : `Add ₹${freeGiftRemaining.toLocaleString('en-IN')} more for Free Oat Mini Cleanser`}
                </span>
              </span>
              {bagCount > 0 ? (
                <button
                  type="button"
                  onClick={() => navigate('checkout')}
                  className="text-lime-accent hover:underline shrink-0 whitespace-nowrap"
                >
                  Checkout ({bagCount}) →
                </button>
              ) : (
                <span className="font-mono text-[11px] text-white/65 tabular-nums shrink-0 whitespace-nowrap">
                  ₹{bagSubtotal.toLocaleString('en-IN')} / ₹999
                </span>
              )}
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime-accent to-[#C7F294] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((bagSubtotal / 999) * 100))}%` }}
              />
            </div>
          </div>
        </section>

        {/* Quick Category Shortcuts */}
        <CategoryShortcuts title="Category Shortcuts" />

        {/* Category Offers Grid */}
        <section ref={offersRef} aria-label="Category offers" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">Category Offers</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Tap any category deal to shop discounted picks
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('bundle-builder')}
              className="font-label text-label-sm text-trending-title hover:underline shrink-0"
            >
              3-Step Kit ₹1,499 →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CATEGORY_OFFER_DEFS.map((offer) => {
              const matchedCol = collections.find((c) => c.handle === offer.handle);
              return (
                <button
                  key={offer.handle}
                  type="button"
                  onClick={() => {
                    if (matchedCol) {
                      handleSelectCollection(matchedCol.id, true);
                      showToast(`Showing ${offer.title} offers`);
                    } else {
                      setSearch(offer.title.split(' ')[0]);
                    }
                  }}
                  className={`rounded-xl border border-light-outline-variant p-3.5 flex items-center justify-between gap-3 text-left transition-transform active:scale-[0.99] ${offer.tone}`}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className={`self-start rounded-full px-2 py-0.5 font-label text-label-sm ${offer.badgeClass}`}>
                      {offer.badge}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface truncate">{offer.title}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                      {offer.subtitle}
                    </p>
                    <span className="font-label text-label-sm text-light-primary pt-0.5 inline-flex items-center gap-0.5">
                      <span>{offer.cta}</span>
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        arrow_forward
                      </span>
                    </span>
                  </div>
                  <SafeImage
                    src={offer.img}
                    alt={offer.title}
                    className="w-20 h-20 rounded-lg object-cover shrink-0 border border-light-outline-variant"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Top Selling Products Rail */}
        <section ref={topSellingRef} aria-label="Top selling products" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-lg text-light-tertiary" aria-hidden="true">
                local_fire_department
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">Top Selling Products</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setSortBy('discount');
                catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="font-label text-label-sm text-trending-title hover:underline"
            >
              Best Deals →
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {topSellingProducts.map((prod, idx) => {
              const savedAmt = Math.max(0, prod.mrp - prod.price);
              return (
                <article
                  key={`top-${prod.id}`}
                  className="shrink-0 w-48 rounded-xl bg-light-surface border border-light-outline-variant p-2.5 flex flex-col justify-between gap-2 shadow-sm"
                >
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: prod.id })}
                      className="relative rounded-lg bg-light-surface-container-low h-36 w-full flex items-center justify-center overflow-hidden p-1.5"
                    >
                      <SafeImage
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-contain"
                      />
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-lime-accent text-on-lime-accent px-2 py-0.5 font-label text-label-sm tabular-nums">
                        #{idx + 1} Top
                      </span>
                      <span className="absolute bottom-1.5 right-1.5 rounded-full bg-light-primary text-light-on-primary px-2 py-0.5 font-label text-label-sm">
                        {prod.discountBadge}
                      </span>
                    </button>

                    <span className="font-body text-body-sm text-light-tertiary tabular-nums">
                      ★ {prod.rating} · Save ₹{savedAmt.toLocaleString('en-IN')}
                    </span>

                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: prod.id })}
                      className="text-left font-title text-label-md text-light-on-surface leading-snug hover:underline line-clamp-2"
                    >
                      {prod.name}
                    </button>

                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-title text-title-md text-light-on-surface">
                        ₹{prod.price.toLocaleString('en-IN')}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                        ₹{prod.mrp.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        addToBag({
                          name: prod.name,
                          price: prod.price,
                          meta: `${prod.sizeLabel} · ${prod.discountBadge}`,
                          image: prod.image,
                          variantId: prod.defaultVariantId,
                          productId: prod.id,
                        })
                      }
                      className="rounded-full bg-lime-accent text-on-lime-accent py-1.5 font-label text-label-sm"
                    >
                      + Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickBuy(prod)}
                      className="rounded-full bg-light-primary text-light-on-primary py-1.5 font-label text-label-sm"
                    >
                      Buy Now
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* All Medusa Collections Visual Strip / Grid */}
        <section ref={collectionsRef} className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Shop by Collection{' '}
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                ({collections.length})
              </span>
            </h2>
            {collections.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllCollectionsGrid((v) => !v)}
                className="font-label text-label-sm text-trending-title hover:underline shrink-0"
              >
                {showAllCollectionsGrid ? 'Compact Strip' : `View All (${collections.length}) →`}
              </button>
            )}
          </div>

          <div
            className={
              showAllCollectionsGrid
                ? 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3'
                : 'flex gap-3 overflow-x-auto no-scrollbar pb-1'
            }
          >
            <button
              type="button"
              onClick={() => handleSelectCollection(null, true)}
              className={`${
                showAllCollectionsGrid ? 'w-full' : 'shrink-0 w-24'
              } flex flex-col items-center gap-1.5 text-center`}
            >
              <div
                className={`w-20 h-20 rounded-lg border-2 flex items-center justify-center bg-light-tertiary-container text-light-tertiary ${
                  selectedCollectionId === null ? 'border-light-primary ring-2 ring-lime-accent/60' : 'border-light-outline-variant'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  apps
                </span>
              </div>
              <span className="font-label text-label-sm text-light-on-surface line-clamp-2 leading-tight">
                All Collections
              </span>
            </button>

            {collections.map((col) => {
              const active = selectedCollectionId === col.id;
              const img = getCollectionImage(col, products);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleSelectCollection(active ? null : col.id, true)}
                  className={`${
                    showAllCollectionsGrid ? 'w-full' : 'shrink-0 w-24'
                  } flex flex-col items-center gap-1.5 text-center`}
                >
                  <SafeImage
                    src={img}
                    alt={col.title}
                    className={`w-20 h-20 rounded-lg object-cover border-2 transition-all ${
                      active ? 'border-light-primary ring-2 ring-lime-accent/60' : 'border-light-outline-variant'
                    }`}
                  />
                  <span
                    className={`font-label text-label-sm line-clamp-2 leading-tight ${
                      active ? 'text-light-primary font-semibold' : 'text-light-on-surface'
                    }`}
                  >
                    {col.title}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Full Catalog Header, Quick Price Chips & Sort */}
        <section ref={catalogRef} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">
              {wishlistOnly
                ? 'Saved Wishlist'
                : selectedCollectionId
                  ? collections.find((c) => c.id === selectedCollectionId)?.title || 'Collection'
                  : 'All Products'}{' '}
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                ({visibleProducts.length}
                {catalogTotalCount > visibleProducts.length ? ` of ${catalogTotalCount}` : ''})
              </span>
            </h2>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'low' | 'discount' | 'rated')}
              aria-label="Sort products"
              className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 font-label text-label-sm text-light-on-surface shrink-0"
            >
              <option value="featured">Featured</option>
              <option value="discount">Biggest Savings</option>
              <option value="low">Price: Low to High</option>
              <option value="rated">Top Rated</option>
            </select>
          </div>

          {/* Easy Budget & Offer Filters */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar items-center">
            {[
              { id: 'all' as const, label: 'All Prices' },
              { id: 'under299' as const, label: 'Under ₹299' },
              { id: 'under499' as const, label: 'Under ₹499' },
              { id: 'bigsave' as const, label: '35%+ Off Deals' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setPriceCap(chip.id)}
                className={`shrink-0 rounded-full px-3 py-1 font-label text-label-sm ${
                  priceCap === chip.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {chip.label}
              </button>
            ))}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCollectionId(null);
                  setSearch('');
                  setPriceCap('all');
                  setWishlistOnly(false);
                }}
                className="shrink-0 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1 font-label text-label-sm text-light-secondary"
              >
                Clear Filters ✕
              </button>
            )}
          </div>

          {catalogLoading && visibleProducts.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-2.5 h-64 animate-pulse"
                />
              ))}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low p-6 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-light-on-surface-variant">No products matched this filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCollectionId(null);
                  setSearch('');
                  setPriceCap('all');
                  setWishlistOnly(false);
                }}
                className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-stretch">
              {visibleProducts.map((prod) => {
                const isWish = wishlist.includes(prod.id);
                const savedAmt = Math.max(0, prod.mrp - prod.price);
                return (
                  <article
                    key={prod.id}
                    className="rounded-xl bg-light-surface border border-light-outline-variant p-2.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="relative rounded-lg bg-light-surface-container-low overflow-hidden">
                        <button
                          type="button"
                          onClick={() => navigate('product', { productId: prod.id })}
                          className="w-full h-36 flex items-center justify-center p-1.5"
                        >
                          <SafeImage
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-contain"
                          />
                        </button>
                        <span
                          className={`absolute top-2 left-2 rounded-full px-2 py-0.5 font-label text-label-sm ${
                            prod.category === 'combos'
                              ? 'bg-lime-accent text-on-lime-accent'
                              : 'bg-light-primary text-light-on-primary'
                          }`}
                        >
                          {prod.discountBadge}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            toggleWishlist(prod.id);
                            showToast(isWish ? 'Removed from wishlist' : 'Saved to wishlist');
                          }}
                          aria-label="Save to wishlist"
                          className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-light-surface flex items-center justify-center shadow-sm ${
                            isWish ? 'text-light-error' : 'text-light-on-surface'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-body-md"
                            style={isWish ? { fontVariationSettings: "'FILL' 1" } : undefined}
                            aria-hidden="true"
                          >
                            favorite
                          </span>
                        </button>
                      </div>
                      <span className="font-body text-body-sm text-light-tertiary tabular-nums truncate">
                        ★ {prod.rating} · Save ₹{savedAmt.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: prod.id })}
                        className="text-left font-title text-label-md text-light-on-surface leading-snug hover:underline line-clamp-2"
                      >
                        {prod.name}
                      </button>
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="font-title text-title-md">₹{prod.price.toLocaleString('en-IN')}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                          ₹{prod.mrp.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1">
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQuickViewProductId(prod.id)}
                          className="rounded-full border border-light-outline-variant py-1.5 font-label text-label-sm text-light-on-surface"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickBuy(prod)}
                          className="rounded-full bg-light-primary text-light-on-primary py-1.5 font-label text-label-sm"
                        >
                          Buy Now
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToBag({
                            name: prod.name,
                            price: prod.price,
                            meta: `${prod.sizeLabel} · ${prod.discountBadge}`,
                            image: prod.image,
                            variantId: prod.defaultVariantId,
                            productId: prod.id,
                          })
                        }
                        className="w-full rounded-full bg-lime-accent text-on-lime-accent py-2 font-label text-label-sm"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!wishlistOnly && hasMoreCatalog && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                disabled={catalogLoading}
                onClick={() =>
                  loadMoreCatalog({
                    collectionId: selectedCollectionId,
                    q: search.trim() || undefined,
                  })
                }
                className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-5 py-2.5 font-label text-label-md text-light-on-surface hover:bg-light-surface-container disabled:opacity-60"
              >
                {catalogLoading
                  ? 'Loading products…'
                  : `Load More Products (${visibleProducts.length} / ${catalogTotalCount})`}
              </button>
            </div>
          )}
        </section>

        {/* Curated Routine Bundles */}
        <section id="bundles" className="rounded-lg bg-trending-bg p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-trending-title">Curated Routine Bundles</h2>
            <button
              type="button"
              onClick={() => navigate('bundle-builder')}
              className="font-label text-label-sm text-trending-title hover:underline"
            >
              Build 3-Step Kit →
            </button>
          </div>
          <div className="rounded-lg bg-light-surface p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="font-title text-title-md text-light-on-surface">4-Step AM Glow Routine</p>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                Cleanser + Serum + Cream + SPF · ₹2,246
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                addToBag({
                  name: '4-Step AM Glow Routine',
                  price: 2246,
                  meta: '4-Step Bundle · Save Extra 10%',
                  image: IMAGES.journalRoutine,
                  isBundle: true,
                })
              }
              className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-3.5 py-2 font-label text-label-sm"
            >
              Add Bundle
            </button>
          </div>
        </section>

        {/* Trust & Delivery Strip */}
        <section className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-light-surface-container-low p-3 flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-title-lg text-light-tertiary" aria-hidden="true">
              local_shipping
            </span>
            <span className="font-label text-label-sm text-light-on-surface">Free {regionCountry} Shipping</span>
          </div>
          <div className="rounded-lg bg-light-surface-container-low p-3 flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-title-lg text-light-tertiary" aria-hidden="true">
              payments
            </span>
            <span className="font-label text-label-sm text-light-on-surface">UPI, Cards &amp; COD</span>
          </div>
          <button
            type="button"
            onClick={() => openPolicy('contact')}
            className="rounded-lg bg-light-surface-container-low p-3 flex flex-col items-center gap-1 hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-title-lg text-light-tertiary" aria-hidden="true">
              support_agent
            </span>
            <span className="font-label text-label-sm text-light-on-surface">WhatsApp Support</span>
          </button>
        </section>

        {/* Sticky Conversion Bar when Bag has items */}
        {bagCount > 0 && (
          <div className="sticky bottom-16 lg:bottom-2 z-20 rounded-xl bg-light-primary text-light-on-primary px-4 py-3 shadow-lg flex items-center justify-between gap-3">
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm text-lime-accent tabular-nums">
                {bagCount} {bagCount === 1 ? 'item' : 'items'} in bag
              </span>
              <span className="font-title text-title-md text-white tabular-nums">
                ₹{bagSubtotal.toLocaleString('en-IN')} · {freeGiftRemaining === 0 ? 'Free Gift Unlocked' : 'Code GLOW20 ready'}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setBagModalOpen(true)}
                className="rounded-full bg-white/15 text-white px-3 py-2 font-label text-label-sm"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm"
              >
                Checkout →
              </button>
            </div>
          </div>
        )}

        {/* Storefront Footer Menu & Policy Pages */}
        <StorefrontFooter />
      </main>
    </div>
  );
}
