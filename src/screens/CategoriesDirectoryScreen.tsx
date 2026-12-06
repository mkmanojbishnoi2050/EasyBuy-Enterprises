import React, { useMemo, useState } from 'react';
import { IMAGES, Product, PRODUCTS as FALLBACK_PRODUCTS } from '../data/lumeaData';
import { MedusaCollection } from '../services/medusa';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { StorefrontFooter } from '../components/StorefrontFooter';
import { SHORTCUT_DEFS } from '../components/CategoryShortcuts';
import { getCategoryEditorialMeta, getCollectionUrlPath, slugify } from '../utils/seo';

type CategoryGroupKey = 'all' | 'face' | 'sun-detan' | 'hair' | 'body-lip' | 'combos';

interface EnrichedCategoryItem {
  id: string;
  collectionId: string | null;
  handle: string;
  title: string;
  group: Exclude<CategoryGroupKey, 'all'>;
  groupLabel: string;
  icon: string;
  insideNote: string;
  benefit: string;
  bestFor: string;
  image: string;
  itemCount: number;
  keywords: string[];
  themeIndex: number;
}

const GROUP_TABS: {
  key: CategoryGroupKey;
  label: string;
  icon: string;
  activeClass: string;
}[] = [
  {
    key: 'all',
    label: 'All Categories',
    icon: 'apps',
    activeClass: 'bg-[#111913] text-[#DCF780] border-[#111913]',
  },
  {
    key: 'face',
    label: 'Face Care',
    icon: 'face',
    activeClass: 'bg-[#065F46] text-white border-[#065F46]',
  },
  {
    key: 'sun-detan',
    label: 'Sun & De-Tan',
    icon: 'wb_sunny',
    activeClass: 'bg-[#B45309] text-white border-[#B45309]',
  },
  {
    key: 'hair',
    label: 'Hair & Scalp',
    icon: 'spa',
    activeClass: 'bg-[#3F6212] text-white border-[#3F6212]',
  },
  {
    key: 'body-lip',
    label: 'Body & Lip',
    icon: 'self_improvement',
    activeClass: 'bg-[#0369A1] text-white border-[#0369A1]',
  },
  {
    key: 'combos',
    label: 'Kits & Combos',
    icon: 'inventory_2',
    activeClass: 'bg-[#6D28D9] text-white border-[#6D28D9]',
  },
];

const QUICK_GOALS: { label: string; query: string }[] = [
  { label: 'Dark Spots & Glow', query: 'serum' },
  { label: 'Tan & Sun Care', query: 'tan' },
  { label: 'Acne & Oily Skin', query: 'acne' },
  { label: 'Hair Fall & Roots', query: 'hair' },
  { label: 'Dryness Repair', query: 'cream' },
  { label: 'Value Kits', query: 'kit' },
];

const GROUP_CARD_PALETTES: Record<
  Exclude<CategoryGroupKey, 'all'>,
  { card: string; bar: string; badge: string; iconBg: string }[]
> = {
  face: [
    {
      card: 'bg-gradient-to-br from-[#E6FBF0] via-[#F5FEF9] to-[#CCF8E1] border-[#6FDAA2]/75 hover:border-[#059669]',
      bar: 'bg-[#059669]',
      badge: 'text-[#065F46]',
      iconBg: 'bg-[#059669] text-white',
    },
    {
      card: 'bg-gradient-to-br from-[#E7F4FF] via-[#F4FAFF] to-[#CBE7FF] border-[#6BB5F5]/75 hover:border-[#0284C7]',
      bar: 'bg-[#0284C7]',
      badge: 'text-[#075985]',
      iconBg: 'bg-[#0284C7] text-white',
    },
  ],
  'sun-detan': [
    {
      card: 'bg-gradient-to-br from-[#FFF3DC] via-[#FFFBF2] to-[#FCE0AC] border-[#F0B24F]/75 hover:border-[#D97706]',
      bar: 'bg-[#D97706]',
      badge: 'text-[#92400E]',
      iconBg: 'bg-[#D97706] text-white',
    },
    {
      card: 'bg-gradient-to-br from-[#FFECE6] via-[#FFF7F4] to-[#FFD2C1] border-[#F28D6E]/75 hover:border-[#E11D48]',
      bar: 'bg-[#E11D48]',
      badge: 'text-[#9F1239]',
      iconBg: 'bg-[#E11D48] text-white',
    },
  ],
  hair: [
    {
      card: 'bg-gradient-to-br from-[#ECFBE0] via-[#F7FEF1] to-[#D4F4B4] border-[#82CA43]/75 hover:border-[#4D7C0F]',
      bar: 'bg-[#4D7C0F]',
      badge: 'text-[#365314]',
      iconBg: 'bg-[#4D7C0F] text-white',
    },
    {
      card: 'bg-gradient-to-br from-[#E4FBF5] via-[#F3FEFA] to-[#C2F4E6] border-[#5BD6B6]/75 hover:border-[#0D9488]',
      bar: 'bg-[#0D9488]',
      badge: 'text-[#115E59]',
      iconBg: 'bg-[#0D9488] text-white',
    },
  ],
  'body-lip': [
    {
      card: 'bg-gradient-to-br from-[#FDEEF7] via-[#FFF6FB] to-[#FAD2E9] border-[#EA88C0]/75 hover:border-[#DB2777]',
      bar: 'bg-[#DB2777]',
      badge: 'text-[#9D174D]',
      iconBg: 'bg-[#DB2777] text-white',
    },
    {
      card: 'bg-gradient-to-br from-[#E8F2FF] via-[#F5F9FF] to-[#CAE1FF] border-[#6FAEF8]/75 hover:border-[#2563EB]',
      bar: 'bg-[#2563EB]',
      badge: 'text-[#1E40AF]',
      iconBg: 'bg-[#2563EB] text-white',
    },
  ],
  combos: [
    {
      card: 'bg-gradient-to-br from-[#F1EBFF] via-[#F9F6FF] to-[#DDD0FF] border-[#A78BFA]/75 hover:border-[#7C3AED]',
      bar: 'bg-[#7C3AED]',
      badge: 'text-[#5B21B6]',
      iconBg: 'bg-[#7C3AED] text-white',
    },
    {
      card: 'bg-gradient-to-br from-[#EEF2FF] via-[#F7F9FF] to-[#D5DFFF] border-[#818CF8]/75 hover:border-[#4F46E5]',
      bar: 'bg-[#4F46E5]',
      badge: 'text-[#3730A3]',
      iconBg: 'bg-[#4F46E5] text-white',
    },
  ],
};

const ROUTINE_STEPS = [
  {
    step: 'Step 01',
    title: 'Cleanse & Prep',
    desc: 'Removes oil, dust & sunscreen without drying',
    handle: 'cleansers',
    keywords: ['wash', 'cleanser', 'toner'],
    icon: 'water_drop',
    theme:
      'bg-gradient-to-br from-[#E6F4FF] via-[#F4FAFF] to-[#CBE7FF] border-[#75BDF5]/75 hover:border-[#0284C7]',
    iconBg: 'bg-[#0284C7] text-white',
    stepText: 'text-[#075985]',
  },
  {
    step: 'Step 02',
    title: 'Treat & Target',
    desc: 'Targets dark spots, acne marks & uneven pores',
    handle: 'face-serums',
    keywords: ['serum', 'ampoule', 'niacinamide'],
    icon: 'science',
    theme:
      'bg-gradient-to-br from-[#E7FBF1] via-[#F4FEF9] to-[#CBF4DF] border-[#74DAA6]/75 hover:border-[#10B981]',
    iconBg: 'bg-[#059669] text-white',
    stepText: 'text-[#065F46]',
  },
  {
    step: 'Step 03',
    title: 'Hydrate & Seal',
    desc: 'Locks 72h barrier moisture with zero stickiness',
    handle: 'face-creams-moisturizers',
    keywords: ['cream', 'moisturizer', 'barrier'],
    icon: 'verified_user',
    theme:
      'bg-gradient-to-br from-[#FFF4E0] via-[#FFFBF2] to-[#FCE0B4] border-[#F0B45A]/75 hover:border-[#D97706]',
    iconBg: 'bg-[#D97706] text-white',
    stepText: 'text-[#92400E]',
  },
  {
    step: 'Step 04',
    title: 'Shield & Save',
    desc: 'Zero-cast UV protection & curated value kits',
    handle: 'routine-kits',
    keywords: ['kit', 'combo', 'sun', 'spf'],
    icon: 'wb_sunny',
    theme:
      'bg-gradient-to-br from-[#F2ECFF] via-[#F8F5FF] to-[#DFD3FF] border-[#A78BFA]/75 hover:border-[#7C3AED]',
    iconBg: 'bg-[#7C3AED] text-white',
    stepText: 'text-[#5B21B6]',
  },
];

function classifyCollection(
  handle: string,
  title: string
): {
  group: Exclude<CategoryGroupKey, 'all'>;
  groupLabel: string;
  icon: string;
  insideNote: string;
  benefit: string;
  bestFor: string;
  keywords: string[];
} {
  const key = `${handle} ${title}`.toLowerCase();

  if (
    key.includes('kit') ||
    key.includes('combo') ||
    key.includes('routine') ||
    key.includes('gift') ||
    key.includes('pack-of') ||
    key.includes('duo') ||
    key.includes('bundle')
  ) {
    return {
      group: 'combos',
      groupLabel: 'Kits & Combos',
      icon: 'inventory_2',
      insideNote: 'Cleanser + Serum + Cream Sets',
      benefit: 'Complete step-by-step routines pre-paired so you save up to 35%',
      bestFor: 'Full AM/PM value sets',
      keywords: ['kit', 'combo', 'routine', 'bundle'],
    };
  }

  if (
    key.includes('hair') ||
    key.includes('scalp') ||
    key.includes('shampoo') ||
    key.includes('conditioner') ||
    key.includes('rosemary') ||
    key.includes('onion') ||
    key.includes('dandruff') ||
    key.includes('roller')
  ) {
    let icon = 'spa';
    let insideNote = 'Rosemary · 3% Redensyl · Biotin';
    let benefit = 'Nourishes roots to reduce hair fall and boost fuller scalp density';
    let bestFor = 'Hair fall & weak roots';
    if (key.includes('shampoo') || key.includes('conditioner')) {
      insideNote = 'Sulfate-Free · Peptides · Rice Water';
      benefit = 'Gently cleanses scalp buildup while keeping strands soft & frizz-free';
      bestFor = 'Daily gentle hair wash';
    } else if (key.includes('gel') || key.includes('spray') || key.includes('powder')) {
      icon = 'air';
      insideNote = 'Flaxseed · Fenugreek · Volume Boost';
      benefit = 'Adds natural bounce, hold, and frizz control without sticky residue';
      bestFor = 'Frizz & thin volume';
    }
    return {
      group: 'hair',
      groupLabel: 'Hair & Scalp',
      icon,
      insideNote,
      benefit,
      bestFor,
      keywords: ['hair', 'oil', 'scalp', 'shampoo', 'rosemary'],
    };
  }

  if (
    key.includes('sun') ||
    key.includes('spf') ||
    key.includes('tan') ||
    key.includes('ubtan') ||
    key.includes('kojic') ||
    key.includes('bright') ||
    key.includes('glow') ||
    key.includes('pigment') ||
    key.includes('vitamin-c') ||
    key.includes('vit-c') ||
    key.includes('glutathione')
  ) {
    let icon = 'wb_sunny';
    let insideNote = 'Kojic · Vitamin C · Turmeric';
    let benefit = 'Fades stubborn sun tan & pigmentation for even, luminous skin';
    let bestFor = 'Tan, dark spots & dullness';
    if (key.includes('sun') || key.includes('spf')) {
      icon = 'sunny';
      insideNote = 'SPF 50 PA++++ · Zero White Cast';
      benefit = 'Blocks UVA/UVB rays outdoors with a featherlight invisible finish';
      bestFor = 'Daily sun protection';
    } else if (key.includes('night')) {
      icon = 'nights_stay';
      insideNote = 'Glutathione · Saffron · Ceramides';
      benefit = 'Works overnight to brighten tired tone and repair daytime sun stress';
      bestFor = 'Overnight glow repair';
    }
    return {
      group: 'sun-detan',
      groupLabel: 'Sun & De-Tan',
      icon,
      insideNote,
      benefit,
      bestFor,
      keywords: ['tan', 'ubtan', 'sun', 'spf', 'bright', 'glow'],
    };
  }

  if (
    key.includes('body') ||
    key.includes('lip') ||
    key.includes('hand') ||
    key.includes('foot') ||
    key.includes('underarm') ||
    key.includes('scrub') ||
    key.includes('soap') ||
    key.includes('perfume') ||
    key.includes('mist') ||
    key.includes('lotion') ||
    key.includes('bathing') ||
    key.includes('shilajit')
  ) {
    let icon = 'self_improvement';
    let insideNote = 'Shea Butter · Kojic · Botanicals';
    let benefit = 'Softens rough patches, nourishes dry skin & evens body tone';
    let bestFor = 'Smooth, nourished body';
    if (key.includes('lip')) {
      icon = 'favorite';
      insideNote = 'Saffron · Vitamin E · Peptide Balm';
      benefit = 'Heals cracked, dark-toned lips into soft, naturally rosy hydration';
      bestFor = 'Dry & pigmented lips';
    } else if (key.includes('soap') || key.includes('bathing') || key.includes('wash')) {
      icon = 'clean_hands';
      insideNote = 'Glutathione · Exfoliating Beads';
      benefit = 'Polishes away dead skin cells cleanly without stripping moisture';
      bestFor = 'Daily brightening bath';
    } else if (key.includes('shilajit')) {
      icon = 'bolt';
      insideNote = 'Pure Himalayan Resin · Saffron';
      benefit = 'Natural daily vitality & mineral wellness in pure resin or honey sticks';
      bestFor = 'Daily energy & wellness';
    }
    return {
      group: 'body-lip',
      groupLabel: 'Body & Lip',
      icon,
      insideNote,
      benefit,
      bestFor,
      keywords: ['body', 'lip', 'lotion', 'scrub', 'underarm', 'soap'],
    };
  }

  // Face Care specific descriptions so every card feels bespoke and clear
  let icon = 'face';
  let insideNote = 'Clinical Actives · pH Balanced';
  let benefit = `Formulated specifically for ${title.toLowerCase()} with light, non-sticky comfort`;
  let bestFor = `${title} routine`;
  let keywords = ['serum', 'cream', 'wash', 'face'];

  if (key.includes('serum') || key.includes('ampoule') || key.includes('niacinamide')) {
    icon = 'science';
    insideNote = '10% Niacinamide · Vitamin C · Zinc';
    benefit = 'Fast-absorbing concentrated drops to fade marks, tighten pores & clear shine';
    bestFor = 'Dark spots, pores & glow';
    keywords = ['serum', 'niacinamide', 'ampoule'];
  } else if (key.includes('bridal') || key.includes('saffron')) {
    icon = 'auto_awesome';
    insideNote = 'Kashmiri Saffron · Pearl Glow';
    benefit = 'Delivers instant smooth brightness and healthy radiance before big days';
    bestFor = 'Bridal & festive radiance';
    keywords = ['bridal', 'saffron', 'cream'];
  } else if (key.includes('day')) {
    icon = 'light_mode';
    insideNote = 'Niacinamide · Light Hydration';
    benefit = 'Keeps skin soft, fresh, and matte-balanced under Indian sun & AC';
    bestFor = 'Morning daily wear';
    keywords = ['day', 'cream', 'moisturizer'];
  } else if (key.includes('night') || key.includes('sandalwood') || key.includes('anti-aging') || key.includes('retinol') || key.includes('peptide')) {
    icon = 'nights_stay';
    insideNote = 'Red Sandalwood · Peptides · Ceramides';
    benefit = 'Rebuilds skin overnight, softens fine lines & restores morning bounce';
    bestFor = 'PM repair & firming';
    keywords = ['night', 'sandalwood', 'peptide', 'cream'];
  } else if (key.includes('cream') || key.includes('moistur') || key.includes('gel') || key.includes('barrier')) {
    icon = 'verified_user';
    insideNote = 'Ceramide NP · Squalane · Oat';
    benefit = 'Locks in 72-hour deep hydration with a breathable zero-grease touch';
    bestFor = 'Dryness & barrier care';
    keywords = ['cream', 'moisturizer', 'barrier'];
  } else if (key.includes('wash') || key.includes('cleanser') || key.includes('toner')) {
    icon = 'water_drop';
    insideNote = 'Oat Amino · Fermented Rice Water';
    benefit = 'Washes away pollution and daily sunscreen gently at skin-safe pH 5.5';
    bestFor = 'Clean, calm daily wash';
    keywords = ['wash', 'cleanser', 'toner'];
  } else if (key.includes('acne') || key.includes('salicylic') || key.includes('pimple')) {
    icon = 'healing';
    insideNote = 'Salicylic BHA · Tea Tree · Zinc';
    benefit = 'Targets active pimples, unclogs oily pores & calms redness overnight';
    bestFor = 'Pimples & oily T-zone';
    keywords = ['acne', 'salicylic', 'clarifying', 'gel'];
  } else if (key.includes('eye') || key.includes('dark-circle')) {
    icon = 'visibility';
    insideNote = 'Caffeine · Cooling Peptide Tip';
    benefit = 'Refreshes tired under-eyes and visibly reduces morning puffiness';
    bestFor = 'Dark circles & puffiness';
    keywords = ['eye', 'caffeine', 'peptide'];
  } else if (key.includes('men')) {
    icon = 'person';
    insideNote = 'Charcoal · Oil Control · Cooling';
    benefit = 'Designed for thicker skin to clear sweat, dust, and post-shave roughness';
    bestFor = "Men's daily grooming";
    keywords = ['men', 'wash', 'oil', 'powder'];
  }

  return {
    group: 'face',
    groupLabel: 'Face Care',
    icon,
    insideNote,
    benefit,
    bestFor,
    keywords,
  };
}

function getCollectionVisual(
  colHandle: string,
  colTitle: string,
  colId: string | null,
  allProducts: Product[]
): { image: string; count: number } {
  const matchedProducts = colId
    ? allProducts.filter((p) => p.collectionId === colId)
    : [];

  if (matchedProducts.length > 0) {
    return {
      image: matchedProducts[0].image || getCategoryEditorialMeta(colHandle, colTitle).heroImage,
      count: matchedProducts.length,
    };
  }

  const editorial = getCategoryEditorialMeta(colHandle, colTitle);
  return {
    image: editorial.heroImage || IMAGES.journalRoutine,
    count: 0,
  };
}

export function CategoriesDirectoryScreen() {
  const {
    collections,
    products,
    catalogProducts,
    navigate,
    openCategory,
    bagCount,
    setBagModalOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<CategoryGroupKey>('all');

  const combinedProducts = useMemo(() => {
    const map = new Map<string, Product>();
    [...catalogProducts, ...products, ...FALLBACK_PRODUCTS].forEach((p) => {
      if (!map.has(p.id)) map.set(p.id, p);
    });
    return Array.from(map.values());
  }, [catalogProducts, products]);

  const allCategories = useMemo<EnrichedCategoryItem[]>(() => {
    const itemsMap = new Map<string, EnrichedCategoryItem>();
    let idxCounter = 0;

    collections.forEach((col: MedusaCollection) => {
      const norm = slugify(col.handle);
      if (!norm || norm === 'all') return;
      const meta = classifyCollection(col.handle, col.title);
      const vis = getCollectionVisual(col.handle, col.title, col.id, combinedProducts);
      itemsMap.set(norm, {
        id: col.id,
        collectionId: col.id,
        handle: col.handle,
        title: col.title,
        group: meta.group,
        groupLabel: meta.groupLabel,
        icon: meta.icon,
        insideNote: meta.insideNote,
        benefit: meta.benefit,
        bestFor: meta.bestFor,
        image: vis.image,
        itemCount: vis.count,
        keywords: meta.keywords,
        themeIndex: idxCounter++,
      });
    });

    SHORTCUT_DEFS.forEach((def) => {
      const norm = slugify(def.handle);
      const alreadyMatched = Array.from(itemsMap.values()).some((item) => {
        const text = `${item.handle} ${item.title}`.toLowerCase();
        return item.handle === def.handle || def.keywords.some((kw) => text.includes(kw));
      });
      if (!alreadyMatched && !itemsMap.has(norm)) {
        const meta = classifyCollection(def.handle, def.label);
        itemsMap.set(norm, {
          id: `curated-${def.id}`,
          collectionId: null,
          handle: def.handle,
          title: def.label,
          group: meta.group,
          groupLabel: meta.groupLabel,
          icon: meta.icon,
          insideNote: meta.insideNote,
          benefit: meta.benefit,
          bestFor: meta.bestFor,
          image: def.img,
          itemCount: 0,
          keywords: def.keywords,
          themeIndex: idxCounter++,
        });
      }
    });

    return Array.from(itemsMap.values());
  }, [collections, combinedProducts]);

  const groupCounts = useMemo(() => {
    const counts: Record<CategoryGroupKey, number> = {
      all: allCategories.length,
      face: 0,
      'sun-detan': 0,
      hair: 0,
      'body-lip': 0,
      combos: 0,
    };
    allCategories.forEach((cat) => {
      counts[cat.group] += 1;
    });
    return counts;
  }, [allCategories]);

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allCategories.filter((cat) => {
      if (selectedGroup !== 'all' && cat.group !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      const hay = `${cat.title} ${cat.handle} ${cat.groupLabel} ${cat.insideNote} ${cat.benefit} ${cat.bestFor} ${cat.keywords.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allCategories, selectedGroup, query]);

  const groupedSections = useMemo(() => {
    if (selectedGroup !== 'all' || query.trim()) return null;
    const order: {
      key: Exclude<CategoryGroupKey, 'all'>;
      heading: string;
      desc: string;
      icon: string;
      iconClass: string;
    }[] = [
      {
        key: 'face',
        heading: 'Face Care & Targeted Actives',
        desc: 'Daily cleansers, serums, and barrier creams matched to Indian climate',
        icon: 'face',
        iconClass: 'bg-[#065F46] text-white',
      },
      {
        key: 'sun-detan',
        heading: 'Sunscreen, De-Tan & Brightening',
        desc: 'Zero-white-cast UV defense and creamy botanical ubtan masks',
        icon: 'wb_sunny',
        iconClass: 'bg-[#B45309] text-white',
      },
      {
        key: 'hair',
        heading: 'Hair Oils & Scalp Therapy',
        desc: 'Lightweight rosemary & peptide formulas for density and root strength',
        icon: 'spa',
        iconClass: 'bg-[#3F6212] text-white',
      },
      {
        key: 'body-lip',
        heading: 'Body, Lip & Targeted Care',
        desc: 'Gentle daily nourishment beyond the face',
        icon: 'self_improvement',
        iconClass: 'bg-[#0369A1] text-white',
      },
      {
        key: 'combos',
        heading: 'Routine Kits & Value Combos',
        desc: 'Dermatologist-paired bundles designed to layer effortlessly',
        icon: 'inventory_2',
        iconClass: 'bg-[#6D28D9] text-white',
      },
    ];

    return order
      .map((sec) => ({
        ...sec,
        items: filteredCategories.filter((c) => c.group === sec.key),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [filteredCategories, selectedGroup, query]);

  const renderCategoryCard = (cat: EnrichedCategoryItem, localIdx: number) => {
    const palettes = GROUP_CARD_PALETTES[cat.group];
    const palette = palettes[cat.themeIndex % palettes.length];
    return (
      <a
        key={`${selectedGroup}-${query}-${cat.id}`}
        href={getCollectionUrlPath(cat.handle)}
        onClick={(e) => {
          e.preventDefault();
          openCategory({
            collectionId: cat.collectionId,
            handle: cat.handle,
            title: cat.title,
            image: cat.image,
            keywords: cat.keywords,
          });
        }}
        style={{ animationDelay: `${Math.min(localIdx * 40, 360)}ms` }}
        className={`animate-lumea-card group relative overflow-hidden rounded-[26px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl active:scale-[0.98] p-4 flex flex-col justify-between gap-3 text-left ${palette.card}`}
      >
        {/* Subtle holographic glass light sweep */}
        <div
          aria-hidden="true"
          className="animate-lumea-sheen pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/60 to-transparent"
          style={{ animationDelay: `${(localIdx % 6) * 550}ms` }}
        />

        {/* Top Row: Thumbnail with iOS Floating Icon Badge + Title & Actives */}
        <div className="relative z-10 flex items-start gap-3.5">
          <div className="relative w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-[18px] bg-white/95 border border-white shadow-sm shrink-0">
            <SafeImage
              src={cat.image}
              alt={`${cat.title} — ${cat.bestFor}`}
              className="w-full h-full object-cover rounded-[17px] transition-transform duration-500 ease-out group-hover:scale-110"
            />
            <span
              className={`absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl flex items-center justify-center shadow-sm border-2 border-white ${palette.iconBg}`}
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-[15px]">{cat.icon}</span>
            </span>
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-1 pt-0.5">
            <span className={`font-label text-[11px] uppercase tracking-wider truncate tabular-nums ${palette.badge}`}>
              {cat.groupLabel}
              {cat.itemCount > 0 ? ` · ${cat.itemCount} ${cat.itemCount === 1 ? 'item' : 'items'}` : ''}
            </span>

            <h3 className="font-title text-[16px] text-[#0E1310] leading-snug line-clamp-2 group-hover:text-black">
              {cat.title}
            </h3>

            <p className="font-body text-[12px] text-[#37433A] truncate">
              {cat.insideNote}
            </p>
          </div>
        </div>

        {/* Middle Clear "Best For / Purpose" Translucent Surface */}
        <div className="relative z-10 rounded-2xl bg-white/65 backdrop-blur-xs px-3 py-2 flex flex-col gap-0.5 border-t border-white/90">
          <span className={`font-label text-[11px] leading-tight ${palette.badge}`}>
            Best for: {cat.bestFor}
          </span>
          <p className="font-body text-[12px] text-[#28322A] line-clamp-2 leading-snug">
            {cat.benefit}
          </p>
        </div>

        {/* Bottom Clean Action Row */}
        <div className="relative z-10 flex items-center justify-between pt-0.5">
          <span className={`font-label text-[12px] ${palette.badge}`}>
            {cat.itemCount > 0 ? `View ${cat.itemCount} Formulas` : 'Open Category'}
          </span>

          <span
            className="w-8 h-8 rounded-full bg-[#111913] text-[#DCF780] flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-body-md">arrow_forward</span>
          </span>
        </div>
      </a>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F8F2] via-[#F7F9FB] to-[#F3F5F8] pb-28">
      {/* iOS Frosted Glass Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-light-outline-variant/70 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate('shop')}
            aria-label="Back to Shop"
            className="min-w-[44px] min-h-[44px] rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:border-light-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back_ios_new
            </span>
          </button>
          <span className="font-title text-title-lg text-light-on-surface truncate">
            All Categories
          </span>
        </div>

        <button
          type="button"
          onClick={() => setBagModalOpen(true)}
          aria-label={`Open bag (${bagCount} items)`}
          className="min-h-[44px] rounded-full bg-[#111913] text-[#F5F9F3] px-4 py-2 flex items-center gap-1.5 font-label text-label-sm whitespace-nowrap shrink-0 shadow-xs hover:bg-[#1E2B21] transition-colors"
        >
          <span className="material-symbols-outlined text-title-md text-[#DCF780]" aria-hidden="true">
            shopping_bag
          </span>
          <span className="tabular-nums">Bag ({bagCount})</span>
        </button>
      </header>

      <main className="px-4 pt-3 flex flex-col gap-6 max-w-5xl mx-auto">
        {/* Crawlable Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap overflow-x-auto no-scrollbar"
        >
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
          <span aria-current="page" className="font-label text-light-on-surface">
            All Categories
          </span>
        </nav>

        {/* Colorful Animated Obsidian-Aurora Hero + Interactive Goal Picker */}
        <section
          aria-label="Category directory overview"
          className="animate-lumea-card relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#09120B] via-[#122219] to-[#111A2E] border border-[#2C4533] p-5 sm:p-7 text-[#F5F9F3] shadow-lg"
        >
          {/* Drifting ambient aurora auras */}
          <div
            aria-hidden="true"
            className="animate-lumea-ambient pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[#DCF780]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-lumea-ambient pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#38BDF8]/15 blur-3xl"
            style={{ animationDelay: '3s' }}
          />

          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex flex-col gap-2 max-w-2xl">
              <p className="font-body text-[13px] text-[#DCF780] tracking-wide tabular-nums">
                LUMEA Category Hub · {allCategories.length} Curated Collections · Easy Routine Finder
              </p>

              <h1 className="font-display text-headline-lg sm:text-display-sm text-white leading-tight [text-wrap:balance]">
                Pick Exactly What Your Skin &amp; Hair Need
              </h1>

              <p className="font-body text-body-md text-[#C9D6C5] leading-relaxed">
                Search below or tap a skin goal chip—every category shows clear benefits so choosing feels effortless.
              </p>
            </div>

            {/* Integrated Frosted Spotlight Search */}
            <div className="relative max-w-xl">
              <span
                className="material-symbols-outlined text-title-md text-[#DCF780] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any concern or product (e.g. Serum, De-Tan, Hair Fall)..."
                aria-label="Search all categories"
                className="w-full min-h-[48px] rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 pl-11 pr-11 py-2.5 font-body text-body-md text-white placeholder:text-white/60 focus:outline-none focus:border-[#DCF780] transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    close
                  </span>
                </button>
              )}
            </div>

            {/* 1-Tap Popular Goal Chips (Easy Selection) */}
            <div className="flex items-center gap-2 flex-wrap pt-0.5">
              <span className="font-body text-[12px] text-[#9FB8A2]">Popular goals:</span>
              {QUICK_GOALS.map((g) => {
                const isGoalActive = query.trim().toLowerCase() === g.query;
                return (
                  <button
                    key={g.query}
                    type="button"
                    onClick={() => {
                      setSelectedGroup('all');
                      setQuery(isGoalActive ? '' : g.query);
                    }}
                    className={`min-h-[34px] rounded-full px-3 py-1 font-label text-[12px] border transition-all whitespace-nowrap ${
                      isGoalActive
                        ? 'bg-[#DCF780] text-[#0F1811] border-[#DCF780] font-semibold'
                        : 'bg-white/10 text-white/90 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Colorful Animated 4-Step Routine Map */}
        <section aria-label="4-step daily routine guide" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Quick 4-Step Routine Map
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                New to skincare? Start from Step 01 to Step 04 in order
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('bundle-builder')}
              className="font-label text-label-sm text-trending-title hover:underline shrink-0 whitespace-nowrap"
            >
              Build 3-Step Kit →
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {ROUTINE_STEPS.map((item, idx) => (
              <a
                key={item.step}
                href={getCollectionUrlPath(item.handle)}
                onClick={(e) => {
                  e.preventDefault();
                  openCategory({
                    handle: item.handle,
                    title: item.title,
                    keywords: item.keywords,
                  });
                }}
                style={{ animationDelay: `${idx * 65}ms` }}
                className={`animate-lumea-card group relative overflow-hidden rounded-3xl border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md active:scale-[0.97] p-4 flex flex-col justify-between gap-3 ${item.theme}`}
              >
                <div
                  aria-hidden="true"
                  className="animate-lumea-sheen pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  style={{ animationDelay: `${idx * 600}ms` }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span className={`font-label text-[12px] tabular-nums ${item.stepText}`}>
                    {item.step}
                  </span>
                  <span
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-110 ${item.iconBg}`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {item.icon}
                    </span>
                  </span>
                </div>
                <div className="relative z-10 flex flex-col gap-0.5">
                  <h3 className="font-title text-title-md text-[#111512] leading-tight">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-[#354038] leading-snug">
                    {item.desc}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Colorful iOS Segmented Filter Bar */}
        <section aria-label="Filter categories by concern" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/90 backdrop-blur-md border border-light-outline-variant overflow-x-auto no-scrollbar max-w-full shadow-xs">
              {GROUP_TABS.map((tab) => {
                const active = selectedGroup === tab.key;
                const count = groupCounts[tab.key];
                if (tab.key !== 'all' && count === 0) return null;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSelectedGroup(tab.key)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-label text-label-sm border flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 ${
                      active
                        ? `${tab.activeClass} shadow-xs`
                        : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                    <span className="text-[11px] opacity-80 tabular-nums">({count})</span>
                  </button>
                );
              })}
            </div>

            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Showing {filteredCategories.length} {filteredCategories.length === 1 ? 'category' : 'categories'}
            </span>
          </div>
        </section>

        {/* Category Catalog Display (Grouped Sections or Filtered Bento Grid) */}
        {filteredCategories.length === 0 ? (
          <section className="rounded-3xl bg-white border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-display-sm text-light-tertiary" aria-hidden="true">
              search_off
            </span>
            <p className="font-title text-title-md text-light-on-surface">
              No categories matched &ldquo;{query}&rdquo;
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm">
              Try tapping a goal chip like Dark Spots, Tan, Hair Fall, or reset the filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedGroup('all');
              }}
              className="min-h-[44px] rounded-full bg-light-primary text-light-on-primary px-5 py-2 font-label text-label-sm"
            >
              Show All Categories
            </button>
          </section>
        ) : groupedSections ? (
          <div className="flex flex-col gap-7">
            {groupedSections.map((section) => (
              <section key={section.key} className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3 pb-2 border-b border-light-outline-variant/70">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${section.iconClass}`}
                      aria-hidden="true"
                    >
                      <span className="material-symbols-outlined text-title-md">
                        {section.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-title text-title-lg text-light-on-surface truncate">
                        {section.heading}
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {section.desc}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-light-tertiary tabular-nums shrink-0">
                    {section.items.length} categories
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {section.items.map((cat, idx) => renderCategoryCard(cat, idx))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCategories.map((cat, idx) => renderCategoryCard(cat, idx))}
          </section>
        )}

        {/* Futuristic Colorful AI Skin Finder Callout */}
        <section
          aria-label="AI skin scan recommendation"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F1B14] via-[#13291D] to-[#1D1836] border border-[#2F4B3B] p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md"
        >
          <div
            aria-hidden="true"
            className="animate-lumea-ambient pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#DCF780]/15 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#DCF780] text-[#0E1610] flex items-center justify-center shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                face_retouching_natural
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-md text-white">
                Not sure which category matches your skin?
              </h2>
              <p className="font-body text-body-sm text-[#C7D7C5]">
                Take a 10-second AI Face Scan to match the exact LUMEA routine for you.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('face-scan')}
            className="relative z-10 min-h-[44px] rounded-full bg-[#DCF780] hover:bg-[#E7FA9B] text-[#0E1610] px-5 py-2 font-label text-label-sm whitespace-nowrap shrink-0 transition-transform active:scale-[0.97]"
          >
            Start AI Face Scan →
          </button>
        </section>

        <StorefrontFooter />
      </main>
    </div>
  );
}
