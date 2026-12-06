import React, { useMemo, useRef, useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { MedusaCollection } from '../services/medusa';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';
import { getCollectionUrlPath } from '../utils/seo';

export type ShortcutConcernGroup = 'all' | 'face' | 'sun-tan' | 'hair' | 'combos';

export interface ShortcutDef {
  id: string;
  handle: string;
  label: string;
  stepTag: string;
  productHint: string;
  group: Exclude<ShortcutConcernGroup, 'all'>;
  keywords: string[];
  badge?: string;
  img: string;
  cardTheme: string;
  accentBar: string;
}

export const SHORTCUT_DEFS: ShortcutDef[] = [
  {
    id: 'serums',
    handle: 'face-serums',
    label: 'Face Serums',
    stepTag: 'Step 2 · Treat',
    productHint: 'Niacinamide · Vit C',
    group: 'face',
    keywords: ['serum', 'ampoule', 'niacinamide', 'vitamin'],
    badge: '40% Off',
    img: IMAGES.catFaceSerums,
    cardTheme:
      'bg-gradient-to-br from-[#E6FBF0] via-[#F4FEF8] to-[#CCF4DF] border-[#78DCA9]/75 hover:border-[#10B981]',
    accentBar: 'bg-[#10B981]',
  },
  {
    id: 'creams',
    handle: 'face-creams-moisturizers',
    label: 'Moisturizers',
    stepTag: 'Step 3 · Seal',
    productHint: 'Saffron · Ceramides',
    group: 'face',
    keywords: ['cream', 'moisturizer', 'gel', 'barrier'],
    badge: 'GLOW20',
    img: IMAGES.catFaceCreams,
    cardTheme:
      'bg-gradient-to-br from-[#FFF4E0] via-[#FFFBF2] to-[#FCE0B4] border-[#F0B45A]/75 hover:border-[#D97706]',
    accentBar: 'bg-[#D97706]',
  },
  {
    id: 'detan',
    handle: 'de-tan-packs-kits',
    label: 'De-Tan & Packs',
    stepTag: 'Tan Removal',
    productHint: 'Ubtan · Kojic Masks',
    group: 'sun-tan',
    keywords: ['tan', 'ubtan', 'mask', 'pack'],
    badge: 'Combo',
    img: IMAGES.catDetanCare,
    cardTheme:
      'bg-gradient-to-br from-[#FFECE6] via-[#FFF6F3] to-[#FFD2C2] border-[#F28F70]/75 hover:border-[#E11D48]',
    accentBar: 'bg-[#E11D48]',
  },
  {
    id: 'hair',
    handle: 'hair-oils',
    label: 'Hair Oils',
    stepTag: 'Roots & Scalp',
    productHint: 'Rosemary · Redensyl',
    group: 'hair',
    keywords: ['hair', 'oil', 'scalp', 'shampoo'],
    badge: 'Top Pick',
    img: IMAGES.catHairCare,
    cardTheme:
      'bg-gradient-to-br from-[#ECFAE0] via-[#F7FEF1] to-[#D4F2B6] border-[#82C946]/75 hover:border-[#4D7C0F]',
    accentBar: 'bg-[#4D7C0F]',
  },
  {
    id: 'cleansers',
    handle: 'cleansers',
    label: 'Face Wash',
    stepTag: 'Step 1 · Cleanse',
    productHint: 'Oat · pH 5.5 Wash',
    group: 'face',
    keywords: ['wash', 'cleanser', 'toner', 'mist'],
    img: IMAGES.niacinamideSerum,
    cardTheme:
      'bg-gradient-to-br from-[#E6F4FF] via-[#F3FAFF] to-[#C8E6FF] border-[#66B4F4]/75 hover:border-[#0284C7]',
    accentBar: 'bg-[#0284C7]',
  },
  {
    id: 'sunscreen',
    handle: 'sunscreens',
    label: 'Sunscreen',
    stepTag: 'Step 4 · Shield',
    productHint: 'SPF 50 · No Cast',
    group: 'sun-tan',
    keywords: ['sun', 'spf', 'bright', 'saffron'],
    img: IMAGES.saffronCream,
    cardTheme:
      'bg-gradient-to-br from-[#FFF8D9] via-[#FFFDF0] to-[#FAE691] border-[#E8BD38]/75 hover:border-[#CA8A04]',
    accentBar: 'bg-[#CA8A04]',
  },
  {
    id: 'kits',
    handle: 'routine-kits',
    label: 'Routine Kits',
    stepTag: 'Full Set · Save',
    productHint: '3-Step Value Sets',
    group: 'combos',
    keywords: ['kit', 'combo', 'routine', 'gift'],
    badge: 'Save',
    img: IMAGES.journalRoutine,
    cardTheme:
      'bg-gradient-to-br from-[#F1ECFF] via-[#F8F5FF] to-[#DFD4FF] border-[#A78BFA]/75 hover:border-[#7C3AED]',
    accentBar: 'bg-[#7C3AED]',
  },
];

const GROUP_FILTERS: { key: ShortcutConcernGroup; label: string; helper: string }[] = [
  { key: 'all', label: 'All Steps', helper: 'Tap any card to browse its full product range' },
  { key: 'face', label: 'Face Care', helper: 'Daily cleansers, active serums & barrier moisturizers' },
  { key: 'sun-tan', label: 'Sun & Tan', helper: 'SPF 50 protection & non-drying ubtan de-tan masks' },
  { key: 'hair', label: 'Hair & Scalp', helper: 'Lightweight rosemary & redensyl oils for strong roots' },
  { key: 'combos', label: 'Kits & Sets', helper: 'Curated multi-step routines with extra savings' },
];

export function matchCollectionForShortcut(
  collections: MedusaCollection[],
  keywords: string[]
): MedusaCollection | undefined {
  return collections.find((c) => {
    const text = `${c.handle} ${c.title}`.toLowerCase();
    return keywords.some((kw) => text.includes(kw));
  });
}

export function CategoryShortcuts({ title = 'Category Shortcuts' }: { title?: string }) {
  const {
    collections,
    selectedShopCollectionId,
    activeCategoryMeta,
    screen,
    openCategory,
    navigate,
  } = useApp();

  const [activeGroup, setActiveGroup] = useState<ShortcutConcernGroup>('all');
  const railRef = useRef<HTMLDivElement | null>(null);

  const visibleDefs = useMemo(
    () =>
      activeGroup === 'all'
        ? SHORTCUT_DEFS
        : SHORTCUT_DEFS.filter((d) => d.group === activeGroup),
    [activeGroup]
  );

  const activeHelper =
    GROUP_FILTERS.find((g) => g.key === activeGroup)?.helper ||
    GROUP_FILTERS[0].helper;

  const handleShortcutTap = (def: ShortcutDef, matched?: MedusaCollection) => {
    openCategory({
      collectionId: matched?.id || null,
      handle: matched?.handle || def.handle,
      title: matched?.title || def.label,
      image: def.img,
      keywords: def.keywords,
    });
  };

  const scrollRail = (direction: 'left' | 'right') => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: direction === 'left' ? -240 : 240,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-label="Category shortcuts"
      className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#F6FAF4] via-white to-[#EEF5EC] border border-light-outline-variant/90 p-4 sm:p-5 shadow-xs flex flex-col gap-3.5"
    >
      {/* Subtle animated ambient aura */}
      <div
        aria-hidden="true"
        className="animate-lumea-ambient pointer-events-none absolute -top-16 -right-12 w-52 h-52 rounded-full bg-[#9ED368]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-lumea-ambient pointer-events-none absolute -bottom-16 -left-12 w-44 h-44 rounded-full bg-[#66B4F4]/15 blur-3xl"
        style={{ animationDelay: '2.5s' }}
      />

      {/* Row 1: Clear Section Header + All Categories Action */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-[#111913] text-[#DCF780] flex items-center justify-center shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              grid_view
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <h2 className="font-title text-title-md text-light-on-surface truncate leading-tight">
              {title}
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant truncate">
              {activeHelper}
            </p>
          </div>
        </div>

        <a
          href={getCollectionUrlPath('all')}
          onClick={(e) => {
            e.preventDefault();
            navigate('categories');
          }}
          className="inline-flex items-center gap-1 rounded-full bg-[#111913] hover:bg-[#1E2B20] text-[#F5F9F3] px-3.5 py-2 font-label text-label-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] shrink-0 whitespace-nowrap shadow-xs"
        >
          <span>All {collections.length || 35} Categories</span>
          <span className="material-symbols-outlined text-[13px] text-[#DCF780]" aria-hidden="true">
            arrow_forward_ios
          </span>
        </a>
      </div>

      {/* Interactive Concern Filter Strip + Desktop Scroll Controls */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-light-surface/90 backdrop-blur-sm border border-light-outline-variant/80 overflow-x-auto no-scrollbar">
          {GROUP_FILTERS.map((tab) => {
            const isTabActive = activeGroup === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveGroup(tab.key)}
                className={`min-h-[34px] px-3 py-1 rounded-xl font-label text-[12px] whitespace-nowrap transition-all duration-200 ${
                  isTabActive
                    ? 'bg-[#111913] text-[#DCF780] shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => scrollRail('left')}
            aria-label="Scroll categories left"
            className="w-8 h-8 rounded-full bg-white border border-light-outline-variant hover:border-light-primary text-light-on-surface flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() => scrollRail('right')}
            aria-label="Scroll categories right"
            className="w-8 h-8 rounded-full bg-white border border-light-outline-variant hover:border-light-primary text-light-on-surface flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </div>

      {/* Category Cards Horizontal Snap Carousel */}
      <div
        ref={railRef}
        className="relative z-10 flex gap-3 overflow-x-auto no-scrollbar py-1 snap-x snap-mandatory"
      >
        {visibleDefs.map((def, idx) => {
          const matched = matchCollectionForShortcut(collections, def.keywords);
          const resolvedHandle = matched?.handle || def.handle;
          const isActive =
            screen === 'category' &&
            ((matched && selectedShopCollectionId === matched.id) ||
              activeCategoryMeta?.handle === resolvedHandle);

          return (
            <a
              key={`${activeGroup}-${def.id}`}
              href={getCollectionUrlPath(resolvedHandle)}
              onClick={(e) => {
                e.preventDefault();
                handleShortcutTap(def, matched);
              }}
              style={{ animationDelay: `${idx * 50}ms` }}
              className={`animate-lumea-card snap-start shrink-0 w-[124px] sm:w-[136px] rounded-[22px] p-2 border backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg active:scale-[0.97] flex flex-col justify-between gap-2 text-left group relative overflow-hidden ${def.cardTheme} ${
                isActive ? 'ring-2 ring-light-primary shadow-md' : 'shadow-xs'
              }`}
            >
              {/* Soft futuristic sheen sweep */}
              <div
                aria-hidden="true"
                className="animate-lumea-sheen pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/60 to-transparent z-10"
                style={{ animationDelay: `${idx * 450}ms` }}
              />

              <div className="relative w-full aspect-[4/3] rounded-[15px] overflow-hidden bg-white/85 border border-white/80 shadow-xs">
                <SafeImage
                  src={def.img}
                  alt={`${def.label} — ${def.productHint}`}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                />
                {def.badge && (
                  <span className="absolute top-1.5 left-1.5 rounded-md bg-[#0E1610]/85 backdrop-blur-xs text-[#DCF780] text-[10px] font-label leading-none px-1.5 py-1 tracking-wide">
                    {def.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-0.5 px-0.5 pb-0.5">
                <span className="font-body text-[10px] font-medium text-[#344237] uppercase tracking-wider leading-tight truncate">
                  {def.stepTag}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-3.5 rounded-full shrink-0 ${def.accentBar}`}
                  />
                  <span className="font-title text-[13px] text-[#111512] leading-tight truncate">
                    {def.label}
                  </span>
                </div>
                <span className="font-body text-[11px] text-[#323D34] leading-tight truncate">
                  {def.productHint}
                </span>
              </div>
            </a>
          );
        })}

        <a
          href={getCollectionUrlPath('all')}
          onClick={(e) => {
            e.preventDefault();
            navigate('categories');
          }}
          style={{ animationDelay: `${visibleDefs.length * 50}ms` }}
          className="animate-lumea-card snap-start shrink-0 w-[124px] sm:w-[136px] rounded-[22px] p-2.5 border border-[#3B5741] bg-gradient-to-br from-[#0E1610] via-[#17261C] to-[#0A100C] text-white transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg hover:border-[#DCF780] active:scale-[0.97] flex flex-col justify-between gap-2 text-left group relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-[#DCF780]/20 blur-xl transition-opacity group-hover:opacity-100 opacity-75"
          />

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#DCF780] group-hover:bg-[#DCF780] group-hover:text-[#0F1711] transition-colors">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                apps
              </span>
            </div>
            <span
              className="material-symbols-outlined text-body-md text-[#DCF780] transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </div>

          <div className="relative z-10 flex flex-col gap-0.5">
            <span className="font-body text-[10px] uppercase tracking-wider text-[#9FB49E]">
              Directory
            </span>
            <span className="font-title text-[13px] text-white leading-tight truncate">
              All {collections.length || 35} Hubs
            </span>
            <span className="font-body text-[11px] text-[#C5D6C2] leading-tight truncate">
              Full Routine Map
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
