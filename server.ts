import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  IMAGES,
  PRODUCTS as FALLBACK_PRODUCTS,
  Product,
  REEL_DATA,
} from './src/data/lumeaData';
import {
  MedusaCollection,
  MedusaProduct,
  MedusaRegion,
  PRODUCT_FIELDS,
  mapMedusaProductToLumea,
} from './src/services/medusa';
import {
  BRAND_NAME,
  buildSeoMetadata,
  getCategoryEditorialMeta,
  getCollectionUrlPath,
  getGoogleProductCategory,
  getPolicyUrlPath,
  getProductSlug,
  getProductUrlPath,
  getReelUrlPath,
  parseAppRoute,
  slugify,
} from './src/utils/seo';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MEDUSA_BASE = 'https://med.barg.in';
const DEFAULT_PUBLISHABLE_KEY =
  'pk_c5a9f95143ab5a9a320e6c3d8016d47781d2f9c60ec582b54bc39d914c150613';

function getRequestOrigin(req: Request): string {
  const protoHeader = (req.header('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const hostHeader = (req.header('x-forwarded-host') || req.get('host') || 'lumea.in').split(',')[0].trim();
  return `${protoHeader}://${hostHeader}`.replace(/\/+$/, '');
}

function escapeXml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeJsonLdSafe(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

interface SeoCatalogCache {
  collections: MedusaCollection[];
  products: Product[];
  fetchedAt: number;
}

const CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;
let seoCatalogCache: SeoCatalogCache | null = null;
let seoCatalogInFlight: Promise<SeoCatalogCache> | null = null;

async function fetchMedusaServerJson<T>(apiPath: string): Promise<T> {
  const res = await fetch(`${MEDUSA_BASE}${apiPath}`, {
    headers: { 'x-publishable-api-key': DEFAULT_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`Medusa SEO fetch HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

async function getLiveCatalogForSeo(): Promise<SeoCatalogCache> {
  const now = Date.now();
  if (seoCatalogCache && now - seoCatalogCache.fetchedAt < CATALOG_CACHE_TTL_MS) {
    return seoCatalogCache;
  }
  if (seoCatalogInFlight) {
    return seoCatalogInFlight;
  }

  seoCatalogInFlight = (async (): Promise<SeoCatalogCache> => {
    try {
      const [regionsRes, colsRes] = await Promise.all([
        fetchMedusaServerJson<{ regions: MedusaRegion[] }>('/store/regions?fields=*countries'),
        fetchMedusaServerJson<{ collections: MedusaCollection[] }>(
          '/store/collections?limit=100&fields=id,title,handle,metadata'
        ),
      ]);

      const primaryRegion = regionsRes.regions?.[0];
      const sortedCols = [...(colsRes.collections || [])].sort(
        (a, b) => Number(a.metadata?.rank ?? 99) - Number(b.metadata?.rank ?? 99)
      );
      const colMap: Record<string, MedusaCollection> = {};
      sortedCols.forEach((c) => {
        colMap[c.id] = c;
      });

      const qs = new URLSearchParams({
        limit: '100',
        offset: '0',
        fields: PRODUCT_FIELDS,
      });
      if (primaryRegion?.id) {
        qs.set('region_id', primaryRegion.id);
      }

      const prodRes = await fetchMedusaServerJson<{ products: MedusaProduct[] }>(
        `/store/products?${qs.toString()}`
      );

      const liveMapped = (prodRes.products || [])
        .filter((mp) => Boolean(mp.collection_id))
        .map((mp) => mapMedusaProductToLumea(mp, colMap));

      const slugMap = new Map<string, Product>();
      liveMapped.forEach((p) => {
        slugMap.set(getProductSlug(p), p);
      });
      FALLBACK_PRODUCTS.forEach((fp) => {
        const slug = getProductSlug(fp);
        if (!slugMap.has(slug)) {
          slugMap.set(slug, fp);
        }
      });

      const nextCache: SeoCatalogCache = {
        collections: sortedCols,
        products: Array.from(slugMap.values()),
        fetchedAt: Date.now(),
      };
      seoCatalogCache = nextCache;
      return nextCache;
    } catch {
      if (seoCatalogCache) return seoCatalogCache;
      return {
        collections: [],
        products: FALLBACK_PRODUCTS,
        fetchedAt: Date.now() - CATALOG_CACHE_TTL_MS + 30_000,
      };
    } finally {
      seoCatalogInFlight = null;
    }
  })();

  return seoCatalogInFlight;
}

async function injectSeoIntoHtml(rawHtml: string, req: Request): Promise<string> {
  const origin = getRequestOrigin(req);
  const urlObj = new URL(req.originalUrl, origin);
  const parsed = parseAppRoute(urlObj.pathname, urlObj.search);
  const catalog = await getLiveCatalogForSeo();

  const matchedProduct =
    parsed.screen === 'product' && parsed.productSlugOrId
      ? catalog.products.find((p) => {
          const norm = slugify(parsed.productSlugOrId!);
          return (
            p.id === parsed.productSlugOrId ||
            p.handle === parsed.productSlugOrId ||
            getProductSlug(p) === norm
          );
        }) || catalog.products[0]
      : undefined;

  const isCollectionView = parsed.screen === 'category' || parsed.screen === 'shop';
  const matchedCollection =
    isCollectionView && parsed.collectionHandle
      ? catalog.collections.find(
          (c) =>
            c.handle === parsed.collectionHandle ||
            slugify(c.handle) === slugify(parsed.collectionHandle!)
        )
      : undefined;

  const collectionHandle = matchedCollection?.handle || parsed.collectionHandle;
  const editorialMeta =
    isCollectionView && collectionHandle
      ? getCategoryEditorialMeta(collectionHandle, matchedCollection?.title)
      : undefined;

  let collectionItems = matchedCollection
    ? catalog.products.filter((p) => p.collectionId === matchedCollection.id)
    : catalog.products;

  if (!matchedCollection && isCollectionView && collectionHandle && collectionHandle !== 'all') {
    const tokens = collectionHandle
      .toLowerCase()
      .split('-')
      .filter((t) => t.length >= 3);
    const keywordFiltered = catalog.products.filter((p) => {
      const haystack = `${p.name} ${p.category} ${p.collectionTitle || ''} ${p.subtitle}`.toLowerCase();
      return tokens.some((tk) => haystack.includes(tk));
    });
    if (keywordFiltered.length > 0) {
      collectionItems = keywordFiltered;
    }
  }

  const seo = buildSeoMetadata({
    origin,
    screen: parsed.screen,
    product: matchedProduct,
    collectionTitle: matchedCollection?.title,
    collectionHandle,
    catalogItems: collectionItems,
    reelId: parsed.reelId,
    policySlug: parsed.policySlug,
    faqs: parsed.screen === 'category' ? editorialMeta?.faqs : undefined,
  });

  const extraHeadTags = [
    `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="LUMEA Google Shopping Product Feed" href="${escapeHtmlAttr(`${origin}/feeds/google-shopping.xml`)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    seo.ogType === 'product' && seo.priceAmount
      ? `<meta property="product:price:amount" content="${escapeHtmlAttr(seo.priceAmount)}" />\n    <meta property="product:price:currency" content="${escapeHtmlAttr(seo.priceCurrency || 'INR')}" />\n    <meta property="product:availability" content="instock" />\n    <meta property="product:brand" content="${BRAND_NAME}" />`
      : '',
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<script id="lumea-dynamic-jsonld" type="application/ld+json">${serializeJsonLdSafe(seo.jsonLd)}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');

  let html = rawHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/?>/i,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/?>/i,
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`
  );
  html = html.replace('<!--ssr-seo-head-->', extraHeadTags);

  return html;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '12mb' }));

  // Production Health Check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'lumea-storefront',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // Search Engine & AI Crawler Directives (Google Search, Google Shopping, OpenAI, Perplexity, Anthropic)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = getRequestOrigin(req);
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      'Disallow: /checkout',
      'Disallow: /profile',
      '',
      'User-agent: Googlebot',
      'Allow: /',
      '',
      'User-agent: Googlebot-Image',
      'Allow: /',
      '',
      'User-agent: Storebot-Google',
      'Allow: /',
      '',
      'User-agent: OAI-SearchBot',
      'Allow: /',
      '',
      'User-agent: GPTBot',
      'Allow: /',
      '',
      'User-agent: ChatGPT-User',
      'Allow: /',
      '',
      'User-agent: PerplexityBot',
      'Allow: /',
      '',
      'User-agent: ClaudeBot',
      'Allow: /',
      '',
      'User-agent: Google-Extended',
      'Allow: /',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
    ].join('\n');
    res.set('Content-Type', 'text/plain; charset=utf-8').send(body);
  });

  // Dynamic XML Sitemap with Google Image Sitemap extension
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const origin = getRequestOrigin(req);
    const catalog = await getLiveCatalogForSeo();
    const today = new Date().toISOString().split('T')[0];

    const staticRoutes = [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      { path: '/shop', priority: '0.95', changefreq: 'daily' },
      { path: '/collections/all', priority: '0.92', changefreq: 'daily' },
      { path: '/discover', priority: '0.90', changefreq: 'weekly' },
      { path: '/face-scan', priority: '0.85', changefreq: 'weekly' },
      { path: '/skin-passport', priority: '0.75', changefreq: 'weekly' },
      { path: '/community', priority: '0.80', changefreq: 'daily' },
      { path: '/reels', priority: '0.85', changefreq: 'daily' },
      { path: '/bundle-builder', priority: '0.80', changefreq: 'weekly' },
      { path: '/barcode-recycle', priority: '0.70', changefreq: 'monthly' },
      { path: '/derm-consult', priority: '0.80', changefreq: 'weekly' },
      { path: '/lab-safety', priority: '0.75', changefreq: 'monthly' },
      { path: '/live-drops', priority: '0.80', changefreq: 'daily' },
      { path: '/skin-diary', priority: '0.75', changefreq: 'weekly' },
    ];

    const policies: Array<'shipping' | 'returns' | 'privacy' | 'terms' | 'contact'> = [
      'shipping',
      'returns',
      'privacy',
      'terms',
      'contact',
    ];

    const urlNodes: string[] = [];

    for (const r of staticRoutes) {
      urlNodes.push(
        `  <url>\n    <loc>${escapeXml(`${origin}${r.path}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
      );
    }

    for (const slug of policies) {
      urlNodes.push(
        `  <url>\n    <loc>${escapeXml(`${origin}${getPolicyUrlPath(slug)}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`
      );
    }

    for (const col of catalog.collections) {
      urlNodes.push(
        `  <url>\n    <loc>${escapeXml(`${origin}${getCollectionUrlPath(col.handle)}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>`
      );
    }

    for (const reel of REEL_DATA) {
      urlNodes.push(
        `  <url>\n    <loc>${escapeXml(`${origin}${getReelUrlPath(reel.id)}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.75</priority>\n    <image:image>\n      <image:loc>${escapeXml(reel.poster)}</image:loc>\n      <image:title>${escapeXml(reel.title)}</image:title>\n    </image:image>\n  </url>`
      );
    }

    for (const prod of catalog.products) {
      const prodUrl = `${origin}${getProductUrlPath(prod)}`;
      const imgUrl = prod.image || IMAGES.niacinamideSerum;
      urlNodes.push(
        `  <url>\n    <loc>${escapeXml(prodUrl)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.90</priority>\n    <image:image>\n      <image:loc>${escapeXml(imgUrl)}</image:loc>\n      <image:title>${escapeXml(prod.name)}</image:title>\n    </image:image>\n  </url>`
      );
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
      ...urlNodes,
      '</urlset>',
    ].join('\n');

    res.set('Content-Type', 'application/xml; charset=utf-8').send(xml);
  });

  // Live Google Merchant Center / Google Shopping RSS 2.0 XML Product Feed
  app.get('/feeds/google-shopping.xml', async (req: Request, res: Response) => {
    const origin = getRequestOrigin(req);
    const catalog = await getLiveCatalogForSeo();

    const itemNodes: string[] = [];

    for (const prod of catalog.products) {
      const baseLink = `${origin}${getProductUrlPath(prod)}`;
      const googleCat = getGoogleProductCategory(prod);
      const gallery = (prod.gallery && prod.gallery.length > 0 ? prod.gallery : [prod.image]).filter(Boolean);
      const primaryImg = gallery[0] || IMAGES.niacinamideSerum;
      const extraImgs = gallery.slice(1, 5);
      const variants =
        prod.sizes && prod.sizes.length > 0
          ? prod.sizes
          : [{ label: prod.sizeLabel || 'Standard', price: prod.price, mrp: prod.mrp, variantId: prod.defaultVariantId }];

      variants.forEach((sz, idx) => {
        const hasMultiple = variants.length > 1;
        const itemId = sz.variantId || (hasMultiple ? `${prod.id}-${idx + 1}` : prod.id);
        const itemTitle = hasMultiple ? `${prod.name} - ${sz.label}` : prod.name;
        const itemLink = sz.variantId ? `${baseLink}?variant=${encodeURIComponent(sz.variantId)}` : baseLink;
        const regularPrice = Math.max(sz.mrp || sz.price, sz.price);
        const hasSale = regularPrice > sz.price;
        const shipCost = sz.price >= 499 ? '0.00 INR' : '49.00 INR';

        const lines = [
          '    <item>',
          `      <g:id>${escapeXml(itemId)}</g:id>`,
          hasMultiple ? `      <g:item_group_id>${escapeXml(prod.id)}</g:item_group_id>` : '',
          `      <g:title>${escapeXml(itemTitle.slice(0, 150))}</g:title>`,
          `      <g:description>${escapeXml(prod.description.slice(0, 5000))}</g:description>`,
          `      <g:link>${escapeXml(itemLink)}</g:link>`,
          `      <g:image_link>${escapeXml(primaryImg)}</g:image_link>`,
          ...extraImgs.map((img) => `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`),
          '      <g:availability>in_stock</g:availability>',
          '      <g:condition>new</g:condition>',
          `      <g:price>${regularPrice.toFixed(2)} INR</g:price>`,
          hasSale ? `      <g:sale_price>${sz.price.toFixed(2)} INR</g:sale_price>` : '',
          `      <g:brand>${BRAND_NAME}</g:brand>`,
          `      <g:mpn>${escapeXml(getProductSlug(prod).toUpperCase())}</g:mpn>`,
          '      <g:identifier_exists>false</g:identifier_exists>',
          `      <g:google_product_category>${escapeXml(googleCat.id)}</g:google_product_category>`,
          `      <g:product_type>${escapeXml(`Beauty & Personal Care > ${prod.collectionTitle || prod.category}`)}</g:product_type>`,
          `      <g:size>${escapeXml(sz.label)}</g:size>`,
          '      <g:gender>unisex</g:gender>',
          '      <g:age_group>adult</g:age_group>',
          '      <g:shipping>',
          '        <g:country>IN</g:country>',
          '        <g:service>Standard India Delivery</g:service>',
          `        <g:price>${shipCost}</g:price>`,
          '      </g:shipping>',
          '      <g:return_policy_label>7-day-india-returns</g:return_policy_label>',
          `      <g:custom_label_0>${escapeXml(prod.collectionTitle || prod.category)}</g:custom_label_0>`,
          '    </item>',
        ].filter(Boolean);

        itemNodes.push(lines.join('\n'));
      });
    }

    const rss = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
      '  <channel>',
      '    <title>LUMEA — Google Shopping Product Catalog (India)</title>',
      `    <link>${escapeXml(origin)}</link>`,
      '    <description>Dermatologist-tested Indian skincare, hair density elixirs, barrier creams, and de-tan routines by LUMEA.</description>',
      ...itemNodes,
      '  </channel>',
      '</rss>',
    ].join('\n');

    res.set('Content-Type', 'application/xml; charset=utf-8').send(rss);
  });

  // AI Search & LLM Discovery Index (/llms.txt & /llms-full.txt)
  const serveLlmsTxt = async (req: Request, res: Response, full: boolean) => {
    const origin = getRequestOrigin(req);
    const catalog = await getLiveCatalogForSeo();

    const header = [
      `# ${BRAND_NAME} — Social Skincare & Beauty Storefront (India)`,
      '',
      '> LUMEA is an Indian dermatologist-tested beauty & skincare brand offering niacinamide serums, Kashmiri saffron barrier creams, rosemary hair density oils, AI cosmetic skin analysis, and shoppable creator routines with free shipping over ₹499 and 7-day returns across India.',
      '',
      '## Key Storefront Endpoints',
      `- [Home](${origin}/): Main social skincare feed and top routines`,
      `- [Full Shop Catalog](${origin}/shop): All collections, offers, and live INR pricing`,
      `- [All Categories Directory](${origin}/collections/all): Visual directory of every skincare, haircare & de-tan category`,
      `- [AI Face Scan](${origin}/face-scan): Instant camera/photo cosmetic skin score and product matching`,
      `- [Shoppable Reels](${origin}/reels): Creator video tutorials with 1-tap product checkout`,
      `- [Build 3-Step Bundle](${origin}/bundle-builder): Custom 3-product routine kit at ₹1,499`,
      `- [Lab COA & Safety](${origin}/lab-safety): NABL batch lab certificates and ingredient assay details`,
      `- [Google Shopping Feed (XML)](${origin}/feeds/google-shopping.xml): Merchant Center RSS 2.0 catalog feed in INR`,
      `- [XML Sitemap](${origin}/sitemap.xml): Full canonical URL index`,
      '',
      '## Collections',
      ...catalog.collections.slice(0, full ? 50 : 12).map(
        (c) => `- [${c.title}](${origin}${getCollectionUrlPath(c.handle)})`
      ),
      '',
      '## Featured Skincare & Haircare Products (INR)',
      ...catalog.products.slice(0, full ? 100 : 18).map((p) => {
        const line = `- [${p.name}](${origin}${getProductUrlPath(p)}) — ₹${p.price} (MRP ₹${p.mrp}, ${p.discountBadge}) · ${p.rating}★ · Category: ${getGoogleProductCategory(p).path}`;
        return full ? `${line}\n  ${p.description}` : line;
      }),
      '',
      '## Store Policies (India)',
      `- [Shipping Policy](${origin}/policies/shipping): Free India shipping over ₹499 (₹49 below ₹499), dispatches within 24h, 2–5 day delivery via UPI, Cards, or COD.`,
      `- [Returns Policy](${origin}/policies/returns): 7-day free return or replacement across India on unopened items.`,
      `- [Privacy Policy](${origin}/policies/privacy): Cosmetic AI Face Scan photos are analyzed on request without storing biometric training profiles.`,
      `- [Contact & Support](${origin}/policies/contact): care@lumea.in · Mon–Sat 9 AM–8 PM IST.`,
    ].join('\n');

    res.set('Content-Type', 'text/markdown; charset=utf-8').send(header);
  };

  app.get('/llms.txt', (req, res) => serveLlmsTxt(req, res, false));
  app.get('/llms-full.txt', (req, res) => serveLlmsTxt(req, res, true));

  // Same-origin proxy for Medusa Store API to avoid cross-origin CORS restrictions
  app.all('/api/medusa/*', async (req: Request, res: Response) => {
    try {
      const targetPath = req.originalUrl.replace(/^\/api\/medusa/, '') || '/';
      if (!targetPath.startsWith('/store')) {
        res.status(403).json({ message: 'Only Medusa /store routes are permitted.' });
        return;
      }
      const targetUrl = `${MEDUSA_BASE}${targetPath}`;

      const publishableKey =
        req.header('x-publishable-api-key') || DEFAULT_PUBLISHABLE_KEY;

      const headers: Record<string, string> = {
        'x-publishable-api-key': publishableKey,
      };

      const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
      if (hasBody && req.body && Object.keys(req.body).length > 0) {
        headers['Content-Type'] = 'application/json';
      }

      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers,
        signal: AbortSignal.timeout(15000),
        body:
          hasBody && req.body && Object.keys(req.body).length > 0
            ? JSON.stringify(req.body)
            : undefined,
      });

      const contentType = upstream.headers.get('content-type') || 'application/json';
      const bodyText = await upstream.text();
      res.status(upstream.status).set('Content-Type', contentType).send(bodyText);
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'TimeoutError';
      const message = error instanceof Error ? error.message : 'Medusa proxy error';
      res.status(isTimeout ? 504 : 502).json({ message });
    }
  });

  // Server-side Gemini Vision AI Face & Skin Analysis
  app.post('/api/skin-scan', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets to enable AI Face Scan.',
        });
        return;
      }

      const { imageBase64, mimeType, catalog } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        catalog?: Array<{
          id: string;
          name: string;
          category?: string;
          price?: number;
          subtitle?: string;
        }>;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string' || imageBase64.length < 100) {
        res.status(400).json({ error: 'Please capture or upload a clear face photo first.' });
        return;
      }

      if (imageBase64.length > 10_000_000) {
        res.status(413).json({ error: 'Image is too large. Please upload a smaller photo.' });
        return;
      }

      const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const safeMime = mimeType && allowedMimes.has(mimeType) ? mimeType : 'image/jpeg';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const catalogList = Array.isArray(catalog) ? catalog.slice(0, 30) : [];
      const catalogText = catalogList
        .map(
          (p) =>
            `- id: "${String(p.id).slice(0, 64)}", name: "${String(p.name).slice(0, 100)}", category: "${String(p.category || 'skincare').slice(0, 40)}", price: ₹${Number(p.price) || 499}`
        )
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: imageBase64,
              },
            },
            {
              text:
                `Analyze this face photo for cosmetic skincare & beauty routine guidance only (not medical diagnosis).\n` +
                `Evaluate visible hydration, surface shine/oiliness, tone evenness/tanning, pore appearance, and barrier radiance.\n` +
                `Pick the best 3 matching products STRICTLY from this LUMEA catalog list (use exact id and name):\n${catalogText}`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are LUMEA Cosmetic Skin Analyst. Provide friendly, accurate, non-medical cosmetic skincare observations tailored to Indian weather and match 3 relevant products from the provided catalog.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceDetected: {
                type: Type.BOOLEAN,
                description: 'True if a human face is clearly visible in the image.',
              },
              overallScore: {
                type: Type.INTEGER,
                description: 'Cosmetic skin glow score from 65 to 96.',
              },
              profileKey: {
                type: Type.STRING,
                description: 'One of: combo, oily, dry, tan',
              },
              skinType: {
                type: Type.STRING,
                description: 'Short label like Combination · Mild T-Zone Shine',
              },
              summary: {
                type: Type.STRING,
                description: 'Two short friendly cosmetic observation sentences.',
              },
              routineTip: {
                type: Type.STRING,
                description: 'One concise AM/PM layering recommendation.',
              },
              concerns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 short cosmetic skin observations.',
              },
              metrics: {
                type: Type.OBJECT,
                properties: {
                  hydration: { type: Type.INTEGER },
                  clarity: { type: Type.INTEGER },
                  barrier: { type: Type.INTEGER },
                  radiance: { type: Type.INTEGER },
                },
              },
              recommendedProducts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING },
                    name: { type: Type.STRING },
                    matchPercent: { type: Type.INTEGER },
                    reason: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      const clampPct = (val: unknown, fallback: number) => {
        const num = Number(val);
        if (Number.isNaN(num)) return fallback;
        return Math.min(100, Math.max(50, Math.round(num)));
      };

      const validProfiles = new Set(['combo', 'oily', 'dry', 'tan']);
      const rawMetrics = (parsed.metrics as Record<string, unknown>) || {};

      res.json({
        faceDetected: parsed.faceDetected !== false,
        overallScore: clampPct(parsed.overallScore, 84),
        profileKey: validProfiles.has(String(parsed.profileKey))
          ? parsed.profileKey
          : 'combo',
        skinType: String(parsed.skinType || 'Combination · Balanced Barrier'),
        summary: String(
          parsed.summary ||
            'Visible hydration looks steady with mild T-zone shine. Lightweight niacinamide layering fits your daily routine.'
        ),
        routineTip: String(
          parsed.routineTip ||
            'Apply 2 drops of Niacinamide serum on damp skin AM & PM, then seal with a light barrier moisturizer and SPF.'
        ),
        concerns: Array.isArray(parsed.concerns)
          ? parsed.concerns.map(String).slice(0, 4)
          : ['Mild T-Zone Shine', 'Barrier Support'],
        metrics: {
          hydration: clampPct(rawMetrics.hydration, 84),
          clarity: clampPct(rawMetrics.clarity, 81),
          barrier: clampPct(rawMetrics.barrier, 86),
          radiance: clampPct(rawMetrics.radiance, 83),
        },
        recommendedProducts: Array.isArray(parsed.recommendedProducts)
          ? parsed.recommendedProducts.slice(0, 4)
          : [],
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to complete AI skin scan right now.';
      console.error('AI skin scan error:', error);
      res.status(500).json({ error: message });
    }
  });

  // Catch unmatched API routes as JSON instead of falling through to SPA HTML
  app.use('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Inject route-specific SEO meta & Schema.org JSON-LD into HTML responses even in dev mode
    app.use(async (req: Request, res: Response, next: NextFunction) => {
      const accept = req.headers.accept || '';
      const isHtmlNav =
        req.method === 'GET' &&
        accept.includes('text/html') &&
        !req.path.startsWith('/api') &&
        !req.path.startsWith('/@') &&
        !req.path.startsWith('/src/') &&
        !req.path.startsWith('/node_modules/') &&
        !path.extname(req.path);

      if (!isHtmlNav) {
        next();
        return;
      }

      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const seoHtml = await injectSeoIntoHtml(transformed, req);
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(seoHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const prodTemplate = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
    app.use(express.static(distDir, { index: false }));
    app.get('*', async (req: Request, res: Response) => {
      try {
        const seoHtml = await injectSeoIntoHtml(prodTemplate, req);
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(seoHtml);
      } catch {
        res.sendFile(path.join(distDir, 'index.html'));
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`LUMEA server running on http://0.0.0.0:${port}`);
  });
}

startServer();
