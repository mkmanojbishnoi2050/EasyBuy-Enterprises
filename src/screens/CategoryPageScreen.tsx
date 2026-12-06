import React, { useEffect, useMemo, useState } from 'react';
import {
  Product,
  PRODUCTS as FALLBACK_PRODUCTS,
} from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { StorefrontFooter } from '../components/StorefrontFooter';
import { SHORTCUT_DEFS, matchCollectionForShortcut } from '../components/CategoryShortcuts';
import {
  getCategoryEditorialMeta,
  getCollectionUrlPath,
  getProductUrlPath,
  slugify,
} from '../utils/seo';

type BudgetFilter = 'all' | 'under299' | 'under499' | 'bestDeals';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

const FALLBACK_KEYWORDS_BY_HANDLE: Record<string, string[]> = {
  serums: ['serum', 'niacinamide', 'ampoule', 'vitamin', 'salicylic', 'spot', 'glow drops'],
  creams: ['cream', 'moistur', 'barrier', 'saffron', 'gel', 'ceramide', 'lotion'],
  detan: ['tan', 'ubtan', 'pack', 'mask', 'scrub', 'kojic'],
  hair: ['hair', 'rosemary', 'oil', 'scalp', 'shampoo', 'redensyl'],
  cleansers: ['wash', 'cleanser', 'oat', 'toner', 'mist', 'rice'],
  sunscreen: ['sun', 'spf', 'uv', 'bright', 'saffron'],
  kits: ['kit', 'combo', 'routine', 'bundle', 'duo', 'gift'],
};

function resolveKeywordsForHandle(handle: string, explicit?: string[]): string[] {
  if (explicit && explicit.length > 0) return explicit;
  const h = handle.toLowerCase();
  if (h.includes('serum') || h.includes('ampoule') || h.includes('acne')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.serums;
  }
  if (h.includes('cream') || h.includes('moistur') || h.includes('barrier')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.creams;
  }
  if (h.includes('tan') || h.includes('ubtan') || h.includes('pack') || h.includes('mask')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.detan;
  }
  if (h.includes('hair') || h.includes('oil') || h.includes('scalp')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.hair;
  }
  if (h.includes('wash') || h.includes('cleanser') || h.includes('toner')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.cleansers;
  }
  if (h.includes('sun') || h.includes('spf')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.sunscreen;
  }
  if (h.includes('kit') || h.includes('combo') || h.includes('routine') || h.includes('gift')) {
    return FALLBACK_KEYWORDS_BY_HANDLE.kits;
  }
  return h
    .split('-')
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);
}

export function CategoryPageScreen() {
  const {
    collections,
    selectedShopCollectionId,
    activeCategoryMeta,
    openCategory,
    products,
    catalogProducts,
    catalogLoading,
    hasMoreCatalog,
    loadCatalogProducts,
    loadMoreCatalog,
    navigate,
    addToBag,
    bagCount,
    setBagModalOpen,
    wishlist,
    toggleWishlist,
    setQuickViewProductId,
    showToast,
  } = useApp();

  const [localSearch, setLocalSearch] = useState('');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [quickBuyId, setQuickBuyId] = useState<string | null>(null);

  const activeCollection = useMemo(
    () =>
      selectedShopCollectionId
        ? collections.find((c) => c.id === selectedShopCollectionId)
        : undefined,
    [collections, selectedShopCollectionId]
  );

  const activeHandle =
    activeCollection?.handle || activeCategoryMeta?.handle || 'all';
  const activeTitle =
    activeCollection?.title || activeCategoryMeta?.title;

  const editorial = useMemo(
    () => getCategoryEditorialMeta(activeHandle, activeTitle),
    [activeHandle, activeTitle]
  );

  const heroImg = activeCategoryMeta?.image || editorial.heroImage;

  // Fetch matching live Medusa collection products whenever category changes
  useEffect(() => {
    setLocalSearch('');
    setBudgetFilter('all');
    setWishlistOnly(false);
    setOpenFaqIdx(0);
    loadCatalogProducts({
      collectionId: selectedShopCollectionId || undefined,
      offset: 0,
      limit: 24,
    });
  }, [selectedShopCollectionId, activeHandle, loadCatalogProducts]);

  const categoryProducts = useMemo(() => {
    const mergedMap = new Map<string, Product>();
    [...catalogProducts, ...products, ...FALLBACK_PRODUCTS].forEach((p) => {
      if (!mergedMap.has(p.id)) {
        mergedMap.set(p.id, p);
      }
    });
    const allAvailable = Array.from(mergedMap.values());

    if (activeHandle === 'all') {
      return catalogProducts.length > 0 ? catalogProducts : allAvailable;
    }

    if (selectedShopCollectionId) {
      const exactMatches = allAvailable.filter(
        (p) => p.collectionId === selectedShopCollectionId
      );
      if (exactMatches.length > 0) return exactMatches;
    }

    const keywords = resolveKeywordsForHandle(activeHandle, activeCategoryMeta?.keywords);
    if (keywords.length > 0) {
      const kwMatches = allAvailable.filter((p) => {
        const haystack = `${p.name} ${p.subtitle} ${p.description} ${p.category} ${p.collectionTitle || ''} ${p.tagLabel} ${p.tags.join(' ')}`.toLowerCase();
        return keywords.some((kw) => haystack.includes(kw));
      });
      if (kwMatches.length > 0) return kwMatches;
    }

    return catalogProducts.length > 0 ? catalogProducts : FALLBACK_PRODUCTS;
  }, [
    catalogProducts,
    products,
    activeHandle,
    selectedShopCollectionId,
    activeCategoryMeta?.keywords,
  ]);

  const visibleProducts = useMemo(() => {
    let list = [...categoryProducts];
    const q = localSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (wishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    }

    if (budgetFilter === 'under299') {
      list = list.filter((p) => p.price <= 299);
    } else if (budgetFilter === 'under499') {
      list = list.filter((p) => p.price <= 499);
    } else if (budgetFilter === 'bestDeals') {
      list = list.filter((p) => {
        const pct = p.mrp > p.price ? ((p.mrp - p.price) / p.mrp) * 100 : 0;
        return pct >= 30 || p.discountBadge.toLowerCase().includes('combo');
      });
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'discount') {
      list.sort((a, b) => {
        const pctA = a.mrp > a.price ? (a.mrp - a.price) / a.mrp : 0;
        const pctB = b.mrp > b.price ? (b.mrp - b.price) / b.mrp : 0;
        return pctB - pctA;
      });
    }

    return list;
  }, [categoryProducts, localSearch, wishlistOnly, wishlist, budgetFilter, sortBy]);

  const hasActiveFilters =
    Boolean(localSearch.trim()) || budgetFilter !== 'all' || wishlistOnly || sortBy !== 'featured';

  const handleQuickBuy = (prod: Product) => {
    setQuickBuyId(prod.id);
    addToBag({
      name: prod.name,
      price: prod.price,
      meta: `${prod.collectionTitle || editorial.title} · ${prod.sizeLabel}`,
      image: prod.image,
      variantId: prod.defaultVariantId,
      productId: prod.id,
      openBag: false,
    });
    setTimeout(() => {
      setQuickBuyId(null);
      navigate('checkout');
    }, 160);
  };

  // Build deduplicated quick-switch links from SHORTCUT_DEFS + remaining top collections
  const categorySwitcherItems = useMemo(() => {
    const items: { handle: string; label: string; collectionId: string | null; keywords?: string[] }[] = [
      { handle: 'all', label: 'All Categories', collectionId: null },
    ];
    const usedHandles = new Set<string>(['all']);

    SHORTCUT_DEFS.forEach((def) => {
      const matched = matchCollectionForShortcut(collections, def.keywords);
      const h = matched?.handle || def.handle;
      if (!usedHandles.has(slugify(h))) {
        usedHandles.add(slugify(h));
        items.push({
          handle: h,
          label: def.label,
          collectionId: matched?.id || null,
          keywords: def.keywords,
        });
      }
    });

    collections.slice(0, 10).forEach((col) => {
      const norm = slugify(col.handle);
      if (!usedHandles.has(norm)) {
        usedHandles.add(norm);
        items.push({
          handle: col.handle,
          label: col.title,
          collectionId: col.id,
        });
      }
    });

    return items;
  }, [collections]);

  return (
    <div className="min-h-screen bg-light-surface pb-28">
      {/* Contextual Top Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('shop')}
            aria-label="Back to Shop"
            className="w-11 h-11 rounded-full border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:border-light-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-[11px] uppercase tracking-wider text-light-tertiary truncate">
              LUMEA Category
            </span>
            <span className="font-title text-title-md text-light-on-surface truncate">
              {editorial.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setWishlistOnly((v) => !v)}
            aria-label="Filter saved items"
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
              wishlistOnly
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface border-light-outline-variant text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              favorite
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBagModalOpen(true)}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="relative min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-3.5 py-2 flex items-center gap-1.5 font-label text-label-sm whitespace-nowrap shadow-xs"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </header>

      <main className="px-4 pt-3 flex flex-col gap-6 max-w-5xl mx-auto">
        {/* Crawlable SEO Breadcrumb Trail */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant overflow-x-auto no-scrollbar whitespace-nowrap">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('home');
            }}
            className="hover:text-light-on-surface hover:underline"
          >
            Home
          </a>
          <span aria-hidden="true" className="text-light-outline">
            /
          </span>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate('shop');
            }}
            className="hover:text-light-on-surface hover:underline"
          >
            Shop
          </a>
          <span aria-hidden="true" className="text-light-outline">
            /
          </span>
          <span aria-current="page" className="font-label text-light-on-surface truncate">
            {editorial.title}
          </span>
        </nav>

        {/* Obsidian-Botanical SEO Editorial Hero */}
        <section
          aria-label={`${editorial.title} overview`}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B100C] via-[#131C15] to-[#0D140F] border border-[#283B2C] p-5 sm:p-7 text-[#F4F8F2] shadow-lg"
        >
          {/* Ambient radial botanical glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[#DCF780]/15 blur-3xl"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex flex-col gap-2.5 max-w-xl">
              <p className="font-label text-[11px] uppercase tracking-[0.14em] text-[#DCF780] tabular-nums">
                LUMEA Clinical Botanicals · Free Shipping ₹499+ · {categoryProducts.length} Formulas
              </p>

              <h1 className="font-display text-headline-lg sm:text-display-sm text-white leading-tight tracking-tight">
                {editorial.title}
              </h1>

              <p className="font-body text-body-md text-[#C9D6C5] leading-relaxed">
                {editorial.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-label text-label-sm text-[#E4EDE0]">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-body-md text-[#DCF780]" aria-hidden="true">
                    verified
                  </span>
                  Derm-Tested pH Balance
                </span>
                <span aria-hidden="true" className="text-[#4F6652]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-body-md text-[#DCF780]" aria-hidden="true">
                    local_shipping
                  </span>
                  UPI &amp; COD Across India
                </span>
              </div>
            </div>

            <div className="shrink-0 self-start sm:self-center">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border border-[#39533E] bg-[#162118] shadow-md">
                <SafeImage
                  src={heroImg}
                  alt={`${editorial.title} curated collection`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Quick Semantic Category Switcher */}
        <section aria-label="Switch category" className="flex flex-col gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categorySwitcherItems.map((item) => {
              const isCurrent =
                slugify(item.handle) === slugify(activeHandle) ||
                (item.collectionId && item.collectionId === selectedShopCollectionId);
              return (
                <a
                  key={item.handle}
                  href={getCollectionUrlPath(item.handle)}
                  onClick={(e) => {
                    e.preventDefault();
                    openCategory({
                      collectionId: item.collectionId,
                      handle: item.handle,
                      title: item.label,
                      keywords: item.keywords,
                    });
                  }}
                  className={`shrink-0 min-h-[40px] inline-flex items-center rounded-full px-4 py-1.5 font-label text-label-sm border transition-colors whitespace-nowrap ${
                    isCurrent
                      ? 'bg-light-primary text-light-on-primary border-light-primary shadow-xs'
                      : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </section>

        {/* Search, Budget Filter & Sort Bar */}
        <section aria-label="Filter and sort products" className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={`Search within ${editorial.title}...`}
                aria-label={`Search within ${editorial.title}`}
                className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low border border-light-outline-variant pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="category-sort-select" className="sr-only">
                Sort products
              </label>
              <select
                id="category-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[44px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 font-label text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Savings</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { key: 'all', label: 'All Prices' },
                { key: 'under299', label: 'Under ₹299' },
                { key: 'under499', label: 'Under ₹499' },
                { key: 'bestDeals', label: '30%+ Off' },
              ].map((opt) => {
                const active = budgetFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setBudgetFilter(opt.key as BudgetFilter)}
                    className={`min-h-[38px] rounded-full px-3.5 py-1 font-label text-label-sm border whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-lime-accent text-on-lime-accent border-lime-accent font-semibold'
                        : 'bg-light-surface border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setBudgetFilter('all');
                    setSortBy('featured');
                    setWishlistOnly(false);
                  }}
                  className="min-h-[38px] rounded-full px-3.5 py-1 font-label text-label-sm border border-light-outline-variant bg-light-surface-container-low text-light-secondary whitespace-nowrap"
                >
                  Clear Filters ✕
                </button>
              )}
            </div>

            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}
            </span>
          </div>
        </section>

        {/* Product Grid */}
        <section aria-label={`${editorial.title} products`} className="flex flex-col gap-4">
          {catalogLoading && visibleProducts.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3 h-80"
                />
              ))}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-display-sm text-light-tertiary" aria-hidden="true">
                filter_list_off
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No products matched this price or search filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setBudgetFilter('all');
                  setSortBy('featured');
                  setWishlistOnly(false);
                }}
                className="min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-sm"
              >
                Show All {editorial.title}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 items-stretch">
              {visibleProducts.map((prod) => {
                const isWish = wishlist.includes(prod.id);
                const savedAmt = Math.max(0, prod.mrp - prod.price);
                const prodUrl = getProductUrlPath(prod);
                return (
                  <article
                    key={prod.id}
                    className="rounded-2xl bg-light-surface border border-light-outline-variant p-3 flex flex-col justify-between gap-2.5 hover:border-light-primary/60 transition-colors"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="relative aspect-[4/5] w-full rounded-xl bg-white border border-light-outline-variant/60 overflow-hidden">
                        <a
                          href={prodUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('product', { productId: prod.id });
                          }}
                          className="w-full h-full flex items-center justify-center p-3"
                        >
                          <SafeImage
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
                          />
                        </a>

                        <span
                          className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 font-label text-[11px] leading-tight ${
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
                          aria-label={isWish ? `Remove ${prod.name} from wishlist` : `Save ${prod.name} to wishlist`}
                          className={`absolute top-1.5 right-1.5 w-9 h-9 rounded-full bg-light-surface/95 border border-light-outline-variant/70 flex items-center justify-center shadow-xs ${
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

                      <p className="font-body text-body-sm text-light-tertiary tabular-nums truncate">
                        ★ {prod.rating} · Save ₹{savedAmt.toLocaleString('en-IN')}
                      </p>

                      <a
                        href={prodUrl}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('product', { productId: prod.id });
                        }}
                        className="text-left font-title text-label-md text-light-on-surface leading-snug hover:underline line-clamp-2"
                      >
                        {prod.name}
                      </a>

                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                        {prod.subtitle}
                      </p>

                      <div className="flex items-baseline gap-1.5 tabular-nums pt-0.5">
                        <span className="font-title text-title-md text-light-on-surface">
                          ₹{prod.price.toLocaleString('en-IN')}
                        </span>
                        {prod.mrp > prod.price && (
                          <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                            ₹{prod.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1">
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQuickViewProductId(prod.id)}
                          className="min-h-[38px] rounded-full border border-light-outline-variant px-2 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary whitespace-nowrap"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          disabled={quickBuyId === prod.id}
                          onClick={() => handleQuickBuy(prod)}
                          className="min-h-[38px] rounded-full bg-light-primary text-light-on-primary px-2 py-1 font-label text-label-sm whitespace-nowrap"
                        >
                          {quickBuyId === prod.id ? 'Adding...' : 'Buy Now'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToBag({
                            name: prod.name,
                            price: prod.price,
                            meta: `${prod.collectionTitle || editorial.title} · ${prod.sizeLabel}`,
                            image: prod.image,
                            variantId: prod.defaultVariantId,
                            productId: prod.id,
                          });
                          showToast(`${prod.name} added to bag`);
                        }}
                        className="min-h-[40px] w-full rounded-full border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary py-1.5 font-label text-label-sm text-light-on-surface whitespace-nowrap"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {hasMoreCatalog && (selectedShopCollectionId || activeHandle === 'all') && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={catalogLoading}
                onClick={() =>
                  loadMoreCatalog({
                    collectionId: selectedShopCollectionId || undefined,
                  })
                }
                className="min-h-[44px] rounded-full border border-light-primary bg-light-surface px-6 py-2 font-label text-label-md text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
              >
                {catalogLoading ? 'Loading Formulas...' : 'Load More Formulas'}
              </button>
            </div>
          )}
        </section>

        {/* Key Actives & Skin Science */}
        <section aria-label="Key actives and skin science" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Key Actives in {editorial.title}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Formulated for humid coastal air, UV commute stress &amp; gentle daily layering
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('lab-safety')}
              className="font-label text-label-sm text-trending-title hover:underline shrink-0 whitespace-nowrap"
            >
              Lab COA →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {editorial.actives.map((act) => (
              <div
                key={act.name}
                className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-1.5"
              >
                <span className="font-label text-[11px] uppercase tracking-wider text-light-tertiary">
                  {act.role}
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">{act.name}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                  {act.benefit}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Category FAQs (Aligned with Schema.org FAQPage) */}
        <section aria-label="Category FAQs" className="flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Frequently Asked Questions
          </h2>

          <div className="flex flex-col gap-2">
            {editorial.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left font-title text-label-md text-light-on-surface"
                  >
                    <span>{faq.q}</span>
                    <span
                      className="material-symbols-outlined text-title-md text-light-tertiary shrink-0"
                      aria-hidden="true"
                    >
                      {isOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 font-body text-body-md text-light-on-surface-variant leading-relaxed border-t border-light-outline-variant/60 pt-2.5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <StorefrontFooter />
      </main>
    </div>
  );
}
