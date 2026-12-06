import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  ScreenId,
  PolicySlug,
  PRODUCTS as FALLBACK_PRODUCTS,
  Product,
  INITIAL_POSTS,
  INITIAL_ORDERS,
  REEL_DATA,
  ReelComment,
  SocialPost,
  OrderRecord,
  StoryItem,
  ShippingAddress,
  SavedAddressBookEntry,
  DiaryState,
  RecycleState,
  ConsultBooking,
  CreatorEarnings,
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
import {
  getCategoryEditorialMeta,
  getProductSlug,
  getScreenPath,
  parseAppRoute,
  slugify,
} from '../utils/seo';

export interface BagItem {
  id: string;
  lineItemId?: string;
  variantId?: string;
  productId?: string;
  isBundle?: boolean;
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
const LOCAL_BAG_STORAGE_KEY = 'lumea_local_bag_v1';
const APP_STATE_STORAGE_KEY = 'lumea_app_state_v1';

const DEFAULT_SHIPPING_ADDRESS: ShippingAddress = {
  fullName: 'Ananya Sharma',
  email: 'ananya@lumea.in',
  phone: '9820012345',
  address1: '14 Pali Hill, Bandra West',
  city: 'Mumbai',
  postalCode: '400050',
};

const DEFAULT_SAVED_ADDRESSES: SavedAddressBookEntry[] = [
  {
    id: 'addr-home',
    label: 'Home',
    fullName: 'Ananya Sharma',
    email: 'ananya@lumea.in',
    phone: '9820012345',
    address1: '14 Pali Hill, Bandra West',
    city: 'Mumbai',
    postalCode: '400050',
    isDefault: true,
  },
  {
    id: 'addr-work',
    label: 'Work',
    fullName: 'Ananya Sharma',
    email: 'ananya@lumea.in',
    phone: '9820012345',
    address1: 'One BKC, C Wing 604, Bandra East',
    city: 'Mumbai',
    postalCode: '400051',
    isDefault: false,
  },
];

const DEFAULT_DIARY_STATE: DiaryState = {
  cityKey: 'mumbai',
  streakDays: 7,
  lastLoggedDate: null,
  stepsCompleted: {
    cleanser: true,
    serum: true,
    moisturizer: false,
    spf: false,
  },
};

const DEFAULT_RECYCLE_STATE: RecycleState = {
  jars: 2,
  pickupScheduled: false,
};

const DEFAULT_CREATOR_EARNINGS: CreatorEarnings = {
  totalEarned: 1240,
  availableBalance: 890,
  lastPayoutUpi: 'ananya@okicici',
  lastPayoutAmount: 350,
  referralClicks: 184,
  convertedOrders: 14,
  payoutHistory: [
    {
      id: 'PAY-4902',
      amount: 350,
      upiId: 'ananya@okicici',
      dateLabel: 'Nov 24 · Instant UPI',
      status: 'Settled',
    },
  ],
};

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: 'Ananya Sharma',
    verified: true,
    stars: '★★★★★',
    text: 'Absorbs in seconds even in Mumbai humidity. Zero stickiness and pairs effortlessly under matte sunscreen.',
  },
  {
    id: 'r2',
    author: 'Riya Malhotra · Delhi',
    verified: true,
    stars: '★★★★★',
    text: 'Gentle on combination skin and calms midday T-zone shine. Already on my second bottle.',
  },
];

interface PersistedAppState {
  wishlist?: string[];
  savedReels?: string[];
  followedCreators?: string[];
  likedReelIds?: string[];
  reelCommentsMap?: Record<string, ReelComment[]>;
  posts?: SocialPost[];
  glowCoins?: number;
  skinScore?: number;
  skinProfileKey?: 'combo' | 'oily' | 'dry' | 'tan';
  autoReplenishActive?: boolean;
  orders?: OrderRecord[];
  reviewsByProduct?: Record<string, ReviewItem[]>;
  shippingAddress?: ShippingAddress;
  diaryState?: DiaryState;
  recycleState?: RecycleState;
  bookedConsult?: ConsultBooking | null;
  creatorEarnings?: CreatorEarnings;
  newsletterSubscribed?: boolean;
  isLoggedIn?: boolean;
  savedAddresses?: SavedAddressBookEntry[];
  savedPayoutUpis?: string[];
}

function loadPersistedState(): PersistedAppState {
  try {
    const raw = localStorage.getItem(APP_STATE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadLocalBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildInitialReelComments(): Record<string, ReelComment[]> {
  const map: Record<string, ReelComment[]> = {};
  REEL_DATA.forEach((r) => {
    map[r.id] = r.initialComments;
  });
  return map;
}

function mapCartToBagItems(cart: MedusaCart): BagItem[] {
  return (cart.items || []).map((li) => ({
    id: li.id,
    lineItemId: li.id,
    variantId: li.variant_id || undefined,
    productId: li.product_id || undefined,
    name: li.title,
    meta:
      li.variant_title && li.variant_title !== 'Default Title'
        ? li.variant_title
        : li.subtitle || 'LUMEA Essential',
    price: Math.round(li.unit_price),
    qty: li.quantity,
    image: li.thumbnail || IMAGES.niacinamideSerum,
  }));
}

const VALID_SCREENS = new Set<ScreenId>([
  'home',
  'discover',
  'shop',
  'product',
  'face-scan',
  'skin-passport',
  'community',
  'reels',
  'checkout',
  'profile',
  'bundle-builder',
  'barcode-recycle',
  'derm-consult',
  'lab-safety',
  'live-drops',
  'skin-diary',
  'policy',
  'category',
  'categories',
]);

const VALID_POLICIES = new Set<PolicySlug>(['shipping', 'returns', 'privacy', 'terms', 'contact']);

export interface ActiveCategoryMeta {
  handle: string;
  title: string;
  image?: string;
  keywords?: string[];
}

interface AppContextValue {
  screen: ScreenId;
  navigate: (next: ScreenId, options?: { productId?: string; toast?: string }) => void;
  activePolicy: PolicySlug;
  setActivePolicy: (slug: PolicySlug) => void;
  openPolicy: (slug: PolicySlug) => void;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  activeReelId: string;
  setActiveReelId: (id: string) => void;
  openReel: (reelId?: string) => void;
  activeCategoryMeta: ActiveCategoryMeta | null;
  openCategory: (opts: {
    collectionId?: string | null;
    handle: string;
    title?: string;
    image?: string;
    keywords?: string[];
  }) => void;
  // Live Medusa Catalog & Cart
  region: MedusaRegion | null;
  collections: MedusaCollection[];
  selectedShopCollectionId: string | null;
  setSelectedShopCollectionId: (id: string | null) => void;
  shopSearchQuery: string;
  setShopSearchQuery: (q: string) => void;
  products: Product[];
  catalogProducts: Product[];
  catalogTotalCount: number;
  catalogLoading: boolean;
  hasMoreCatalog: boolean;
  loadCatalogProducts: (opts?: {
    collectionId?: string | null;
    q?: string;
    offset?: number;
    limit?: number;
    append?: boolean;
  }) => Promise<void>;
  loadMoreCatalog: (opts?: { collectionId?: string | null; q?: string }) => Promise<void>;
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
    isBundle?: boolean;
    quantity?: number;
    openBag?: boolean;
  }) => void;
  updateBagQty: (id: string, delta: number) => void;
  removeBagItem: (id: string) => void;
  reorderOrder: (order: OrderRecord) => void;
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
  createPost: (payload: {
    type: 'photo' | 'video';
    caption: string;
    productName: string;
    productPrice: number;
    productId?: string;
    imageUrl?: string;
  }) => void;
  // Unified Reels + Creator follow/save
  savedReels: string[];
  toggleSaveReel: (reelId: string) => void;
  followedCreators: string[];
  toggleFollowCreatorByHandle: (handle: string, creatorName?: string) => void;
  likedReelIds: string[];
  toggleLikeReel: (reelId: string) => void;
  reelCommentsMap: Record<string, ReelComment[]>;
  addReelComment: (reelId: string, text: string) => void;
  // User Wellness & Profile State
  glowCoins: number;
  addGlowCoins: (amount: number) => void;
  skinScore: number;
  setSkinScore: (score: number) => void;
  skinProfileKey: 'combo' | 'oily' | 'dry' | 'tan';
  setSkinProfileKey: (key: 'combo' | 'oily' | 'dry' | 'tan') => void;
  autoReplenishActive: boolean;
  toggleAutoReplenish: () => void;
  orders: OrderRecord[];
  requestOrderReturn: (orderId: string) => void;
  shippingAddress: ShippingAddress;
  setShippingAddress: React.Dispatch<React.SetStateAction<ShippingAddress>>;
  savedAddresses: SavedAddressBookEntry[];
  addSavedAddress: (entry: Omit<SavedAddressBookEntry, 'id'>) => void;
  updateSavedAddress: (id: string, entry: Partial<Omit<SavedAddressBookEntry, 'id'>>) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  isLoggedIn: boolean;
  loginCustomer: (details?: { fullName?: string; email?: string; phone?: string }) => void;
  logoutCustomer: () => void;
  savedPayoutUpis: string[];
  addPayoutUpi: (upiId: string) => boolean;
  removePayoutUpi: (upiId: string) => void;
  diaryState: DiaryState;
  setDiaryState: React.Dispatch<React.SetStateAction<DiaryState>>;
  recycleState: RecycleState;
  setRecycleState: React.Dispatch<React.SetStateAction<RecycleState>>;
  bookedConsult: ConsultBooking | null;
  setBookedConsult: React.Dispatch<React.SetStateAction<ConsultBooking | null>>;
  creatorEarnings: CreatorEarnings;
  withdrawCreatorEarnings: (upiId: string) => boolean;
  newsletterSubscribed: boolean;
  setNewsletterSubscribed: (v: boolean) => void;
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
  getReviewsForProduct: (productId: string) => ReviewItem[];
  addReview: (text: string) => void;
  addProductReview: (productId: string, text: string) => void;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialPersisted = useMemo(() => loadPersistedState(), []);
  const hasSavedWishlist = Array.isArray(initialPersisted.wishlist);
  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') return { screen: 'home' as ScreenId };
    return parseAppRoute(window.location.pathname, window.location.search);
  }, []);

  const [screen, setScreen] = useState<ScreenId>(initialRoute.screen);
  const [activePolicy, setActivePolicy] = useState<PolicySlug>(initialRoute.policySlug || 'shipping');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialRoute.productSlugOrId || FALLBACK_PRODUCTS[1].id
  );
  const [activeReelId, setActiveReelId] = useState<string>(initialRoute.reelId || REEL_DATA[0].id);
  const [homeMode, setHomeMode] = useState<'social' | 'shop'>('social');

  // Medusa state
  const [region, setRegion] = useState<MedusaRegion | null>(null);
  const [collections, setCollections] = useState<MedusaCollection[]>([]);
  const [selectedShopCollectionId, setSelectedShopCollectionId] = useState<string | null>(null);
  const [activeCategoryMeta, setActiveCategoryMeta] = useState<ActiveCategoryMeta | null>(() =>
    initialRoute.collectionHandle
      ? {
          handle: initialRoute.collectionHandle,
          title: getCategoryEditorialMeta(initialRoute.collectionHandle).title,
        }
      : null
  );
  const [shopSearchQuery, setShopSearchQuery] = useState<string>(initialRoute.searchQuery || '');
  const [collectionsMap, setCollectionsMap] = useState<Record<string, MedusaCollection>>({});
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [catalogTotalCount, setCatalogTotalCount] = useState<number>(FALLBACK_PRODUCTS.length);
  const [catalogOffset, setCatalogOffset] = useState<number>(0);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);
  const [medusaCart, setMedusaCart] = useState<MedusaCart | null>(null);
  const [medusaBagItems, setMedusaBagItems] = useState<BagItem[]>([]);
  const [localBagItems, setLocalBagItems] = useState<BagItem[]>(() => loadLocalBag());
  const [shippingOptions, setShippingOptions] = useState<MedusaShippingOption[]>([]);
  const [selectedShippingOptionId, setSelectedShippingOptionId] = useState<string | null>(null);
  const [cartSyncing, setCartSyncing] = useState<boolean>(false);

  const [wishlist, setWishlist] = useState<string[]>(initialPersisted.wishlist ?? []);
  const [savedReels, setSavedReels] = useState<string[]>(
    initialPersisted.savedReels ?? [REEL_DATA[0].id, REEL_DATA[2].id]
  );
  const [followedCreators, setFollowedCreators] = useState<string[]>(
    initialPersisted.followedCreators ?? ['ananya.glow']
  );
  const [likedReelIds, setLikedReelIds] = useState<string[]>(initialPersisted.likedReelIds ?? []);
  const [reelCommentsMap, setReelCommentsMap] = useState<Record<string, ReelComment[]>>(
    () => initialPersisted.reelCommentsMap ?? buildInitialReelComments()
  );
  const [bagModalOpen, setBagModalOpen] = useState(false);
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [composerModalOpen, setComposerModalOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [posts, setPosts] = useState<SocialPost[]>(initialPersisted.posts ?? INITIAL_POSTS);
  const [glowCoins, setGlowCoins] = useState(initialPersisted.glowCoins ?? 420);
  const [skinScore, setSkinScore] = useState(initialPersisted.skinScore ?? 84);
  const [skinProfileKey, setSkinProfileKey] = useState<'combo' | 'oily' | 'dry' | 'tan'>(
    initialPersisted.skinProfileKey ?? 'combo'
  );
  const [autoReplenishActive, setAutoReplenishActive] = useState(
    initialPersisted.autoReplenishActive ?? true
  );
  const [orders, setOrders] = useState<OrderRecord[]>(initialPersisted.orders ?? INITIAL_ORDERS);
  const [reviewsByProduct, setReviewsByProduct] = useState<Record<string, ReviewItem[]>>(
    initialPersisted.reviewsByProduct ?? {}
  );
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>(
    initialPersisted.shippingAddress ?? DEFAULT_SHIPPING_ADDRESS
  );
  const [diaryState, setDiaryState] = useState<DiaryState>(
    initialPersisted.diaryState ?? DEFAULT_DIARY_STATE
  );
  const [recycleState, setRecycleState] = useState<RecycleState>(
    initialPersisted.recycleState ?? DEFAULT_RECYCLE_STATE
  );
  const [bookedConsult, setBookedConsult] = useState<ConsultBooking | null>(
    initialPersisted.bookedConsult ?? null
  );
  const [creatorEarnings, setCreatorEarnings] = useState<CreatorEarnings>(() => ({
    ...DEFAULT_CREATOR_EARNINGS,
    ...(initialPersisted.creatorEarnings ?? {}),
    payoutHistory:
      initialPersisted.creatorEarnings?.payoutHistory ?? DEFAULT_CREATOR_EARNINGS.payoutHistory,
  }));
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(
    initialPersisted.newsletterSubscribed ?? false
  );
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(initialPersisted.isLoggedIn ?? true);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddressBookEntry[]>(
    initialPersisted.savedAddresses && initialPersisted.savedAddresses.length > 0
      ? initialPersisted.savedAddresses
      : DEFAULT_SAVED_ADDRESSES
  );
  const [savedPayoutUpis, setSavedPayoutUpis] = useState<string[]>(
    initialPersisted.savedPayoutUpis && initialPersisted.savedPayoutUpis.length > 0
      ? initialPersisted.savedPayoutUpis
      : ['ananya@okicici']
  );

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
  const hasSavedWishlistRef = useRef<boolean>(hasSavedWishlist);
  const pendingCollectionHandleRef = useRef<string | null>(initialRoute.collectionHandle || null);
  const bootedWithProductRef = useRef<boolean>(
    initialRoute.screen === 'product' && Boolean(initialRoute.productSlugOrId)
  );
  const historyInitializedRef = useRef<boolean>(false);
  const skipNextHistoryPushRef = useRef<boolean>(false);

  const bag = useMemo(() => [...medusaBagItems, ...localBagItems], [medusaBagItems, localBagItems]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Persist local bag items
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_BAG_STORAGE_KEY, JSON.stringify(localBagItems));
    } catch {
      // Ignore quota errors
    }
  }, [localBagItems]);

  // Persist app state
  useEffect(() => {
    try {
      const stateToSave: PersistedAppState = {
        wishlist,
        savedReels,
        followedCreators,
        likedReelIds,
        reelCommentsMap,
        posts,
        glowCoins,
        skinScore,
        skinProfileKey,
        autoReplenishActive,
        orders,
        reviewsByProduct,
        shippingAddress,
        diaryState,
        recycleState,
        bookedConsult,
        creatorEarnings,
        newsletterSubscribed,
        isLoggedIn,
        savedAddresses,
        savedPayoutUpis,
      };
      localStorage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore quota errors
    }
  }, [
    wishlist,
    savedReels,
    followedCreators,
    likedReelIds,
    reelCommentsMap,
    posts,
    glowCoins,
    skinScore,
    skinProfileKey,
    autoReplenishActive,
    orders,
    reviewsByProduct,
    shippingAddress,
    diaryState,
    recycleState,
    bookedConsult,
    creatorEarnings,
    newsletterSubscribed,
    isLoggedIn,
    savedAddresses,
    savedPayoutUpis,
  ]);

  // Browser back/forward navigation support
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseAppRoute(window.location.pathname, window.location.search);
      skipNextHistoryPushRef.current = true;
      setScreen(parsed.screen);
      if (parsed.policySlug && VALID_POLICIES.has(parsed.policySlug)) {
        setActivePolicy(parsed.policySlug);
      }
      if (parsed.productSlugOrId) {
        setSelectedProductId(parsed.productSlugOrId);
      }
      if (parsed.reelId) {
        setActiveReelId(parsed.reelId);
      }
      if (parsed.screen === 'categories') {
        pendingCollectionHandleRef.current = null;
        setSelectedShopCollectionId(null);
        setActiveCategoryMeta(null);
        setShopSearchQuery(parsed.searchQuery || '');
      } else if (parsed.screen === 'shop' || parsed.screen === 'category') {
        setShopSearchQuery(parsed.searchQuery || '');
        if (parsed.collectionHandle) {
          const matchedCol = collections.find(
            (c) => c.handle === parsed.collectionHandle || slugify(c.handle) === slugify(parsed.collectionHandle!)
          );
          if (matchedCol) {
            setSelectedShopCollectionId(matchedCol.id);
            setActiveCategoryMeta({
              handle: matchedCol.handle,
              title: matchedCol.title,
            });
          } else {
            pendingCollectionHandleRef.current = parsed.collectionHandle;
            setSelectedShopCollectionId(null);
            setActiveCategoryMeta({
              handle: parsed.collectionHandle,
              title: getCategoryEditorialMeta(parsed.collectionHandle).title,
            });
          }
        } else {
          pendingCollectionHandleRef.current = null;
          setSelectedShopCollectionId(null);
          if (parsed.screen === 'category') {
            setActiveCategoryMeta({
              handle: 'all',
              title: 'All Skincare Collections',
            });
          }
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [collections]);

  // Keep browser URL cleanly synced with canonical SEO routes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!VALID_SCREENS.has(screen)) return;

    // Wait briefly if booted on /collections/:handle until Medusa collections resolve
    if ((screen === 'shop' || screen === 'category') && pendingCollectionHandleRef.current && collections.length === 0) {
      return;
    }

    const activeProd =
      screen === 'product'
        ? products.find(
            (p) =>
              p.id === selectedProductId ||
              p.handle === selectedProductId ||
              getProductSlug(p) === selectedProductId
          ) ||
          catalogProducts.find(
            (p) =>
              p.id === selectedProductId ||
              p.handle === selectedProductId ||
              getProductSlug(p) === selectedProductId
          ) ||
          FALLBACK_PRODUCTS.find(
            (p) => p.id === selectedProductId || getProductSlug(p) === selectedProductId
          )
        : undefined;

    const activeCol =
      (screen === 'shop' || screen === 'category') && selectedShopCollectionId
        ? collections.find((c) => c.id === selectedShopCollectionId)
        : undefined;

    let nextPath = getScreenPath(screen, {
      product: activeProd,
      collectionHandle:
        activeCol?.handle ||
        (screen === 'category' ? activeCategoryMeta?.handle : null) ||
        pendingCollectionHandleRef.current,
      reelId: activeReelId,
      policySlug: activePolicy,
    });

    if (screen === 'product' && !activeProd && selectedProductId) {
      nextPath = `/products/${encodeURIComponent(selectedProductId)}`;
    }

    const nextFull =
      (screen === 'shop' || screen === 'category') && shopSearchQuery.trim()
        ? `${nextPath}?q=${encodeURIComponent(shopSearchQuery.trim())}`
        : nextPath;

    const currentFull = `${window.location.pathname}${window.location.search}`;
    const hadLegacyQuery =
      window.location.search.includes('product=') ||
      window.location.search.includes('reel=') ||
      window.location.search.includes('screen=') ||
      window.location.search.includes('policy=');

    if (!historyInitializedRef.current) {
      historyInitializedRef.current = true;
      if (hadLegacyQuery && currentFull !== nextFull) {
        window.history.replaceState({}, '', nextFull);
      }
      return;
    }

    if (skipNextHistoryPushRef.current) {
      skipNextHistoryPushRef.current = false;
      return;
    }

    if (currentFull !== nextFull) {
      window.history.pushState({}, '', nextFull);
    }
  }, [
    screen,
    selectedProductId,
    selectedShopCollectionId,
    activeCategoryMeta,
    shopSearchQuery,
    activeReelId,
    activePolicy,
    products,
    catalogProducts,
    collections,
  ]);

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

        if (pendingCollectionHandleRef.current) {
          const targetHandle = pendingCollectionHandleRef.current;
          const matchedCol = sortedCols.find(
            (c) => c.handle === targetHandle || slugify(c.handle) === slugify(targetHandle)
          );
          if (matchedCol) {
            setSelectedShopCollectionId(matchedCol.id);
            setActiveCategoryMeta({
              handle: matchedCol.handle,
              title: matchedCol.title,
            });
          } else {
            setActiveCategoryMeta({
              handle: targetHandle,
              title: getCategoryEditorialMeta(targetHandle).title,
            });
          }
          pendingCollectionHandleRef.current = null;
        }

        const serumCol = sortedCols.find((c) => c.handle === 'face-serums');
        const creamCol = sortedCols.find((c) => c.handle === 'face-creams-moisturizers');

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
          setCatalogOffset(12 + beautyBatch.products.length);
          setCatalogTotalCount(beautyBatch.count || mappedList.length);
          setSelectedProductId((prev) => {
            if (bootedWithProductRef.current) return prev;
            if (prev.startsWith('prod_')) return prev;
            if (mappedList.some((p) => p.handle === prev || getProductSlug(p) === prev)) return prev;
            return mappedList[0].id;
          });
          if (!hasSavedWishlistRef.current) {
            setWishlist(mappedList.slice(0, 2).map((p) => p.id));
          }
        }

        // Restore or create persistent Medusa cart
        const savedCartId = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCartId) {
          try {
            const { cart } = await fetchMedusaCart(savedCartId);
            if (!cancelled && cart?.id) {
              cartIdRef.current = cart.id;
              setMedusaCart(cart);
              setMedusaBagItems(mapCartToBagItems(cart));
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
    async (opts?: {
      collectionId?: string | null;
      q?: string;
      offset?: number;
      limit?: number;
      append?: boolean;
    }) => {
      setCatalogLoading(true);
      try {
        const limit = opts?.limit ?? 24;
        const offset = opts?.offset ?? (opts?.collectionId || opts?.q ? 0 : 12);
        const res = await fetchMedusaProducts({
          limit,
          offset,
          collectionId: opts?.collectionId || undefined,
          q: opts?.q,
          regionId: regionIdRef.current || undefined,
        });
        const colMap = collectionsMapRef.current;
        const mapped = res.products
          .filter((p) => opts?.q || opts?.collectionId || p.collection_id)
          .map((mp) => mapMedusaProductToLumea(mp, colMap));

        if (opts?.append) {
          setCatalogProducts((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            return [...prev, ...mapped.filter((p) => !seen.has(p.id))];
          });
        } else {
          setCatalogProducts(mapped);
        }
        setCatalogOffset(offset + res.products.length);
        setCatalogTotalCount(res.count || mapped.length);
        setProducts((prev) => {
          const merged = new Map(prev.map((p) => [p.id, p]));
          mapped.forEach((p) => merged.set(p.id, p));
          return Array.from(merged.values());
        });
      } catch (err) {
        console.error('Catalog fetch error:', err);
        setToastMessage('Could not refresh catalog');
      } finally {
        setCatalogLoading(false);
      }
    },
    []
  );

  const loadMoreCatalog = useCallback(
    async (opts?: { collectionId?: string | null; q?: string }) => {
      await loadCatalogProducts({
        collectionId: opts?.collectionId,
        q: opts?.q,
        offset: catalogOffset,
        limit: 24,
        append: true,
      });
    },
    [catalogOffset, loadCatalogProducts]
  );

  const hasMoreCatalog = catalogOffset < catalogTotalCount;

  const getProductById = useCallback(
    (idOrHandle: string): Product | undefined => {
      const normalized = slugify(idOrHandle);
      return (
        products.find(
          (p) => p.id === idOrHandle || p.handle === idOrHandle || getProductSlug(p) === normalized
        ) ||
        catalogProducts.find(
          (p) => p.id === idOrHandle || p.handle === idOrHandle || getProductSlug(p) === normalized
        ) ||
        FALLBACK_PRODUCTS.find(
          (p) => p.id === idOrHandle || p.handle === idOrHandle || getProductSlug(p) === normalized
        )
      );
    },
    [products, catalogProducts]
  );

  const ensureProductLoaded = useCallback(
    async (idOrHandle: string): Promise<Product | undefined> => {
      const normalized = slugify(idOrHandle);
      const existing =
        products.find(
          (p) => p.id === idOrHandle || p.handle === idOrHandle || getProductSlug(p) === normalized
        ) ||
        catalogProducts.find(
          (p) => p.id === idOrHandle || p.handle === idOrHandle || getProductSlug(p) === normalized
        );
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
          if (!mp && normalized) {
            const qRes = await fetchMedusaProducts({
              q: normalized.replace(/-/g, ' '),
              limit: 6,
              regionId: regId,
            });
            mp =
              qRes.products.find(
                (item) => slugify(item.handle || item.title) === normalized
              ) ||
              qRes.products[0] ||
              null;
          }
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
      return (
        existing ||
        FALLBACK_PRODUCTS.find(
          (p) => p.id === idOrHandle || p.handle === idOrHandle || getProductSlug(p) === normalized
        ) ||
        products[0]
      );
    },
    [products, catalogProducts]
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

  const openReel = useCallback((reelId?: string) => {
    if (reelId && REEL_DATA.some((r) => r.id === reelId)) {
      setActiveReelId(reelId);
    }
    setScreen('reels');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCategory = useCallback(
    (opts: {
      collectionId?: string | null;
      handle: string;
      title?: string;
      image?: string;
      keywords?: string[];
    }) => {
      const normalizedHandle = slugify(opts.handle);
      if (!normalizedHandle || normalizedHandle === 'all') {
        pendingCollectionHandleRef.current = null;
        setSelectedShopCollectionId(null);
        setActiveCategoryMeta(null);
        setShopSearchQuery('');
        setScreen('categories');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const matchedCol =
        (opts.collectionId ? collections.find((c) => c.id === opts.collectionId) : undefined) ||
        collections.find(
          (c) => c.handle === opts.handle || slugify(c.handle) === normalizedHandle
        ) ||
        (opts.keywords && opts.keywords.length > 0
          ? collections.find((c) => {
              const text = `${c.handle} ${c.title}`.toLowerCase();
              return opts.keywords!.some((kw) => text.includes(kw));
            })
          : undefined);

      const resolvedHandle = matchedCol?.handle || normalizedHandle || 'all';
      const resolvedTitle =
        matchedCol?.title || opts.title || getCategoryEditorialMeta(resolvedHandle).title;

      pendingCollectionHandleRef.current = null;
      setSelectedShopCollectionId(matchedCol ? matchedCol.id : null);
      setActiveCategoryMeta({
        handle: resolvedHandle,
        title: resolvedTitle,
        image: opts.image,
        keywords: opts.keywords,
      });
      setShopSearchQuery('');
      setScreen('category');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [collections]
  );

  const addToBag = useCallback(
    ({
      name,
      price,
      meta = 'LUMEA Essential',
      image,
      variantId,
      productId,
      isBundle = false,
      quantity = 1,
      openBag = false,
    }: {
      name: string;
      price: number;
      meta?: string;
      image?: string;
      variantId?: string;
      productId?: string;
      isBundle?: boolean;
      quantity?: number;
      openBag?: boolean;
    }) => {
      // Bundles & curated multi-step kits never coerce to a random single Medusa product
      const matched = isBundle
        ? undefined
        : (productId
            ? products.find((p) => p.id === productId || p.handle === productId)
            : undefined) ||
          products.find((p) => p.name.toLowerCase() === name.toLowerCase()) ||
          products.find((p) => {
            const firstWord = name.toLowerCase().split(/\s+/)[0];
            return firstWord.length >= 5 && p.name.toLowerCase().includes(firstWord);
          });

      const resolvedVariantId = isBundle
        ? undefined
        : variantId || matched?.defaultVariantId || matched?.sizes?.[0]?.variantId;
      const resolvedImage = image || matched?.image || IMAGES.niacinamideSerum;

      if (resolvedVariantId) {
        setCartSyncing(true);
        (async () => {
          try {
            const cId = await ensureMedusaCart();
            if (cId) {
              const { cart } = await addMedusaLineItem(cId, resolvedVariantId, quantity);
              setMedusaCart(cart);
              setMedusaBagItems(mapCartToBagItems(cart));
              await syncShippingForCart(cart.id);
              setToastMessage(`${name} added to bag`);
              if (openBag) setBagModalOpen(true);
              return;
            }
          } catch (err) {
            console.error('Medusa add line item failed, keeping local bag copy:', err);
          } finally {
            setCartSyncing(false);
          }

          // Fallback to local bag item if Medusa request failed
          setLocalBagItems((prev) => {
            const idx = prev.findIndex((i) => i.name.toLowerCase() === name.toLowerCase());
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = { ...next[idx], qty: next[idx].qty + quantity };
              return next;
            }
            return [
              ...prev,
              {
                id: `local-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
                productId: productId || matched?.id,
                isBundle,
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
        })();
        return;
      }

      // Local item path (custom bundles, multi-step routines, squad deals, offline fallback)
      setLocalBagItems((prev) => {
        const existingIdx = prev.findIndex(
          (i) => i.name.toLowerCase() === name.toLowerCase() && i.price === price
        );
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = { ...copy[existingIdx], qty: copy[existingIdx].qty + quantity };
          return copy;
        }
        return [
          ...prev,
          {
            id: `local-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
            productId: productId || matched?.id,
            isBundle,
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
            setMedusaBagItems(mapCartToBagItems(cart));
          } catch (err) {
            console.error('Medusa qty update error:', err);
          } finally {
            setCartSyncing(false);
          }
        })();
        return;
      }

      setLocalBagItems((prev) =>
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
            setMedusaBagItems(mapCartToBagItems(cart));
            setToastMessage(`Removed ${target.name}`);
          } catch (err) {
            console.error('Medusa remove item error:', err);
          } finally {
            setCartSyncing(false);
          }
        })();
        return;
      }
      setLocalBagItems((prev) => prev.filter((item) => item.id !== id));
      if (target) setToastMessage(`Removed ${target.name}`);
    },
    [bag]
  );

  const reorderOrder = useCallback(
    (order: OrderRecord) => {
      if (order.items && order.items.length > 0) {
        order.items.forEach((line, idx) => {
          addToBag({
            name: line.name,
            price: line.price,
            meta: line.meta || 'Reorder · LUMEA',
            productId: line.productId,
            variantId: line.variantId,
            image: line.image,
            quantity: line.qty,
            openBag: idx === order.items!.length - 1,
          });
        });
      } else {
        addToBag({
          name: order.itemsSummary.split('+')[0]?.trim() || 'Niacinamide Glow Serum',
          price: Math.max(399, order.total),
          meta: `Reorder #${order.id}`,
          openBag: true,
        });
      }
      setToastMessage(`Added items from #${order.id} to bag`);
    },
    [addToBag]
  );

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const toggleSaveReel = useCallback((reelId: string) => {
    setSavedReels((prev) => {
      const exists = prev.includes(reelId);
      setToastMessage(exists ? 'Removed from Saved Reels' : 'Saved to your Profile · Reels');
      return exists ? prev.filter((id) => id !== reelId) : [reelId, ...prev];
    });
  }, []);

  const toggleFollowCreatorByHandle = useCallback((handle: string, creatorName?: string) => {
    const clean = handle.replace(/^@/, '');
    setFollowedCreators((prev) => {
      const exists = prev.includes(clean);
      setToastMessage(
        exists ? `Unfollowed @${clean}` : `Following ${creatorName || `@${clean}`}`
      );
      return exists ? prev.filter((h) => h !== clean) : [...prev, clean];
    });
    setPosts((prev) =>
      prev.map((p) => (p.handle === clean ? { ...p, following: !p.following } : p))
    );
  }, []);

  const toggleLikeReel = useCallback((reelId: string) => {
    setLikedReelIds((prev) =>
      prev.includes(reelId) ? prev.filter((id) => id !== reelId) : [...prev, reelId]
    );
  }, []);

  const addReelComment = useCallback((reelId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setReelCommentsMap((prev) => ({
      ...prev,
      [reelId]: [
        {
          id: `rc-${Date.now()}`,
          author: 'you',
          text: clean,
          time: 'Just now',
          likes: 0,
        },
        ...(prev[reelId] || []),
      ],
    }));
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

  const toggleFollowCreator = useCallback(
    (postId: string) => {
      const target = posts.find((p) => p.id === postId);
      if (target) {
        toggleFollowCreatorByHandle(target.handle, target.creatorName);
      } else {
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, following: !p.following } : p)));
      }
    },
    [posts, toggleFollowCreatorByHandle]
  );

  const toggleBookmarkPost = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const next = !p.bookmarked;
        setToastMessage(next ? 'Saved post to bookmarks' : 'Removed post bookmark');
        return { ...p, bookmarked: next };
      })
    );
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
      imageUrl,
    }: {
      type: 'photo' | 'video';
      caption: string;
      productName: string;
      productPrice: number;
      productId?: string;
      imageUrl?: string;
    }) => {
      const isVideo = type === 'video';
      const newPost: SocialPost = {
        id: `post-${Date.now()}`,
        type,
        creatorName: 'You',
        handle: 'you',
        avatar: IMAGES.heroGlow,
        meta: isVideo ? 'Just now · Video Reel · 0:22' : 'Just now · Photo Post',
        image: imageUrl || (isVideo ? IMAGES.saffronCream : IMAGES.heroGlow),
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
      setGlowCoins((c) => c + 15);
      setComposerModalOpen(false);
      setToastMessage('Post published to Community! (+15 GlowCoins)');
    },
    []
  );

  const addGlowCoins = useCallback((amount: number) => {
    setGlowCoins((c) => c + amount);
  }, []);

  const toggleAutoReplenish = useCallback(() => {
    setAutoReplenishActive((v) => !v);
  }, []);

  const addPayoutUpi = useCallback((upiId: string): boolean => {
    const cleanUpi = upiId.trim();
    if (!cleanUpi.includes('@') || cleanUpi.length < 5) {
      setToastMessage('Enter a valid UPI ID (e.g. ananya@okicici)');
      return false;
    }
    setSavedPayoutUpis((prev) => (prev.includes(cleanUpi) ? prev : [cleanUpi, ...prev]));
    setToastMessage(`Saved UPI ID ${cleanUpi}`);
    return true;
  }, []);

  const removePayoutUpi = useCallback((upiId: string) => {
    setSavedPayoutUpis((prev) => prev.filter((u) => u !== upiId));
    setToastMessage(`Removed UPI ID ${upiId}`);
  }, []);

  const addSavedAddress = useCallback((entry: Omit<SavedAddressBookEntry, 'id'>) => {
    const newEntry: SavedAddressBookEntry = {
      ...entry,
      id: `addr-${Date.now()}`,
    };
    setSavedAddresses((prev) => {
      const next = entry.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [newEntry, ...next];
    });
    if (entry.isDefault) {
      setShippingAddress({
        fullName: entry.fullName,
        email: entry.email,
        phone: entry.phone,
        address1: entry.address1,
        city: entry.city,
        postalCode: entry.postalCode,
      });
    }
    setToastMessage(`Saved "${entry.label}" address`);
  }, []);

  const updateSavedAddress = useCallback(
    (id: string, patch: Partial<Omit<SavedAddressBookEntry, 'id'>>) => {
      setSavedAddresses((prev) => {
        const updated = prev.map((a) => {
          if (a.id === id) return { ...a, ...patch };
          return patch.isDefault ? { ...a, isDefault: false } : a;
        });
        const activeDefault = updated.find((a) => a.isDefault) || updated[0];
        if (activeDefault) {
          setShippingAddress({
            fullName: activeDefault.fullName,
            email: activeDefault.email,
            phone: activeDefault.phone,
            address1: activeDefault.address1,
            city: activeDefault.city,
            postalCode: activeDefault.postalCode,
          });
        }
        return updated;
      });
      setToastMessage('Delivery address updated');
    },
    []
  );

  const deleteSavedAddress = useCallback((id: string) => {
    setSavedAddresses((prev) => {
      if (prev.length <= 1) {
        setToastMessage('Keep at least 1 saved delivery address');
        return prev;
      }
      const filtered = prev.filter((a) => a.id !== id);
      if (!filtered.some((a) => a.isDefault) && filtered[0]) {
        filtered[0] = { ...filtered[0], isDefault: true };
        setShippingAddress({
          fullName: filtered[0].fullName,
          email: filtered[0].email,
          phone: filtered[0].phone,
          address1: filtered[0].address1,
          city: filtered[0].city,
          postalCode: filtered[0].postalCode,
        });
      }
      setToastMessage('Address removed');
      return filtered;
    });
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setSavedAddresses((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target) {
        setShippingAddress({
          fullName: target.fullName,
          email: target.email,
          phone: target.phone,
          address1: target.address1,
          city: target.city,
          postalCode: target.postalCode,
        });
        setToastMessage(`Default delivery set to ${target.label} (${target.city})`);
      }
      return prev.map((a) => ({ ...a, isDefault: a.id === id }));
    });
  }, []);

  const loginCustomer = useCallback(
    (details?: { fullName?: string; email?: string; phone?: string }) => {
      if (details) {
        setShippingAddress((prev) => ({
          ...prev,
          fullName: details.fullName?.trim() || prev.fullName,
          email: details.email?.trim() || prev.email,
          phone: details.phone?.trim() || prev.phone,
        }));
      }
      setIsLoggedIn(true);
      setToastMessage('Welcome back to LUMEA!');
    },
    []
  );

  const logoutCustomer = useCallback(() => {
    setIsLoggedIn(false);
    setToastMessage('Signed out safely');
  }, []);

  const requestOrderReturn = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: 'Return Requested' } : o
      )
    );
    setToastMessage(`Return & pickup request created for #${orderId}`);
  }, []);

  const withdrawCreatorEarnings = useCallback(
    (upiId: string): boolean => {
      const cleanUpi = upiId.trim();
      if (!cleanUpi.includes('@') || cleanUpi.length < 5) {
        setToastMessage('Enter a valid UPI ID (e.g. ananya@okaxis)');
        return false;
      }
      if (creatorEarnings.availableBalance <= 0) {
        setToastMessage('No withdrawable balance right now');
        return false;
      }
      const payout = creatorEarnings.availableBalance;
      const newEntry = {
        id: `PAY-${Math.floor(5000 + Math.random() * 4999)}`,
        amount: payout,
        upiId: cleanUpi,
        dateLabel: 'Just now · Instant UPI',
        status: 'Settled' as const,
      };
      setSavedPayoutUpis((prev) => (prev.includes(cleanUpi) ? prev : [cleanUpi, ...prev]));
      setCreatorEarnings((prev) => ({
        ...prev,
        availableBalance: 0,
        lastPayoutUpi: cleanUpi,
        lastPayoutAmount: payout,
        payoutHistory: [newEntry, ...(prev.payoutHistory || [])],
      }));
      setToastMessage(`₹${payout} UPI payout initiated to ${cleanUpi}`);
      return true;
    },
    [creatorEarnings.availableBalance]
  );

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
      const snapshotLines = bag.map((b) => ({
        productId: b.productId,
        variantId: b.variantId,
        name: b.name,
        price: b.price,
        qty: b.qty,
        meta: b.meta,
        image: b.image,
      }));

      if (customer) {
        setShippingAddress({
          fullName: `${customer.firstName} ${customer.lastName}`.trim(),
          email: customer.email,
          phone: customer.phone,
          address1: customer.address1,
          city: customer.city,
          postalCode: customer.postalCode,
        });
      }

      if (cId && medusaCart && medusaCart.items.length > 0) {
        try {
          await updateMedusaCart(cId, {
            email: customer?.email || shippingAddress.email,
            shipping_address: {
              first_name: customer?.firstName || 'Ananya',
              last_name: customer?.lastName || 'Sharma',
              address_1: customer?.address1 || shippingAddress.address1,
              city: customer?.city || shippingAddress.city,
              postal_code: customer?.postalCode || shippingAddress.postalCode,
              country_code: region?.countries?.[0]?.iso_2 || 'in',
              phone: customer?.phone || shippingAddress.phone,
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
            setMedusaBagItems([]);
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
          setMedusaBagItems([]);
        }
      }

      // Always clear local bag items once order is placed
      setLocalBagItems([]);
      localStorage.removeItem(LOCAL_BAG_STORAGE_KEY);

      setOrders((prev) => [
        {
          id: orderId,
          dateLabel: 'Ordered Just Now · Ships in 24h',
          status: 'Confirmed',
          paymentMethod,
          total,
          itemsSummary,
          isActive: true,
          items: snapshotLines,
        },
        ...prev,
      ]);
      setGlowCoins((c) => c + 25);
      return orderId;
    },
    [bag, medusaCart, region, selectedShippingOptionId, shippingOptions, shippingAddress, syncShippingForCart]
  );

  const getReviewsForProduct = useCallback(
    (productId: string): ReviewItem[] => {
      return [...(reviewsByProduct[productId] || []), ...INITIAL_REVIEWS];
    },
    [reviewsByProduct]
  );

  const addProductReview = useCallback((productId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setReviewsByProduct((prev) => ({
      ...prev,
      [productId]: [
        {
          id: `rev-${Date.now()}`,
          author: 'You · Just now',
          verified: true,
          stars: '★★★★★',
          text: clean,
        },
        ...(prev[productId] || []),
      ],
    }));
    setGlowCoins((c) => c + 10);
    setToastMessage('Review published! (+10 GlowCoins)');
  }, []);

  const reviews = useMemo(
    () => getReviewsForProduct(selectedProductId),
    [getReviewsForProduct, selectedProductId]
  );

  const addReview = useCallback(
    (text: string) => {
      addProductReview(selectedProductId, text);
    },
    [addProductReview, selectedProductId]
  );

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
        activeReelId,
        setActiveReelId,
        openReel,
        activeCategoryMeta,
        openCategory,
        region,
        collections,
        selectedShopCollectionId,
        setSelectedShopCollectionId,
        shopSearchQuery,
        setShopSearchQuery,
        products,
        catalogProducts,
        catalogTotalCount,
        catalogLoading,
        hasMoreCatalog,
        loadCatalogProducts,
        loadMoreCatalog,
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
        reorderOrder,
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
        savedReels,
        toggleSaveReel,
        followedCreators,
        toggleFollowCreatorByHandle,
        likedReelIds,
        toggleLikeReel,
        reelCommentsMap,
        addReelComment,
        glowCoins,
        addGlowCoins,
        skinScore,
        setSkinScore,
        skinProfileKey,
        setSkinProfileKey,
        autoReplenishActive,
        toggleAutoReplenish,
        orders,
        requestOrderReturn,
        shippingAddress,
        setShippingAddress,
        savedAddresses,
        addSavedAddress,
        updateSavedAddress,
        deleteSavedAddress,
        setDefaultAddress,
        isLoggedIn,
        loginCustomer,
        logoutCustomer,
        savedPayoutUpis,
        addPayoutUpi,
        removePayoutUpi,
        diaryState,
        setDiaryState,
        recycleState,
        setRecycleState,
        bookedConsult,
        setBookedConsult,
        creatorEarnings,
        withdrawCreatorEarnings,
        newsletterSubscribed,
        setNewsletterSubscribed,
        placeOrder,
        reviews,
        getReviewsForProduct,
        addReview,
        addProductReview,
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
