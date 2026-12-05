import React from 'react';
import { PolicySlug, ScreenId } from '../data/lumeaData';
import { useApp } from '../context/AppContext';

export function StorefrontFooter() {
  const {
    region,
    collections,
    setSelectedShopCollectionId,
    navigate,
    openPolicy,
    showToast,
  } = useApp();

  const currencyLabel = (region?.currency_code || 'inr').toUpperCase();
  const regionCountry = region?.name || 'India';

  const categoryLinks =
    collections.length > 0
      ? collections.slice(0, 8)
      : [
          { id: 'face-serums', title: 'Face Serums', handle: 'face-serums' },
          { id: 'face-creams-moisturizers', title: 'Moisturizers', handle: 'face-creams-moisturizers' },
          { id: 'de-tan-packs-kits', title: 'De-Tan & Glow', handle: 'de-tan-packs-kits' },
          { id: 'hair-oils', title: 'Hair Oils', handle: 'hair-oils' },
          { id: 'cleansers', title: 'Cleansers', handle: 'cleansers' },
          { id: 'sunscreens', title: 'Sunscreens', handle: 'sunscreens' },
        ];

  const policyLinks: { slug: PolicySlug; label: string }[] = [
    { slug: 'shipping', label: 'Shipping Policy' },
    { slug: 'returns', label: 'Returns & Refunds' },
    { slug: 'privacy', label: 'Privacy Policy' },
    { slug: 'terms', label: 'Terms & Conditions' },
    { slug: 'contact', label: 'Contact & Support' },
  ];

  const quickTools: { screen: ScreenId; label: string }[] = [
    { screen: 'shop', label: 'Full Catalog & Deals' },
    { screen: 'bundle-builder', label: 'Build 3-Step Kit' },
    { screen: 'face-scan', label: 'AI Skin Analysis' },
    { screen: 'lab-safety', label: 'Lab COA & Safety' },
    { screen: 'derm-consult', label: 'Derm Consult' },
    { screen: 'profile', label: 'Track My Orders' },
  ];

  return (
    <footer className="mt-2 rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-5 text-light-on-surface">
      {/* Category Shortcuts Footer Strip */}
      <div className="flex flex-col gap-2.5 pb-4 border-b border-light-outline-variant">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">
            Shop by Category
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedShopCollectionId(null);
              navigate('shop');
            }}
            className="font-label text-label-sm text-trending-title hover:underline"
          >
            All {collections.length || 35} Collections →
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categoryLinks.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                setSelectedShopCollectionId(collections.length > 0 ? col.id : null);
                navigate('shop');
                showToast(`Browsing ${col.title}`);
              }}
              className="rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary transition-colors"
            >
              {col.title}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Column Footer Menu */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <h3 className="font-title text-label-md text-light-on-surface">Store &amp; Tools</h3>
          <ul className="flex flex-col gap-1.5">
            {quickTools.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.screen === 'shop') setSelectedShopCollectionId(null);
                    navigate(item.screen);
                  }}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-title text-label-md text-light-on-surface">Policies</h3>
          <ul className="flex flex-col gap-1.5">
            {policyLinks.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  onClick={() => openPolicy(p.slug)}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline text-left"
                >
                  {p.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1 flex flex-col gap-2 rounded-xl bg-light-surface border border-light-outline-variant p-3">
          <span className="font-label text-label-sm text-light-tertiary uppercase tracking-wide">
            Need Help?
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Mon–Sat · 9 AM to 8 PM IST
          </p>
          <p className="font-label text-label-sm text-light-on-surface">care@lumea.in</p>
          <button
            type="button"
            onClick={() => openPolicy('contact')}
            className="mt-1 self-start rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-label-sm"
          >
            Support Center →
          </button>
        </div>
      </div>

      {/* Bottom Trust & Legal Bar */}
      <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
        <div className="flex flex-wrap items-center justify-between gap-2 text-light-on-surface">
          <span className="font-title text-title-md">LUMEA · Social Skincare</span>
          <span className="font-label text-label-sm tabular-nums">
            {currencyLabel} (₹) · {regionCountry}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Cruelty-Free · Dermatologically Tested · UPI, Cards &amp; COD</span>
          <div className="flex flex-wrap gap-3 font-label text-label-sm">
            <button type="button" onClick={() => openPolicy('shipping')} className="hover:underline">
              Shipping
            </button>
            <button type="button" onClick={() => openPolicy('returns')} className="hover:underline">
              Returns
            </button>
            <button type="button" onClick={() => openPolicy('privacy')} className="hover:underline">
              Privacy
            </button>
            <button type="button" onClick={() => openPolicy('terms')} className="hover:underline">
              Terms
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
