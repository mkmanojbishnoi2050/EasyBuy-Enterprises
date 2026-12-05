import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

const SCANS = {
  salicylic: {
    chip: '2% Salicylic Cleanser',
    box: 'bg-light-tertiary-container border-light-outline-variant text-light-on-tertiary-container',
    badge: 'Safe with Caution ✓',
    badgeCls: 'bg-lime-accent text-on-lime-accent',
    scanned: 'Scanned: Salicylic 2%',
    title: 'Compatible with 10% Niacinamide Serum',
    desc: 'Use 2% Salicylic Cleanser in PM only, and avoid using Ubtan & Kojic De-Tan Pack on the same night.',
  },
  glycolic: {
    chip: '7% Glycolic Toner',
    box: 'bg-light-error-container border-light-outline-variant text-light-on-error-container',
    badge: 'Alternate Nights ⚠',
    badgeCls: 'bg-light-error text-light-on-error',
    scanned: 'Scanned: Glycolic 7%',
    title: 'Do Not Layer with Kojic De-Tan Pack',
    desc: 'Strong AHA + Kojic on the same night can irritate your barrier. Space them 48 hours apart and apply SPF AM.',
  },
  ceramide: {
    chip: 'Ceramide Barrier Lotion',
    box: 'bg-light-tertiary-container border-light-outline-variant text-light-on-tertiary-container',
    badge: '100% Safe Match ✓',
    badgeCls: 'bg-lime-accent text-on-lime-accent',
    scanned: 'Scanned: Ceramide Lotion',
    title: 'Great Barrier Pairing for Any Routine',
    desc: 'Layers smoothly after 10% Niacinamide Serum or Saffron Cream with zero active conflict.',
  },
} as const;

export function BarcodeRecycleScreen() {
  const { bagCount, setBagModalOpen, navigate, addGlowCoins, showToast } = useApp();

  const [scanKey, setScanKey] = useState<keyof typeof SCANS>('salicylic');
  const [jars, setJars] = useState(2);
  const [pickupScheduled, setPickupScheduled] = useState(false);

  const scan = SCANS[scanKey];

  const handleAddEmpty = () => {
    if (jars < 3) {
      setJars(3);
      showToast('Jar 3 added! Ready to schedule free pickup.');
    }
  };

  const handlePickup = () => {
    if (jars < 3) {
      handleAddEmpty();
      return;
    }
    if (!pickupScheduled) {
      setPickupScheduled(true);
      addGlowCoins(200);
      showToast('Free pickup scheduled! +200 Glow Coins credited.');
    }
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('skin-passport')}
          aria-label="Back to Skin Passport"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface truncate">Barcode &amp; Recycle</h1>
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
        {/* Ingredient Barcode Scanner */}
        <section aria-label="Ingredient barcode compatibility scanner" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Barcode Active Checker</h2>
            <span className="rounded-full bg-light-secondary-container text-light-secondary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              All Brands
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-light-primary text-light-on-primary p-4 border-2 border-lime-accent flex flex-col items-center justify-center gap-3 min-h-[168px]">
            <span className="w-12 h-12 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md shrink-0" aria-hidden="true">
                barcode_scanner
              </span>
            </span>
            <div className="text-center">
              <p className="font-title text-title-md text-light-on-primary">Point at Any Skincare Barcode</p>
              <p className="font-body text-body-sm text-light-on-primary/90">
                Checks active clashes with your LUMEA routine
              </p>
            </div>
            <div className="w-3/4 h-0.5 bg-lime-accent rounded-full" />
          </div>

          {/* Quick-Test Sample Barcodes */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {(['salicylic', 'glycolic', 'ceramide'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setScanKey(key)}
                className={`shrink-0 rounded-full px-3 py-1.5 font-label text-label-sm ${
                  scanKey === key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {SCANS[key].chip}
              </button>
            ))}
          </div>

          {/* Compatibility Verdict */}
          <div className={`rounded-xl border p-4 flex flex-col gap-2 ${scan.box}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${scan.badgeCls}`}>
                {scan.badge}
              </span>
              <span className="font-label text-label-sm">{scan.scanned}</span>
            </div>
            <h3 className="font-title text-title-md">{scan.title}</h3>
            <p className="font-body text-body-sm text-balance">{scan.desc}</p>
          </div>
        </section>

        {/* Empty-Bottle Recycle & Earn */}
        <section aria-label="Empty bottle recycle and earn Glow Coins" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Recycle &amp; Earn ₹200</h2>
            <span className="rounded-full bg-light-tertiary-container text-light-tertiary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              Eco Rewards
            </span>
          </div>

          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">EMPTY JAR TRACKER</p>
                <p className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
                  {jars >= 3 ? '3 / 3 Empties Ready!' : `${jars} / 3 Empties Ready`}
                </p>
              </div>
              <span className="w-11 h-11 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  recycling
                </span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-light-surface border border-lime-accent p-2.5 flex flex-col items-center gap-1 text-center">
                <SafeImage
                  src={IMAGES.niacinamideSerum}
                  alt="Empty Niacinamide bottle"
                  className="w-10 h-10 rounded-md object-cover"
                />
                <span className="font-label text-label-sm text-light-tertiary">Jar 1 ✓</span>
              </div>
              <div className="rounded-lg bg-light-surface border border-lime-accent p-2.5 flex flex-col items-center gap-1 text-center">
                <SafeImage
                  src={IMAGES.saffronCream}
                  alt="Empty Saffron jar"
                  className="w-10 h-10 rounded-md object-cover"
                />
                <span className="font-label text-label-sm text-light-tertiary">Jar 2 ✓</span>
              </div>
              <button
                type="button"
                onClick={handleAddEmpty}
                className={`rounded-lg p-2.5 flex flex-col items-center justify-center gap-1 text-center ${
                  jars >= 3
                    ? 'bg-light-tertiary-container border border-lime-accent'
                    : 'bg-light-surface border border-dashed border-light-outline'
                }`}
              >
                <span className="material-symbols-outlined text-title-lg text-light-on-surface-variant shrink-0" aria-hidden="true">
                  {jars >= 3 ? 'check_circle' : 'add_circle'}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {jars >= 3 ? 'Jar 3 ✓' : 'Add Jar 3'}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handlePickup}
              className={`w-full rounded-full py-2.5 px-4 font-label text-label-lg flex items-center justify-center gap-2 ${
                jars >= 3
                  ? 'bg-lime-accent text-on-lime-accent'
                  : 'bg-light-primary text-light-on-primary'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                local_shipping
              </span>
              <span>
                {pickupScheduled
                  ? 'Pickup Scheduled ✓'
                  : jars >= 3
                    ? 'Schedule Free Pickup · Claim ₹200'
                    : 'Add 1 More Jar to Unlock ₹200 Coins'}
              </span>
            </button>

            {pickupScheduled && (
              <p className="rounded-lg bg-light-tertiary-container text-light-on-tertiary-container p-2.5 font-body text-body-sm">
                Free doorstep pickup scheduled for tomorrow! +200 Glow Coins have been added to your wallet.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
