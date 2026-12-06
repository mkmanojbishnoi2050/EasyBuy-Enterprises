import React, { useState } from 'react';
import { IMAGES, Product } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

export interface CreatorProfileReelThumb {
  id: string;
  poster: string;
  title: string;
  viewsLabel: string;
}

interface CreatorMeta {
  handle: string;
  name: string;
  avatar: string;
  verified: boolean;
  citySkin: string;
  followersCount: number;
  followingCount: number;
  bio: string;
  routineTitle: string;
  routineSteps: { step: string; productKeyword: string; fallbackName: string; price: number }[];
}

const CREATOR_DIRECTORY: Record<string, CreatorMeta> = {
  'ananya.glow': {
    handle: 'ananya.glow',
    name: 'Ananya Sharma',
    avatar: IMAGES.heroGlow,
    verified: true,
    citySkin: 'Mumbai · Combination Skin',
    followersCount: 48200,
    followingCount: 312,
    bio: 'Barrier-first cosmetic skincare routines for humid Indian weather. Sharing honest layering & SPF pilling tests.',
    routineTitle: '4-Step Humidity Glass Skin AM',
    routineSteps: [
      { step: '1. Cleanse', productKeyword: 'wash', fallbackName: 'Gentle Oat & Rice Face Wash', price: 399 },
      { step: '2. Treat', productKeyword: 'niacinamide', fallbackName: '10% Niacinamide Glow Serum', price: 599 },
      { step: '3. Hydrate', productKeyword: 'saffron', fallbackName: 'Saffron & Niacinamide Cream', price: 699 },
      { step: '4. Protect', productKeyword: 'spf', fallbackName: 'Fluid Dewy SPF 50 PA++++', price: 549 },
    ],
  },
  'meera.haircare': {
    handle: 'meera.haircare',
    name: 'Meera Nair',
    avatar: IMAGES.aiScanPreview,
    verified: true,
    citySkin: 'Bengaluru · Fine Scalp & Hair',
    followersCount: 31800,
    followingCount: 245,
    bio: 'Scalp density & lightweight rosemary oiling rituals without heavy buildup. Verified LUMEA beauty creator.',
    routineTitle: '3-Step Scalp Density Ritual',
    routineSteps: [
      { step: '1. Oil', productKeyword: 'rosemary', fallbackName: 'Rosemary Hair Density Serum', price: 749 },
      { step: '2. Wash', productKeyword: 'shampoo', fallbackName: 'Mild Botanical Scalp Cleanser', price: 449 },
      { step: '3. Smooth', productKeyword: 'hair', fallbackName: 'Silky Hair Shine Elixir', price: 599 },
    ],
  },
  'meera.care': {
    handle: 'meera.care',
    name: 'Meera Nair',
    avatar: IMAGES.aiScanPreview,
    verified: true,
    citySkin: 'Bengaluru · Fine Scalp & Hair',
    followersCount: 31800,
    followingCount: 245,
    bio: 'Scalp density & lightweight rosemary oiling rituals without heavy buildup. Verified LUMEA beauty creator.',
    routineTitle: '3-Step Scalp Density Ritual',
    routineSteps: [
      { step: '1. Oil', productKeyword: 'rosemary', fallbackName: 'Rosemary Hair Density Serum', price: 749 },
      { step: '2. Wash', productKeyword: 'shampoo', fallbackName: 'Mild Botanical Scalp Cleanser', price: 449 },
      { step: '3. Smooth', productKeyword: 'hair', fallbackName: 'Silky Hair Shine Elixir', price: 599 },
    ],
  },
  'kavya.skin': {
    handle: 'kavya.skin',
    name: 'Kavya Rao',
    avatar: IMAGES.niacinamideSerum,
    verified: true,
    citySkin: 'Pune · Sun-Exposed & Tanning',
    followersCount: 27400,
    followingCount: 198,
    bio: 'Weekend de-tan resets, kojic + saffron glow routines, and gentle brightening swaps for outdoor commutes.',
    routineTitle: 'Sunday De-Tan & Brighten Duo',
    routineSteps: [
      { step: '1. De-Tan', productKeyword: 'tan', fallbackName: 'Botanical De-Tan Pack', price: 499 },
      { step: '2. Brighten', productKeyword: 'vitamin', fallbackName: 'Vitamin C Glow Serum', price: 649 },
      { step: '3. Seal', productKeyword: 'cream', fallbackName: 'Saffron & Niacinamide Cream', price: 699 },
    ],
  },
  'riya.m': {
    handle: 'riya.m',
    name: 'Riya Malhotra',
    avatar: IMAGES.saffronCream,
    verified: true,
    citySkin: 'Delhi NCR · Dry & Barrier Care',
    followersCount: 39600,
    followingCount: 280,
    bio: 'Ceramide & saffron slugging rituals for dry cheeks, winter recovery, and soothing red patches.',
    routineTitle: 'PM Barrier Recovery Routine',
    routineSteps: [
      { step: '1. Cleanse', productKeyword: 'cleanser', fallbackName: 'Creamy Oat Cleanser', price: 399 },
      { step: '2. Calm', productKeyword: 'niacinamide', fallbackName: 'Niacinamide Glow Serum', price: 599 },
      { step: '3. Seal', productKeyword: 'saffron', fallbackName: 'Saffron & Niacinamide Cream', price: 699 },
    ],
  },
};

function formatFollowers(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

interface CreatorProfileSheetProps {
  handle: string | null;
  isFollowing: boolean;
  onToggleFollow: (handle: string) => void;
  onClose: () => void;
  reels: CreatorProfileReelThumb[];
  onSelectReel: (reelId: string) => void;
}

export function CreatorProfileSheet({
  handle,
  isFollowing,
  onToggleFollow,
  onClose,
  reels,
  onSelectReel,
}: CreatorProfileSheetProps) {
  const { products, addToBag, navigate, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'reels' | 'products' | 'routine'>('reels');
  const [askOpen, setAskOpen] = useState(false);
  const [askText, setAskText] = useState('');

  if (!handle) return null;

  const cleanHandle = handle.replace(/^@/, '');
  const meta: CreatorMeta = CREATOR_DIRECTORY[cleanHandle] || {
    handle: cleanHandle,
    name: cleanHandle
      .split('.')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' '),
    avatar: IMAGES.journalRoutine,
    verified: false,
    citySkin: 'India · LUMEA Community Member',
    followersCount: 1420,
    followingCount: 184,
    bio: 'Sharing daily skincare checks, texture notes, and honest product picks on LUMEA.',
    routineTitle: 'Daily Glow Routine',
    routineSteps: [
      { step: '1. Serum', productKeyword: 'niacinamide', fallbackName: 'Niacinamide Glow Serum', price: 599 },
      { step: '2. Cream', productKeyword: 'saffron', fallbackName: 'Saffron & Niacinamide Cream', price: 699 },
    ],
  };

  const creatorProducts: Product[] = meta.routineSteps.map((step, i) => {
    const matched = products.find((p) =>
      `${p.name} ${p.collectionTitle || ''}`.toLowerCase().includes(step.productKeyword)
    );
    return matched || products[i % products.length];
  });

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askText.trim()) return;
    setAskText('');
    setAskOpen(false);
    showToast(`Question sent to @${meta.handle}!`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`@${meta.handle} profile`}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-[88vh] sm:h-[82vh] rounded-t-2xl sm:rounded-2xl bg-light-surface text-light-on-surface border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Instagram Profile Header Bar */}
        <header className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between gap-2 shrink-0 bg-light-surface">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Reels"
            className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>

          <div className="flex items-center gap-1 min-w-0">
            <span className="font-title text-title-md truncate">@{meta.handle}</span>
            {meta.verified && (
              <span
                className="material-symbols-outlined text-body-md text-verified-blue shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                verified
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => showToast(`Profile link for @${meta.handle} copied!`)}
            aria-label="Share creator profile"
            className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              share
            </span>
          </button>
        </header>

        {/* Scrollable Instagram Profile Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Avatar + Stats Row */}
          <div className="px-4 pt-4 pb-3 flex items-center gap-4">
            <div className="w-20 h-20 rounded-full p-0.5 bg-lime-accent shrink-0">
              <SafeImage
                src={meta.avatar}
                alt={meta.name}
                className="w-full h-full rounded-full object-cover border-2 border-light-surface"
              />
            </div>
            <div className="flex-1 grid grid-cols-3 text-center">
              <div>
                <p className="font-title text-title-md tabular-nums">{reels.length || 3}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">Reels</p>
              </div>
              <div>
                <p className="font-title text-title-md tabular-nums">
                  {formatFollowers(meta.followersCount + (isFollowing ? 1 : 0))}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">Followers</p>
              </div>
              <div>
                <p className="font-title text-title-md tabular-nums">{meta.followingCount}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">Following</p>
              </div>
            </div>
          </div>

          {/* Name, Skin Focus & Bio */}
          <div className="px-4 pb-3 flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-title text-title-md text-light-on-surface">{meta.name}</span>
              <span className="rounded-full bg-trending-bg text-trending-title px-2.5 py-0.5 font-label text-[11px]">
                {meta.citySkin}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              {meta.bio}
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="px-4 pb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFollow(meta.handle)}
              className={`flex-1 rounded-lg py-2 font-label text-label-md transition-colors ${
                isFollowing
                  ? 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant'
                  : 'bg-light-primary text-light-on-primary'
              }`}
            >
              {isFollowing ? 'Following ✓' : 'Follow'}
            </button>
            <button
              type="button"
              onClick={() => setAskOpen((v) => !v)}
              className="flex-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant py-2 font-label text-label-md text-light-on-surface"
            >
              Ask Routine
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className="rounded-lg bg-lime-accent text-on-lime-accent px-3 py-2 font-label text-label-md"
            >
              Shop Picks
            </button>
          </div>

          {askOpen && (
            <form onSubmit={handleAskSubmit} className="px-4 pb-3 flex gap-2">
              <input
                type="text"
                required
                value={askText}
                onChange={(e) => setAskText(e.target.value)}
                placeholder={`Ask @${meta.handle} about skincare...`}
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-body text-body-sm"
              />
              <button
                type="submit"
                className="rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-sm"
              >
                Send
              </button>
            </form>
          )}

          {/* Instagram Profile Tabs */}
          <div className="grid grid-cols-3 border-y border-light-outline-variant">
            {(
              [
                { id: 'reels', icon: 'smart_display', label: 'Reels' },
                { id: 'products', icon: 'shopping_bag', label: 'Tagged' },
                { id: 'routine', icon: 'spa', label: 'Routine' },
              ] as const
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`py-2.5 flex items-center justify-center gap-1 font-label text-label-sm border-b-2 transition-colors ${
                    active
                      ? 'border-light-primary text-light-on-surface'
                      : 'border-transparent text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {t.icon}
                  </span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === 'reels' && (
            <div className="grid grid-cols-3 gap-0.5 p-0.5">
              {(reels.length > 0
                ? reels
                : [
                    {
                      id: 'reel-glow',
                      poster: meta.avatar,
                      title: meta.routineTitle,
                      viewsLabel: '42.1K',
                    },
                  ]
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onSelectReel(r.id);
                    onClose();
                  }}
                  className="relative aspect-[3/4] bg-light-primary overflow-hidden group text-left"
                >
                  <SafeImage
                    src={r.poster}
                    alt={r.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 font-label text-[11px] text-white tabular-nums">
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      play_arrow
                    </span>
                    <span>{r.viewsLabel}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'products' && (
            <div className="p-3.5 flex flex-col gap-2.5">
              {creatorProducts.map((p, idx) => (
                <div
                  key={`${p.id}-${idx}`}
                  className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-2.5 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('product', { productId: p.id });
                    }}
                    className="w-14 h-14 rounded-lg bg-white border border-light-outline-variant/60 p-1 shrink-0"
                  >
                    <SafeImage src={p.image} alt={p.name} className="w-full h-full object-contain" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('product', { productId: p.id });
                      }}
                      className="text-left font-title text-label-md text-light-on-surface truncate block w-full hover:underline"
                    >
                      {p.name}
                    </button>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      ₹{p.price.toLocaleString('en-IN')} · ★ {p.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addToBag({
                        name: p.name,
                        price: p.price,
                        meta: p.sizeLabel,
                        image: p.image,
                        variantId: p.defaultVariantId,
                        productId: p.id,
                      })
                    }
                    className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm"
                  >
                    + Bag
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'routine' && (
            <div className="p-4 flex flex-col gap-3">
              <div className="rounded-xl bg-trending-bg p-3.5 flex flex-col gap-2">
                <span className="font-label text-label-sm text-trending-title uppercase">
                  CREATOR ROUTINE
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">{meta.routineTitle}</h3>
                <div className="flex flex-col gap-2 pt-1">
                  {meta.routineSteps.map((st, idx) => {
                    const matched = creatorProducts[idx];
                    return (
                      <div key={st.step} className="flex items-center justify-between text-body-sm">
                        <span>
                          <strong className="font-title">{st.step}:</strong>{' '}
                          {matched?.name || st.fallbackName}
                        </span>
                        <span className="font-title tabular-nums">
                          ₹{(matched?.price || st.price).toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    creatorProducts.forEach((p) => {
                      addToBag({
                        name: p.name,
                        price: p.price,
                        meta: p.sizeLabel,
                        image: p.image,
                        variantId: p.defaultVariantId,
                        productId: p.id,
                      });
                    });
                  }}
                  className="mt-2 w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-sm"
                >
                  Add Full Routine to Bag
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
