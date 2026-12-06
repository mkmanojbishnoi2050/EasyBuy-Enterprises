import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { IMAGES, Product, REEL_DATA } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { CreatorProfileSheet } from '../components/CreatorProfileSheet';
import { shareOrCopy } from '../utils/share';
import { getCollectionUrlPath, getProductUrlPath } from '../utils/seo';

interface ProductSpecBundle {
  targetLabel: string;
  helpsWith: { icon: string; title: string; sub: string; bg: string; iconTone: string }[];
  loves: string[];
  ingredients: { name: string; badge: string; badgeClass: string; desc: string }[];
  steps: string[];
  timeline: { week: string; text: string; highlight?: boolean }[];
  faqs: { q: string; a: string; open?: boolean }[];
}

export function getProductSpecs(product: Product): ProductSpecBundle {
  const key = `${product.category} ${product.name} ${product.collectionTitle || ''}`.toLowerCase();

  if (key.includes('hair') || key.includes('rosemary') || key.includes('scalp') || key.includes('shampoo')) {
    return {
      targetLabel: 'All Scalp Types',
      helpsWith: [
        { icon: 'spa', title: 'Root Density', sub: 'Supports fuller hair', bg: 'bg-light-tertiary-container', iconTone: 'text-light-tertiary' },
        { icon: 'air', title: 'Scalp Calm', sub: 'Reduces dry flakiness', bg: 'bg-trending-bg', iconTone: 'text-trending-title' },
        { icon: 'water_drop', title: 'Zero Grease', sub: 'Water-light absorption', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
        { icon: 'auto_awesome', title: 'Soft Shine', sub: 'Tames frizz & flyaways', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
      ],
      loves: ['Non-sticky roots', 'Leave-in or pre-wash', 'Silicone-free formula', 'Fresh rosemary aroma'],
      ingredients: [
        { name: '3% Redensyl & Procapil', badge: 'Density', badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container', desc: 'Targets hair follicles to support visibly thicker, fuller-looking roots.' },
        { name: 'Rosemary Leaf Extract', badge: 'Scalp Care', badgeClass: 'bg-trending-bg text-trending-title', desc: 'Refreshes scalp micro-environment and soothes everyday buildup.' },
        { name: 'Biotin & Peptides', badge: 'Strength', badgeClass: 'bg-light-surface-container-low text-light-on-surface', desc: 'Reinforces fragile strands against breakage during combing.' },
      ],
      steps: [
        'Part hair in 4 sections and apply 4–6 drops directly along the scalp.',
        'Massage gently with fingertips for 3–5 minutes using circular pressure.',
        'Leave overnight or at least 2 hours before rinsing with a mild cleanser.',
      ],
      timeline: [
        { week: 'WEEK 1', text: 'Calmer scalp & lighter roots' },
        { week: 'WEEK 3', text: 'Reduced brush shedding' },
        { week: 'WEEK 6', text: 'Fuller-looking hairline baby hairs', highlight: true },
      ],
      faqs: [
        { q: 'Does this weigh down fine or oily Indian hair?', a: 'No. It uses a fast-absorbing aqueous botanical base so you can apply it pre-wash or overnight without greasy pillows.', open: true },
        { q: 'How many times a week should I use it?', a: 'Use 2–3 times weekly on a dry or slightly damp scalp for consistent root nourishment.' },
        { q: 'Is it safe for colour-treated or keratin hair?', a: 'Yes, it is 100% sulfate-free, paraben-free, and gentle on colour-treated strands.' },
      ],
    };
  }

  if (key.includes('tan') || key.includes('ubtan') || key.includes('pack') || key.includes('mask') || key.includes('kojic')) {
    return {
      targetLabel: 'Sun-Exposed Skin',
      helpsWith: [
        { icon: 'wb_sunny', title: 'De-Tan Care', sub: 'Lifts commute tan', bg: 'bg-light-tertiary-container', iconTone: 'text-light-tertiary' },
        { icon: 'blur_on', title: 'Even Tone', sub: 'Softens dull patches', bg: 'bg-trending-bg', iconTone: 'text-trending-title' },
        { icon: 'water_drop', title: 'No Tightness', sub: 'Creamy kaolin base', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
        { icon: 'flare', title: 'Fresh Glow', sub: 'Pre-event instant pep', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
      ],
      loves: ['Does not crack or dry', '10-minute rinse-off', 'No harsh bleach', 'Dermatologist-tested'],
      ingredients: [
        { name: '1% Kojic Dipalmitate', badge: 'Brightens', badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container', desc: 'Gently fades UV-induced dullness and uneven forehead/neck tone.' },
        { name: 'Wild Turmeric & Licorice', badge: 'De-Tan', badgeClass: 'bg-trending-bg text-trending-title', desc: 'Traditional Indian botanical duo that calms sun redness while reviving clarity.' },
        { name: 'Kannauj Rosewater & Kaolin', badge: 'Smooths', badgeClass: 'bg-light-surface-container-low text-light-on-surface', desc: 'Draws out pollution grime while leaving skin supple and soft.' },
      ],
      steps: [
        'Apply an even layer on clean, damp face and neck avoiding eyes.',
        'Relax for 10 minutes as the creamy mask stays comfortable.',
        'Rinse with cool water using gentle circular motions, then follow with serum & SPF.',
      ],
      timeline: [
        { week: 'USE 1', text: 'Immediate clean, dewy glow' },
        { week: 'WEEK 2', text: 'Softer tan lines & brighter cheeks' },
        { week: 'WEEK 4', text: 'Noticeably more even-toned skin', highlight: true },
      ],
      faqs: [
        { q: 'Can I use this if I have dry or sensitive skin?', a: 'Yes. Unlike harsh multani packs, it stays creamy with rosewater and glycerin and never strips your barrier.', open: true },
        { q: 'Can I use it on neck, elbows, or arms?', a: 'Absolutely—it works great on tanned necklines, forearms, and hands too.' },
        { q: 'How often should I apply it?', a: 'Use 2–3 times a week in the evening, and always wear SPF 50 during the day.' },
      ],
    };
  }

  if (key.includes('cream') || key.includes('moistur') || key.includes('saffron') || key.includes('wash') || key.includes('cleanser')) {
    return {
      targetLabel: 'Dry to Combo Skin',
      helpsWith: [
        { icon: 'shield', title: 'Barrier Lock', sub: 'Ceramide & B3 comfort', bg: 'bg-light-tertiary-container', iconTone: 'text-light-tertiary' },
        { icon: 'wb_sunny', title: 'Saffron Glow', sub: 'Revives tired complexion', bg: 'bg-trending-bg', iconTone: 'text-trending-title' },
        { icon: 'water_drop', title: '72h Moisture', sub: 'Cloud-soft velvet finish', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
        { icon: 'nights_stay', title: 'AM & PM Ready', sub: 'No pore-clogging wax', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
      ],
      loves: ['Non-comedogenic', 'Layers cleanly under SPF', 'Humidity-balanced', 'Soothing botanicals'],
      ingredients: [
        { name: 'Kashmiri Saffron Extract', badge: 'Radiance', badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container', desc: 'Antioxidant-rich botanicals that brighten dullness and soothe stress.' },
        { name: 'Ceramide NP + Niacinamide', badge: 'Barrier', badgeClass: 'bg-trending-bg text-trending-title', desc: 'Rebuilds moisture lipids and locks hydration in AC or humid climates.' },
        { name: 'Squalane & Shea Esters', badge: 'Cushions', badgeClass: 'bg-light-surface-container-low text-light-on-surface', desc: 'Nourishes dry flaky patches without heavy grease.' },
      ],
      steps: [
        'Take a pea-sized amount on clean or serum-prepped damp skin.',
        'Warm gently between fingertips and press across cheeks and forehead.',
        'In the morning, wait 60 seconds and seal with SPF 50.',
      ],
      timeline: [
        { week: 'DAY 1', text: 'Overnight bounce & comfort' },
        { week: 'WEEK 2', text: 'Calmer redness & softer texture' },
        { week: 'WEEK 4', text: 'Resilient, luminous skin barrier', highlight: true },
      ],
      faqs: [
        { q: 'Will this feel heavy in humid coastal cities like Mumbai or Chennai?', a: 'No. Our emulsion breaks into water droplets on contact so it absorbs cleanly even in 85% humidity.', open: true },
        { q: 'Can I pair this with active serums like Vitamin C or Retinol?', a: 'Yes! Its ceramide & panthenol base buffers active serums cleanly.' },
        { q: 'What is the delivery time and return policy in India?', a: 'Free shipping across India with 2–4 day delivery and 7-day easy unopened returns.' },
      ],
    };
  }

  return {
    targetLabel: 'All Skin Types',
    helpsWith: [
      { icon: 'wb_sunny', title: 'Brightening', sub: 'Even, radiant tone', bg: 'bg-light-tertiary-container', iconTone: 'text-light-tertiary' },
      { icon: 'blur_on', title: 'Pigmentation', sub: 'Fades dark spots', bg: 'bg-trending-bg', iconTone: 'text-trending-title' },
      { icon: 'water_drop', title: 'Hydration', sub: 'Plump, dewy feel', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
      { icon: 'flare', title: 'Oil & Pores', sub: 'Balances T-zone', bg: 'bg-light-surface-container-low', iconTone: 'text-light-on-surface' },
    ],
    loves: ['Absorbs in 15 sec', 'Zero SPF pilling', 'Humidity-tested', 'Fragrance-free'],
    ingredients: [
      { name: '10% Niacinamide (Vitamin B3)', badge: 'Brightens', badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container', desc: 'Reduces stubborn pigmentation, fades post-acne marks, and strengthens your skin barrier.' },
      { name: '1% Zinc PCA', badge: 'Oil Control', badgeClass: 'bg-trending-bg text-trending-title', desc: 'Regulates excess sebum in humid weather and keeps pores looking refined without drying skin.' },
      { name: 'Multi-Molecular Hyaluronic Acid', badge: 'Hydrates', badgeClass: 'bg-light-surface-container-low text-light-on-surface', desc: 'Draws moisture deep into the skin for bounce and zero-sticky, weightless hydration.' },
      { name: 'Panthenol (Pro-Vitamin B5)', badge: 'Soothes', badgeClass: 'bg-light-surface-container-low text-light-on-surface', desc: 'Calms redness and sensitivity so active niacinamide feels gentle even on reactive skin.' },
    ],
    steps: [
      'Apply 2–3 drops on clean, slightly damp skin AM & PM.',
      'Gently press into cheeks, forehead, and neck for 15 seconds.',
      'Seal with daily moisturizer & SPF 50 in the morning.',
    ],
    timeline: [
      { week: 'WEEK 1', text: 'Calmer T-zone & hydration' },
      { week: 'WEEK 2', text: 'Smoother pore texture' },
      { week: 'WEEK 4', text: 'Visibly brighter spots', highlight: true },
    ],
    faqs: [
      { q: 'Is 10% Niacinamide safe for sensitive or acne-prone skin?', a: 'Yes. It is fragrance-free and paired with 1% Zinc PCA and Hyaluronic Acid to calm redness and balance oil without stinging.', open: true },
      { q: 'Can I layer it with Vitamin C or Sunscreen?', a: 'Yes. Apply 2–3 drops on damp skin, wait 30 seconds for absorption, and follow with your moisturizer and SPF 50 without any pilling.' },
      { q: 'How long does it take to see visible results?', a: 'Oil balance and hydration improve within 7 days, while post-acne marks and uneven tone visibly brighten in 3–4 weeks of daily AM/PM use.' },
      { q: 'What is the delivery time and return policy in India?', a: 'Free shipping across India with 2–4 day delivery. Unopened products are eligible for a 7-day easy return or exchange.' },
    ],
  };
}

export function ProductDetailScreen() {
  const {
    selectedProductId,
    products,
    getProductById,
    ensureProductLoaded,
    collections,
    setSelectedShopCollectionId,
    bagCount,
    setBagModalOpen,
    addToBag,
    navigate,
    openReel,
    getReviewsForProduct,
    addProductReview,
    posts,
    followedCreators,
    toggleFollowCreatorByHandle,
    toggleLikePost,
    toggleFollowCreator,
    toggleBookmarkPost,
    addCommentToPost,
    showToast,
  } = useApp();

  const [loadedProduct, setLoadedProduct] = useState(() => getProductById(selectedProductId) || products[0]);
  const product = getProductById(selectedProductId) || loadedProduct || products[0];

  const activeCollection = useMemo(
    () =>
      collections.find((c) => c.id === product?.collectionId || c.title === product?.collectionTitle),
    [collections, product?.collectionId, product?.collectionTitle]
  );

  const galleryImages = product.gallery.length > 0 ? product.gallery : [product.image];
  const [activeSlide, setActiveSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHoveringGallery, setIsHoveringGallery] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('Free delivery by Thursday · Cash on Delivery available');
  const [reviewInput, setReviewInput] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentsSheetOpen, setCommentsSheetOpen] = useState(false);
  const [creatorProfileHandle, setCreatorProfileHandle] = useState<string | null>(null);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const commentInputRef = useRef<HTMLInputElement>(null);
  const touchStartX = useRef<number | null>(null);

  const specs = useMemo(() => getProductSpecs(product), [product]);
  const productReviews = useMemo(() => getReviewsForProduct(product.id), [getReviewsForProduct, product.id]);
  const relatedReels = useMemo(() => {
    const key = product.name.toLowerCase();
    const matched = REEL_DATA.filter((r) => r.prodKeywords.some((kw) => key.includes(kw)));
    return matched.length > 0 ? matched : REEL_DATA.slice(0, 3);
  }, [product.name]);

  useEffect(() => {
    let active = true;
    ensureProductLoaded(selectedProductId).then((prod) => {
      if (active && prod) {
        setLoadedProduct(prod);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedProductId, ensureProductLoaded]);

  useEffect(() => {
    setActiveSlide(0);
    setSelectedSizeIdx(0);
    setLightboxOpen(false);
  }, [product.id]);

  const safeSlideIdx = Math.min(activeSlide, Math.max(0, galleryImages.length - 1));
  const selectedThumb = galleryImages[safeSlideIdx] || product.image;

  const goToPrevSlide = useCallback(() => {
    setIsAutoPlaying(false);
    setActiveSlide((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length]);

  const goToNextSlide = useCallback(() => {
    setIsAutoPlaying(false);
    setActiveSlide((prev) => (prev + 1) % galleryImages.length);
  }, [galleryImages.length]);

  useEffect(() => {
    if (!isAutoPlaying || isHoveringGallery || lightboxOpen || galleryImages.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % galleryImages.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isAutoPlaying, isHoveringGallery, lightboxOpen, galleryImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goToPrevSlide();
      if (e.key === 'ArrowRight') goToNextSlide();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, goToPrevSlide, goToNextSlide]);

  const activeSize = product.sizes[selectedSizeIdx] || product.sizes[0];
  const companionProduct = products.find((p) => p.id !== product.id) || products[0];
  const featuredPost = posts[0];

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setPincodeMsg(`Express delivery to ${pincode.trim()} in 2–3 days · COD & UPI available`);
    } else {
      setPincodeMsg('Please enter a valid 6-digit Indian pincode.');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewInput.trim()) return;
    addProductReview(product.id, reviewInput);
    setReviewInput('');
  };

  const handleShareProduct = async () => {
    const url = `${window.location.origin}${getProductUrlPath(product)}`;
    const outcome = await shareOrCopy({
      title: `${product.name} · LUMEA`,
      text: `Check out ${product.name} (₹${activeSize.price}) on LUMEA`,
      url,
    });
    if (outcome === 'shared') showToast('Shared product link!');
    else if (outcome === 'copied') showToast('Product link copied to clipboard!');
    else showToast('Could not copy share link');
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('shop')}
          aria-label="Back to Shop"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <span className="font-title text-title-md text-light-on-surface truncate flex-1 text-center">{product.name}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleShareProduct}
            aria-label="Share product"
            className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              share
            </span>
          </button>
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
        </div>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-6">
        {/* Crawl-Friendly Breadcrumb Trail */}
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 font-label text-label-sm text-light-on-surface-variant">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('home');
            }}
            className="hover:text-light-on-surface hover:underline"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              setSelectedShopCollectionId(null);
              navigate('shop');
            }}
            className="hover:text-light-on-surface hover:underline"
          >
            Shop
          </a>
          {product.collectionTitle && (
            <>
              <span aria-hidden="true">/</span>
              <a
                href={activeCollection ? getCollectionUrlPath(activeCollection.handle) : '/shop'}
                onClick={(e) => {
                  e.preventDefault();
                  if (activeCollection) setSelectedShopCollectionId(activeCollection.id);
                  navigate('shop');
                }}
                className="hover:text-light-on-surface hover:underline truncate max-w-[140px]"
              >
                {product.collectionTitle}
              </a>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-light-on-surface truncate max-w-[180px]">
            {product.name}
          </span>
        </nav>

        {/* Enhanced Product Gallery & Slideshow */}
        <section
          aria-label="Product gallery slideshow"
          className="flex flex-col gap-3"
          onMouseEnter={() => setIsHoveringGallery(true)}
          onMouseLeave={() => setIsHoveringGallery(false)}
        >
          <div
            className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low aspect-[4/3] sm:aspect-[16/11] flex items-center justify-center group select-none"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || galleryImages.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              if (delta > 40) goToPrevSlide();
              else if (delta < -40) goToNextSlide();
              touchStartX.current = null;
            }}
          >
            <SafeImage
              key={selectedThumb}
              src={selectedThumb}
              alt={`${product.name} — view ${safeSlideIdx + 1} of ${galleryImages.length}`}
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03] cursor-zoom-in"
            />

            <span className="absolute top-3 left-3 rounded-full bg-light-primary text-light-on-primary px-2.5 py-1 font-label text-label-sm shadow-sm">
              {product.discountBadge}
            </span>
            <span className="absolute top-3 right-3 rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-1 font-label text-label-sm shadow-sm">
              {product.tagLabel}
            </span>

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevSlide();
                  }}
                  aria-label="Previous product image"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-light-surface/90 backdrop-blur text-light-on-surface border border-light-outline-variant shadow-sm flex items-center justify-center hover:bg-light-surface transition-opacity"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNextSlide();
                  }}
                  aria-label="Next product image"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-light-surface/90 backdrop-blur text-light-on-surface border border-light-outline-variant shadow-sm flex items-center justify-center hover:bg-light-surface transition-opacity"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </>
            )}

            {/* Slideshow Controls & Preview Trigger */}
            <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2 pointer-events-none">
              <div className="flex items-center gap-1.5 rounded-full bg-light-primary/80 backdrop-blur text-light-on-primary px-2.5 py-1 pointer-events-auto">
                {galleryImages.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAutoPlaying((v) => !v);
                    }}
                    aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
                    className="flex items-center justify-center hover:text-lime-accent"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {isAutoPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                )}
                <span className="font-label text-label-sm tabular-nums">
                  {safeSlideIdx + 1} / {galleryImages.length}
                </span>
              </div>

              {galleryImages.length > 1 && (
                <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-light-surface/85 backdrop-blur px-2.5 py-1.5 pointer-events-auto border border-light-outline-variant">
                  {galleryImages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsAutoPlaying(false);
                        setActiveSlide(idx);
                      }}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        safeSlideIdx === idx ? 'w-4 bg-light-primary' : 'w-1.5 bg-light-outline-variant hover:bg-light-on-surface-variant'
                      }`}
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label="Open full-size image preview"
                className="w-8 h-8 rounded-full bg-light-surface/90 backdrop-blur text-light-on-surface border border-light-outline-variant shadow-sm flex items-center justify-center pointer-events-auto hover:bg-light-surface"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  zoom_in
                </span>
              </button>
            </div>
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              {galleryImages.map((imgUrl, idx) => {
                const active = safeSlideIdx === idx;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setActiveSlide(idx);
                    }}
                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-light-surface-container-low p-1 border-2 transition-all ${
                      active
                        ? 'border-light-primary ring-2 ring-lime-accent/70 shadow-sm opacity-100'
                        : 'border-light-outline-variant opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain rounded-sm"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Title, Rating, Price & Size / Variant */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-tertiary truncate">{product.subtitle}</span>
            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
              ★ {product.rating} · {product.reviewsCount} reviews
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">{product.name}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{product.description}</p>

          <div className="flex items-baseline gap-2.5 tabular-nums pt-1">
            <span className="font-headline text-headline-lg-mobile text-light-on-surface">
              ₹{activeSize.price.toLocaleString('en-IN')}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant line-through">
              ₹{activeSize.mrp.toLocaleString('en-IN')}
            </span>
            <span className="rounded-full bg-light-tertiary-container text-light-on-tertiary-container px-2.5 py-0.5 font-label text-label-sm">
              Inclusive of all taxes
            </span>
          </div>

          {/* Size / Variant Selector */}
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="font-label text-label-md text-light-on-surface">Select Option</span>
            <div className="grid grid-cols-2 gap-2">
              {product.sizes.map((sz, idx) => {
                const active = selectedSizeIdx === idx;
                return (
                  <button
                    key={`${sz.label}-${idx}`}
                    type="button"
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`rounded-lg py-2.5 px-3 flex items-center justify-between font-label text-label-md tabular-nums ${
                      active
                        ? 'border-2 border-light-primary bg-light-surface-container-low text-light-on-surface'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface-variant'
                    }`}
                  >
                    <span className="truncate">{sz.label}</span>
                    <span>₹{sz.price.toLocaleString('en-IN')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                addToBag({
                  name: product.name,
                  price: activeSize.price,
                  meta: `${activeSize.label} · ${product.discountBadge}`,
                  image: product.image,
                  variantId: activeSize.variantId || product.defaultVariantId,
                  productId: product.id,
                })
              }
              className="rounded-full bg-lime-accent text-on-lime-accent py-3 px-4 font-label text-label-lg flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span>Add to Bag</span>
            </button>
            <button
              type="button"
              onClick={() => {
                addToBag({
                  name: product.name,
                  price: activeSize.price,
                  meta: `${activeSize.label} · ${product.discountBadge}`,
                  image: product.image,
                  variantId: activeSize.variantId || product.defaultVariantId,
                  productId: product.id,
                });
                navigate('checkout');
              }}
              className="rounded-full bg-light-primary text-light-on-primary py-3 px-4 font-label text-label-lg"
            >
              Buy Now
            </button>
          </div>

          {/* Pincode Delivery & COD Checker */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3 flex flex-col gap-2">
            <form onSubmit={handlePincodeSubmit} className="flex items-center gap-2">
              <span className="material-symbols-outlined text-title-md text-light-tertiary" aria-hidden="true">
                local_shipping
              </span>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode (e.g. 400001)"
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm tabular-nums"
              />
              <button
                type="submit"
                className="rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-label-sm"
              >
                Check
              </button>
            </form>
            <p className="font-body text-body-sm text-light-tertiary">{pincodeMsg}</p>
          </div>
        </section>

        {/* Helps With */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Helps With</h2>
            <span className="font-label text-label-sm text-light-tertiary">{specs.targetLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {specs.helpsWith.map((item) => (
              <div key={item.title} className={`rounded-lg ${item.bg} border border-light-outline-variant p-3 flex items-center gap-2.5`}>
                <span className={`material-symbols-outlined text-title-lg ${item.iconTone}`} aria-hidden="true">
                  {item.icon}
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface">{item.title}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{item.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Why Your Skin Loves This */}
        <section className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-2.5">
          <h2 className="font-title text-title-lg text-light-on-surface">Why Your Skin Loves This</h2>
          <div className="grid grid-cols-2 gap-2 font-body text-body-sm text-light-on-surface">
            {specs.loves.map((feat) => (
              <div key={feat} className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-body-md text-light-tertiary" aria-hidden="true">
                  check_circle
                </span>
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Key Ingredients & What They Do */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Ingredients &amp; What They Do</h2>
            <button
              type="button"
              onClick={() => navigate('lab-safety')}
              className="font-label text-label-sm text-trending-title hover:underline"
            >
              Lab COA →
            </button>
          </div>
          <div className="flex flex-col gap-2.5">
            {specs.ingredients.map((ing) => (
              <div key={ing.name} className="rounded-md bg-light-surface p-3 border border-light-outline-variant flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-light-on-surface">{ing.name}</span>
                  <span className={`rounded-full px-2 py-0.5 font-label text-label-sm ${ing.badgeClass}`}>
                    {ing.badge}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">{ing.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How to Use */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-lg text-light-on-surface">How to Use (AM &amp; PM)</h2>
          <div className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
            {specs.steps.map((stepText, idx) => (
              <p key={stepText}>
                <span className="font-title text-light-on-surface">Step {idx + 1}:</span> {stepText}
              </p>
            ))}
          </div>
        </section>

        {/* What to Expect Timeline */}
        <section className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">What to Expect</h2>
            <span className="font-label text-label-sm text-light-tertiary">Cosmetic Guide</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {specs.timeline.map((t) => (
              <div
                key={t.week}
                className={`rounded-md p-2.5 flex flex-col gap-0.5 ${
                  t.highlight ? 'bg-light-tertiary-container' : 'bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-label-sm text-light-tertiary">{t.week}</span>
                <p
                  className={`font-body text-body-sm ${
                    t.highlight ? 'text-light-on-tertiary-container' : 'text-light-on-surface'
                  }`}
                >
                  {t.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Complete the Duo Cross-Sell */}
        {companionProduct && (
          <section className="rounded-lg bg-trending-bg p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={companionProduct.image}
                alt={companionProduct.name}
                className="w-14 h-14 rounded-md object-cover shrink-0"
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-label text-label-sm text-trending-title">COMPLETE THE DUO</span>
                <p className="font-title text-title-md text-light-on-surface truncate">{companionProduct.name}</p>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  ₹{companionProduct.price.toLocaleString('en-IN')} · Pair with your routine
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                addToBag({
                  name: companionProduct.name,
                  price: companionProduct.price,
                  meta: companionProduct.sizeLabel,
                  image: companionProduct.image,
                  variantId: companionProduct.defaultVariantId,
                  productId: companionProduct.id,
                })
              }
              className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-3.5 py-2 font-label text-label-sm"
            >
              Add
            </button>
          </section>
        )}

        {/* Verified Reviews & Q&A */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Reviews &amp; Q&amp;A</h2>
            <span className="font-label text-label-sm text-light-tertiary tabular-nums">96% Recommend</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {productReviews.map((rev) => (
              <article key={rev.id} className="rounded-lg bg-light-surface border border-light-outline-variant p-3.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-title text-title-md text-light-on-surface">{rev.author}</span>
                    {rev.verified && (
                      <span
                        className="material-symbols-outlined text-body-md text-verified-blue"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                    )}
                  </div>
                  <span className="font-label text-label-sm text-light-tertiary tabular-nums">{rev.stars}</span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">{rev.text}</p>
              </article>
            ))}
          </div>

          <form onSubmit={handleReviewSubmit} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              required
              value={reviewInput}
              onChange={(e) => setReviewInput(e.target.value)}
              placeholder="Ask a question or write a review..."
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm"
            >
              Post
            </button>
          </form>
        </section>

        {/* Product-Related Reels */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Reels Featuring This Product</h2>
            <button
              type="button"
              onClick={() => navigate('reels')}
              className="font-label text-label-md text-light-on-surface-variant"
            >
              All Reels
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {relatedReels.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => openReel(r.id)}
                className="shrink-0 w-40 rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden text-left"
              >
                <div className="relative h-48">
                  <SafeImage src={r.poster} alt={r.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-light-primary/80 text-light-on-primary px-2 py-0.5 font-label text-label-sm tabular-nums">
                    0:{String(r.durationSec).padStart(2, '0')}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-md">
                      <span
                        className="material-symbols-outlined text-title-lg"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </span>
                  </span>
                </div>
                <div className="p-2.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">@{r.handle}</span>
                  <p className="font-title text-title-md text-light-on-surface line-clamp-2">{r.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Product-Related Community Post */}
        {featuredPost && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Community Posts</h2>
              <button
                type="button"
                onClick={() => navigate('community')}
                className="font-label text-label-md text-light-on-surface-variant"
              >
                See Feed
              </button>
            </div>
            <article className="rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden flex flex-col">
              <header className="p-3.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCreatorProfileHandle(featuredPost.handle)}
                  className="flex items-center gap-2.5 text-left group"
                >
                  <SafeImage
                    src={featuredPost.avatar}
                    alt={featuredPost.creatorName}
                    className="w-9 h-9 rounded-full object-cover border border-lime-accent"
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-title text-title-md text-light-on-surface group-hover:underline">
                        {featuredPost.creatorName}
                      </span>
                      <span
                        className="material-symbols-outlined text-body-md text-verified-blue"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Mumbai · Used for 3 weeks</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFollowCreator(featuredPost.id)}
                  className={`rounded-full px-3 py-1 font-label text-label-sm ${
                    featuredPost.following || followedCreators.includes(featuredPost.handle)
                      ? 'bg-lime-accent text-on-lime-accent'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  {featuredPost.following || followedCreators.includes(featuredPost.handle) ? 'Following' : 'Follow'}
                </button>
              </header>
              {featuredPost.image && (
                <SafeImage src={featuredPost.image} alt={featuredPost.creatorName} className="w-full h-52 object-cover" />
              )}
              <div className="p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => toggleLikePost(featuredPost.id)}
                      className={`inline-flex items-center gap-1 font-label text-label-sm tabular-nums ${
                        featuredPost.liked ? 'text-light-error' : 'text-light-on-surface'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-title-lg"
                        style={featuredPost.liked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span>{featuredPost.likes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCommentsSheetOpen(true)}
                      aria-label="Open comments"
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface tabular-nums"
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        chat_bubble_outline
                      </span>
                      <span>{featuredPost.commentsCount}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmarkPost(featuredPost.id)}
                    aria-label="Save post"
                    className={featuredPost.bookmarked ? 'text-light-tertiary' : 'text-light-on-surface-variant'}
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {featuredPost.bookmarked ? 'bookmark' : 'bookmark_border'}
                    </span>
                  </button>
                </div>
                <p className="font-body text-body-sm text-light-on-surface">
                  <span className="font-title">{featuredPost.handle}</span> {featuredPost.caption}
                </p>

                {/* Instagram-style inline comment preview & trigger */}
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => setCommentsSheetOpen(true)}
                    className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    View all {featuredPost.commentsCount} comments
                  </button>
                  {featuredPost.comments.slice(0, 2).map((c) => (
                    <div key={c.id} className="flex items-start justify-between gap-2 font-body text-body-sm">
                      <p className="text-light-on-surface">
                        <span className="font-title">{c.author}</span> {c.text}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setLikedComments((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                        }
                        aria-label="Like comment"
                        className={`shrink-0 pt-0.5 ${
                          likedComments[c.id] ? 'text-light-error' : 'text-light-on-surface-variant'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-body-sm"
                          style={likedComments[c.id] ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!commentText.trim()) return;
                    addCommentToPost(featuredPost.id, commentText);
                    setCommentText('');
                  }}
                  className="flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-body text-body-sm"
                  />
                  <button type="submit" className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm">
                    Post
                  </button>
                </form>
              </div>
            </article>
          </section>
        )}

        {/* FAQs */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">FAQs</h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">{specs.faqs.length} Questions</span>
          </div>
          <div className="flex flex-col gap-2">
            {specs.faqs.map((item) => (
              <details
                key={item.q}
                open={item.open}
                className="group rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3.5"
              >
                <summary className="flex items-center justify-between gap-2 cursor-pointer list-none font-title text-title-md text-light-on-surface">
                  <span>{item.q}</span>
                  <span
                    className="material-symbols-outlined text-title-md text-light-on-surface-variant transition-transform duration-state-change group-open:rotate-180"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <p className="pt-2 font-body text-body-sm text-light-on-surface-variant text-pretty">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Sticky Add-to-Bag Bar */}
        <div className="sticky bottom-16 lg:bottom-2 z-30 -mx-4 px-4 py-2.5 bg-light-surface border-t border-light-outline-variant flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="font-body text-body-sm text-light-on-surface-variant truncate">{product.name}</span>
            <span className="font-title text-title-lg text-light-on-surface tabular-nums">
              ₹{activeSize.price.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                addToBag({
                  name: product.name,
                  price: activeSize.price,
                  meta: `${activeSize.label} · ${product.discountBadge}`,
                  image: product.image,
                  variantId: activeSize.variantId || product.defaultVariantId,
                  productId: product.id,
                })
              }
              className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2.5 font-label text-label-md"
            >
              Add to Bag
            </button>
            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="rounded-full bg-light-primary text-light-on-primary px-4 py-2.5 font-label text-label-md"
            >
              Checkout
            </button>
          </div>
        </div>
      </main>

      {/* Fullscreen Image Preview & Slideshow Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image preview`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-light-primary/95 backdrop-blur-sm text-light-on-primary flex flex-col justify-between p-4"
        >
          <header className="flex items-center justify-between gap-3" onClick={(e) => e.stopPropagation()}>
            <div className="min-w-0">
              <p className="font-title text-title-md truncate text-white">{product.name}</p>
              <p className="font-label text-label-sm text-white/70 tabular-nums">
                Image {safeSlideIdx + 1} of {galleryImages.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close image preview"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          <div
            className="relative flex-1 flex items-center justify-center my-3 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || galleryImages.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              if (delta > 40) goToPrevSlide();
              else if (delta < -40) goToNextSlide();
              touchStartX.current = null;
            }}
          >
            <div className="rounded-xl bg-light-surface p-3 max-w-2xl w-full max-h-[70vh] flex items-center justify-center shadow-2xl">
              <SafeImage
                key={`lb-${selectedThumb}`}
                src={selectedThumb}
                alt={`${product.name} enlarged view ${safeSlideIdx + 1}`}
                className="w-full max-h-[64vh] object-contain"
              />
            </div>

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrevSlide}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface text-light-on-surface shadow-lg flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={goToNextSlide}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface text-light-on-surface shadow-lg flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div
              className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`lb-${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`shrink-0 w-14 h-14 rounded-lg bg-light-surface p-1 border-2 transition-all ${
                    safeSlideIdx === idx ? 'border-lime-accent scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${product.name} preview ${idx + 1}`}
                    className="w-full h-full object-contain rounded-sm"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Instagram-Style Comments Bottom Sheet */}
      {commentsSheetOpen && featuredPost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Post comments"
          onClick={() => setCommentsSheetOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-light-surface text-light-on-surface border border-light-outline-variant shadow-2xl flex flex-col max-h-[82vh]"
          >
            {/* Drag Handle & Header */}
            <div className="pt-2.5 pb-3 px-4 border-b border-light-outline-variant flex flex-col gap-2">
              <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto" />
              <div className="flex items-center justify-between">
                <span className="w-8" />
                <div className="flex items-center gap-1.5">
                  <h3 className="font-title text-title-md text-light-on-surface">Comments</h3>
                  <span className="rounded-full bg-light-surface-container-low px-2 py-0.5 font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    {featuredPost.commentsCount}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCommentsSheetOpen(false)}
                  aria-label="Close comments"
                  className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            {/* Scrollable Instagram Thread */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
              {/* Pinned Post Caption */}
              <div className="flex items-start gap-2.5 pb-3 border-b border-light-outline-variant/70">
                <SafeImage
                  src={featuredPost.avatar}
                  alt={featuredPost.creatorName}
                  className="w-8 h-8 rounded-full object-cover border border-lime-accent shrink-0 mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-body text-body-sm text-light-on-surface leading-snug">
                    <span className="font-title mr-1">{featuredPost.handle}</span>
                    {featuredPost.verified && (
                      <span
                        className="material-symbols-outlined text-body-sm text-verified-blue align-middle mr-1"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        verified
                      </span>
                    )}
                    {featuredPost.caption}
                  </p>
                  <span className="font-label text-label-sm text-light-on-surface-variant mt-1 block">
                    2h · Author
                  </span>
                </div>
              </div>

              {/* Comments List */}
              {featuredPost.comments.map((c, idx) => {
                const isLiked = Boolean(likedComments[c.id]);
                const baseLikes = idx === 0 ? 12 : idx === 1 ? 8 : 1;
                const avatarSrc =
                  c.author.includes('ananya')
                    ? IMAGES.heroGlow
                    : c.author.includes('kavya')
                      ? IMAGES.niacinamideSerum
                      : c.author.includes('meera')
                        ? IMAGES.aiScanPreview
                        : c.author.includes('riya')
                          ? IMAGES.saffronCream
                          : IMAGES.journalRoutine;
                return (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <SafeImage
                      src={avatarSrc}
                      alt={c.author}
                      className="w-8 h-8 rounded-full object-cover border border-light-outline-variant shrink-0 mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-title text-label-md text-light-on-surface">{c.author}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {idx === 0 ? '1h' : idx === 1 ? '42m' : 'Just now'}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface leading-snug mt-0.5">
                        {c.text}
                      </p>
                      <div className="flex items-center gap-3 mt-1 font-label text-label-sm text-light-on-surface-variant">
                        <button
                          type="button"
                          onClick={() => {
                            setCommentText(`@${c.author.split(' ')[0]} `);
                            commentInputRef.current?.focus();
                          }}
                          className="hover:text-light-on-surface"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLikedComments((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                      }
                      aria-label="Like comment"
                      className={`shrink-0 flex flex-col items-center gap-0.5 pt-1 ${
                        isLiked ? 'text-light-error' : 'text-light-on-surface-variant'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={isLiked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span className="font-label text-[10px] tabular-nums">
                        {baseLikes + (isLiked ? 1 : 0)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Quick Emoji Reaction Bar + Instagram Composer */}
            <div className="border-t border-light-outline-variant p-3 flex flex-col gap-2 bg-light-surface rounded-b-2xl">
              <div className="flex items-center justify-around text-title-md">
                {['❤️', '🙌', '🔥', '😍', '👏', '✨'].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setCommentText((prev) => `${prev}${emoji}`);
                      commentInputRef.current?.focus();
                    }}
                    className="hover:scale-125 transition-transform px-1.5 py-0.5"
                    aria-label={`Insert ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentText.trim()) return;
                  addCommentToPost(featuredPost.id, commentText);
                  setCommentText('');
                }}
                className="flex items-center gap-2"
              >
                <SafeImage
                  src={IMAGES.heroGlow}
                  alt="You"
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-light-outline-variant"
                />
                <input
                  ref={commentInputRef}
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={`Add a comment for ${featuredPost.handle}...`}
                  className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-sm text-light-on-surface"
                />
                <button
                  type="submit"
                  className={`rounded-full px-3.5 py-2 font-label text-label-sm transition-colors ${
                    commentText.trim()
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Creator Profile Bottom Sheet */}
      <CreatorProfileSheet
        handle={creatorProfileHandle}
        isFollowing={
          creatorProfileHandle ? followedCreators.includes(creatorProfileHandle.replace(/^@/, '')) : false
        }
        onToggleFollow={(h) => toggleFollowCreatorByHandle(h)}
        onClose={() => setCreatorProfileHandle(null)}
        reels={REEL_DATA.filter((r) =>
          creatorProfileHandle
            ? r.handle.toLowerCase().includes(creatorProfileHandle.split('.')[0].toLowerCase())
            : false
        ).map((r) => ({
          id: r.id,
          poster: r.poster,
          title: r.title,
          viewsLabel: r.viewsLabel,
        }))}
        onSelectReel={(rid) => {
          setCreatorProfileHandle(null);
          openReel(rid);
        }}
      />
    </div>
  );
}
