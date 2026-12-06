import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { copyTextSafe } from '../utils/share';

const BATCHES = {
  niacinamide: {
    chip: 'LUM-2611A · Serum',
    id: 'BATCH #LUM-2611A · PACKED 9 DAYS AGO',
    name: '10% Niacinamide Glow Serum',
    assay: '10.2% Verified ✓',
    ph: '5.6 Balanced',
    origin: 'Swiss-grade low-niacin Niacinamide + Indian Zinc PCA, formulated in GMP-certified Bengaluru lab.',
  },
  saffron: {
    chip: 'LUM-2611B · Cream',
    id: 'BATCH #LUM-2611B · PACKED 6 DAYS AGO',
    name: 'Saffron & Peptide Glow Cream',
    assay: '2.1% Crocin Verified ✓',
    ph: '5.4 Skin-Neutral',
    origin: 'Grade-A Pampore Kashmir Saffron + Bio-Peptides, cold-processed to preserve antioxidant potency.',
  },
  ubtan: {
    chip: 'LUM-2610C · De-Tan',
    id: 'BATCH #LUM-2610C · PACKED 12 DAYS AGO',
    name: 'Ubtan & Kojic De-Tan Pack',
    assay: '1.0% Kojic Dipalmitate ✓',
    ph: '5.8 Gentle',
    origin: 'Kannauj Rosewater, Wild Turmeric & Kojic Dipalmitate, micro-milled for zero-abrasion glow.',
  },
} as const;

const SAFETY_PRODUCTS = [
  {
    productId: 'niacinamide-serum',
    name: '10% Niacinamide Glow Serum',
    price: 599,
    rating: '★ 4.9',
    img: IMAGES.niacinamideSerum,
    tags: ['pregnancy', 'fragrance', 'fungal'],
    badge: 'Pregnancy & Fungal-Acne Safe',
  },
  {
    productId: 'saffron-cream',
    name: 'Saffron & Peptide Glow Cream',
    price: 699,
    rating: '★ 4.9',
    img: IMAGES.saffronCream,
    tags: ['pregnancy', 'fragrance'],
    badge: 'Fragrance-Free · Sensitive Safe',
  },
  {
    productId: 'rosemary-serum',
    name: 'Rosemary Hair Density Serum',
    price: 749,
    rating: '★ 4.8',
    img: IMAGES.hairElixir,
    tags: ['pregnancy'],
    badge: 'Pregnancy & Lactation Safe',
  },
];

export function LabSafetyScreen() {
  const { bagCount, setBagModalOpen, addToBag, navigate, showToast } = useApp();

  const [batchKey, setBatchKey] = useState<keyof typeof BATCHES>('niacinamide');
  const [batchLookup, setBatchLookup] = useState('');
  const [lookupStatus, setLookupStatus] = useState<string | null>(null);
  const [safetyFilter, setSafetyFilter] = useState<'all' | 'pregnancy' | 'fragrance' | 'fungal'>('all');

  const batch = BATCHES[batchKey];
  const visibleProducts =
    safetyFilter === 'all' ? SAFETY_PRODUCTS : SAFETY_PRODUCTS.filter((p) => p.tags.includes(safetyFilter));

  const handleVerifyBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = batchLookup.trim().toLowerCase();
    if (!q) return;
    if (q.includes('2611b') || q.includes('saffron') || q.includes('cream')) {
      setBatchKey('saffron');
      setLookupStatus('Verified batch #LUM-2611B (Saffron Cream)');
    } else if (q.includes('2610c') || q.includes('ubtan') || q.includes('detan') || q.includes('tan')) {
      setBatchKey('ubtan');
      setLookupStatus('Verified batch #LUM-2610C (Ubtan De-Tan Pack)');
    } else if (q.includes('2611a') || q.includes('niacinamide') || q.includes('serum')) {
      setBatchKey('niacinamide');
      setLookupStatus('Verified batch #LUM-2611A (10% Niacinamide Serum)');
    } else {
      setLookupStatus(`No COA matched "${batchLookup.trim()}". Try LUM-2611A, LUM-2611B, or LUM-2610C.`);
    }
  };

  const handleCopyCoa = async () => {
    const summary = `LUMEA Lab COA — ${batch.name} (${batch.id}) | Active Assay: ${batch.assay} | Formula pH: ${batch.ph} | Heavy Metals: Not Detected | Microbial: Pass (USP <61>)`;
    const ok = await copyTextSafe(summary);
    showToast(ok ? 'COA summary copied to clipboard!' : 'COA report ready above.');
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
        <h1 className="font-title text-title-lg text-light-on-surface truncate">Lab COA &amp; Safety</h1>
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
        {/* Batch Lab Certificate */}
        <section aria-label="Batch lab certificate and ingredient origin" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Batch Lab Certificate</h2>
            <span className="rounded-full bg-light-tertiary-container text-light-tertiary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              NABL Verified
            </span>
          </div>

          <form onSubmit={handleVerifyBatch} className="flex gap-2">
            <input
              type="text"
              value={batchLookup}
              onChange={(e) => setBatchLookup(e.target.value)}
              placeholder="Verify batch ID (e.g. LUM-2611A)..."
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-sm text-light-on-surface"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-sm"
            >
              Verify
            </button>
          </form>
          {lookupStatus && (
            <p className="font-label text-label-sm text-light-tertiary px-1">{lookupStatus}</p>
          )}

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {(['niacinamide', 'saffron', 'ubtan'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setBatchKey(k);
                  setLookupStatus(null);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 font-label text-label-sm ${
                  batchKey === k
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {BATCHES[k].chip}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-light-tertiary-container border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">{batch.id}</p>
                <h3 className="font-title text-title-md text-light-on-tertiary-container">{batch.name}</h3>
              </div>
              <span className="w-10 h-10 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  biotech
                </span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-light-surface p-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant">Active Assay</p>
                <p className="font-label text-label-md text-light-on-surface tabular-nums">{batch.assay}</p>
              </div>
              <div className="rounded-lg bg-light-surface p-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant">Heavy Metals</p>
                <p className="font-label text-label-md text-light-tertiary">Not Detected ✓</p>
              </div>
              <div className="rounded-lg bg-light-surface p-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant">Microbial Test</p>
                <p className="font-label text-label-md text-light-tertiary">Pass (USP &lt;61&gt;) ✓</p>
              </div>
              <div className="rounded-lg bg-light-surface p-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant">Formula pH</p>
                <p className="font-label text-label-md text-light-on-surface tabular-nums">{batch.ph}</p>
              </div>
            </div>

            <div className="rounded-lg bg-light-surface p-3 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0 mt-0.5" aria-hidden="true">
                public
              </span>
              <div className="flex-1">
                <p className="font-label text-label-sm text-light-tertiary">INGREDIENT ORIGIN</p>
                <p className="font-body text-body-sm text-light-on-surface text-balance">{batch.origin}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCoa}
              className="w-full rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant py-2 font-label text-label-sm flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                content_copy
              </span>
              <span>Copy Batch COA Summary</span>
            </button>
          </div>
        </section>

        {/* Safety-First Clinical Filters */}
        <section aria-label="Safety-first clinical filters" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Clinical Safety Filter</h2>
            <span className="rounded-full bg-light-secondary-container text-light-secondary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              Derm Screened
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All Safe' },
              { id: 'pregnancy', label: 'Pregnancy Safe' },
              { id: 'fragrance', label: 'Fragrance-Free' },
              { id: 'fungal', label: 'Fungal-Acne Safe' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSafetyFilter(chip.id as typeof safetyFilter)}
                className={`shrink-0 rounded-full px-3 py-1.5 font-label text-label-sm ${
                  safetyFilter === chip.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            {visibleProducts.map((p) => (
              <div
                key={p.productId}
                className="rounded-xl border border-light-outline-variant bg-light-surface p-3 flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: p.productId })}
                  className="shrink-0"
                >
                  <SafeImage src={p.img} alt={p.name} className="w-14 h-14 rounded-lg object-cover" />
                </button>
                <div className="flex-1 min-w-0">
                  <span className="font-label text-label-sm text-light-tertiary">
                    {p.rating} · {p.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: p.productId })}
                    className="block text-left font-title text-title-md text-light-on-surface truncate hover:underline"
                  >
                    {p.name}
                  </button>
                  <p className="font-label text-label-md text-light-on-surface tabular-nums">₹{p.price}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addToBag({
                      productId: p.productId,
                      name: p.name,
                      price: p.price,
                      meta: p.badge,
                      image: p.img,
                    })
                  }
                  className="rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm shrink-0"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
