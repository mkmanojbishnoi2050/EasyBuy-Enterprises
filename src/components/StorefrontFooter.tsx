import React from 'react';
import { PolicySlug, ScreenId } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { getCollectionUrlPath, getPolicyUrlPath, getScreenPath } from '../utils/seo';

export function StorefrontFooter() {
  const {
    region,
    collections,
    setSelectedShopCollectionId,
    navigate,
    openCategory,
    openPolicy,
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
          <a
            href="/collections/all"
            onClick={(e) => {
              e.preventDefault();
              setSelectedShopCollectionId(null);
              navigate('categories');
            }}
            className="font-label text-label-sm text-trending-title hover:underline"
          >
            All {collections.length || 35} Collections →
          </a>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categoryLinks.map((col) => (
            <a
              key={col.id}
              href={getCollectionUrlPath(col.handle)}
              onClick={(e) => {
                e.preventDefault();
                openCategory({
                  collectionId: collections.length > 0 ? col.id : null,
                  handle: col.handle,
                  title: col.title,
                });
              }}
              className="rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary transition-colors"
            >
              {col.title}
            </a>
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
                <a
                  href={getScreenPath(item.screen)}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.screen === 'shop') setSelectedShopCollectionId(null);
                    navigate(item.screen);
                  }}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline text-left"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-title text-label-md text-light-on-surface">Policies</h3>
          <ul className="flex flex-col gap-1.5">
            {policyLinks.map((p) => (
              <li key={p.slug}>
                <a
                  href={getPolicyUrlPath(p.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    openPolicy(p.slug);
                  }}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline text-left"
                >
                  {p.label}
                </a>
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
          <a
            href={getPolicyUrlPath('contact')}
            onClick={(e) => {
              e.preventDefault();
              openPolicy('contact');
            }}
            className="mt-1 self-start rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-label-sm"
          >
            Support Center →
          </a>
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
            <a
              href="/policies/shipping"
              onClick={(e) => {
                e.preventDefault();
                openPolicy('shipping');
              }}
              className="hover:underline"
            >
              Shipping
            </a>
            <a
              href="/policies/returns"
              onClick={(e) => {
                e.preventDefault();
                openPolicy('returns');
              }}
              className="hover:underline"
            >
              Returns
            </a>
            <a
              href="/policies/privacy"
              onClick={(e) => {
                e.preventDefault();
                openPolicy('privacy');
              }}
              className="hover:underline"
            >
              Privacy
            </a>
            <a
              href="/policies/terms"
              onClick={(e) => {
                e.preventDefault();
                openPolicy('terms');
              }}
              className="hover:underline"
            >
              Terms
            </a>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:underline">
              Sitemap
            </a>
            <a
              href="/feeds/google-shopping.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Shopping Feed
            </a>
            <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className="hover:underline">
              AI Index
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
