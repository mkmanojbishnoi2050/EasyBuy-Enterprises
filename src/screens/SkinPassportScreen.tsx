import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

export function SkinPassportScreen() {
  const { skinScore, setScanModalOpen, navigate, showToast } = useApp();

  const [layerA, setLayerA] = useState('niacinamide');
  const [layerB, setLayerB] = useState('saffron');
  const [batchCode, setBatchCode] = useState('LUM-2409');
  const [verifiedBatch, setVerifiedBatch] = useState('LUM-2409');

  const getLayeringResult = () => {
    if (layerA === 'salicylic' && layerB === 'retinol') {
      return {
        verdict: 'Use on Alternate Nights',
        tip: 'Avoid combining Salicylic Acid and Retinol in the same routine to prevent dryness.',
        safe: false,
      };
    }
    if (layerA === 'salicylic' && layerB === 'vitc') {
      return {
        verdict: 'Separate AM & PM',
        tip: 'Use Vitamin C in the morning with SPF, and Salicylic Acid in your evening cleanse.',
        safe: false,
      };
    }
    return {
      verdict: 'Safe to Layer AM & PM',
      tip: 'Apply lighter serum first on damp skin, wait 30s, then seal with cream and SPF.',
      safe: true,
    };
  };

  const layerResult = getLayeringResult();

  const handleBatchVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = batchCode.trim().toUpperCase() || 'LUM-2409';
    setVerifiedBatch(cleaned);
    showToast(`Verified batch ${cleaned}`);
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('discover')}
          aria-label="Back to Discover"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface">AI Skin Passport</h1>
        <button
          type="button"
          onClick={() => setScanModalOpen(true)}
          className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm"
        >
          Re-Scan
        </button>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-6">
        {/* Cosmetic Skin Score Summary */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SafeImage
                src={IMAGES.aiScanPreview}
                alt="Skin analysis selfie"
                className="w-14 h-14 rounded-full object-cover border-2 border-lime-accent"
              />
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-tertiary">COSMETIC GLOW SCORE</span>
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display text-display-lg-mobile text-light-on-surface">{skinScore}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">/ 100 · Combination</span>
                </div>
              </div>
            </div>
            <span className="rounded-full bg-light-tertiary-container text-light-on-tertiary-container px-2.5 py-1 font-label text-label-sm">
              +6 vs Week 1
            </span>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant">
            Cosmetic guidance only — not medical diagnosis. Updated Dec 4 with explicit photo consent.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Hydration', pct: 88 },
              { label: 'Clarity', pct: 79 },
              { label: 'Even Tone', pct: 82 },
              { label: 'Barrier Calm', pct: 86 },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-md bg-light-surface p-2.5 border border-light-outline-variant flex flex-col gap-1"
              >
                <div className="flex justify-between font-label text-label-sm">
                  <span>{metric.label}</span>
                  <span className="tabular-nums text-light-tertiary">{metric.pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-light-surface-container-low overflow-hidden">
                  <div className="h-full rounded-full bg-lime-accent" style={{ width: `${metric.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ingredient Layering Checker */}
        <section className="rounded-lg bg-trending-bg p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-trending-title">Ingredient Layering Checker</h2>
            <span className="material-symbols-outlined text-title-lg text-trending-title" aria-hidden="true">
              science
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Check if two actives can be layered together in the same routine.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={layerA}
              onChange={(e) => setLayerA(e.target.value)}
              aria-label="First active"
              className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-2 font-body text-body-sm text-light-on-surface"
            >
              <option value="niacinamide">10% Niacinamide</option>
              <option value="salicylic">2% Salicylic Wash</option>
              <option value="saffron">Saffron Cream</option>
            </select>
            <select
              value={layerB}
              onChange={(e) => setLayerB(e.target.value)}
              aria-label="Second active"
              className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-2 font-body text-body-sm text-light-on-surface"
            >
              <option value="saffron">Saffron Cream</option>
              <option value="vitc">10% Vitamin C</option>
              <option value="retinol">Retinol Night Serum</option>
            </select>
          </div>

          <div className="rounded-md bg-light-surface p-3 border border-light-outline-variant flex items-start gap-2.5">
            <span
              className={`material-symbols-outlined text-title-lg mt-0.5 shrink-0 ${
                layerResult.safe ? 'text-light-tertiary' : 'text-light-error'
              }`}
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              {layerResult.safe ? 'check_circle' : 'warning'}
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-light-on-surface">{layerResult.verdict}</span>
              <p className="font-body text-body-sm text-light-on-surface-variant">{layerResult.tip}</p>
            </div>
          </div>
        </section>

        {/* Batch Code & Lab Authenticity Verifier */}
        <section className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-title-lg text-verified-blue"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                verified_user
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">Verify Authenticity</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('lab-safety')}
              className="font-label text-label-sm text-light-tertiary hover:underline"
            >
              View Lab COA →
            </button>
          </div>
          <form onSubmit={handleBatchVerify} className="flex gap-2">
            <input
              type="text"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              placeholder="Enter Batch # (e.g. LUM-2409)"
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-label text-label-md text-light-on-surface"
            />
            <button
              type="submit"
              className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
            >
              Verify
            </button>
          </form>
          <div className="rounded-md bg-light-tertiary-container text-light-on-tertiary-container p-2.5 font-body text-body-sm">
            Authentic LUMEA Batch {verifiedBatch} · Cruelty-Free · Exp: 09/2027
          </div>
        </section>

        {/* Personalized Routine */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-tertiary">MATCHED FOR YOUR SCORE</span>
            <h2 className="font-title text-title-md text-light-on-surface">4-Step Barrier &amp; Glow Routine</h2>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              ₹2,246 · Free Oat Mini Cleanser
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('checkout')}
            className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm"
          >
            Checkout
          </button>
        </section>
      </main>
    </div>
  );
}
