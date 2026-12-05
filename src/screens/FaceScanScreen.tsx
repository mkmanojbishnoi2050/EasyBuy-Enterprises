import React, { useState, useRef, useEffect, useCallback } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import {
  SkinScanResult,
  analyzeFaceWithAI,
  captureVideoFrameJpeg,
  fileToCompressedJpeg,
} from '../services/skinScan';

const PROFILES: Record<
  'combo' | 'oily' | 'dry' | 'tan',
  { label: string; score: number; title: string; desc: string }
> = {
  combo: {
    label: 'Combination',
    score: 84,
    title: 'Combination · T-Zone Oil & Cheek Marks',
    desc: 'Scan a selfie or select a preset to inspect hydration, clarity, barrier glow, and product matches.',
  },
  oily: {
    label: 'Oily & Acne',
    score: 81,
    title: 'Oily & Acne-Prone · Enlarged Pores',
    desc: 'Excess sebum on forehead & nose. Lightweight niacinamide & zinc balancing care recommended.',
  },
  dry: {
    label: 'Dry & Dull',
    score: 86,
    title: 'Dry & Dull · Barrier Dehydration',
    desc: 'Dehydration around cheeks. Saffron barrier cream + hyaluronic layering matched.',
  },
  tan: {
    label: 'Pigmentation & Tan',
    score: 82,
    title: 'Pigmentation & Sun Tan · Uneven Tone',
    desc: 'UV-exposed uneven tone on forehead & cheeks. De-Tan + Niacinamide brightening matched.',
  },
};

export function FaceScanScreen() {
  const {
    products,
    getProductById,
    bagCount,
    setBagModalOpen,
    addToBag,
    navigate,
    skinProfileKey,
    setSkinProfileKey,
    setSkinScore,
    showToast,
  } = useApp();

  const [consent, setConsent] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<{
    dataUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<SkinScanResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const activeProfile = PROFILES[skinProfileKey];

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError('Live camera unavailable in this browser. Upload a clear selfie photo instead.');
      fileInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCapturedPhoto(null);
      setScanResult(null);
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setScanError('Camera permission denied. Upload a face photo below to run AI skin analysis.');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    stopCamera();
    try {
      const compressed = await fileToCompressedJpeg(file);
      setCapturedPhoto(compressed);
      setScanResult(null);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unable to read photo.');
    } finally {
      e.target.value = '';
    }
  };

  const runAnalysis = async (photo: { dataUrl: string; base64: string; mimeType: string }) => {
    setScanLoading(true);
    setScanError(null);
    try {
      const result = await analyzeFaceWithAI({
        imageBase64: photo.base64,
        mimeType: photo.mimeType,
        products,
      });
      setScanResult(result);
      if (typeof result.overallScore === 'number') {
        setSkinScore(result.overallScore);
      }
      if (
        result.profileKey === 'combo' ||
        result.profileKey === 'oily' ||
        result.profileKey === 'dry' ||
        result.profileKey === 'tan'
      ) {
        setSkinProfileKey(result.profileKey);
      }
      showToast('AI Cosmetic Skin Scan complete!');
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unable to complete AI skin scan.');
    } finally {
      setScanLoading(false);
    }
  };

  const handleStartScan = async () => {
    if (!consent) {
      showToast('Please accept the cosmetic selfie consent first.');
      return;
    }
    if (cameraActive && videoRef.current) {
      const shot = captureVideoFrameJpeg(videoRef.current);
      stopCamera();
      setCapturedPhoto(shot);
      await runAnalysis(shot);
      return;
    }
    if (capturedPhoto) {
      await runAnalysis(capturedPhoto);
      return;
    }
    await startCamera();
  };

  const handleSelectProfile = (key: 'combo' | 'oily' | 'dry' | 'tan') => {
    setSkinProfileKey(key);
    setSkinScore(PROFILES[key].score);
  };

  const matchedProductCards =
    scanResult?.recommendedProducts && scanResult.recommendedProducts.length > 0
      ? scanResult.recommendedProducts.map((rec, idx) => {
          const matched =
            getProductById(rec.productId) ||
            products.find((p) =>
              p.name.toLowerCase().includes(rec.name.toLowerCase().split(' ')[0])
            ) ||
            products[idx % products.length];
          return {
            product: matched,
            matchLabel: `${rec.matchPercent}% Match`,
            reason: rec.reason,
          };
        })
      : products.slice(0, 3).map((p, idx) => ({
          product: p,
          matchLabel: `${97 - idx * 3}% Match`,
          reason:
            idx === 0
              ? 'Balances T-zone oil & brightens marks'
              : idx === 1
                ? 'Hydrates dry cheeks without stickiness'
                : 'Evens out UV exposure & daily dullness',
        }));

  const routineTotal = matchedProductCards.reduce((sum, item) => sum + item.product.price, 0);

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('home')}
          aria-label="Back to Home"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface">AI Face Scan</h1>
        <button
          type="button"
          onClick={() => setBagModalOpen(true)}
          aria-label="Shopping Bag"
          className="relative w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            shopping_bag
          </span>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm flex items-center justify-center tabular-nums">
            {bagCount}
          </span>
        </button>
      </header>

      {/* Main Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-8 flex flex-col gap-5">
        {/* Live Camera / Selfie Upload Frame */}
        <section aria-label="Face scan camera" className="flex flex-col gap-3">
          <div className="relative rounded-xl overflow-hidden border-2 border-lime-accent bg-light-primary min-h-[290px] flex items-center justify-center">
            {cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="w-full h-72 object-cover -scale-x-100"
                />
                <div className="absolute inset-x-12 inset-y-8 rounded-full border-2 border-dashed border-lime-accent/90 pointer-events-none" />
                <span className="absolute top-3 left-3 rounded-full bg-light-primary/85 text-lime-accent px-3 py-1 font-label text-label-sm">
                  Live Camera Ready
                </span>
                <div className="absolute bottom-3 inset-x-3 rounded-lg bg-light-primary/85 text-light-on-primary px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-body text-body-sm">Center your face &amp; tap Scan below</span>
                  <span className="material-symbols-outlined text-title-md text-lime-accent" aria-hidden="true">
                    face_retouching_natural
                  </span>
                </div>
              </>
            ) : capturedPhoto ? (
              <>
                <img src={capturedPhoto.dataUrl} alt="Captured selfie" className="w-full h-72 object-cover" />
                {scanLoading && (
                  <div className="absolute inset-0 bg-light-primary/75 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-white p-4 text-center">
                    <span className="material-symbols-outlined text-display-lg-mobile text-lime-accent animate-spin" aria-hidden="true">
                      progress_activity
                    </span>
                    <span className="font-title text-title-lg">AI Analyzing Your Skin...</span>
                    <span className="font-body text-body-sm text-white/80">
                      Checking hydration, pores, tone &amp; product matches
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCapturedPhoto(null);
                    setScanResult(null);
                  }}
                  className="absolute top-3 right-3 rounded-full bg-light-surface/90 text-light-on-surface px-3 py-1 font-label text-label-sm shadow-sm"
                >
                  Clear Photo
                </button>
              </>
            ) : (
              <>
                <SafeImage
                  src={IMAGES.aiScanPreview}
                  alt="AI Face Scan alignment frame"
                  className="w-full h-72 object-cover opacity-55"
                />
                <div className="absolute inset-x-12 inset-y-8 rounded-full border-2 border-dashed border-lime-accent/80 pointer-events-none" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-4 text-center">
                  <span className="rounded-full bg-light-primary/85 text-lime-accent px-3 py-1 font-label text-label-sm">
                    AI Vision Skin Scanner
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm inline-flex items-center gap-1.5 shadow-md"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        photo_camera
                      </span>
                      <span>Open Camera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-full bg-light-surface text-light-on-surface px-4 py-2 font-label text-label-sm inline-flex items-center gap-1.5 shadow-md"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        upload
                      </span>
                      <span>Upload Selfie</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <label className="flex items-start gap-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 font-body text-body-sm text-light-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded border-light-outline text-light-tertiary"
            />
            <span>I consent to cosmetic selfie analysis. Cosmetic guidance only — not medical diagnosis.</span>
          </label>

          {scanError && (
            <div className="rounded-lg bg-light-error-container text-light-on-error-container p-3 font-body text-body-sm">
              {scanError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={scanLoading}
              onClick={handleStartScan}
              className="sm:col-span-2 rounded-full bg-lime-accent text-on-lime-accent py-3 px-4 font-label text-label-lg flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                center_focus_strong
              </span>
              <span>
                {scanLoading
                  ? 'Analyzing Skin...'
                  : cameraActive
                    ? 'Capture & Analyze My Skin'
                    : capturedPhoto
                      ? 'Analyze Face & Suggest Products'
                      : 'Open Camera & Scan Face'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-low py-3 px-4 font-label text-label-sm text-light-on-surface inline-flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                photo_library
              </span>
              <span>Upload Photo</span>
            </button>
          </div>
        </section>

        {/* AI Skin Analysis Result */}
        <section ref={resultsRef} className="flex flex-col gap-3">
          <div className="rounded-xl bg-light-tertiary-container border border-light-outline-variant p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-tertiary uppercase tracking-wide">
                {scanResult ? 'AI FACE SCAN RESULT' : 'COSMETIC SKIN PROFILE'}
              </span>
              <button
                type="button"
                onClick={() => navigate('skin-passport')}
                className="rounded-full bg-light-surface px-2.5 py-0.5 font-label text-label-sm text-light-on-surface tabular-nums hover:underline"
              >
                Score: {scanResult ? scanResult.overallScore : activeProfile.score}/100
              </button>
            </div>
            <h2 className="font-title text-title-lg text-light-on-tertiary-container">
              {scanResult ? scanResult.skinType : activeProfile.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-tertiary-container">
              {scanResult ? scanResult.summary : activeProfile.desc}
            </p>

            {scanResult && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[
                    { label: 'Hydration', val: scanResult.metrics?.hydration ?? 84 },
                    { label: 'Clarity', val: scanResult.metrics?.clarity ?? 80 },
                    { label: 'Barrier', val: scanResult.metrics?.barrier ?? 85 },
                    { label: 'Radiance', val: scanResult.metrics?.radiance ?? 82 },
                  ].map((m) => (
                    <div key={m.label} className="rounded-lg bg-light-surface/80 p-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between font-label text-label-sm text-light-on-surface tabular-nums">
                        <span>{m.label}</span>
                        <span>{m.val}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full bg-light-primary"
                          style={{ width: `${Math.min(100, Math.max(0, m.val))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {scanResult.concerns?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {scanResult.concerns.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-light-surface px-2.5 py-0.5 font-label text-label-sm text-light-on-surface"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                {scanResult.routineTip && (
                  <p className="font-body text-body-sm text-light-on-tertiary-container pt-1 border-t border-black/10">
                    Routine Tip: {scanResult.routineTip}
                  </p>
                )}
              </>
            )}
          </div>

          {!scanResult && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {(['combo', 'oily', 'dry', 'tan'] as const).map((key) => {
                const active = skinProfileKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectProfile(key)}
                    className={`shrink-0 rounded-full px-3 py-1.5 font-label text-label-sm transition-colors ${
                      active ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    {PROFILES[key].label}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Suggested Products */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {scanResult ? 'AI Matched for Your Skin' : 'Suggested for Your Skin'}
            </h2>
            <span className="font-label text-label-sm text-light-tertiary">
              {matchedProductCards.length} Matches
            </span>
          </div>

          {matchedProductCards.map(({ product: p, matchLabel, reason }, idx) => (
            <article
              key={`${p.id}-${idx}`}
              className="rounded-xl bg-light-surface border border-light-outline-variant p-3 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={() => navigate('product', { productId: p.id })}
                className="shrink-0 w-20 h-20 rounded-lg bg-white border border-light-outline-variant/60 flex items-center justify-center p-1 overflow-hidden"
              >
                <SafeImage src={p.image} alt={p.name} className="w-full h-full object-contain" />
              </button>
              <div className="flex-1 flex flex-col gap-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 font-label text-label-sm tabular-nums ${
                      idx === 0
                        ? 'bg-lime-accent text-on-lime-accent'
                        : 'bg-trending-bg text-trending-title'
                    }`}
                  >
                    {matchLabel}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    ★ {p.rating}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: p.id })}
                  className="text-left font-title text-title-md text-light-on-surface hover:underline truncate"
                >
                  {p.name}
                </button>
                <p className="font-body text-body-sm text-light-on-surface-variant">{reason}</p>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addToBag({
                        name: p.name,
                        price: p.price,
                        meta: p.sizeLabel || 'AI Scan Match',
                        image: p.image,
                        variantId: p.defaultVariantId,
                        productId: p.id,
                      })
                    }
                    className="rounded-full bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </article>
          ))}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                matchedProductCards.forEach(({ product: p }) => {
                  addToBag({
                    name: p.name,
                    price: p.price,
                    meta: p.sizeLabel || 'AI Scan Match',
                    image: p.image,
                    variantId: p.defaultVariantId,
                    productId: p.id,
                  });
                });
              }}
              className="rounded-full bg-lime-accent text-on-lime-accent py-3 px-3 font-label text-label-md tabular-nums"
            >
              Add All · ₹{routineTotal.toLocaleString('en-IN')}
            </button>
            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary py-3 px-3 font-label text-label-md"
            >
              Checkout Now
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
