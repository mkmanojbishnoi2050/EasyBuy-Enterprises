import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

const STEP_PRODUCTS = {
  1: [
    {
      id: 'ubtan',
      name: 'Ubtan De-Tan Pack',
      short: 'Ubtan Pack',
      mrp: 625,
      img: IMAGES.detanPack,
      tag: '★ 4.8 · Tan Care',
    },
    {
      id: 'detan-wash',
      name: 'Gentle Brightening Wash',
      short: 'Bright Wash',
      mrp: 549,
      img: IMAGES.catDetanCare,
      tag: '★ 4.7 · Daily Prep',
    },
  ],
  2: [
    {
      id: 'niacinamide',
      name: '10% Niacinamide Serum',
      short: 'Niacinamide',
      mrp: 749,
      img: IMAGES.niacinamideSerum,
      tag: '★ 4.9 · Bestseller',
    },
    {
      id: 'elixir',
      name: 'Rosemary Hair Elixir',
      short: 'Hair Elixir',
      mrp: 799,
      img: IMAGES.hairElixir,
      tag: '★ 4.8 · Scalp Care',
    },
  ],
  3: [
    {
      id: 'saffron',
      name: 'Saffron Glow Cream',
      short: 'Saffron Cream',
      mrp: 699,
      img: IMAGES.saffronCream,
      tag: '★ 4.9 · Barrier',
    },
    {
      id: 'gel-cream',
      name: 'Hydra Matte Gel Cream',
      short: 'Hydra Gel',
      mrp: 649,
      img: IMAGES.catFaceCreams,
      tag: '★ 4.7 · Oil-Free',
    },
  ],
};

export function BundleBuilderScreen() {
  const { bagCount, setBagModalOpen, addToBag, navigate, showToast } = useApp();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [selected, setSelected] = useState({
    1: STEP_PRODUCTS[1][0],
    2: STEP_PRODUCTS[2][0],
    3: STEP_PRODUCTS[3][0],
  });
  const [sleep, setSleep] = useState<'low' | 'mid' | 'good'>('mid');
  const [sun, setSun] = useState<'indoor' | 'moderate' | 'high'>('moderate');
  const [water, setWater] = useState<'dry' | 'balanced' | 'stress'>('balanced');
  const [appliedQuiz, setAppliedQuiz] = useState(false);

  const totalMrp = selected[1].mrp + selected[2].mrp + selected[3].mrp;
  const savings = Math.max(0, totalMrp - 1499);

  const getQuizInsight = () => {
    if (sun === 'high') {
      return 'High UV exposure: pair Ubtan & Kojic De-Tan Pack twice weekly with 10% Niacinamide AM to counter tanning.';
    }
    if (sleep === 'low' || water === 'stress') {
      return 'Fatigue & low hydration can dull skin barrier: prioritize Saffron Glow Cream PM + 10% Niacinamide AM.';
    }
    if (water === 'dry') {
      return 'Low hydration detected: choose Gentle Brightening Wash + Saffron Glow Cream to lock moisture overnight.';
    }
    return 'Moderate commute UV + balanced hydration: stick to Gentle Wash + 10% Niacinamide AM and Saffron Glow Cream PM.';
  };

  const handleApplyQuiz = () => {
    setSelected({
      1: sun === 'high' ? STEP_PRODUCTS[1][0] : STEP_PRODUCTS[1][1],
      2: STEP_PRODUCTS[2][0],
      3: water === 'dry' ? STEP_PRODUCTS[3][0] : STEP_PRODUCTS[3][1],
    });
    setAppliedQuiz(true);
    showToast('Custom 3-step kit updated from your quiz!');
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('shop')}
          aria-label="Back to Shop"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface">Build Your Bundle</h1>
        <button
          type="button"
          onClick={() => setBagModalOpen(true)}
          aria-label="Shopping Bag"
          className="relative w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            shopping_bag
          </span>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm flex items-center justify-center tabular-nums">
            {bagCount}
          </span>
        </button>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-5">
        {/* 3-Slot Bundle Tray */}
        <section aria-label="Build your own 3-step bundle" className="flex flex-col gap-3">
          <div className="rounded-xl bg-light-tertiary-container border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">BYOB · PICK ANY 3 FOR ₹1,499</p>
                <h2 className="font-title text-title-lg text-light-on-tertiary-container">Your Custom 3-Step Kit</h2>
              </div>
              <span className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1 font-label text-label-sm tabular-nums">
                Save ₹{savings.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setActiveStep(step)}
                  className={`rounded-lg bg-light-surface p-2 flex flex-col items-center text-center gap-1 border ${
                    activeStep === step ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                >
                  <SafeImage
                    src={selected[step].img}
                    alt={selected[step].name}
                    className="w-12 h-12 rounded-md object-cover"
                  />
                  <span className="font-label text-label-sm text-light-tertiary">
                    {step === 1 ? '1. Prep' : step === 2 ? '2. Treat' : '3. Seal'}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface line-clamp-1">
                    {selected[step].short}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <p className="font-body text-body-sm text-light-on-tertiary-container">
                  MRP <span className="line-through tabular-nums">₹{totalMrp.toLocaleString('en-IN')}</span>
                </p>
                <p className="font-title text-title-lg text-light-on-tertiary-container tabular-nums">
                  Bundle Price: ₹1,499
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  addToBag({
                    name: `Custom 3-Step Kit (${selected[1].short} + ${selected[2].short} + ${selected[3].short})`,
                    price: 1499,
                    meta: `Save ₹${savings}`,
                    image: selected[2].img,
                    isBundle: true,
                  })
                }
                className="rounded-full bg-light-primary text-light-on-primary px-4 py-2.5 font-label text-label-md whitespace-nowrap shrink-0"
              >
                Add to Bag
              </button>
            </div>
          </div>

          {/* Step Selector Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {[
              { step: 1 as const, label: 'Step 1 · Prep' },
              { step: 2 as const, label: 'Step 2 · Treat' },
              { step: 3 as const, label: 'Step 3 · Seal' },
            ].map((t) => (
              <button
                key={t.step}
                type="button"
                onClick={() => setActiveStep(t.step)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm ${
                  activeStep === t.step
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Product Options for Active Step */}
          <div className="grid grid-cols-2 gap-3">
            {STEP_PRODUCTS[activeStep].map((prod) => {
              const isSelected = selected[activeStep].id === prod.id;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => setSelected((prev) => ({ ...prev, [activeStep]: prod }))}
                  className={`text-left rounded-xl p-3 flex flex-col gap-2 border ${
                    isSelected ? 'border-lime-accent bg-light-tertiary-container' : 'border-light-outline-variant bg-light-surface'
                  }`}
                >
                  <SafeImage src={prod.img} alt={prod.name} className="w-full h-24 rounded-lg object-cover" />
                  <span className="font-label text-label-sm text-light-tertiary">{prod.tag}</span>
                  <span className="font-title text-title-md text-light-on-surface line-clamp-1">{prod.name}</span>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      MRP ₹{prod.mrp}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                        isSelected
                          ? 'bg-lime-accent text-on-lime-accent'
                          : 'bg-light-surface-container-low text-light-on-surface'
                      }`}
                    >
                      {isSelected ? 'Picked ✓' : 'Select'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 60-Second Lifestyle Trigger Quiz */}
        <section aria-label="60-second lifestyle and skin trigger quiz" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Lifestyle Trigger Quiz</h2>
            <span className="rounded-full bg-light-secondary-container text-light-secondary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              3 Quick Taps
            </span>
          </div>

          <div className="rounded-xl border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <p className="font-label text-label-md text-light-on-surface">1. Average nightly sleep?</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'low' as const, label: '< 6 hrs' },
                  { id: 'mid' as const, label: '6–7 hrs' },
                  { id: 'good' as const, label: '7+ hrs' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSleep(opt.id);
                      setAppliedQuiz(false);
                    }}
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      sleep === opt.id
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="font-label text-label-md text-light-on-surface">2. Daily sun / commute exposure?</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'indoor' as const, label: 'Mostly Indoors' },
                  { id: 'moderate' as const, label: '30–60 mins' },
                  { id: 'high' as const, label: '2+ hrs Outdoors' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSun(opt.id);
                      setAppliedQuiz(false);
                    }}
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      sun === opt.id
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="font-label text-label-md text-light-on-surface">3. Water intake &amp; stress level?</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'dry' as const, label: 'Low Water' },
                  { id: 'balanced' as const, label: 'Balanced' },
                  { id: 'stress' as const, label: 'High Stress' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setWater(opt.id);
                      setAppliedQuiz(false);
                    }}
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      water === opt.id
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-light-secondary-container p-3 flex flex-col gap-2">
              <p className="font-label text-label-sm text-light-secondary">PERSONALIZED TRIGGER INSIGHT</p>
              <p className="font-body text-body-sm text-light-on-secondary-container">{getQuizInsight()}</p>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                <button
                  type="button"
                  onClick={handleApplyQuiz}
                  className="rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm"
                >
                  {appliedQuiz ? 'Applied to Kit ✓' : 'Apply to Bundle'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('face-scan')}
                  className="rounded-full bg-light-surface text-light-on-surface px-3.5 py-1.5 font-label text-label-sm"
                >
                  Pair with AI Scan
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
