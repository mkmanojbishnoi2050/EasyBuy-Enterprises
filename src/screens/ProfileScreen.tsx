import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

export function ProfileScreen() {
  const {
    products,
    glowCoins,
    skinScore,
    wishlist,
    orders,
    autoReplenishActive,
    toggleAutoReplenish,
    setInfoModal,
    setStudioMenuOpen,
    navigate,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'saved-products' | 'saved-reels' | 'past-orders'>('saved-products');

  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const activeOrder = orders.find((o) => o.isActive) || orders[0];

  return (
    <div id="top" className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">Profile</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('skin-passport')}
            className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm inline-flex items-center gap-1 tabular-nums"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              face_retouching_natural
            </span>
            <span>Skin Score · {skinScore}</span>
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
        </div>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-6">
        {/* User Identity & Glow Coins */}
        <section className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SafeImage
              src={IMAGES.heroGlow}
              alt="Ananya Sharma"
              className="w-14 h-14 rounded-full object-cover border-2 border-lime-accent shrink-0"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-title text-title-lg text-light-on-surface">Ananya Sharma</span>
                <span
                  className="material-symbols-outlined text-body-md text-verified-blue shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  verified
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant">Mumbai · Combination · Privé</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('barcode-recycle')}
            className="rounded-lg bg-light-tertiary-container px-3 py-2 text-center shrink-0 hover:opacity-90"
          >
            <span className="font-title text-title-md text-light-on-tertiary-container tabular-nums">{glowCoins}</span>
            <p className="font-label text-label-sm text-light-tertiary">Coins</p>
          </button>
        </section>

        {/* Creator Earnings & Bio-Link Storefront Card */}
        <section aria-label="Creator earnings and bio link" className="rounded-xl bg-light-primary text-light-on-primary p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-label text-label-sm text-lime-accent">AFFILIATE CREATOR · 15% COMMISSION</span>
              <h2 className="font-headline text-headline-lg-mobile text-light-on-primary tabular-nums">₹4,850 Earned</h2>
            </div>
            <span className="rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-1 font-label text-label-sm tabular-nums shrink-0">
              ₹1,240 Ready
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-primary/90 truncate">Bio Link: med.barg.in/@ananya.glow</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                setInfoModal({
                  title: 'Creator Payout & UPI Withdrawal',
                  subtitle: '₹1,240 Available to Withdraw',
                  body: 'Total lifetime affiliate commission: ₹4,850 across 26 verified buyer orders.\n\nNext instant UPI transfer to ananya@okicici processes with 0% payout fee.',
                  ctaLabel: 'Share Live Drop',
                  ctaScreen: 'live-drops',
                })
              }
              className="rounded-full bg-lime-accent text-on-lime-accent py-2 px-3 font-label text-label-sm text-center"
            >
              Earn &amp; Withdraw
            </button>
            <button
              type="button"
              onClick={() =>
                setInfoModal({
                  title: 'My Bio Storefront',
                  subtitle: 'med.barg.in/@ananya.glow',
                  body: 'Featured Shelf:\n1. 10% Niacinamide Glow Serum (₹599)\n2. Saffron & Niacinamide Cream (₹699)\n3. Brightening Glow Duo (₹1,149)\n\nFollowers earn extra 10% off using your Bio Storefront link.',
                  ctaLabel: 'View Shop Catalog',
                  ctaScreen: 'shop',
                })
              }
              className="rounded-full bg-light-primary-container text-light-on-primary py-2 px-3 font-label text-label-sm text-center"
            >
              My Bio Storefront
            </button>
          </div>
        </section>

        {/* LUMEA Account Shortcuts */}
        <section aria-label="LUMEA tools and shortcuts" className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => navigate('skin-diary')}
            className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center gap-2 text-left"
          >
            <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">
              wb_sunny
            </span>
            <span className="font-label text-label-sm text-light-on-surface truncate">Skin Diary &amp; UV</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setInfoModal({
                title: 'LUMEA Privé & Clean Promise',
                subtitle: 'Member Tier · Mumbai Chapter',
                body: '• Free express India shipping on every order (no minimum).\n• 2× Glow Coins on empty jar recycling.\n• Fragrance-free, cruelty-free, NABL lab-certified batches.',
                ctaLabel: 'Recycle & Earn ₹200',
                ctaScreen: 'barcode-recycle',
              })
            }
            className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center gap-2 text-left"
          >
            <span className="material-symbols-outlined text-title-md text-light-secondary shrink-0" aria-hidden="true">
              workspace_premium
            </span>
            <span className="font-label text-label-sm text-light-on-surface truncate">Privé &amp; Promise</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('derm-consult')}
            className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center gap-2 text-left"
          >
            <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">
              medical_services
            </span>
            <span className="font-label text-label-sm text-light-on-surface truncate">Derm Consult</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('lab-safety')}
            className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center gap-2 text-left"
          >
            <span className="material-symbols-outlined text-title-md text-light-secondary shrink-0" aria-hidden="true">
              biotech
            </span>
            <span className="font-label text-label-sm text-light-on-surface truncate">Lab COA &amp; Safety</span>
          </button>
        </section>

        {/* Live Order Tracking */}
        {activeOrder && (
          <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label text-label-sm text-light-tertiary">
                  ACTIVE ORDER · #{activeOrder.id}
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">{activeOrder.dateLabel}</h2>
              </div>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                ₹{activeOrder.total.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center font-label text-label-sm">
              <div className="flex flex-col items-center gap-1">
                <span className="w-6 h-6 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    check
                  </span>
                </span>
                <span>Confirmed</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="w-6 h-6 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    check
                  </span>
                </span>
                <span>Packed</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="w-6 h-6 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    local_shipping
                  </span>
                </span>
                <span>Shipped</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-light-on-surface-variant">
                <span className="w-6 h-6 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    home
                  </span>
                </span>
                <span>Delivered</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Need help with your routine or order?
              </span>
              <button
                type="button"
                onClick={() => navigate('community')}
                className="rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-label-sm shrink-0"
              >
                WhatsApp Help
              </button>
            </div>
          </section>
        )}

        {/* Auto-Replenish Subscription Card */}
        <section className="rounded-lg bg-trending-bg p-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-trending-title">AUTO-REPLENISH · SAVE 10%</span>
            <p className="font-title text-title-md text-light-on-surface">30-Day Serum Refill</p>
            <span className="font-body text-body-sm text-light-on-surface-variant">Pause or skip anytime with 1 tap</span>
          </div>
          <button
            type="button"
            onClick={() => {
              toggleAutoReplenish();
              showToast(autoReplenishActive ? 'Auto-Replenish paused' : 'Auto-Replenish resumed');
            }}
            className={`shrink-0 rounded-full px-3.5 py-2 font-label text-label-sm ${
              autoReplenishActive
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface text-light-on-surface border border-light-outline-variant'
            }`}
          >
            {autoReplenishActive ? 'Active ✓' : 'Paused'}
          </button>
        </section>

        {/* Saved Tabs: Products / Reels / Past Orders */}
        <section className="flex flex-col gap-3">
          <div className="flex gap-2">
            {[
              { id: 'saved-products' as const, label: `Saved (${savedProducts.length})` },
              { id: 'saved-reels' as const, label: 'Reels (2)' },
              { id: 'past-orders' as const, label: `Past Orders (${orders.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`rounded-full px-3.5 py-1.5 font-label text-label-sm ${
                  activeTab === t.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'saved-products' && (
            <div className="grid grid-cols-2 gap-3">
              {savedProducts.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => navigate('product', { productId: prod.id })}
                  className="rounded-lg bg-light-surface border border-light-outline-variant p-2.5 flex flex-col gap-1.5 text-left"
                >
                  <div className="w-full h-28 rounded-md bg-white border border-light-outline-variant/50 flex items-center justify-center p-1.5 overflow-hidden">
                    <SafeImage src={prod.image} alt={prod.name} className="w-full h-full object-contain" />
                  </div>
                  <span className="font-title text-title-md text-light-on-surface">{prod.shortName}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    ₹{prod.price} · {prod.sizeLabel}
                  </span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'saved-reels' && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { title: '3-Step Glow', img: IMAGES.heroGlow },
                { title: 'Scalp Massage', img: IMAGES.hairElixir },
              ].map((reel) => (
                <button
                  key={reel.title}
                  type="button"
                  onClick={() => navigate('reels')}
                  className="rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden text-left"
                >
                  <SafeImage src={reel.img} alt={reel.title} className="w-full h-32 object-cover" />
                  <div className="p-2.5">
                    <span className="font-title text-title-md text-light-on-surface">{reel.title}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'past-orders' && (
            <div className="flex flex-col gap-2">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-lg bg-light-surface border border-light-outline-variant p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-title text-title-md text-light-on-surface">Order #{ord.id}</span>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">{ord.dateLabel}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">{ord.itemsSummary}</p>
                  </div>
                  <span className="font-title text-title-md tabular-nums shrink-0">
                    ₹{ord.total.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
