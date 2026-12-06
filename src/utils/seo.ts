import { IMAGES, PolicySlug, Product, REEL_DATA, ScreenId } from '../data/lumeaData';

export const BRAND_NAME = 'LUMEA';
export const BRAND_TAGLINE = 'Social Skincare & Beauty Store India';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function getProductSlug(product: Pick<Product, 'id' | 'handle' | 'name'>): string {
  if (product.handle && !product.handle.startsWith('prod_')) {
    const clean = slugify(product.handle);
    if (clean) return clean;
  }
  if (product.id && !product.id.startsWith('prod_')) {
    const clean = slugify(product.id);
    if (clean) return clean;
  }
  return slugify(product.name) || encodeURIComponent(product.id);
}

export function getProductUrlPath(product: Pick<Product, 'id' | 'handle' | 'name'>): string {
  return `/products/${getProductSlug(product)}`;
}

export function getCollectionUrlPath(handle: string): string {
  return `/collections/${slugify(handle) || encodeURIComponent(handle)}`;
}

export function getReelUrlPath(reelId: string): string {
  return `/reels/${encodeURIComponent(reelId)}`;
}

export function getPolicyUrlPath(slug: PolicySlug): string {
  return `/policies/${slug}`;
}

const SCREEN_TO_PATH: Record<ScreenId, string> = {
  home: '/',
  shop: '/shop',
  categories: '/collections/all',
  category: '/collections/all',
  discover: '/discover',
  product: '/shop',
  'face-scan': '/face-scan',
  'skin-passport': '/skin-passport',
  community: '/community',
  reels: '/reels',
  checkout: '/checkout',
  profile: '/profile',
  'bundle-builder': '/bundle-builder',
  'barcode-recycle': '/barcode-recycle',
  'derm-consult': '/derm-consult',
  'lab-safety': '/lab-safety',
  'live-drops': '/live-drops',
  'skin-diary': '/skin-diary',
  policy: '/policies/shipping',
};

const PATH_TO_SCREEN: Record<string, ScreenId> = {
  '/': 'home',
  '/shop': 'shop',
  '/categories': 'categories',
  '/collections': 'categories',
  '/collections/all': 'categories',
  '/discover': 'discover',
  '/face-scan': 'face-scan',
  '/skin-passport': 'skin-passport',
  '/community': 'community',
  '/reels': 'reels',
  '/checkout': 'checkout',
  '/profile': 'profile',
  '/bundle-builder': 'bundle-builder',
  '/barcode-recycle': 'barcode-recycle',
  '/derm-consult': 'derm-consult',
  '/lab-safety': 'lab-safety',
  '/live-drops': 'live-drops',
  '/skin-diary': 'skin-diary',
};

const VALID_POLICY_SLUGS = new Set<PolicySlug>([
  'shipping',
  'returns',
  'privacy',
  'terms',
  'contact',
]);

export function getScreenPath(
  screen: ScreenId,
  opts?: {
    product?: Pick<Product, 'id' | 'handle' | 'name'>;
    collectionHandle?: string | null;
    reelId?: string;
    policySlug?: PolicySlug;
  }
): string {
  if (screen === 'product' && opts?.product) {
    return getProductUrlPath(opts.product);
  }
  if ((screen === 'category' || screen === 'shop') && opts?.collectionHandle) {
    return getCollectionUrlPath(opts.collectionHandle);
  }
  if (screen === 'reels' && opts?.reelId) {
    return getReelUrlPath(opts.reelId);
  }
  if (screen === 'policy') {
    return getPolicyUrlPath(opts?.policySlug || 'shipping');
  }
  return SCREEN_TO_PATH[screen] || '/';
}

export interface ParsedAppRoute {
  screen: ScreenId;
  productSlugOrId?: string;
  collectionHandle?: string;
  reelId?: string;
  policySlug?: PolicySlug;
  searchQuery?: string;
  variantId?: string;
}

export function parseAppRoute(pathname: string, search = ''): ParsedAppRoute {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);

  // Support legacy query parameters seamlessly
  const legacyReel = params.get('reel');
  const legacyProduct = params.get('product');
  const legacyPolicy = params.get('policy') as PolicySlug | null;
  const legacyScreen = params.get('screen') as ScreenId | null;
  const searchQuery = params.get('q') || undefined;
  const variantId = params.get('variant') || undefined;

  if (legacyReel) {
    const found = REEL_DATA.find((r) => r.id === legacyReel);
    if (found) return { screen: 'reels', reelId: found.id };
  }
  if (legacyProduct) {
    return { screen: 'product', productSlugOrId: legacyProduct, variantId };
  }
  if (legacyPolicy && VALID_POLICY_SLUGS.has(legacyPolicy)) {
    return { screen: 'policy', policySlug: legacyPolicy };
  }
  if (legacyScreen && SCREEN_TO_PATH[legacyScreen]) {
    return { screen: legacyScreen };
  }

  // Clean semantic paths
  if (cleanPath.startsWith('/products/')) {
    const slug = decodeURIComponent(cleanPath.slice('/products/'.length)).split('/')[0];
    if (slug) {
      return { screen: 'product', productSlugOrId: slug, variantId };
    }
  }
  if (cleanPath.startsWith('/collections/')) {
    const handle = decodeURIComponent(cleanPath.slice('/collections/'.length)).split('/')[0];
    if (!handle || handle.toLowerCase() === 'all') {
      return { screen: 'categories', searchQuery };
    }
    return { screen: 'category', collectionHandle: handle, searchQuery };
  }
  if (cleanPath.startsWith('/reels/')) {
    const reelId = decodeURIComponent(cleanPath.slice('/reels/'.length)).split('/')[0];
    const found = REEL_DATA.find((r) => r.id === reelId);
    return { screen: 'reels', reelId: found?.id || REEL_DATA[0].id };
  }
  if (cleanPath.startsWith('/policies/')) {
    const slug = decodeURIComponent(cleanPath.slice('/policies/'.length)).split('/')[0] as PolicySlug;
    if (VALID_POLICY_SLUGS.has(slug)) {
      return { screen: 'policy', policySlug: slug };
    }
    return { screen: 'policy', policySlug: 'shipping' };
  }

  const mappedScreen = PATH_TO_SCREEN[cleanPath];
  if (mappedScreen) {
    return { screen: mappedScreen, searchQuery };
  }

  return { screen: 'home' };
}

export function getGoogleProductCategory(product: {
  category?: string;
  name?: string;
  collectionTitle?: string;
}): { id: string; path: string } {
  const key = `${product.category || ''} ${product.name || ''} ${product.collectionTitle || ''}`.toLowerCase();
  if (key.includes('hair') || key.includes('rosemary') || key.includes('scalp') || key.includes('shampoo')) {
    return {
      id: '486',
      path: 'Health & Beauty > Personal Care > Hair Care',
    };
  }
  if (key.includes('body') || key.includes('wash') && key.includes('body')) {
    return {
      id: '567',
      path: 'Health & Beauty > Personal Care > Cosmetics > Bath & Body',
    };
  }
  return {
    id: '473',
    path: 'Health & Beauty > Personal Care > Cosmetics > Skin Care',
  };
}

export function parseNumericCount(raw: string | number | undefined): number {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return Math.max(1, Math.round(raw));
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  const parsed = Number(digits);
  return parsed > 0 ? parsed : 120;
}

export function buildOrganizationJsonLd(origin: string) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND_NAME,
      url: origin,
      logo: IMAGES.heroGlow,
      email: 'care@lumea.in',
      description:
        'LUMEA is an Indian social skincare and beauty brand offering dermatologist-tested serums, creams, hair density elixirs, AI cosmetic skin guidance, and shoppable routines.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Lower Parel',
        addressLocality: 'Mumbai',
        addressRegion: 'MH',
        postalCode: '400013',
        addressCountry: 'IN',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: 'care@lumea.in',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi'],
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 7,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: `${BRAND_NAME} — Social Skincare & Beauty Shop`,
      url: origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/shop?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

export function buildBreadcrumbJsonLd(
  origin: string,
  items: { name: string; path: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

export function buildProductJsonLd(
  origin: string,
  product: Product,
  reviews?: { author: string; text: string }[]
) {
  const canonicalUrl = `${origin}${getProductUrlPath(product)}`;
  const googleCat = getGoogleProductCategory(product);
  const sizes =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : [{ label: product.sizeLabel || 'Standard', price: product.price, mrp: product.mrp }];

  const buildOffer = (sz: { label: string; price: number; variantId?: string }, idx: number) => ({
    '@type': 'Offer',
    url: sz.variantId ? `${canonicalUrl}?variant=${encodeURIComponent(sz.variantId)}` : canonicalUrl,
    sku: sz.variantId || `${product.id}-${idx + 1}`,
    priceCurrency: 'INR',
    price: Number(sz.price).toFixed(2),
    priceValidUntil: '2027-12-31',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: {
      '@type': 'Organization',
      name: BRAND_NAME,
    },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: sz.price >= 499 ? '0.00' : '49.00',
        currency: 'INR',
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'IN',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 1,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 2,
          maxValue: 5,
          unitCode: 'DAY',
        },
      },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'IN',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 7,
      returnMethod: 'https://schema.org/ReturnByMail',
      returnFees: 'https://schema.org/FreeReturn',
    },
  });

  const offerItems = sizes.map(buildOffer);
  const prices = sizes.map((s) => s.price);
  const lowPrice = Math.min(...prices);
  const highPrice = Math.max(...prices);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    productID: product.id,
    sku: product.defaultVariantId || product.id,
    mpn: getProductSlug(product).toUpperCase(),
    name: product.name,
    description: product.description,
    image: product.gallery && product.gallery.length > 0 ? product.gallery : [product.image],
    url: canonicalUrl,
    brand: {
      '@type': 'Brand',
      name: BRAND_NAME,
    },
    category: googleCat.path,
    audience: {
      '@type': 'PeopleAudience',
      suggestedGender: 'unisex',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(product.rating || 4.8),
      reviewCount: parseNumericCount(product.reviewsCount),
      bestRating: '5',
      worstRating: '1',
    },
    offers:
      offerItems.length > 1
        ? {
            '@type': 'AggregateOffer',
            url: canonicalUrl,
            priceCurrency: 'INR',
            lowPrice: lowPrice.toFixed(2),
            highPrice: highPrice.toFixed(2),
            offerCount: offerItems.length,
            availability: 'https://schema.org/InStock',
            offers: offerItems,
          }
        : offerItems[0],
  };

  if (reviews && reviews.length > 0) {
    schema.review = reviews.slice(0, 3).map((r) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: r.author,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: '5',
        bestRating: '5',
      },
      reviewBody: r.text,
    }));
  }

  return schema;
}

export function buildCollectionJsonLd(
  origin: string,
  title: string,
  path: string,
  items: Product[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    url: `${origin}${path}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.slice(0, 24).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${origin}${getProductUrlPath(p)}`,
        name: p.name,
      })),
    },
  };
}

export interface SeoMetadataPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'product';
  ogImage: string;
  robots: string;
  priceAmount?: string;
  priceCurrency?: string;
  jsonLd: unknown[];
}

export interface CategoryEditorialMeta {
  title: string;
  heroSubtitle: string;
  seoTitle: string;
  seoDescription: string;
  heroImage: string;
  actives: { name: string; role: string; benefit: string }[];
  faqs: { q: string; a: string }[];
}

export function getCategoryEditorialMeta(
  handleOrKeyword: string,
  fallbackTitle?: string
): CategoryEditorialMeta {
  const key = `${handleOrKeyword || ''} ${fallbackTitle || ''}`.toLowerCase();

  if (key.includes('serum') || key.includes('ampoule') || key.includes('acne') || key.includes('spot')) {
    const title = fallbackTitle || 'Face Serums';
    return {
      title,
      heroSubtitle:
        'Clinically balanced active serums engineered for humid Indian weather—fast-absorbing clarity with zero stickiness.',
      seoTitle: `${title} — Buy Niacinamide & Glow Serums Online India | ${BRAND_NAME}`,
      seoDescription: `Shop dermatologist-tested ${title.toLowerCase()} with 10% Niacinamide, Zinc PCA & Hyaluronic Acid. Free India delivery over ₹499 & 7-day returns.`,
      heroImage: IMAGES.catFaceSerums,
      actives: [
        { name: '10% Niacinamide', role: 'Spot & Pore Care', benefit: 'Fades post-acne marks and refines uneven texture.' },
        { name: '1% Zinc PCA', role: 'Oil Regulation', benefit: 'Balances T-zone sebum in coastal and monsoon humidity.' },
        { name: 'Hyaluronic Acid', role: 'Dewy Hydration', benefit: 'Weightless multi-depth bounce without SPF pilling.' },
      ],
      faqs: [
        {
          q: `How do I layer LUMEA ${title} in humid Indian weather?`,
          a: 'Apply 2–3 drops onto clean, slightly damp skin morning and night, wait 30 seconds for full absorption, then lock in with a light barrier moisturizer and SPF 50.',
        },
        {
          q: `Are LUMEA ${title} safe for sensitive or acne-prone skin?`,
          a: 'Yes. Every LUMEA serum is fragrance-free, non-comedogenic, and dermatologist-tested across Indian skin tones.',
        },
        {
          q: 'What are shipping times and Cash on Delivery options?',
          a: 'Orders dispatch within 24 hours across India with free shipping above ₹499, UPI/Cards/COD, and 7-day unopened returns.',
        },
      ],
    };
  }

  if (key.includes('cream') || key.includes('moistur') || key.includes('barrier') || key.includes('saffron')) {
    const title = fallbackTitle || 'Moisturizers & Barrier Creams';
    return {
      title,
      heroSubtitle:
        'Cloud-light ceramide and Kashmiri saffron barrier creams that lock 72-hour hydration without feeling heavy under SPF.',
      seoTitle: `${title} — Barrier & Saffron Creams Online India | ${BRAND_NAME}`,
      seoDescription: `Shop non-comedogenic ${title.toLowerCase()} enriched with Ceramides, Kashmiri Saffron & Niacinamide. Free shipping above ₹499 & COD across India.`,
      heroImage: IMAGES.catFaceCreams,
      actives: [
        { name: 'Kashmiri Saffron', role: 'Antioxidant Glow', benefit: 'Revives fatigued, dull skin and evens skin tone.' },
        { name: 'Ceramide NP', role: 'Barrier Repair', benefit: 'Rebuilds essential moisture lipids against AC dryness.' },
        { name: 'Plant Squalane', role: 'Featherweight Lock', benefit: 'Velvet finish with zero pore-clogging wax.' },
      ],
      faqs: [
        {
          q: `Will LUMEA ${title} feel greasy in summer or monsoon humidity?`,
          a: 'No. Our breathable gel-cream emulsions break into micro-water droplets on contact for instant comfort in 85% humidity.',
        },
        {
          q: 'Can I pair these creams with active serums like Vitamin C or Niacinamide?',
          a: 'Yes! Apply your water-based serum first, wait 30 seconds, and seal with a pea-sized layer of barrier cream.',
        },
        {
          q: 'Is 7-day return & Cash on Delivery supported across India?',
          a: 'Yes. Enjoy free India shipping on orders above ₹499, instant UPI or COD checkout, and 7-day easy returns.',
        },
      ],
    };
  }

  if (key.includes('tan') || key.includes('ubtan') || key.includes('pack') || key.includes('mask')) {
    const title = fallbackTitle || 'De-Tan & Glow Packs';
    return {
      title,
      heroSubtitle:
        'Modern botanical ubtan and 1% kojic de-tan treatments that lift harsh UV commute tan cleanly in 10 minutes without drying.',
      seoTitle: `${title} — Botanical Ubtan & De-Tan Care India | ${BRAND_NAME}`,
      seoDescription: `Lift commute tan and restore bright, even tone with LUMEA ${title.toLowerCase()}. Creamy non-drying formulas with free India shipping above ₹499.`,
      heroImage: IMAGES.catDetanCare,
      actives: [
        { name: '1% Kojic Dipalmitate', role: 'Tone Clarity', benefit: 'Gently targets UV-induced darkening and patchy tone.' },
        { name: 'Wild Turmeric & Licorice', role: 'Botanical De-Tan', benefit: 'Traditional Indian brighteners that soothe sun stress.' },
        { name: 'Kannauj Rosewater', role: 'Hydrating Mask Base', benefit: 'Keeps kaolin creamy with zero cracking or tightness.' },
      ],
      faqs: [
        {
          q: `How many times a week should I use LUMEA ${title}?`,
          a: 'Use 2–3 times weekly on clean, damp skin for 10 minutes, then rinse gently and follow with moisturizer and SPF 50.',
        },
        {
          q: 'Are LUMEA de-tan packs safe for dry or sensitive skin?',
          a: 'Yes. Unlike harsh bleaching scrubs, our glycerin and rosewater emulsion brightens gently without stripping your barrier.',
        },
        {
          q: 'Can I use these packs on my neck, arms, and hands too?',
          a: 'Absolutely—they work effectively across face, necklines, forearms, and sun-exposed areas.',
        },
      ],
    };
  }

  if (key.includes('hair') || key.includes('oil') || key.includes('scalp') || key.includes('shampoo')) {
    const title = fallbackTitle || 'Hair Oils & Scalp Serums';
    return {
      title,
      heroSubtitle:
        'Featherlight 3% Redensyl, Rosemary, and peptide scalp elixirs formulated for stronger roots and fuller-looking hairlines.',
      seoTitle: `${title} — Rosemary Hair Growth & Scalp Care India | ${BRAND_NAME}`,
      seoDescription: `Shop water-light ${title.toLowerCase()} powered by Rosemary Extract, 3% Redensyl & Biotin. Silicone-free Indian haircare with free shipping ₹499+.`,
      heroImage: IMAGES.catHairCare,
      actives: [
        { name: '3% Redensyl & Procapil', role: 'Follicle Density', benefit: 'Supports visibly thicker roots and lower combing fall.' },
        { name: 'Rosemary Leaf Extract', role: 'Scalp Vitality', benefit: 'Soothes dry scalp buildup and refreshes micro-circulation.' },
        { name: 'Biotin & Peptides', role: 'Strand Strength', benefit: 'Reinforces fragile hair fibers against humidity frizz.' },
      ],
      faqs: [
        {
          q: `Do LUMEA ${title} feel sticky or heavy on oily Indian hair?`,
          a: 'No. Our aqueous rosemary serums and light dry oils absorb cleanly without greasy pillow stains.',
        },
        {
          q: 'Are they safe for colour-treated or keratin-treated hair?',
          a: 'Yes, every LUMEA haircare product is 100% sulfate-free, silicone-free, and paraben-free.',
        },
        {
          q: 'How soon do users notice reduced shedding?',
          a: 'Scalp comfort improves within the first week, with visibly reduced brush shedding and fuller baby hairs over 3–6 weeks.',
        },
      ],
    };
  }

  if (key.includes('wash') || key.includes('cleanser') || key.includes('toner') || key.includes('mist')) {
    const title = fallbackTitle || 'Face Wash & Cleansers';
    return {
      title,
      heroSubtitle:
        'pH-5.5 colloidal oat and rice water cleansers that lift urban pollution and sunscreen in one rinse with zero tight skin.',
      seoTitle: `${title} — Gentle pH-5.5 Daily Cleansers India | ${BRAND_NAME}`,
      seoDescription: `Shop barrier-safe ${title.toLowerCase()} crafted with Oat Amino Acids & Rice Water. Sulfate-free Indian skincare with fast delivery & COD.`,
      heroImage: IMAGES.niacinamideSerum,
      actives: [
        { name: 'Oat Amino Acids', role: 'Gentle Surfactant', benefit: 'Lifts SPF and dust without disrupting skin lipids.' },
        { name: 'Fermented Rice Water', role: 'Soft Radiance', benefit: 'Leaves complexion supple, bouncy, and calm.' },
        { name: 'Panthenol B5', role: 'Redness Buffer', benefit: 'Soothes reactive skin immediately after rinsing.' },
      ],
      faqs: [
        {
          q: `Can LUMEA ${title} remove daily sunscreen without double cleansing?`,
          a: 'Yes. Massage gently onto damp skin for 30 seconds to dissolve daily water-resistant SPF and city grime cleanly.',
        },
        {
          q: 'What is the pH level of LUMEA face washes?',
          a: 'All LUMEA cleansers are calibrated to a skin-neutral pH of 5.5 to protect your acid mantle.',
        },
        {
          q: 'Is free shipping available across India?',
          a: 'Yes, enjoy free India delivery on all orders above ₹499 plus 7-day easy returns.',
        },
      ],
    };
  }

  if (key.includes('sun') || key.includes('spf') || key.includes('bright')) {
    const title = fallbackTitle || 'Sunscreen & Glow Care';
    return {
      title,
      heroSubtitle:
        'Zero-white-cast PA++++ UV shields and brightening essentials built for high-UV Indian summers and coastal humidity.',
      seoTitle: `${title} — Zero White Cast SPF 50 & Glow India | ${BRAND_NAME}`,
      seoDescription: `Shop LUMEA ${title.toLowerCase()} with PA++++ broad-spectrum protection and zero white cast on Indian skin tones. Free shipping ₹499+.`,
      heroImage: IMAGES.saffronCream,
      actives: [
        { name: 'SPF 50 PA++++ Filters', role: 'UVA/UVB Defense', benefit: 'Prevents commute tanning and pigmentation rebound.' },
        { name: 'Niacinamide + Saffron', role: 'Luminous Finish', benefit: 'Evens tone with zero chalky grey cast.' },
        { name: 'Ceramide Shield', role: 'Moisture Seal', benefit: 'Stays breathable under makeup and humid air.' },
      ],
      faqs: [
        {
          q: 'Does LUMEA sunscreen leave a white cast on deeper Indian skin tones?',
          a: 'Never. It blends completely translucent within seconds with a soft dewy-matte finish.',
        },
        {
          q: 'Can I wear it over Vitamin C or Niacinamide serums?',
          a: 'Yes, it is tested for zero pilling over all LUMEA serums and barrier moisturizers.',
        },
        {
          q: 'When should I reapply outdoors?',
          a: 'Reapply every 2–3 hours during direct sun exposure for sustained broad-spectrum protection.',
        },
      ],
    };
  }

  if (key.includes('kit') || key.includes('combo') || key.includes('routine') || key.includes('gift')) {
    const title = fallbackTitle || 'Curated Routine Kits';
    return {
      title,
      heroSubtitle:
        'Dermatologist-paired AM/PM skincare and haircare bundles designed to layer harmoniously while saving up to 35%.',
      seoTitle: `${title} — Skincare Combos & Gift Sets India | ${BRAND_NAME}`,
      seoDescription: `Save up to 35% on LUMEA ${title.toLowerCase()}. Complete cleanser, serum, and barrier kits formulated for Indian weather with free shipping.`,
      heroImage: IMAGES.journalRoutine,
      actives: [
        { name: 'AM/PM Synergy', role: 'Layering Logic', benefit: 'Pre-matched pH and active concentrations with zero irritation.' },
        { name: 'Combo Savings', role: 'Extra Value', benefit: 'Bundle discounts stack with seasonal code GLOW20.' },
        { name: 'Gift-Ready Box', role: 'India Delivery', benefit: 'Ships plastic-neutral in reusable LUMEA keepsake packaging.' },
      ],
      faqs: [
        {
          q: 'Can I customize products inside a LUMEA Routine Kit?',
          a: 'Yes! Use our 3-Step Bundle Builder anytime to pick any cleanser, serum, and cream or hair elixir for ₹1,499.',
        },
        {
          q: 'Do kit discounts qualify for the Free Oat Mini Cleanser above ₹999?',
          a: 'Yes! Orders ₹999+ automatically unlock the complimentary Oat Mini Cleanser in your bag.',
        },
        {
          q: 'Are routines beginner-friendly?',
          a: 'Every kit comes with step-by-step AM/PM instructions printed inside.',
        },
      ],
    };
  }

  const cleanFallback = fallbackTitle || (handleOrKeyword && handleOrKeyword !== 'all' ? handleOrKeyword.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) : 'All Skincare Collections');
  return {
    title: cleanFallback,
    heroSubtitle: `Explore dermatologist-tested ${cleanFallback} formulated specifically for Indian skin, climate, and daily routines.`,
    seoTitle: `${cleanFallback} — Shop Skincare & Beauty Online India | ${BRAND_NAME}`,
    seoDescription: `Shop dermatologist-tested ${cleanFallback} formulated for Indian skin and weather. Free delivery over ₹499, COD & 7-day returns.`,
    heroImage: IMAGES.journalRoutine,
    actives: [
      { name: 'Clinical Actives', role: 'High Bio-Availability', benefit: 'Lab-tested percentages tuned for gentle daily effectiveness.' },
      { name: 'Indian Weather Fit', role: 'Humidity Tested', benefit: 'Non-sticky textures tested from Mumbai monsoon to Delhi winters.' },
      { name: 'Clean & Cruelty-Free', role: 'Zero Harsh Sulfates', benefit: 'No parabens, mineral oil, or drying alcohols.' },
    ],
    faqs: [
      {
        q: `Are ${cleanFallback} suitable for daily Indian skincare routines?`,
        a: 'Yes. Every formula is pH-balanced, lightweight, and tested across dry, oily, combination, and sensitive skin profiles.',
      },
      {
        q: 'Do you offer Cash on Delivery and free shipping?',
        a: 'Yes. Free shipping across India on orders ₹499+, UPI/Cards/COD support, and 7-day easy unopened returns.',
      },
      {
        q: 'How can I verify ingredient lab reports?',
        a: 'Every LUMEA batch includes NABL Lab COA transparency accessible anytime in the Lab Safety studio.',
      },
    ],
  };
}

export function buildSeoMetadata(params: {
  origin: string;
  screen: ScreenId;
  product?: Product;
  collectionTitle?: string;
  collectionHandle?: string | null;
  catalogItems?: Product[];
  reelId?: string;
  policySlug?: PolicySlug;
  reviews?: { author: string; text: string }[];
  faqs?: { q: string; a: string }[];
}): SeoMetadataPayload {
  const { origin, screen, product, collectionTitle, collectionHandle, catalogItems, reelId, policySlug, reviews, faqs } = params;
  const orgSchemas = buildOrganizationJsonLd(origin);

  if (screen === 'product' && product) {
    const productPath = getProductUrlPath(product);
    const canonicalUrl = `${origin}${productPath}`;
    const shortTitle = `${product.name} — ₹${product.price} | ${BRAND_NAME}`;
    const desc = `${product.description} Rated ${product.rating}★. Free shipping across India above ₹499 & 7-day easy returns.`.slice(
      0,
      160
    );
    const colLabel = product.collectionTitle || 'Skincare';
    const colPath = collectionHandle ? getCollectionUrlPath(collectionHandle) : '/shop';

    const jsonLd: unknown[] = [
      ...orgSchemas,
      buildProductJsonLd(origin, product, reviews),
      buildBreadcrumbJsonLd(origin, [
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        ...(product.collectionTitle ? [{ name: colLabel, path: colPath }] : []),
        { name: product.name, path: productPath },
      ]),
    ];
    if (faqs && faqs.length > 0) {
      jsonLd.push(buildFaqJsonLd(faqs));
    }

    return {
      title: shortTitle,
      description: desc,
      canonicalUrl,
      ogType: 'product',
      ogImage: product.image || IMAGES.niacinamideSerum,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      priceAmount: Number(product.price).toFixed(2),
      priceCurrency: 'INR',
      jsonLd,
    };
  }

  if (screen === 'category' || screen === 'shop') {
    const hasCollection = Boolean(collectionHandle || collectionTitle);
    const path = collectionHandle ? getCollectionUrlPath(collectionHandle) : screen === 'category' ? '/collections/all' : '/shop';
    const editorial = getCategoryEditorialMeta(collectionHandle || collectionTitle || 'all', collectionTitle);
    const heading =
      screen === 'category' || hasCollection
        ? editorial.seoTitle
        : `Shop Serums, Creams & Haircare | ${BRAND_NAME}`;
    const desc =
      screen === 'category' || hasCollection
        ? editorial.seoDescription
        : 'Browse LUMEA serums, saffron barrier creams, ubtan de-tan packs, and rosemary hair density elixirs. Lab-tested & free India shipping.';
    const categoryFaqs = faqs && faqs.length > 0 ? faqs : editorial.faqs;

    const jsonLd: unknown[] = [
      ...orgSchemas,
      buildBreadcrumbJsonLd(origin, [
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        ...(hasCollection ? [{ name: editorial.title, path }] : []),
      ]),
      ...(catalogItems && catalogItems.length > 0
        ? [buildCollectionJsonLd(origin, heading, path, catalogItems)]
        : []),
    ];
    if (screen === 'category' && categoryFaqs.length > 0) {
      jsonLd.push(buildFaqJsonLd(categoryFaqs));
    }

    return {
      title: heading,
      description: desc.slice(0, 160),
      canonicalUrl: `${origin}${path}`,
      ogType: 'website',
      ogImage: editorial.heroImage || IMAGES.journalRoutine,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      jsonLd,
    };
  }

  if (screen === 'categories') {
    const path = '/collections/all';
    const title = `All Skincare & Beauty Categories | ${BRAND_NAME}`;
    const desc =
      'Explore all LUMEA skincare, haircare, de-tan, sunscreen, and routine categories in one modern interactive directory. Dermatologist-tested across India.';
    const jsonLd: unknown[] = [
      ...orgSchemas,
      buildBreadcrumbJsonLd(origin, [
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/shop' },
        { name: 'All Categories', path },
      ]),
      ...(catalogItems && catalogItems.length > 0
        ? [buildCollectionJsonLd(origin, title, path, catalogItems)]
        : []),
    ];

    return {
      title,
      description: desc.slice(0, 160),
      canonicalUrl: `${origin}${path}`,
      ogType: 'website',
      ogImage: IMAGES.journalRoutine,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      jsonLd,
    };
  }

  const routeMetaMap: Record<
    Exclude<ScreenId, 'product' | 'shop' | 'category' | 'categories'>,
    { title: string; description: string; image: string; noindex?: boolean }
  > = {
    home: {
      title: 'LUMEA — Social Skincare & Beauty Shop India',
      description:
        'Discover dermatologist-tested Indian skincare, AI face scan routines, shoppable creator reels, and clean barrier care.',
      image: IMAGES.heroGlow,
    },
    discover: {
      title: 'Discover Skincare Ingredients & Concerns | LUMEA',
      description:
        'Explore targeted routines by concern—dark spots, acne, sun tan, and hair fall—backed by niacinamide, saffron, and rosemary.',
      image: IMAGES.aiScanPreview,
    },
    'face-scan': {
      title: 'AI Face Scan & Cosmetic Skin Analysis | LUMEA',
      description:
        'Analyze your skin hydration, clarity, and barrier radiance in seconds and get personalized LUMEA routine matches.',
      image: IMAGES.aiScanPreview,
    },
    'skin-passport': {
      title: 'Your Skin Passport & Daily Glow Routine | LUMEA',
      description:
        'Track your skin score, humidity-adjusted AM/PM steps, and curated LUMEA essentials tailored to your Indian city.',
      image: IMAGES.journalRoutine,
    },
    community: {
      title: 'LUMEA Skincare Community & Real Reviews',
      description:
        'Read verified routines, dermatologist Q&As, and honest before-and-after skincare journeys from across India.',
      image: IMAGES.heroGlow,
    },
    reels: {
      title: 'Shoppable Skincare & Haircare Reels | LUMEA',
      description:
        'Watch quick creator tutorials on layering serums, barrier repair, and scalp oiling—and shop tagged essentials in one tap.',
      image: IMAGES.heroGlow,
    },
    'bundle-builder': {
      title: 'Build Your Custom 3-Step Skincare Bundle | LUMEA',
      description:
        'Pick any 3 LUMEA prep, treatment, and barrier steps for ₹1,499 with free India shipping and lifestyle trigger insights.',
      image: IMAGES.journalRoutine,
    },
    'barcode-recycle': {
      title: 'Skincare Barcode Checker & Jar Recycle Rewards | LUMEA',
      description:
        'Check active ingredient compatibility across brands and recycle 3 empty LUMEA jars to earn ₹200 in Glow Coins.',
      image: IMAGES.detanPack,
    },
    'derm-consult': {
      title: '1-on-1 Dermatologist Consult & Glow Planner | LUMEA',
      description:
        'Book a 10-minute video or photo skin consultation with Indian dermatologists and plan wedding or festive skin prep.',
      image: IMAGES.saffronCream,
    },
    'lab-safety': {
      title: 'Lab COA Certificates & Clinical Safety | LUMEA',
      description:
        'Verify batch-wise NABL lab test certificates, active assay percentages, pH balance, and pregnancy-safe filters.',
      image: IMAGES.niacinamideSerum,
    },
    'live-drops': {
      title: 'Live Creator Drops & Squad Deals | LUMEA',
      description:
        'Join live skincare Q&A drops, unlock 3-seat Squad savings, and search LUMEA products in Hinglish or English.',
      image: IMAGES.heroGlow,
    },
    'skin-diary': {
      title: '28-Day Skin Diary & City UV Weather Alerts | LUMEA',
      description:
        'Adjust your daily skincare routine to Mumbai, Delhi, Bengaluru, or Jaipur humidity and UV levels while building your streak.',
      image: IMAGES.journalRoutine,
    },
    policy: {
      title: `${(policySlug || 'shipping').toUpperCase()} Policy & Customer Support | LUMEA`,
      description:
        'Read LUMEA India shipping timelines, 7-day return & replacement policy, cosmetic privacy standards, and support channels.',
      image: IMAGES.journalRoutine,
    },
    checkout: {
      title: 'Checkout | LUMEA Storefront',
      description: 'Complete your LUMEA skincare order with UPI, Cards, or Cash on Delivery across India.',
      image: IMAGES.journalRoutine,
      noindex: true,
    },
    profile: {
      title: 'My Profile, Orders & Glow Coins | LUMEA',
      description: 'Manage your LUMEA orders, saved products, creator rewards, and skincare diary.',
      image: IMAGES.heroGlow,
      noindex: true,
    },
  };

  const chosen =
    (
      routeMetaMap as Partial<
        Record<ScreenId, { title: string; description: string; image: string; noindex?: boolean }>
      >
    )[screen] || routeMetaMap.home;
  const path = getScreenPath(screen, { reelId, policySlug });

  return {
    title: chosen.title,
    description: chosen.description.slice(0, 160),
    canonicalUrl: `${origin}${path}`,
    ogType: 'website',
    ogImage: chosen.image,
    robots: chosen.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    jsonLd: [
      ...orgSchemas,
      ...(screen !== 'home' && !chosen.noindex
        ? [
            buildBreadcrumbJsonLd(origin, [
              { name: 'Home', path: '/' },
              { name: chosen.title.split('|')[0].trim(), path },
            ]),
          ]
        : []),
    ],
  };
}
