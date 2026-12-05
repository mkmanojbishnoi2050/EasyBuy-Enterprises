import React from 'react';
import { IMAGES } from '../data/lumeaData';
import { MedusaCollection } from '../services/medusa';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

interface ShortcutDef {
  id: string;
  label: string;
  keywords: string[];
  badge?: string;
  img: string;
}

const SHORTCUT_DEFS: ShortcutDef[] = [
  {
    id: 'serums',
    label: 'Face Serums',
    keywords: ['serum', 'ampoule', 'niacinamide', 'vitamin'],
    badge: '40% Off',
    img: IMAGES.catFaceSerums,
  },
  {
    id: 'creams',
    label: 'Moisturizers',
    keywords: ['cream', 'moisturizer', 'gel', 'barrier'],
    badge: 'GLOW20',
    img: IMAGES.catFaceCreams,
  },
  {
    id: 'detan',
    label: 'De-Tan & Packs',
    keywords: ['tan', 'ubtan', 'mask', 'pack'],
    badge: 'Combo',
    img: IMAGES.catDetanCare,
  },
  {
    id: 'hair',
    label: 'Hair Oils',
    keywords: ['hair', 'oil', 'scalp', 'shampoo'],
    badge: 'Top',
    img: IMAGES.catHairCare,
  },
  {
    id: 'cleansers',
    label: 'Face Wash',
    keywords: ['wash', 'cleanser', 'toner', 'mist'],
    img: IMAGES.niacinamideSerum,
  },
  {
    id: 'sunscreen',
    label: 'Sunscreen & Glow',
    keywords: ['sun', 'spf', 'bright', 'saffron'],
    img: IMAGES.saffronCream,
  },
  {
    id: 'kits',
    label: 'Routine Kits',
    keywords: ['kit', 'combo', 'routine', 'gift'],
    badge: 'Save',
    img: IMAGES.journalRoutine,
  },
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
  const { collections, selectedShopCollectionId, setSelectedShopCollectionId, navigate, showToast } = useApp();

  const handleShortcutTap = (def: ShortcutDef) => {
    const matched = matchCollectionForShortcut(collections, def.keywords);
    if (matched) {
      setSelectedShopCollectionId(matched.id);
      showToast(`Showing ${matched.title}`);
    } else {
      setSelectedShopCollectionId(null);
      showToast(`Browsing ${def.label}`);
    }
    navigate('shop');
  };

  return (
    <section aria-label="Category shortcuts" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-title-md text-light-tertiary" aria-hidden="true">
            grid_view
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">{title}</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedShopCollectionId(null);
            navigate('shop');
          }}
          className="font-label text-label-sm text-trending-title hover:underline shrink-0"
        >
          All {collections.length || 35} Categories →
        </button>
      </div>

      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {SHORTCUT_DEFS.map((def) => {
          const matched = matchCollectionForShortcut(collections, def.keywords);
          const isActive = Boolean(matched && selectedShopCollectionId === matched.id);
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => handleShortcutTap(def)}
              className={`shrink-0 w-20 flex flex-col items-center gap-1.5 text-center group`}
            >
              <div
                className={`relative w-16 h-16 rounded-2xl overflow-hidden border-2 transition-all bg-light-surface-container-low ${
                  isActive
                    ? 'border-light-primary ring-2 ring-lime-accent/70'
                    : 'border-light-outline-variant group-hover:border-light-primary'
                }`}
              >
                <SafeImage
                  src={def.img}
                  alt={def.label}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {def.badge && (
                  <span className="absolute bottom-0 inset-x-0 bg-light-primary/90 text-light-on-primary text-[10px] font-label leading-tight py-0.5 text-center">
                    {def.badge}
                  </span>
                )}
              </div>
              <span className="font-label text-label-sm text-light-on-surface leading-tight line-clamp-2">
                {def.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setSelectedShopCollectionId(null);
            navigate('shop');
          }}
          className="shrink-0 w-20 flex flex-col items-center gap-1.5 text-center group"
        >
          <div className="w-16 h-16 rounded-2xl border-2 border-light-outline-variant bg-lime-accent/25 text-light-on-surface flex items-center justify-center group-hover:border-light-primary transition-colors">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              apps
            </span>
          </div>
          <span className="font-label text-label-sm text-light-on-surface leading-tight">
            View All
          </span>
        </button>
      </div>
    </section>
  );
}
