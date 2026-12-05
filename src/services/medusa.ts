import { IMAGES, Product } from '../data/lumeaData';

export const MEDUSA_URL = '/api/medusa';
export const PUBLISHABLE_KEY =
  'pk_c5a9f95143ab5a9a320e6c3d8016d47781d2f9c60ec582b54bc39d914c150613';

export const PRODUCT_FIELDS =
  'id,title,handle,description,thumbnail,collection_id,metadata,*images,*variants,*variants.prices,*variants.calculated_price';

export interface MedusaRegion {
  id: string;
  name: string;
  currency_code: string;
  countries?: { iso_2: string; display_name: string }[];
}

export interface MedusaCollection {
  id: string;
  title: string;
  handle: string;
  metadata?: { rank?: number; description?: string; [key: string]: unknown } | null;
}

export interface MedusaPrice {
  id: string;
  currency_code: string;
  amount: number;
}

export interface MedusaVariant {
  id: string;
  title: string;
  sku?: string | null;
  metadata?: Record<string, unknown> | null;
  calculated_price?: {
    calculated_amount: number;
    original_amount?: number;
    currency_code?: string;
  };
  prices?: MedusaPrice[];
}

export interface MedusaProduct {
  id: string;
  title: string;
  handle: string;
  description: string | null;
  thumbnail: string | null;
  collection_id: string | null;
  metadata?: Record<string, unknown> | null;
  images?: { id: string; url: string; rank?: number }[];
  variants?: MedusaVariant[];
}

export interface MedusaCartLineItem {
  id: string;
  title: string;
  subtitle?: string | null;
  thumbnail?: string | null;
  quantity: number;
  unit_price: number;
  total?: number;
  variant_id?: string | null;
  product_id?: string | null;
  variant_title?: string | null;
}

export interface MedusaCart {
  id: string;
  region_id: string;
  currency_code: string;
  email?: string | null;
  items: MedusaCartLineItem[];
  total: number;
  subtotal: number;
  item_subtotal: number;
  shipping_total: number;
  discount_total: number;
}

export interface MedusaShippingOption {
  id: string;
  name: string;
  amount?: number;
  calculated_price?: { calculated_amount: number };
  type?: { label?: string; description?: string; code?: string };
}

export async function storeFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'x-publishable-api-key': PUBLISHABLE_KEY,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const response = await fetch(`${MEDUSA_URL}${path}`, { ...options, headers });
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }
  return data as T;
}

export async function fetchRegions() {
  return storeFetch<{ regions: MedusaRegion[]; count: number }>(
    '/store/regions?fields=*countries'
  );
}

export async function fetchCollections() {
  return storeFetch<{ collections: MedusaCollection[]; count: number }>(
    '/store/collections?limit=100&fields=id,title,handle,metadata'
  );
}

export async function fetchMedusaProducts(params: {
  limit?: number;
  offset?: number;
  collectionId?: string;
  handle?: string;
  q?: string;
  regionId?: string;
}) {
  const qs = new URLSearchParams();
  qs.set('limit', String(params.limit ?? 24));
  qs.set('offset', String(params.offset ?? 0));
  qs.set('fields', PRODUCT_FIELDS);
  if (params.regionId) qs.set('region_id', params.regionId);
  if (params.collectionId) qs.set('collection_id', params.collectionId);
  if (params.handle) qs.set('handle', params.handle);
  if (params.q && params.q.trim()) qs.set('q', params.q.trim());

  return storeFetch<{ products: MedusaProduct[]; count: number; offset: number; limit: number }>(
    `/store/products?${qs.toString()}`
  );
}

export async function fetchMedusaProductById(productId: string, regionId?: string) {
  const qs = new URLSearchParams({ fields: PRODUCT_FIELDS });
  if (regionId) qs.set('region_id', regionId);
  return storeFetch<{ product: MedusaProduct }>(`/store/products/${productId}?${qs.toString()}`);
}

export async function createMedusaCart(regionId: string) {
  return storeFetch<{ cart: MedusaCart }>('/store/carts', {
    method: 'POST',
    body: JSON.stringify({ region_id: regionId }),
  });
}

export async function fetchMedusaCart(cartId: string) {
  return storeFetch<{ cart: MedusaCart }>(`/store/carts/${cartId}`);
}

export async function addMedusaLineItem(cartId: string, variantId: string, quantity = 1) {
  return storeFetch<{ cart: MedusaCart }>(`/store/carts/${cartId}/line-items`, {
    method: 'POST',
    body: JSON.stringify({ variant_id: variantId, quantity }),
  });
}

export async function updateMedusaLineItem(cartId: string, lineItemId: string, quantity: number) {
  return storeFetch<{ cart: MedusaCart }>(`/store/carts/${cartId}/line-items/${lineItemId}`, {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  });
}

export async function deleteMedusaLineItem(cartId: string, lineItemId: string) {
  return storeFetch<{ id: string; object: string; deleted: boolean; parent?: MedusaCart }>(
    `/store/carts/${cartId}/line-items/${lineItemId}`,
    {
      method: 'DELETE',
    }
  );
}

export async function updateMedusaCart(
  cartId: string,
  payload: {
    email?: string;
    shipping_address?: {
      first_name: string;
      last_name: string;
      address_1: string;
      city: string;
      postal_code: string;
      country_code: string;
      phone?: string;
    };
  }
) {
  return storeFetch<{ cart: MedusaCart }>(`/store/carts/${cartId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchShippingOptions(cartId: string) {
  return storeFetch<{ shipping_options: MedusaShippingOption[] }>(
    `/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`
  );
}

export async function addShippingMethod(cartId: string, optionId: string) {
  return storeFetch<{ cart: MedusaCart }>(`/store/carts/${cartId}/shipping-methods`, {
    method: 'POST',
    body: JSON.stringify({ option_id: optionId }),
  });
}

export async function completeMedusaCartOrder(cartId: string) {
  const { payment_collection } = await storeFetch<{ payment_collection: { id: string } }>(
    '/store/payment-collections',
    {
      method: 'POST',
      body: JSON.stringify({ cart_id: cartId }),
    }
  );
  await storeFetch<{ payment_collection: { id: string } }>(
    `/store/payment-collections/${payment_collection.id}/payment-sessions`,
    {
      method: 'POST',
      body: JSON.stringify({ provider_id: 'pp_system_default' }),
    }
  );
  return storeFetch<{
    type: string;
    order?: { id: string; display_id?: number; total?: number };
    error?: { message?: string };
  }>(`/store/carts/${cartId}/complete`, {
    method: 'POST',
  });
}

function inferCategory(
  title: string,
  collectionHandle?: string
): 'creams' | 'serums' | 'detan' | 'haircare' | 'combos' {
  const h = `${collectionHandle || ''} ${title}`.toLowerCase();
  if (h.includes('combo') || h.includes('duo') || h.includes('kit') || h.includes('pack of')) return 'combos';
  if (h.includes('hair') || h.includes('shampoo') || h.includes('scalp')) return 'haircare';
  if (h.includes('tan') || h.includes('ubtan') || h.includes('scrub')) return 'detan';
  if (h.includes('serum') || h.includes('ampoule')) return 'serums';
  return 'creams';
}

function extractSizeFromTitle(title: string): string {
  const m = title.match(/\b(\d+\s?(?:ml|gm|g))\b/i);
  return m ? m[1] : 'Standard';
}

export function mapMedusaProductToLumea(
  mp: MedusaProduct,
  collectionsById: Record<string, MedusaCollection>
): Product {
  const col = mp.collection_id ? collectionsById[mp.collection_id] : undefined;
  const variants = mp.variants || [];
  const firstVar = variants[0];

  const getVarPrice = (v?: MedusaVariant): number => {
    if (!v) return 499;
    if (typeof v.calculated_price?.calculated_amount === 'number') {
      return Math.round(v.calculated_price.calculated_amount);
    }
    const inr = v.prices?.find((pr) => pr.currency_code?.toLowerCase() === 'inr');
    if (inr && typeof inr.amount === 'number') return Math.round(inr.amount);
    const anyPrice = v.prices?.[0]?.amount;
    return typeof anyPrice === 'number' ? Math.round(anyPrice) : 499;
  };

  const getVarMrp = (v: MedusaVariant | undefined, price: number): number => {
    const compareRaw = v?.metadata?.shopify_compare_at_price;
    const parsed = typeof compareRaw === 'string' || typeof compareRaw === 'number' ? Number(compareRaw) : NaN;
    if (!Number.isNaN(parsed) && parsed > price) {
      return Math.round(parsed);
    }
    return Math.round(price * 1.25);
  };

  const price = getVarPrice(firstVar);
  const mrp = getVarMrp(firstVar, price);
  const pctOff = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 20;

  const sizes =
    variants.length > 0
      ? variants.map((v) => {
          const vp = getVarPrice(v);
          const vmrp = getVarMrp(v, vp);
          const label =
            v.title && v.title !== 'Default Title' ? v.title : extractSizeFromTitle(mp.title);
          return {
            label,
            price: vp,
            mrp: vmrp,
            variantId: v.id,
          };
        })
      : [{ label: extractSizeFromTitle(mp.title), price, mrp }];

  const rawGallery = [
    ...(mp.thumbnail ? [mp.thumbnail] : []),
    ...(mp.images?.map((i) => i.url) || []),
  ].filter(Boolean);
  const dedupedGallery = Array.from(new Set(rawGallery)).slice(0, 6);
  const primaryImage = dedupedGallery[0] || IMAGES.niacinamideSerum;

  const category = inferCategory(mp.title, col?.handle);
  const sizeLabel = sizes[0]?.label || 'Standard';

  const cleanDesc =
    (mp.description || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || `${mp.title} — formulated for Indian weather & daily radiance.`;

  const shortName =
    mp.title.length > 26 ? `${mp.title.slice(0, 24).trim()}…` : mp.title;

  return {
    id: mp.id,
    handle: mp.handle,
    collectionId: mp.collection_id || undefined,
    collectionTitle: col?.title,
    defaultVariantId: firstVar?.id,
    name: mp.title,
    shortName,
    category,
    tags: ['all', category, ...(col?.handle ? [col.handle] : [])],
    price,
    mrp,
    discountBadge: `${pctOff}% OFF`,
    rating: 4.8,
    reviewsCount: '420+',
    tagLabel: col?.title ? col.title.split('&')[0].trim() : 'Medusa Store',
    sizeLabel,
    image: primaryImage,
    gallery: dedupedGallery.length > 0 ? dedupedGallery : [primaryImage],
    subtitle: `LUMEA · ${(col?.title || 'SKINCARE').toUpperCase()}`,
    description: cleanDesc,
    sizes,
  };
}
