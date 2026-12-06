import React from 'react';
import { ScreenId } from '../data/lumeaData';
import { useApp } from '../context/AppContext';

export interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
  group: 'core' | 'ai' | 'social';
  badge?: string;
}

export const ALL_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Social & Shop', icon: 'home', group: 'core' },
  { id: 'discover', label: 'Discover', icon: 'explore', group: 'core' },
  { id: 'shop', label: 'Full Shop', icon: 'storefront', group: 'core' },
  { id: 'categories', label: 'All Categories', icon: 'grid_view', group: 'core' },
  { id: 'product', label: 'Product Detail', icon: 'spa', group: 'core' },
  { id: 'checkout', label: 'Bag & Checkout', icon: 'shopping_bag', group: 'core' },
  { id: 'face-scan', label: 'AI Face Scan', icon: 'face_retouching_natural', group: 'ai' },
  { id: 'skin-passport', label: 'Skin Passport & Layering', icon: 'verified_user', group: 'ai' },
  { id: 'bundle-builder', label: 'Bundle Builder & Quiz', icon: 'auto_awesome_mosaic', group: 'ai' },
  { id: 'skin-diary', label: 'Skin Diary & UV', icon: 'wb_sunny', group: 'ai' },
  { id: 'derm-consult', label: 'Derm Consult & Planner', icon: 'medical_services', group: 'ai' },
  { id: 'lab-safety', label: 'Lab COA & Safety', icon: 'science', group: 'ai' },
  { id: 'barcode-recycle', label: 'Barcode & Recycle', icon: 'qr_code_scanner', group: 'ai' },
  { id: 'community', label: 'Community Feed', icon: 'forum', group: 'social' },
  { id: 'reels', label: 'Shoppable Reels', icon: 'smart_display', group: 'social' },
  { id: 'live-drops', label: 'Live Drops & Squad', icon: 'videocam', group: 'social', badge: 'LIVE' },
  { id: 'profile', label: 'Profile & Orders', icon: 'person', group: 'social' },
  { id: 'policy', label: 'Policies & Support', icon: 'policy', group: 'social' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    screen,
    navigate,
    bagCount,
    bagSubtotal,
    glowCoins,
    skinScore,
    setBagModalOpen,
    setScanModalOpen,
    setComposerModalOpen,
    setStudioMenuOpen,
    toastMessage,
  } = useApp();

  const isDarkTheater = screen === 'reels';

  const handleCenterFab = () => {
    if (screen === 'community' || screen === 'home') {
      setComposerModalOpen(true);
    } else if (screen === 'shop' || screen === 'discover') {
      setScanModalOpen(true);
    } else {
      setStudioMenuOpen(true);
    }
  };

  return (
    <div
      className={`flex flex-col font-body antialiased ${
        isDarkTheater
          ? 'h-[100dvh] overflow-hidden bg-black text-white'
          : 'min-h-screen bg-light-background text-light-on-background'
      }`}
    >
      {/* Top Announcement Strip */}
      {!isDarkTheater && (
        <div className="bg-light-primary text-light-on-primary text-center py-1.5 px-3 font-label text-label-sm tracking-wide border-b border-white/10">
          Free India Shipping · Up to 25% Off Skincare · Code: GLOW20
        </div>
      )}

      {/* Responsive Desktop + Mobile Workspace */}
      <div
        className={
          isDarkTheater
            ? 'w-full h-full flex-1 flex flex-col overflow-hidden'
            : 'w-full max-w-[1380px] mx-auto flex-1 flex flex-col lg:flex-row lg:gap-5 lg:px-5 lg:py-4'
        }
      >
        {/* Desktop Left Navigation Rail */}
        {!isDarkTheater && (
          <aside
            aria-label="LUMEA navigation"
            className="hidden lg:flex lg:w-64 xl:w-68 shrink-0 flex-col gap-4 sticky top-4 self-start max-h-[calc(100vh-2rem)] overflow-y-auto no-scrollbar rounded-xl bg-light-surface text-light-on-surface border border-light-outline-variant p-4 shadow-sm"
          >
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2 text-left"
            >
              <span className="w-9 h-9 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center font-display text-title-md font-bold">
                L
              </span>
              <div>
                <p className="font-display text-headline-md text-light-on-surface leading-none">LUMEA</p>
                <p className="font-label text-label-sm text-light-on-surface-variant mt-0.5">
                  Social Skincare · India
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setBagModalOpen(true)}
              aria-label="Open Bag"
              className="relative w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              {bagCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm flex items-center justify-center tabular-nums">
                  {bagCount}
                </span>
              )}
            </button>
          </div>

          {(
            [
              { key: 'core', heading: 'Shop & Explore' },
              { key: 'ai', heading: 'AI & Clinical Studio' },
              { key: 'social', heading: 'Community & Account' },
            ] as const
          ).map((grp) => (
            <div key={grp.key} className="flex flex-col gap-1">
              <p className="px-2.5 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                {grp.heading}
              </p>
              {ALL_NAV_ITEMS.filter((i) => i.group === grp.key).map((item) => {
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="material-symbols-outlined text-title-md shrink-0"
                        style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="font-label text-label-md truncate">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="shrink-0 rounded-full bg-light-error text-light-on-error px-1.5 py-0.5 font-label text-[10px] leading-none">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
          </aside>
        )}

        {/* Center Main App Container */}
        <div
          className={`flex-1 min-w-0 flex flex-col ${
            isDarkTheater
              ? 'w-full h-full bg-black text-white overflow-hidden'
              : screen === 'categories' || screen === 'category' || screen === 'profile'
                ? 'mx-auto w-full max-w-md md:max-w-3xl lg:max-w-5xl pb-24 lg:pb-8'
                : 'mx-auto w-full max-w-md lg:max-w-3xl pb-24 lg:pb-8'
          }`}
        >
          {children}
        </div>

        {/* Desktop Right Live Passport & Bag Summary */}
        {!isDarkTheater && (
          <aside className="hidden xl:flex xl:w-72 shrink-0 flex-col gap-4 sticky top-4 self-start">
          <div className="rounded-xl bg-light-surface text-light-on-surface border border-light-outline-variant p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-tertiary uppercase tracking-wide">
                Your Skin Passport
              </span>
              <button
                type="button"
                onClick={() => navigate('skin-passport')}
                className="font-label text-label-sm text-trending-title hover:underline"
              >
                Open
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-light-tertiary-container p-3">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">Cosmetic Glow Score</p>
                <p className="font-display text-headline-lg-mobile text-light-on-tertiary-container tabular-nums">
                  {skinScore} / 100
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('face-scan')}
                className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm whitespace-nowrap"
              >
                AI Scan
              </button>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-light-on-surface-variant">Glow Coins Wallet</span>
              <span className="font-title text-title-md text-light-tertiary tabular-nums">
                {glowCoins} Coins
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-light-surface text-light-on-surface border border-light-outline-variant p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-md">Bag Summary</span>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {bagCount} {bagCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="rounded-lg bg-trending-bg p-2.5 font-body text-body-sm text-trending-title">
              {bagSubtotal >= 999
                ? 'Free Oat Mini Cleanser unlocked!'
                : `Add ₹${999 - bagSubtotal} more for a free Oat Mini Cleanser`}
            </div>
            <div className="flex items-center justify-between font-title text-title-md tabular-nums">
              <span>Subtotal</span>
              <span>₹{bagSubtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBagModalOpen(true)}
                className="rounded-full bg-light-surface-container-low py-2 font-label text-label-sm text-light-on-surface"
              >
                Quick Bag
              </button>
              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="rounded-full bg-lime-accent text-on-lime-accent py-2 font-label text-label-sm"
              >
                Checkout
              </button>
            </div>
          </div>
          </aside>
        )}
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className={`lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full z-40 px-3 py-2 flex items-center justify-around border-t ${
          isDarkTheater
            ? 'bg-black/75 backdrop-blur-md border-white/10 text-light-on-primary'
            : 'max-w-md bg-light-surface border-light-outline-variant text-light-on-surface'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('home')}
          className={`flex flex-col items-center gap-0.5 ${
            screen === 'home'
              ? isDarkTheater
                ? 'text-lime-accent'
                : 'text-light-on-surface'
              : isDarkTheater
                ? 'text-white/60'
                : 'text-light-on-surface-variant'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={screen === 'home' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            home
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Home</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('discover')}
          className={`flex flex-col items-center gap-0.5 ${
            screen === 'discover' || screen === 'shop' || screen === 'categories' || screen === 'category'
              ? isDarkTheater
                ? 'text-lime-accent'
                : 'text-light-on-surface'
              : isDarkTheater
                ? 'text-white/60'
                : 'text-light-on-surface-variant'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={
              screen === 'discover' || screen === 'shop' || screen === 'categories' || screen === 'category'
                ? { fontVariationSettings: "'FILL' 1" }
                : undefined
            }
            aria-hidden="true"
          >
            explore
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Discover</span>
        </button>

        <button
          type="button"
          onClick={handleCenterFab}
          aria-label="Create post, AI scan, or open LUMEA Studio"
          className="w-11 h-11 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center shadow-md hover:opacity-90 shrink-0"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            add
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('reels')}
          className={`flex flex-col items-center gap-0.5 ${
            screen === 'reels'
              ? isDarkTheater
                ? 'text-lime-accent'
                : 'text-light-on-surface'
              : isDarkTheater
                ? 'text-white/60'
                : 'text-light-on-surface-variant'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={screen === 'reels' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            smart_display
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Reels</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('profile')}
          className={`flex flex-col items-center gap-0.5 ${
            screen === 'profile'
              ? isDarkTheater
                ? 'text-lime-accent'
                : 'text-light-on-surface'
              : isDarkTheater
                ? 'text-white/60'
                : 'text-light-on-surface-variant'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={screen === 'profile' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            person
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Profile</span>
        </button>
      </nav>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-sm shadow-lg whitespace-nowrap border border-white/15"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
