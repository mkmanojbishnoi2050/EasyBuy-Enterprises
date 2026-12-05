import React, { useState, useRef, useEffect, useCallback } from 'react';
import { STORIES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';
import { ALL_NAV_ITEMS } from './AppShell';
import {
  SkinScanResult,
  analyzeFaceWithAI,
  captureVideoFrameJpeg,
  fileToCompressedJpeg,
} from '../services/skinScan';

export function SharedModals() {
  const {
    products,
    getProductById,
    bag,
    bagSubtotal,
    bagModalOpen,
    setBagModalOpen,
    updateBagQty,
    removeBagItem,
    addToBag,
    navigate,
    scanModalOpen,
    setScanModalOpen,
    composerModalOpen,
    setComposerModalOpen,
    createPost,
    activeStory,
    setActiveStory,
    quickViewProductId,
    setQuickViewProductId,
    infoModal,
    setInfoModal,
    studioMenuOpen,
    setStudioMenuOpen,
    setSkinScore,
    setSkinProfileKey,
    showToast,
  } = useApp();

  // Face Scan modal state
  const [scanConsent, setScanConsent] = useState(true);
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

  // Composer modal state
  const [postType, setPostType] = useState<'photo' | 'video'>('photo');
  const [postCaption, setPostCaption] = useState('');
  const [postProductIndex, setPostProductIndex] = useState(0);

  // Quick View modal state
  const quickProduct = quickViewProductId ? getProductById(quickViewProductId) || null : null;
  const [qvSizeIndex, setQvSizeIndex] = useState(0);
  const [pincode, setPincode] = useState('');
  const [pincodeChecked, setPincodeChecked] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!scanModalOpen) {
      stopCamera();
    }
    return () => stopCamera();
  }, [scanModalOpen, stopCamera]);

  const startCamera = async () => {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError('Camera unavailable here. Please upload a face photo instead.');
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
      setScanError('Camera permission blocked. Upload a clear selfie photo below.');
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
      setScanError(err instanceof Error ? err.message : 'Failed to load photo.');
    } finally {
      e.target.value = '';
    }
  };

  const executeAiScan = async (photo: { dataUrl: string; base64: string; mimeType: string }) => {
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
      if (result.profileKey === 'combo' || result.profileKey === 'oily' || result.profileKey === 'dry' || result.profileKey === 'tan') {
        setSkinProfileKey(result.profileKey);
      }
      showToast('AI Skin Analysis complete!');
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'AI Skin Scan failed.');
    } finally {
      setScanLoading(false);
    }
  };

  const handleRunScan = async () => {
    if (!scanConsent) {
      showToast('Please accept the cosmetic analysis consent first.');
      return;
    }
    if (cameraActive && videoRef.current) {
      const shot = captureVideoFrameJpeg(videoRef.current);
      stopCamera();
      setCapturedPhoto(shot);
      await executeAiScan(shot);
      return;
    }
    if (capturedPhoto) {
      await executeAiScan(capturedPhoto);
      return;
    }
    await startCamera();
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postCaption.trim()) {
      showToast('Please write a short caption first.');
      return;
    }
    const chosen = products[postProductIndex] || products[0];
    createPost({
      type: postType,
      caption: postCaption.trim(),
      productName: chosen.name,
      productPrice: chosen.price,
    });
    setPostCaption('');
  };

  return (
    <>
      {/* 1. Shopping Bag Modal */}
      {bagModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/45 flex items-center justify-center p-4"
          onClick={() => setBagModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your LUMEA Bag"
            className="w-full max-w-sm rounded-xl bg-light-surface text-light-on-surface p-5 shadow-xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2 className="font-title text-title-lg">Your LUMEA Bag</h2>
              <button
                type="button"
                onClick={() => setBagModalOpen(false)}
                aria-label="Close bag"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="py-4 flex flex-col gap-3 overflow-y-auto">
              {bag.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant text-center py-4">
                  Your bag is empty. Add your daily essentials to get started.
                </p>
              ) : (
                bag.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-md object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-title-md truncate">{item.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{item.meta}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.id, -1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="w-6 h-6 rounded-full bg-light-surface-container-low font-title text-body-sm"
                        >
                          −
                        </button>
                        <span className="font-label text-label-sm tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.id, 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="w-6 h-6 rounded-full bg-light-surface-container-low font-title text-body-sm"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBagItem(item.id)}
                          className="ml-auto font-label text-label-sm text-light-on-surface-variant hover:text-light-error"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <span className="font-title text-title-md tabular-nums shrink-0">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </div>

            <footer className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between font-title text-title-md tabular-nums">
                <span>Total</span>
                <span>₹{bagSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBagModalOpen(false);
                  navigate('checkout');
                }}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md"
              >
                Checkout
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* 2. AI Face Scan & Skin Analysis Modal */}
      {scanModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setScanModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI Skin Analysis Consent"
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-light-surface text-light-on-surface p-4 sm:p-5 shadow-2xl max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between pb-3 border-b border-light-outline-variant shrink-0">
              <div>
                <h2 className="font-title text-title-lg">AI Face Scan &amp; Skin Analysis</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Scan or upload a selfie for personalized cosmetic product matches.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScanModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="py-3.5 flex flex-col gap-3 overflow-y-auto flex-1">
              {/* Camera / Selfie Preview Box */}
              <div className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-primary/95 min-h-[210px] flex items-center justify-center">
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full h-56 object-cover -scale-x-100"
                    />
                    <div className="absolute inset-x-14 inset-y-6 rounded-full border-2 border-dashed border-lime-accent/90 pointer-events-none" />
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-light-primary/85 text-lime-accent px-3 py-0.5 font-label text-label-sm whitespace-nowrap">
                      Align face inside oval &amp; tap Run Scan
                    </span>
                  </>
                ) : capturedPhoto ? (
                  <>
                    <img
                      src={capturedPhoto.dataUrl}
                      alt="Captured face preview"
                      className="w-full h-56 object-cover"
                    />
                    {scanLoading && (
                      <div className="absolute inset-0 bg-light-primary/70 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-white p-4 text-center">
                        <span className="material-symbols-outlined text-headline-lg-mobile text-lime-accent animate-spin" aria-hidden="true">
                          progress_activity
                        </span>
                        <span className="font-title text-title-md">Analyzing your skin with AI...</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setCapturedPhoto(null);
                        setScanResult(null);
                      }}
                      className="absolute top-2 right-2 rounded-full bg-light-surface/90 text-light-on-surface px-2.5 py-1 font-label text-label-sm shadow-sm"
                    >
                      Retake
                    </button>
                  </>
                ) : (
                  <div className="p-5 flex flex-col items-center text-center gap-2.5 text-white">
                    <span className="w-12 h-12 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center">
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        face_retouching_natural
                      </span>
                    </span>
                    <div>
                      <p className="font-title text-title-md text-white">Ready for Live Face Scan</p>
                      <p className="font-body text-body-sm text-white/75">
                        Use your front camera or upload a daylight selfie.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          photo_camera
                        </span>
                        <span>Open Camera</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-full bg-white/15 text-white px-3.5 py-1.5 font-label text-label-sm inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          upload
                        </span>
                        <span>Upload Photo</span>
                      </button>
                    </div>
                  </div>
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

              {/* Quick source switcher when photo/camera is active */}
              {(cameraActive || capturedPhoto) && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="rounded-full bg-light-surface-container-low px-3 py-1 font-label text-label-sm text-light-on-surface"
                  >
                    {cameraActive ? 'Camera Live' : 'Use Camera'}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-full bg-light-surface-container-low px-3 py-1 font-label text-label-sm text-light-on-surface"
                  >
                    Choose Different Photo
                  </button>
                </div>
              )}

              <label className="flex items-start gap-2 font-body text-body-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={scanConsent}
                  onChange={(e) => setScanConsent(e.target.checked)}
                  className="mt-0.5 rounded border-light-outline text-light-tertiary"
                />
                <span>I consent to cosmetic selfie analysis for skin routine suggestions (non-medical).</span>
              </label>

              {scanError && (
                <div className="rounded-lg bg-light-error-container text-light-on-error-container p-3 font-body text-body-sm">
                  {scanError}
                </div>
              )}

              {/* Live AI Analysis & Suggested Products */}
              {scanResult && (
                <div className="flex flex-col gap-3">
                  <div className="rounded-xl bg-light-tertiary-container text-light-on-tertiary-container p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-md">{scanResult.skinType}</span>
                      <span className="rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-0.5 font-label text-label-sm tabular-nums">
                        {scanResult.overallScore}/100
                      </span>
                    </div>
                    <p className="font-body text-body-sm">{scanResult.summary}</p>
                    <div className="grid grid-cols-2 gap-2 pt-1 font-label text-label-sm tabular-nums">
                      <span>Hydration: {scanResult.metrics?.hydration ?? 84}%</span>
                      <span>Clarity: {scanResult.metrics?.clarity ?? 80}%</span>
                      <span>Barrier: {scanResult.metrics?.barrier ?? 85}%</span>
                      <span>Radiance: {scanResult.metrics?.radiance ?? 82}%</span>
                    </div>
                    {scanResult.routineTip && (
                      <p className="font-body text-body-sm pt-1 border-t border-black/10">
                        Tip: {scanResult.routineTip}
                      </p>
                    )}
                  </div>

                  {scanResult.recommendedProducts?.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="font-title text-label-md text-light-on-surface">
                        AI Suggested Products
                      </span>
                      {scanResult.recommendedProducts.map((rec, idx) => {
                        const matched =
                          getProductById(rec.productId) ||
                          products.find((p) =>
                            p.name.toLowerCase().includes(rec.name.toLowerCase().split(' ')[0])
                          ) ||
                          products[idx % products.length];
                        return (
                          <div
                            key={`${rec.productId}-${idx}`}
                            className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-2.5 flex items-center gap-2.5"
                          >
                            <SafeImage
                              src={matched.image}
                              alt={matched.name}
                              className="w-12 h-12 rounded-md bg-white object-contain p-1 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-title text-label-md truncate">{matched.name}</span>
                                <span className="font-label text-label-sm text-light-tertiary shrink-0 tabular-nums">
                                  {rec.matchPercent}% match
                                </span>
                              </div>
                              <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                                {rec.reason}
                              </p>
                              <div className="flex items-center justify-between pt-1">
                                <span className="font-title text-label-md tabular-nums">
                                  ₹{matched.price.toLocaleString('en-IN')}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setScanModalOpen(false);
                                      navigate('product', { productId: matched.id });
                                    }}
                                    className="rounded-full border border-light-outline-variant bg-light-surface px-2.5 py-0.5 font-label text-label-sm"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      addToBag({
                                        name: matched.name,
                                        price: matched.price,
                                        meta: matched.sizeLabel,
                                        image: matched.image,
                                        variantId: matched.defaultVariantId,
                                        productId: matched.id,
                                      })
                                    }
                                    className="rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-0.5 font-label text-label-sm"
                                  >
                                    + Bag
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="flex flex-wrap justify-end gap-2 pt-3 border-t border-light-outline-variant shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setScanModalOpen(false);
                  navigate('face-scan');
                }}
                className="rounded-full bg-light-surface-container-low px-4 py-2 font-label text-label-sm"
              >
                Full Scanner
              </button>
              <button
                type="button"
                disabled={scanLoading}
                onClick={handleRunScan}
                className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm disabled:opacity-60"
              >
                {scanLoading
                  ? 'Analyzing...'
                  : cameraActive
                    ? 'Capture & Scan'
                    : capturedPhoto
                      ? 'Run Scan'
                      : 'Start Face Scan'}
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* 3. Create Social Post / Video Composer Modal */}
      {composerModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/45 flex items-center justify-center p-4"
          onClick={() => setComposerModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Share with LUMEA Community"
            className="w-full max-w-sm rounded-xl bg-light-surface text-light-on-surface p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between pb-3 border-b border-light-outline-variant">
              <div>
                <h2 className="font-title text-title-lg">Share with LUMEA Community</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Tag a product so others can shop your routine.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComposerModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handlePublishPost} className="py-4 flex flex-col gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPostType('photo')}
                  className={`flex-1 rounded-full py-1.5 font-label text-label-sm ${
                    postType === 'photo'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  Photo Post
                </button>
                <button
                  type="button"
                  onClick={() => setPostType('video')}
                  className={`flex-1 rounded-full py-1.5 font-label text-label-sm ${
                    postType === 'video'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  Video Reel
                </button>
              </div>

              <textarea
                rows={3}
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
                placeholder="Share how a LUMEA product worked for your skin or hair..."
                className="w-full rounded-lg border border-light-outline-variant p-2.5 font-body text-body-sm"
              />

              <select
                value={postProductIndex}
                onChange={(e) => setPostProductIndex(Number(e.target.value))}
                className="w-full rounded-lg border border-light-outline-variant p-2 font-body text-body-sm bg-light-surface"
              >
                {products.slice(0, 12).map((p, idx) => (
                  <option key={p.id} value={idx}>
                    Tag: {p.name} (₹{p.price})
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="w-full rounded-full bg-lime-accent text-on-lime-accent py-2.5 font-label text-label-md"
              >
                Publish Post
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/60 flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.creator}
            className="w-full max-w-sm rounded-xl bg-light-primary text-light-on-primary p-4 shadow-2xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SafeImage
                  src={activeStory.avatar}
                  alt={activeStory.creator}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <p className="font-title text-title-md text-white">{activeStory.creator}</p>
                  <p className="font-label text-label-sm text-white/70">{activeStory.handle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close story"
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex gap-1.5">
              {STORIES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveStory(s)}
                  className={`flex-1 h-1 rounded-full transition-colors ${
                    s.id === activeStory.id ? 'bg-lime-accent' : 'bg-white/25'
                  }`}
                  aria-label={`View ${s.shortName} story`}
                />
              ))}
            </div>

            <SafeImage
              src={activeStory.media}
              alt={activeStory.productName}
              className="w-full h-72 rounded-lg object-cover"
            />

            <div className="rounded-lg bg-light-surface text-light-on-surface p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <SafeImage
                  src={activeStory.thumb}
                  alt={activeStory.productName}
                  className="w-11 h-11 rounded-md object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-title text-title-md truncate">{activeStory.productName}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    ★ {activeStory.rating} · ₹{activeStory.price}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToBag({
                    name: activeStory.productName,
                    price: activeStory.price,
                    image: activeStory.thumb,
                  });
                }}
                className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm"
              >
                Add to Bag
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const pid = activeStory.productId;
                setActiveStory(null);
                navigate('product', { productId: pid });
              }}
              className="w-full rounded-full bg-white/15 py-2 font-label text-label-sm text-white hover:bg-white/25"
            >
              View Product Details
            </button>
          </div>
        </div>
      )}

      {/* 5. Product Quick View Modal */}
      {quickProduct && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/45 flex items-center justify-center p-4"
          onClick={() => setQuickViewProductId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={quickProduct.name}
            className="w-full max-w-sm rounded-xl bg-light-surface text-light-on-surface p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between pb-3 border-b border-light-outline-variant">
              <div className="flex items-center gap-3 min-w-0">
                <SafeImage
                  src={quickProduct.image}
                  alt={quickProduct.name}
                  className="w-12 h-12 rounded-md object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-title text-title-lg truncate">{quickProduct.name}</h2>
                  <p className="font-title text-title-md text-light-tertiary tabular-nums">
                    ₹{(quickProduct.sizes[qvSizeIndex] || quickProduct.sizes[0]).price}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickViewProductId(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="py-4 flex flex-col gap-3">
              <p className="font-body text-body-sm text-light-on-surface-variant">{quickProduct.description}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-label text-label-sm">Size:</span>
                {quickProduct.sizes.map((sz, i) => (
                  <button
                    key={sz.label}
                    type="button"
                    onClick={() => setQvSizeIndex(i)}
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      qvSizeIndex === i
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Pincode (e.g. 400001)"
                  className="flex-1 rounded-full border border-light-outline-variant px-3 py-1.5 font-body text-body-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (/^\d{6}$/.test(pincode.trim())) setPincodeChecked(true);
                    else showToast('Enter a valid 6-digit pincode');
                  }}
                  className="rounded-full bg-light-surface-container px-3 py-1.5 font-label text-label-sm"
                >
                  Check
                </button>
              </div>
              {pincodeChecked && (
                <p className="font-body text-body-sm text-light-tertiary">
                  Free delivery in 2–4 business days across India · COD available.
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = quickProduct.id;
                    setQuickViewProductId(null);
                    navigate('product', { productId: id });
                  }}
                  className="rounded-full bg-light-surface-container-low py-2.5 font-label text-label-sm text-light-on-surface"
                >
                  Full Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const sz = quickProduct.sizes[qvSizeIndex] || quickProduct.sizes[0];
                    addToBag({
                      name: quickProduct.name,
                      price: sz.price,
                      meta: `${sz.label} · ${quickProduct.discountBadge}`,
                      image: quickProduct.image,
                      variantId: sz.variantId || quickProduct.defaultVariantId,
                      productId: quickProduct.id,
                    });
                    setQuickViewProductId(null);
                  }}
                  className="rounded-full bg-lime-accent text-on-lime-accent py-2.5 font-label text-label-md"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Info / Privé / Creator Payout Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/45 flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={infoModal.title}
            className="w-full max-w-sm rounded-xl bg-light-surface text-light-on-surface p-5 shadow-xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between pb-2 border-b border-light-outline-variant">
              <div>
                <h2 className="font-title text-title-lg">{infoModal.title}</h2>
                <p className="font-label text-label-sm text-light-tertiary">{infoModal.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">
              {infoModal.body}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="rounded-full bg-light-surface-container-low px-4 py-2 font-label text-label-sm"
              >
                Close
              </button>
              {infoModal.ctaLabel && infoModal.ctaScreen && (
                <button
                  type="button"
                  onClick={() => {
                    const target = infoModal.ctaScreen!;
                    setInfoModal(null);
                    navigate(target);
                  }}
                  className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm"
                >
                  {infoModal.ctaLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. Mobile Studio Directory Modal (Quick access to all 16 LUMEA experiences) */}
      {studioMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setStudioMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="LUMEA Studio Experiences"
            className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface text-light-on-surface p-5 shadow-2xl max-h-[85vh] flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between pb-2 border-b border-light-outline-variant">
              <div>
                <h2 className="font-title text-title-lg">LUMEA Studio</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Switch between Shopping, Social, and AI Skin tools.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStudioMenuOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="grid grid-cols-2 gap-2 overflow-y-auto py-1">
              {ALL_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStudioMenuOpen(false);
                    navigate(item.id);
                  }}
                  className="rounded-lg bg-light-surface-container-low hover:bg-light-surface-container p-2.5 flex items-center gap-2 text-left"
                >
                  <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface truncate">{item.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setStudioMenuOpen(false);
                  setComposerModalOpen(true);
                }}
                className="rounded-full bg-lime-accent text-on-lime-accent py-2 font-label text-label-sm"
              >
                + Share Post
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudioMenuOpen(false);
                  setScanModalOpen(true);
                }}
                className="rounded-full bg-light-primary text-light-on-primary py-2 font-label text-label-sm"
              >
                Quick AI Scan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
