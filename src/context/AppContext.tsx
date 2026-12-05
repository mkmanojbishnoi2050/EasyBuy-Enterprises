import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  ScreenId,
  PolicySlug,
  PRODUCTS as FALLBACK_PRODUCTS,
  Product,
  INITIAL_POSTS,
  INITIAL_ORDERS,
  SocialPost,
  OrderRecord,
  StoryItem,
  IMAGES,
} from '../data/lumeaData';
import {
  MedusaRegion,
  MedusaCollection,
  MedusaCart,
  MedusaShippingOption,
  fetchRegions,
  fetchCollections,
  fetchMedusaProducts,
  fetchMedusaProductById,
  createMedusaCart,
  fetchMedusaCart,
  addMedusaLineItem,
  updateMedusaLineItem,
  deleteMedusaLineItem,
  updateMedusaCart,
  fetchShippingOptions,
  addShippingMethod,
  completeMedusaCartOrder,
  mapMedusaProductToLumea,
} from '../services/medusa';

export interface BagItem {
  id: string;
  lineItemId?: string;
  variantId?: string;
  productId?: string;
  name: string;
  meta: string;
  price: number;
  qty: number;
  image: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  verified?: boolean;
  stars: string;
  text: string;
}

const CART_STORAGE_KEY = 'lumea_medusa_cart_id';

interface AppContextValue {
  screen: ScreenId;
  navigate: (next: ScreenId, options?: { productId?: string; toast?: string }) => void;
  activePolicy: PolicySlug;
  setActivePolicy: (slug: PolicySlug) => void;
  openPolicy: (slug: PolicySlug) => void;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  // Live Medusa Catalog & Cart
  region: MedusaRegion | null;
  collections: MedusaCollection[];
  selectedShopCollectionId: string | null;
  setSelectedShopCollectionId: (id: string | null) => void;
  products: Product[];
  catalogProducts: Product[];
  catalogTotalCount: number;
  catalogLoading: boolean;
  loadCatalogProducts: (opts?: {
    collectionId?: string | null;
    q?: string;
    offset?: number;
    limit?: number;
  }) => Promise<void>;
  getProductById: (idOrHandle: string) => Product | undefined;
  ensureProductLoaded: (idOrHandle: string) => Promise<Product | undefined>;
  medusaCart: MedusaCart | null;
  shippingOptions: MedusaShippingOption[];
  selectedShippingOptionId: string | null;
  setSelectedShippingOptionId: (id: string) => void;
  cartSyncing: boolean;
  // Bag helpers
  bag: BagItem[];
  bagCount: number;
  bagSubtotal: number;
  addToBag: (item: {
    name: string;
    price: number;
    meta?: string;
    image?: string;
    variantId?: string;
    productId?: string;
    quantity?: number;
    openBag?: boolean;
  }) => void;
  updateBagQty: (id: string, delta: number) => void;
  removeBagItem: (id: string) => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  bagModalOpen: boolean;
  setBagModalOpen: (open: boolean) => void;
  scanModalOpen: boolean;
  setScanModalOpen: (open: boolean) => void;
  composerModalOpen: boolean;
  setComposerModalOpen: (open: boolean) => void;
  activeStory: StoryItem | null;
  setActiveStory: (story: StoryItem | null) => void;
  posts: SocialPost[];
  toggleLikePost: (postId: string) => void;
  toggleFollowCreator: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  addCommentToPost: (postId: string, text: string) => void;
  createPost: (payload: { type: 'photo' | 'video'; caption: string; productName: string; productPrice: number }) => void;
  glowCoins: number;
  addGlowCoins: (amount: number) => void;
  skinScore: number;
  setSkinScore: (score: number) => void;
  skinProfileKey: 'combo' | 'oily' | 'dry' | 'tan';
  setSkinProfileKey: (key: 'combo' | 'oily' | 'dry' | 'tan') => void;
  autoReplenishActive: boolean;
  toggleAutoReplenish: () => void;
  orders: OrderRecord[];
  placeOrder: (payload: {
    paymentMethod: string;
    total: number;
    itemsSummary: string;
    customer?: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      address1: string;
      city: string;
      postalCode: string;
    };
  }) => Promise<string>;
  reviews: ReviewItem[];
  addReview: (text: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  homeMode: 'social' | 'shop';
  setHomeMode: (mode: 'social' | 'shop') => void;
  quickViewProductId: string | null;
  setQuickViewProductId: (id: string | null) => void;
  infoModal: {
    title: string;
    subtitle: string;
    body: string;
    ctaLabel?: string;
    ctaScreen?: ScreenId;
  } | null;
  setInfoModal: (
    modal: {
      title: string;
      subtitle: string;
      body: string;
      ctaLabel?: string;
      ctaScreen?: ScreenId;
    } | null
  ) => void;
  studioMenuOpen: boolean;
  setStudioMenuOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: 'Ananya Sharma',
    verified: true,
    stars: '★★★★★',
    text: 'Absorbs in seconds even in Mumbai humidity. My cheek spots faded noticeably in 3 weeks without any pilling under SPF.',
  },
  {
    id: 'r2',
    author: 'Riya Malhotra · Delhi',
    verified: false,
    stars: '★★★★★',
    text: 'Zero stickiness and calms T-zone shine by afternoon. Already on my second bottle.',
  },
];

function mapCartToBagItems(cart: MedusaCart): BagItem[] {
  return (cart.items || []).map((li) => ({
    id: li.id,
    lineItemId: li.id,
    variantId: li.variant_id || undefined,
    productId: li.product_id || undefined,
    name: li.title,
    meta: li.variant_title && li.variant_title !== 'Default Title' ? li.variant_title : li.subtitle || 'LUMEA Essential',
    price: Math.round(li.unit_price),
    qty: li.quantity,
    image: li.thumbnail || IMAGES.niacinamideSerum,
  }));
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [activePolicy, setActivePolicy] = useState<PolicySlug>('shipping');
  const [selectedProductId, setSelectedProductId] = useState<string>(FALLBACK_PRODUCTS[1].id);
  const [homeMode, setHomeMode] = useState<'social' | 'shop'>('social');

  // Medusa state
  const [region, setRegion] = useState<MedusaRegion | null>(null);
  const [collections, setCollections] = useState<MedusaCollection[]>([]);
  const [selectedShopCollectionId, setSelectedShopCollectionId] = useState<string | null>(null);
  const [collectionsMap, setCollectionsMap] = useState<Record<string, MedusaCollection>>({});
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [catalogTotalCount, setCatalogTotalCount] = useState<number>(FALLBACK_PRODUCTS.length);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);
  const [medusaCart, setMedusaCart] = useState<MedusaCart | null>(null);
  const [shippingOptions, setShippingOptions] = useState<MedusaShippingOption[]>([]);
  const [selectedShippingOptionId, setSelectedShippingOptionId] = useState<string | null>(null);
  const [cartSyncing, setCartSyncing] = useState<boolean>(false);

  const [bag, setBag] = useState<BagItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [bagModalOpen, setBagModalOpen] = useState(false);
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [composerModalOpen, setComposerModalOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [posts, setPosts] = useState<SocialPost[]>(INITIAL_POSTS);
  const [glowCoins, setGlowCoins] = useState(420);
  const [skinScore, setSkinScore] = useState(84);
  const [skinProfileKey, setSkinProfileKey] = useState<'combo' | 'oily' | 'dry' | 'tan'>('combo');
  const [autoReplenishActive, setAutoReplenishActive] = useState(true);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<{
    title: string;
    subtitle: string;
    body: string;
    ctaLabel?: string;
    ctaScreen?: ScreenId;
  } | null>(null);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);

  const cartIdRef = useRef<string | null>(null);
  const regionIdRef = useRef<string | null>(null);
  const collectionsMapRef = useRef<Record<string, MedusaCollection>>({});

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const syncShippingForCart = useCallback(async (cartId: string) => {
    try {
      const { shipping_options } = await fetchShippingOptions(cartId);
      setShippingOptions(shipping_options || []);
      if (shipping_options?.length > 0) {
        setSelectedShippingOptionId((prev) => prev || shipping_options[0].id);
      }
    } catch {
      // Shipping options can load lazily when cart has items
    }
  }, []);

  const ensureMedusaCart = useCallback(async (): Promise<string | null> => {
    if (cartIdRef.current) return cartIdRef.current;
    const regId = regionIdRef.current;
    if (!regId) return null;
    try {
      const { cart } = await createMedusaCart(regId);
      cartIdRef.current = cart.id;
      localStorage.setItem(CART_STORAGE_KEY, cart.id);
      setMedusaCart(cart);
      await syncShippingForCart(cart.id);
      return cart.id;
    } catch {
      return null;
    }
  }, [syncShippingForCart]);

  // Bootstrap Medusa Regions, Collections, Beauty Showcase Products, and Cart
  useEffect(() => {
    let cancelled = false;
    async function initMedusa() {
      setCatalogLoading(true);
      try {
        const [{ regions }, { collections: cols }] = await Promise.all([
          fetchRegions(),
          fetchCollections(),
        ]);
        if (cancelled) return;

        const primaryRegion = regions[0] || null;
        setRegion(primaryRegion);
        regionIdRef.current = primaryRegion?.id || null;

        const sortedCols = [...cols].sort(
          (a, b) => Number(a.metadata?.rank ?? 99) - Number(b.metadata?.rank ?? 99)
        );
        const colMap: Record<string, MedusaCollection> = {};
        sortedCols.forEach((c) => {
          colMap[c.id] = c;
        });
        collectionsMapRef.current = colMap;
        setCollections(sortedCols);
        setCollectionsMap(colMap);

        // Fetch initial skincare/beauty products from top beauty collections (offset 12 skips generic test tees)
        const serumCol = sortedCols.find((c) => c.handle === 'face-serums');
        const creamCol = sortedCols.find((c) => c.handle === 'face-creams-moisturizers');
        const detanCol = sortedCols.find((c) => c.handle === 'de-tan-packs-kits');
        const hairCol = sortedCols.find((c) => c.handle === 'hair-oils');
        const comboCol = sortedCols.find((c) => c.handle === 'skincare-kits-routines');

        const [beautyBatch, serumBatch, creamBatch] = await Promise.all([
          fetchMedusaProducts({
            limit: 24,
            offset: 12,
            regionId: primaryRegion?.id,
          }),
          serumCol
            ? fetchMedusaProducts({ limit: 6, collectionId: serumCol.id, regionId: primaryRegion?.id })
            : Promise.resolve({ products: [], count: 0, offset: 0, limit: 6 }),
          creamCol
            ? fetchMedusaProducts({ limit: 6, collectionId: creamCol.id, regionId: primaryRegion?.id })
            : Promise.resolve({ products: [], count: 0, offset: 0, limit: 6 }),
        ]);
        if (cancelled) return;

        const featuredRaw = [
          ...serumBatch.products.slice(0, 3),
          ...creamBatch.products.slice(0, 3),
          ...beautyBatch.products.filter((p) => p.collection_id),
        ];
        const uniqueMap = new Map<string, Product>();
        featuredRaw.forEach((mp) => {
          if (!uniqueMap.has(mp.id)) {
            uniqueMap.set(mp.id, mapMedusaProductToLumea(mp, colMap));
          }
        });
        const mappedList = Array.from(uniqueMap.values());

        if (mappedList.length > 0) {
          setProducts(mappedList);
          setCatalogProducts(mappedList.slice(0, 24));
          setCatalogTotalCount(beautyBatch.count || mappedList.length);
          setSelectedProductId((prev) =>
            prev.startsWith('prod_') ? prev : mappedList[0].id
          );
          setWishlist(mappedList.slice(0, 2).map((p) => p.id));
        }

        // Restore or create persistent Medusa cart
        const savedCartId = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCartId) {
          try {
            const { cart } = await fetchMedusaCart(savedCartId);
            if (!cancelled && cart?.id) {
              cartIdRef.current = cart.id;
              setMedusaCart(cart);
              setBag(mapCartToBagItems(cart));
              await syncShippingForCart(cart.id);
            }
          } catch {
            localStorage.removeItem(CART_STORAGE_KEY);
          }
        }
        if (!cartIdRef.current && primaryRegion?.id) {
          const { cart } = await createMedusaCart(primaryRegion.id);
          if (!cancelled && cart?.id) {
            cartIdRef.current = cart.id;
            localStorage.setItem(CART_STORAGE_KEY, cart.id);
            setMedusaCart(cart);
            await syncShippingForCart(cart.id);
          }
        }

        // Suppress unused-var lint on detanCol / hairCol / comboCol if unused
        void detanCol;
        void hairCol;
        void comboCol;
      } catch (err) {
        console.error('Medusa storefront bootstrap warning:', err);
      } finally {
        if (!cancelled) setCatalogLoading(false);
      }
    }
    initMedusa();
    return () => {
      cancelled = true;
    };
  }, [syncShippingForCart]);

  const loadCatalogProducts = useCallback(
    async (opts?: { collectionId?: string | null; q?: string; offset?: number; limit?: number }) => {
      setCatalogLoading(true);
      try {
        const res = await fetchMedusaProducts({
          limit: opts?.limit ?? 24,
          offset: opts?.offset ?? (opts?.collectionId || opts?.q ? 0 : 12),
          collectionId: opts?.collectionId || undefined,
          q: opts?.q,
          regionId: regionIdRef.current || undefined,
        });
        const colMap = collectionsMapRef.current;
        const mapped = res.products
          .filter((p) => opts?.q || opts?.collectionId || p.collection_id)
          .map((mp) => mapMedusaProductToLumea(mp, colMap));
        setCatalogProducts(mapped);
        setCatalogTotalCount(res.count || mapped.length);
        setProducts((prev) => {
          const merged = new Map(prev.map((p) => [p.id, p]));
          mapped.forEach((p) => merged.set(p.id, p));
          return Array.from(merged.values());
        });
      } catch (err) {
        console.error('Catalog fetch error:', err);
        setToastMessage('Could not refresh Medusa catalog');
      } finally {
        setCatalogLoading(false);
      }
    },
    []
  );

  const getProductById = useCallback(
    (idOrHandle: string): Product | undefined => {
      return (
        products.find((p) => p.id === idOrHandle || p.handle === idOrHandle) ||
        catalogProducts.find((p) => p.id === idOrHandle || p.handle === idOrHandle) ||
        FALLBACK_PRODUCTS.find((p) => p.id === idOrHandle)
      );
    },
    [products, catalogProducts]
  );

  const ensureProductLoaded = useCallback(
    async (idOrHandle: string): Promise<Product | undefined> => {
      const existing = products.find((p) => p.id === idOrHandle || p.handle === idOrHandle);
      if (existing && existing.id.startsWith('prod_')) return existing;

      try {
        const regId = regionIdRef.current || undefined;
        let mp = null;
        if (idOrHandle.startsWith('prod_')) {
          const res = await fetchMedusaProductById(idOrHandle, regId);
          mp = res.product;
        } else {
          const res = await fetchMedusaProducts({ handle: idOrHandle, limit: 1, regionId: regId });
          mp = res.products[0] || null;
        }
        if (mp) {
          const mapped = mapMedusaProductToLumea(mp, collectionsMapRef.current);
          setProducts((prev) => {
            const merged = new Map(prev.map((p) => [p.id, p]));
            merged.set(mapped.id, mapped);
            return Array.from(merged.values());
          });
          return mapped;
        }
      } catch {
        // Fallback silently to existing product cache
      }
      return existing || products[0];
    },
    [products]
  );

  const navigate = useCallback(
    (next: ScreenId, options?: { productId?: string; toast?: string }) => {
      if (options?.productId) {
        setSelectedProductId(options.productId);
      }
      if (options?.toast) {
        setToastMessage(options.toast);
      }
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const openPolicy = useCallback((slug: PolicySlug) => {
    setActivePolicy(slug);
    setScreen('policy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToBag = useCallback(
    ({
      name,
      price,
      meta = 'LUMEA Essential',
      image,
      variantId,
      productId,
      quantity = 1,
      openBag = false,
    }: {
      name: string;
      price: number;
      meta?: string;
      image?: string;
      variantId?: string;
      productId?: string;
      quantity?: number;
      openBag?: boolean;
    }) => {
      // Find a matching Medusa product & variant if variantId wasn't passed explicitly
      const matched =
        (productId ? products.find((p) => p.id === productId || p.handle === productId) : undefined) ||
        products.find(
          (p) =>
            p.name.toLowerCase() === name.toLowerCase() ||
            p.name.toLowerCase().includes(name.toLowerCase().split(' ')[0])
        ) ||
        products[0];

      const resolvedVariantId = variantId || matched?.defaultVariantId || matched?.sizes?.[0]?.variantId;
      const resolvedImage = image || matched?.image || IMAGES.niacinamideSerum;

      if (resolvedVariantId) {
        setCartSyncing(true);
        (async () => {
          try {
            const cId = await ensureMedusaCart();
            if (cId) {
              const { cart } = await addMedusaLineItem(cId, resolvedVariantId, quantity);
              setMedusaCart(cart);
              setBag(mapCartToBagItems(cart));
              await syncShippingForCart(cart.id);
              setToastMessage(`${name} added to Medusa bag`);
              if (openBag) setBagModalOpen(true);
              return;
            }
          } catch (err) {
            console.error('Medusa add line item failed:', err);
          } finally {
            setCartSyncing(false);
          }
        })();
        return;
      }

      // Local fallback if no variantId exists
      setBag((prev) => {
        const existingIdx = prev.findIndex((i) => i.name.toLowerCase() === name.toLowerCase());
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = { ...copy[existingIdx], qty: copy[existingIdx].qty + quantity };
          return copy;
        }
        return [
          ...prev,
          {
            id: `${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
            name,
            meta,
            price,
            qty: quantity,
            image: resolvedImage,
          },
        ];
      });
      setToastMessage(`${name} added to bag`);
      if (openBag) setBagModalOpen(true);
    },
    [products, ensureMedusaCart, syncShippingForCart]
  );

  const updateBagQty = useCallback(
    (id: string, delta: number) => {
      const target = bag.find((i) => i.id === id);
      if (!target) return;
      const nextQty = target.qty + delta;

      if (target.lineItemId && cartIdRef.current) {
        const cId = cartIdRef.current;
        setCartSyncing(true);
        (async () => {
          try {
            if (nextQty <= 0) {
              await deleteMedusaLineItem(cId, target.lineItemId!);
            } else {
              await updateMedusaLineItem(cId, target.lineItemId!, nextQty);
            }
            const { cart } = await fetchMedusaCart(cId);
            setMedusaCart(cart);
            setBag(mapCartToBagItems(cart));
          } catch (err) {
            console.error('Medusa qty update error:', err);
          } finally {
            setCartSyncing(false);
          }
        })();
        return;
      }

      setBag((prev) =>
        prev
          .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
          .filter((item) => item.qty > 0)
      );
    },
    [bag]
  );

  const removeBagItem = useCallback(
    (id: string) => {
      const target = bag.find((i) => i.id === id);
      if (target?.lineItemId && cartIdRef.current) {
        const cId = cartIdRef.current;
        setCartSyncing(true);
        (async () => {
          try {
            await deleteMedusaLineItem(cId, target.lineItemId!);
            const { cart } = await fetchMedusaCart(cId);
            setMedusaCart(cart);
            setBag(mapCartToBagItems(cart));
          } catch (err) {
            console.error('Medusa remove item error:', err);
          } finally {
            setCartSyncing(false);
          }
        })();
        return;
      }
      setBag((prev) => prev.filter((item) => item.id !== id));
    },
    [bag]
  );

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const toggleLikePost = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.liked;
        return { ...p, liked: nextLiked, likes: p.likes + (nextLiked ? 1 : -1) };
      })
    );
  }, []);

  const toggleFollowCreator = useCallback((postId: string) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, following: !p.following } : p)));
  }, []);

  const toggleBookmarkPost = useCallback((postId: string) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p)));
  }, []);

  const addCommentToPost = useCallback((postId: string, text: string) => {
    if (!text.trim()) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: p.commentsCount + 1,
              comments: [...p.comments, { id: `c-${Date.now()}`, author: 'you', text: text.trim() }],
            }
          : p
      )
    );
  }, []);

  const createPost = useCallback(
    ({
      type,
      caption,
      productName,
      productPrice,
    }: {
      type: 'photo' | 'video';
      caption: string;
      productName: string;
      productPrice: number;
    }) => {
      const isVideo = type === 'video';
      const newPost: SocialPost = {
        id: `post-${Date.now()}`,
        type,
        creatorName: 'You',
        handle: 'you',
        avatar: IMAGES.heroGlow,
        meta: isVideo ? 'Just now · Video Reel · 0:22' : 'Just now · Photo Post',
        image: isVideo ? IMAGES.saffronCream : IMAGES.heroGlow,
        videoDuration: isVideo ? '0:22' : undefined,
        taggedProduct: {
          name: productName,
          shortLabel: `${productName} · ₹${productPrice}`,
          price: productPrice,
        },
        caption,
        likes: 1,
        commentsCount: 0,
        comments: [],
      };
      setPosts((prev) => [newPost, ...prev]);
      setComposerModalOpen(false);
      setToastMessage('Post published to Community!');
    },
    []
  );

  const addGlowCoins = useCallback((amount: number) => {
    setGlowCoins((c) => c + amount);
  }, []);

  const toggleAutoReplenish = useCallback(() => {
    setAutoReplenishActive((v) => !v);
  }, []);

  const placeOrder = useCallback(
    async ({
      paymentMethod,
      total,
      itemsSummary,
      customer,
    }: {
      paymentMethod: string;
      total: number;
      itemsSummary: string;
      customer?: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        address1: string;
        city: string;
        postalCode: string;
      };
    }): Promise<string> => {
      let orderId = `LUM-${Math.floor(8500 + Math.random() * 1400)}`;
      const cId = cartIdRef.current;

      if (cId && medusaCart && medusaCart.items.length > 0) {
        try {
          await updateMedusaCart(cId, {
            email: customer?.email || 'ananya@lumea.in',
            shipping_address: {
              first_name: customer?.firstName || 'Ananya',
              last_name: customer?.lastName || 'Sharma',
              address_1: customer?.address1 || '14 Pali Hill, Bandra West',
              city: customer?.city || 'Mumbai',
              postal_code: customer?.postalCode || '400001',
              country_code: region?.countries?.[0]?.iso_2 || 'in',
              phone: customer?.phone || '9820012345',
            },
          });

          const shipId = selectedShippingOptionId || shippingOptions[0]?.id;
          if (shipId) {
            await addShippingMethod(cId, shipId);
          }

          const completed = await completeMedusaCartOrder(cId);
          if (completed.type === 'order' && completed.order) {
            orderId = completed.order.display_id
              ? `MED-${completed.order.display_id}`
              : completed.order.id.slice(0, 14).toUpperCase();

            // Create fresh cart for next shopping session
            localStorage.removeItem(CART_STORAGE_KEY);
            cartIdRef.current = null;
            setBag([]);
            setMedusaCart(null);
            if (regionIdRef.current) {
              const { cart: nextCart } = await createMedusaCart(regionIdRef.current);
              cartIdRef.current = nextCart.id;
              localStorage.setItem(CART_STORAGE_KEY, nextCart.id);
              setMedusaCart(nextCart);
              await syncShippingForCart(nextCart.id);
            }
          }
        } catch (err) {
          console.error('Medusa checkout completion fallback:', err);
        }
      }

      setOrders((prev) => [
        {
          id: orderId,
          dateLabel: 'Ordered Just Now · Ships in 24h',
          status: 'Confirmed',
          paymentMethod,
          total,
          itemsSummary,
          isActive: true,
        },
        ...prev,
      ]);
      setGlowCoins((c) => c + 25);
      return orderId;
    },
    [medusaCart, region, selectedShippingOptionId, shippingOptions, syncShippingForCart]
  );

  const addReview = useCallback((text: string) => {
    if (!text.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: 'You · Just now',
        stars: '★★★★★',
        text: text.trim(),
      },
      ...prev,
    ]);
  }, []);

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const bagSubtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);

  void collectionsMap;

  return (
    <AppContext.Provider
      value={{
        screen,
        navigate,
        activePolicy,
        setActivePolicy,
        openPolicy,
        selectedProductId,
        setSelectedProductId,
        region,
        collections,
        selectedShopCollectionId,
        setSelectedShopCollectionId,
        products,
        catalogProducts,
        catalogTotalCount,
        catalogLoading,
        loadCatalogProducts,
        getProductById,
        ensureProductLoaded,
        medusaCart,
        shippingOptions,
        selectedShippingOptionId,
        setSelectedShippingOptionId,
        cartSyncing,
        bag,
        bagCount,
        bagSubtotal,
        addToBag,
        updateBagQty,
        removeBagItem,
        wishlist,
        toggleWishlist,
        bagModalOpen,
        setBagModalOpen,
        scanModalOpen,
        setScanModalOpen,
        composerModalOpen,
        setComposerModalOpen,
        activeStory,
        setActiveStory,
        posts,
        toggleLikePost,
        toggleFollowCreator,
        toggleBookmarkPost,
        addCommentToPost,
        createPost,
        glowCoins,
        addGlowCoins,
        skinScore,
        setSkinScore,
        skinProfileKey,
        setSkinProfileKey,
        autoReplenishActive,
        toggleAutoReplenish,
        orders,
        placeOrder,
        reviews,
        addReview,
        toastMessage,
        showToast,
        homeMode,
        setHomeMode,
        quickViewProductId,
        setQuickViewProductId,
        infoModal,
        setInfoModal,
        studioMenuOpen,
        setStudioMenuOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
