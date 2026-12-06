export type ScreenId =
  | 'home'
  | 'discover'
  | 'shop'
  | 'categories'
  | 'category'
  | 'product'
  | 'face-scan'
  | 'skin-passport'
  | 'community'
  | 'reels'
  | 'checkout'
  | 'profile'
  | 'bundle-builder'
  | 'barcode-recycle'
  | 'derm-consult'
  | 'lab-safety'
  | 'live-drops'
  | 'skin-diary'
  | 'policy';

export type PolicySlug = 'shipping' | 'returns' | 'privacy' | 'terms' | 'contact';

export const IMAGES = {
  heroGlow:
    'https://lh3.googleusercontent.com/aida/ALJJyrDgF8_QR90XOJyw5uIz4GbRN3SW6jF4znahKiE9uwLDybjJcrSf7OdcKy8U9L-gOJG2RTXEXybqOrLqURDGx1nBO_yIJfd1OGvJAlqAyslaDAxW10AXDehqxNPlSiWmxiAQB_HOM8_vHTonQsGAYsTrE6E9B5JzcqqDduT7mssXTJKVDsQ4OYATOcZ9TYHGoy88Z7ZON5GQ5wW3L3k7SyZ7XELfdsQOgUcwIJNhDNXJ4zdU6mtWegd9RQ',
  aiScanPreview:
    'https://lh3.googleusercontent.com/aida/ALJJyrC-HqEumJlwVfX8gHrze6oI16GUSf7OzqllAyyoEVDHf5OYD1jDkYlEf4i5f2SNs8CVUFY5l8ZfZJG7AL6dN36PWWJ1AxgEoVTqsvM0hBnk4MLW0FULZs3mPt4YtknF1zpxNtABAEompFCRQ0YdPzJu81-SnEEsm9WGU9AcyOgB8-tdky72gnoecevmE-y6vCmhsYtm-rVwmkOPdwh3EnNQIskd52jJJpj12SD1i5q9kWsHwwdzU6oTyhuTOgDP',
  niacinamideSerum:
    'https://lh3.googleusercontent.com/aida/ALJJyrAoTUA9qq199ygqOfTRrfqpocNxP2BiDy03uiSnTuKeljSmC4uk8y7U8Z9oFgW0uasvNxbCN5qCBsJnQLevhDUxoUd4kmUPE-qncWtt_WikH_f9C4Xe4-hDMSqS3Mv5wPTGdi7Jnom-a__2wyCadNu4soWLSxrsBLGBpkaPtsjyrDLz-5MpVAnU5jw3qZfWkJW6_6biZi8rHHcIk-jXn7EzulY8hAqqiiNoIgqFUd0TvgZ1gYTdXJRHouPAyHJ95B4',
  saffronCream:
    'https://lh3.googleusercontent.com/aida/ALJJyrCYW9C6gISLkc_8BnSpknQ3vyJmHu1G-ie8JUrSUDsGETv5iFhlcKGBxkyGYQ9zFhtxMIPt7652GB0wPxf9E5Mg-6DXJszBC_QB1usTDOkcKQIVHF-rFTDgiMNiBsqrLOQYvPZ3ubbPBfBrndrikNUf6UtlDY16hgKZ_Sgm0Lk4P0lSwPkb2vBRpQdlzklW79mGPmnR8IL3f4aPz1SdVUpK86OMf_0Ic_H6YWil3wZW20a1yfVxjVujxjOa',
  detanPack:
    'https://lh3.googleusercontent.com/aida/ALJJyrBI2Nsd2oknwYYpUTO3soy0681i_jBAy4z30TRgDTyhgZasgtjhyZIbQ9NRHNAuA2BT1tl6ED9lRESjpPyjFe3wjsPfNs2Oqq-_Znp6PoiQDcmg_XS3QNzxr49WzYcjw2vINz7ZnjKwzXcn-sSwnzpvdH4LAIros75sTD63iCMjGXH05nHMHIYM_CvsO8Y3vhWO9FnTj6rMlFoO8FbojXHgJ88uh6ob8HXZoTdCM91xqyWIkh67yGeGDw',
  hairElixir:
    'https://lh3.googleusercontent.com/aida/ALJJyrDHRpATRHnPXgq9VwL1MFyUko1AX_V6yPmIT3uMDEXP01szdzV1lgb0cPoK8GLe2I8VrxvRx6hud--4e92fp5tbz7HIQWEtDJrIS8wPCOQgGNcq9Abspd1pDViAeFTqGLMbVj3oGfbh6zOD4oFXgnwwCs4xoOTR27TXueb0YQzCB5g8Y66Ef0ZhKq-GLIlmyrpIr6o418u3cdEhf4j52uPP2mWUvyxOxI7NIYoWRU6JhBOv3rbPPzq0oLU',
  journalRoutine:
    'https://lh3.googleusercontent.com/aida/ALJJyrA8yI89hIqIGX9020yJ-Looiv2uepPdVUzP5n9qnDrTtcgc3FVw1_nKcjxrpGEauW59y4wbqZvJiOUUN2mGBkZMf1BWysAtZ4aM1LqSFkqVYjKeGCFsejJlLi3Sq_h0i9T0fml1L22Y78bMIi_-RgwXqzGYrhJg7-Ey9B8JpfeOzzHkntGZixuMPhFJTCVPK3VubwcsOlRUN1vfm90EtfJwYFibaLdlIP5ABDKjugD6CbPMrL6aYP80',
  catFaceCreams:
    'https://lh3.googleusercontent.com/aida/ALJJyrAGCAI5BhEDvWDg1y06gUveigLqpmFlOU0ky4pDZm-nCnlAHZbfhZnxys86TqodtovaM3iySvCPQyk2XoVKgmXsK-_pcL2VjD4vA_l7itEFUzaoxsiZK4_LmlhXMzcZypSs11xoO1Z6ycXAAUR5jUazCP9arwvpY4HK5IBgd4E3OS2j3-MniO86A0E1n9VniAZZrI-OU-5zULnESZ19yN0LDv4JhrGqCfZSBOecwml0VmLtHyLUHT1n0A',
  catFaceSerums:
    'https://lh3.googleusercontent.com/aida/ALJJyrBYmMglEU7LxhFVSQwmrcXTgP_ayedmiOFaKh2n5TSgijtnI3DeKYuZdAlneahHLgKdorgfa1hp3msUIhz7esN3G7qyuWwyvjY9fezT2T0B2Z0CqejFf9U8yQgex5JBGkMdJqX-Jpfq_ximyvZ2068Jtx8dVjRV_IRb6esJ45i9eXX9UeBL02U5HqLyKq42f5thLSugA_EbgZ8g3c1Y2pnWEkCNqyCpd3zXJKV19-OGzijhIq9n4BI6vQ',
  catHairCare:
    'https://lh3.googleusercontent.com/aida/ALJJyrChtYrwf-Xdu9COn7oqcxxAf2RkzGGD7S4WXpqlGny6mc5dEtr2Yyf0SeVWwzDwIrNO5kVUERtilDxBTbBAT-QEzJI5t0ZV4Kd-eX7t8xTzJRuAseGiRT69KBmT0ORZsqecBslZtr_JVViyx55EpCsyY9WeC6NUL4cVb2-fr4lyrOI9Sg8P7jlll8O1QcZKOKzC7rgEmIbotnNv8DvsMszbitzhWNxN8KHv6PvPAVFCWUjjVYyBlg',
  catDetanCare:
    'https://lh3.googleusercontent.com/aida/ALJJyrAwrC_5dAzFgVOy2VKciHcq3Y9jeNq9IlvdTGDcIkCnhSdO-tTjaGWGGjW68RB4duPXPOo0v_5GvviwGHGJOL-RKmm0ZGFEbSFQXNhctDRR9tVErfZNryr1yqOw-ZrV660Sv2bW8BeUEcNwMqbNggSIsT2mcq512fw2QHYHDhaikwFNCMupcEBA_BETEhbvj_nXW6zKFfwx5VYUovwXPvQykGv27grcXChPi8sQlx6jk49JE7-r0pM',
};

export interface Product {
  id: string;
  handle?: string;
  collectionId?: string;
  collectionTitle?: string;
  defaultVariantId?: string;
  name: string;
  shortName: string;
  category: 'creams' | 'serums' | 'detan' | 'haircare' | 'combos';
  tags: string[];
  price: number;
  mrp: number;
  discountBadge: string;
  rating: number;
  reviewsCount: string;
  tagLabel: string;
  sizeLabel: string;
  image: string;
  gallery: string[];
  subtitle: string;
  description: string;
  sizes: { label: string; price: number; mrp: number; variantId?: string }[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'saffron-cream',
    handle: 'saffron-niacinamide-cream',
    name: 'Saffron & Niacinamide Cream',
    shortName: 'Saffron Cream',
    category: 'creams',
    tags: ['all', 'creams'],
    price: 699,
    mrp: 899,
    discountBadge: '22% OFF',
    rating: 4.8,
    reviewsCount: '1,510',
    tagLabel: 'Bestseller',
    sizeLabel: '50 g',
    image: IMAGES.saffronCream,
    gallery: [IMAGES.saffronCream, IMAGES.catFaceCreams, IMAGES.journalRoutine],
    subtitle: 'LUMEA · RADIANCE & BARRIER',
    description:
      'Grade-A Kashmiri Saffron and 5% Niacinamide daily barrier cream that deeply hydrates dry cheeks without heaviness in humid weather.',
    sizes: [
      { label: '50 g', price: 699, mrp: 899 },
      { label: '100 g', price: 1099, mrp: 1399 },
    ],
  },
  {
    id: 'niacinamide-serum',
    handle: 'niacinamide-glow-serum',
    name: 'Niacinamide Glow Serum',
    shortName: 'Niacinamide Serum',
    category: 'serums',
    tags: ['all', 'serums'],
    price: 599,
    mrp: 749,
    discountBadge: '20% OFF',
    rating: 4.9,
    reviewsCount: '1,240',
    tagLabel: 'Trending',
    sizeLabel: '30 ml',
    image: IMAGES.niacinamideSerum,
    gallery: [IMAGES.niacinamideSerum, IMAGES.catFaceSerums, IMAGES.journalRoutine],
    subtitle: 'LUMEA · BARRIER & GLOW',
    description:
      '10% Niacinamide + 1% Zinc PCA lightweight daily serum formulated for humid Indian weather to visibly brighten dark spots and calm pores.',
    sizes: [
      { label: '30 ml', price: 599, mrp: 749 },
      { label: '50 ml', price: 899, mrp: 1149 },
    ],
  },
  {
    id: 'detan-pack',
    handle: 'botanical-de-tan-pack',
    name: 'Botanical De-Tan Pack',
    shortName: 'De-Tan Pack',
    category: 'detan',
    tags: ['all', 'detan'],
    price: 499,
    mrp: 649,
    discountBadge: '23% OFF',
    rating: 4.7,
    reviewsCount: '640',
    tagLabel: 'Bestseller',
    sizeLabel: '100 g',
    image: IMAGES.detanPack,
    gallery: [IMAGES.detanPack, IMAGES.catDetanCare, IMAGES.journalRoutine],
    subtitle: 'LUMEA · SUN-TAN RECOVERY',
    description:
      'Kannauj Rosewater, Wild Turmeric, and 1% Kojic Dipalmitate creamy pack that gently removes commute tan without stripping skin.',
    sizes: [
      { label: '100 g', price: 499, mrp: 649 },
      { label: '200 g', price: 849, mrp: 1149 },
    ],
  },
  {
    id: 'rosemary-serum',
    handle: 'rosemary-hair-density-serum',
    name: 'Rosemary Hair Density Serum',
    shortName: 'Rosemary Elixir',
    category: 'haircare',
    tags: ['all', 'haircare', 'serums'],
    price: 749,
    mrp: 950,
    discountBadge: '21% OFF',
    rating: 4.8,
    reviewsCount: '860',
    tagLabel: 'New',
    sizeLabel: '50 ml',
    image: IMAGES.hairElixir,
    gallery: [IMAGES.hairElixir, IMAGES.catHairCare, IMAGES.journalRoutine],
    subtitle: 'LUMEA · SCALP DENSITY',
    description:
      'Water-light Rosemary, Redensyl, and Peptide scalp drops designed to nourish roots and support fuller hair density with zero greasiness.',
    sizes: [
      { label: '50 ml', price: 749, mrp: 950 },
      { label: '100 ml', price: 1299, mrp: 1650 },
    ],
  },
  {
    id: 'oat-face-wash',
    handle: 'gentle-oat-rice-face-wash',
    name: 'Gentle Oat & Rice Face Wash',
    shortName: 'Oat Face Wash',
    category: 'creams',
    tags: ['all', 'creams'],
    price: 399,
    mrp: 499,
    discountBadge: '20% OFF',
    rating: 4.7,
    reviewsCount: '520',
    tagLabel: 'Daily Care',
    sizeLabel: '100 ml',
    image: IMAGES.catFaceCreams,
    gallery: [IMAGES.catFaceCreams, IMAGES.journalRoutine, IMAGES.saffronCream],
    subtitle: 'LUMEA · pH 5.5 CLEANSER',
    description:
      'Sulfate-free colloidal oat and fermented rice water gel cleanser that melts away sweat, urban dust, and sunscreen without tightness.',
    sizes: [
      { label: '100 ml', price: 399, mrp: 499 },
      { label: '200 ml', price: 699, mrp: 899 },
    ],
  },
  {
    id: 'brightening-duo',
    handle: 'brightening-glow-duo',
    name: 'Brightening Glow Duo',
    shortName: 'Glow Duo',
    category: 'combos',
    tags: ['all', 'combos'],
    price: 1149,
    mrp: 1648,
    discountBadge: '30% OFF',
    rating: 4.9,
    reviewsCount: '980',
    tagLabel: 'Value Combo',
    sizeLabel: '2-Step Kit',
    image: IMAGES.journalRoutine,
    gallery: [IMAGES.journalRoutine, IMAGES.niacinamideSerum, IMAGES.saffronCream],
    subtitle: 'LUMEA · VALUE COMBO',
    description:
      'Our #1 AM/PM pairing: 10% Niacinamide Glow Serum (30 ml) + Saffron & Niacinamide Cream (50 g) for calmer barrier and luminous skin.',
    sizes: [
      { label: 'Standard Kit', price: 1149, mrp: 1648 },
      { label: 'Jumbo Kit', price: 1799, mrp: 2548 },
    ],
  },
];

export interface StorySlide {
  id: string;
  media: string;
  caption: string;
  tagLabel?: string;
  productId?: string;
  productName?: string;
  price?: number;
  thumb?: string;
}

export interface StoryItem {
  id: string;
  creator: string;
  shortName: string;
  handle: string;
  timeAgo?: string;
  avatar: string;
  media: string;
  productId: string;
  productName: string;
  rating: string;
  reviews: string;
  price: number;
  thumb: string;
  slides?: StorySlide[];
}

export const STORIES: StoryItem[] = [
  {
    id: 'ananya',
    creator: 'Ananya Sharma',
    shortName: 'Ananya',
    handle: '@ananya.glow',
    timeAgo: '2h',
    avatar: IMAGES.heroGlow,
    media: IMAGES.journalRoutine,
    productId: 'niacinamide-serum',
    productName: 'Niacinamide Glow Serum',
    rating: '4.9',
    reviews: '1,240',
    price: 599,
    thumb: IMAGES.niacinamideSerum,
    slides: [
      {
        id: 'ananya-1',
        media: IMAGES.journalRoutine,
        tagLabel: 'AM Glass-Skin Routine',
        caption: '2 drops of 10% Niacinamide on damp skin — zero stickiness in Mumbai humidity.',
        productId: 'niacinamide-serum',
        productName: 'Niacinamide Glow Serum',
        price: 599,
        thumb: IMAGES.niacinamideSerum,
      },
      {
        id: 'ananya-2',
        media: IMAGES.niacinamideSerum,
        tagLabel: 'After 14 Days',
        caption: 'Calmer T-zone pores and brighter post-acne marks before sunscreen.',
        productId: 'niacinamide-serum',
        productName: 'Niacinamide Glow Serum',
        price: 599,
        thumb: IMAGES.niacinamideSerum,
      },
      {
        id: 'ananya-3',
        media: IMAGES.saffronCream,
        tagLabel: 'Seal With Saffron',
        caption: 'Locking moisture overnight with a pea-sized Saffron & Niacinamide Cream.',
        productId: 'saffron-cream',
        productName: 'Saffron & Niacinamide Cream',
        price: 699,
        thumb: IMAGES.saffronCream,
      },
    ],
  },
  {
    id: 'meera',
    creator: 'Meera Nair',
    shortName: 'Meera',
    handle: '@meera.care',
    timeAgo: '4h',
    avatar: IMAGES.aiScanPreview,
    media: IMAGES.hairElixir,
    productId: 'rosemary-serum',
    productName: 'Rosemary Hair Density Serum',
    rating: '4.8',
    reviews: '860',
    price: 749,
    thumb: IMAGES.hairElixir,
    slides: [
      {
        id: 'meera-1',
        media: IMAGES.hairElixir,
        tagLabel: '3-Min Scalp Ritual',
        caption: 'Water-light Rosemary + Redensyl drops along hairline parting — zero heavy oil.',
        productId: 'rosemary-serum',
        productName: 'Rosemary Hair Density Serum',
        price: 749,
        thumb: IMAGES.hairElixir,
      },
      {
        id: 'meera-2',
        media: IMAGES.catHairCare,
        tagLabel: 'Week 6 Density Check',
        caption: 'Gentle fingertip massage before sleep keeps scalp fresh and fuller.',
        productId: 'rosemary-serum',
        productName: 'Rosemary Hair Density Serum',
        price: 749,
        thumb: IMAGES.hairElixir,
      },
    ],
  },
  {
    id: 'kavya',
    creator: 'Kavya Rao',
    shortName: 'Kavya',
    handle: '@kavya.skin',
    timeAgo: '5h',
    avatar: IMAGES.niacinamideSerum,
    media: IMAGES.detanPack,
    productId: 'detan-pack',
    productName: 'Botanical De-Tan Pack',
    rating: '4.7',
    reviews: '640',
    price: 499,
    thumb: IMAGES.detanPack,
    slides: [
      {
        id: 'kavya-1',
        media: IMAGES.detanPack,
        tagLabel: 'Sunday De-Tan Reset',
        caption: '10 minutes of Ubtan, Rosewater & 1% Kojic to lift commute tan gently.',
        productId: 'detan-pack',
        productName: 'Botanical De-Tan Pack',
        price: 499,
        thumb: IMAGES.detanPack,
      },
      {
        id: 'kavya-2',
        media: IMAGES.catDetanCare,
        tagLabel: 'Instant Fresh Glow',
        caption: 'Rinse with cool water and follow with light barrier hydration.',
        productId: 'detan-pack',
        productName: 'Botanical De-Tan Pack',
        price: 499,
        thumb: IMAGES.detanPack,
      },
    ],
  },
  {
    id: 'riya',
    creator: 'Riya Malhotra',
    shortName: 'Riya',
    handle: '@riya.m',
    timeAgo: '7h',
    avatar: IMAGES.saffronCream,
    media: IMAGES.saffronCream,
    productId: 'saffron-cream',
    productName: 'Saffron & Niacinamide Cream',
    rating: '4.8',
    reviews: '1,510',
    price: 699,
    thumb: IMAGES.saffronCream,
    slides: [
      {
        id: 'riya-1',
        media: IMAGES.saffronCream,
        tagLabel: 'PM Barrier Repair',
        caption: 'Whipped Kashmiri Saffron cream melts right in after an oat cleanse.',
        productId: 'saffron-cream',
        productName: 'Saffron & Niacinamide Cream',
        price: 699,
        thumb: IMAGES.saffronCream,
      },
      {
        id: 'riya-2',
        media: IMAGES.catFaceCreams,
        tagLabel: 'Gentle Oat Prep',
        caption: 'Pairing pH 5.5 Oat & Rice Face Wash before Saffron Cream stops tightness.',
        productId: 'oat-face-wash',
        productName: 'Gentle Oat & Rice Face Wash',
        price: 399,
        thumb: IMAGES.catFaceCreams,
      },
    ],
  },
];

export interface SocialComment {
  id: string;
  author: string;
  text: string;
}

export interface SocialPost {
  id: string;
  type: 'photo' | 'video' | 'qa';
  creatorName: string;
  handle: string;
  avatar: string;
  verified?: boolean;
  meta: string;
  image?: string;
  videoDuration?: string;
  taggedProduct?: {
    name: string;
    shortLabel: string;
    price: number;
  };
  caption: string;
  hashtags?: string[];
  questionTitle?: string;
  likes: number;
  liked?: boolean;
  bookmarked?: boolean;
  following?: boolean;
  commentsCount: number;
  comments: SocialComment[];
}

export const INITIAL_POSTS: SocialPost[] = [
  {
    id: 'post-1',
    type: 'photo',
    creatorName: 'Ananya Sharma',
    handle: 'ananya.glow',
    avatar: IMAGES.heroGlow,
    verified: true,
    meta: 'Mumbai · 2h ago',
    image: IMAGES.journalRoutine,
    taggedProduct: {
      name: 'Niacinamide Glow Serum',
      shortLabel: 'Niacinamide Serum · ₹599',
      price: 599,
    },
    caption:
      'Layering Niacinamide Glow Serum under Saffron Cream kept my barrier calm all week in Mumbai humidity.',
    hashtags: ['#lumeaglow', '#skincareroutine'],
    likes: 345,
    commentsCount: 24,
    comments: [
      { id: 'c1', author: 'kavya.skin', text: 'Does this pill under sunscreen?' },
      { id: 'c2', author: 'ananya.glow', text: 'Not at all! Wait 30s before SPF.' },
    ],
  },
  {
    id: 'post-2',
    type: 'video',
    creatorName: 'Meera Nair',
    handle: 'meera.care',
    avatar: IMAGES.aiScanPreview,
    verified: true,
    meta: 'Bengaluru · Video Reel · 0:34',
    image: IMAGES.hairElixir,
    videoDuration: '0:34',
    taggedProduct: {
      name: 'Rosemary Hair Density Serum',
      shortLabel: 'Rosemary Serum · ₹749',
      price: 749,
    },
    caption: '3 drops on damp scalp twice a week—zero greasiness!',
    hashtags: ['#haircare', '#rosemaryserum'],
    likes: 512,
    commentsCount: 41,
    comments: [{ id: 'c3', author: 'riya.m', text: 'Ordered mine after this video!' }],
  },
  {
    id: 'post-3',
    type: 'qa',
    creatorName: 'Kavya Rao',
    handle: 'kavya.skin',
    avatar: IMAGES.detanPack,
    verified: false,
    meta: 'Pune · Skin Q&A · 5h ago',
    caption: '',
    questionTitle: 'Can I use Botanical De-Tan Pack twice a week with Niacinamide Glow Serum?',
    likes: 88,
    commentsCount: 6,
    comments: [
      {
        id: 'c4',
        author: 'ananya.glow',
        text: 'Yes! Use the De-Tan pack in the evening, rinse, and follow with 2 drops of Niacinamide Serum.',
      },
    ],
  },
];

export interface OrderLineSummary {
  productId?: string;
  variantId?: string;
  name: string;
  price: number;
  qty: number;
  meta?: string;
  image?: string;
}

export interface OrderRecord {
  id: string;
  dateLabel: string;
  status: string;
  paymentMethod: string;
  total: number;
  itemsSummary: string;
  isActive?: boolean;
  items?: OrderLineSummary[];
}

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'LUM-8492',
    dateLabel: 'Arriving Thursday by 7 PM',
    status: 'Shipped',
    paymentMethod: 'UPI',
    total: 1038,
    itemsSummary: 'Niacinamide Glow Serum + Saffron Cream',
    isActive: true,
    items: [
      {
        productId: 'niacinamide-serum',
        name: 'Niacinamide Glow Serum',
        price: 599,
        qty: 1,
        meta: '30 ml · 20% OFF',
        image: IMAGES.niacinamideSerum,
      },
      {
        productId: 'saffron-cream',
        name: 'Saffron & Niacinamide Cream',
        price: 699,
        qty: 1,
        meta: '50 g · 22% OFF',
        image: IMAGES.saffronCream,
      },
    ],
  },
  {
    id: 'LUM-7910',
    dateLabel: 'Delivered Nov 18 · UPI',
    status: 'Delivered',
    paymentMethod: 'UPI',
    total: 1298,
    itemsSummary: 'Saffron & Niacinamide Cream + Niacinamide Glow Serum',
    isActive: false,
    items: [
      {
        productId: 'saffron-cream',
        name: 'Saffron & Niacinamide Cream',
        price: 699,
        qty: 1,
        meta: '50 g · 22% OFF',
        image: IMAGES.saffronCream,
      },
      {
        productId: 'niacinamide-serum',
        name: 'Niacinamide Glow Serum',
        price: 599,
        qty: 1,
        meta: '30 ml · 20% OFF',
        image: IMAGES.niacinamideSerum,
      },
    ],
  },
];

export interface ReelComment {
  id: string;
  author: string;
  isCreator?: boolean;
  text: string;
  time: string;
  likes: number;
}

export interface ReelEntry {
  id: string;
  category: 'skincare' | 'haircare';
  poster: string;
  avatar: string;
  creatorName: string;
  handle: string;
  verified: boolean;
  durationSec: number;
  viewsLabel: string;
  audioTrack: string;
  match: string;
  title: string;
  caption: string;
  hashtags: string[];
  likes: number;
  shares: number;
  prodKeywords: string[];
  fallbackProdId: string;
  fallbackProdName: string;
  fallbackProdImg: string;
  fallbackPrice: number;
  fallbackMrp: number;
  initialComments: ReelComment[];
}

export const REEL_DATA: ReelEntry[] = [
  {
    id: 'reel-glow',
    category: 'skincare',
    poster: IMAGES.heroGlow,
    avatar: IMAGES.heroGlow,
    creatorName: 'Ananya Sharma',
    handle: 'ananya.glow',
    verified: true,
    durationSec: 24,
    viewsLabel: '142K',
    audioTrack: 'Original Audio · Morning Glass Skin',
    match: '96% Skin Match',
    title: '60-Sec Morning Glass Skin Routine',
    caption:
      '2 drops of 10% Niacinamide on damp skin followed by Saffron Cream before SPF. Zero stickiness even in peak Mumbai humidity!',
    hashtags: ['#glassskin', '#niacinamide', '#indianweather'],
    likes: 1840,
    shares: 312,
    prodKeywords: ['niacinamide', 'serum', 'glow'],
    fallbackProdId: 'niacinamide-serum',
    fallbackProdName: '10% Niacinamide Glow Serum',
    fallbackProdImg: IMAGES.niacinamideSerum,
    fallbackPrice: 599,
    fallbackMrp: 749,
    initialComments: [
      {
        id: 'rc-1',
        author: 'riya.m',
        text: 'Does this pill under matte sunscreen in humid weather?',
        time: '1h',
        likes: 18,
      },
      {
        id: 'rc-2',
        author: 'ananya.glow',
        isCreator: true,
        text: 'Not at all! Wait 30 seconds after tapping the serum in.',
        time: '48m',
        likes: 27,
      },
      {
        id: 'rc-3',
        author: 'kavya.skin',
        text: 'Ordered with GLOW20, super excited to try!',
        time: '20m',
        likes: 6,
      },
    ],
  },
  {
    id: 'reel-scalp',
    category: 'haircare',
    poster: IMAGES.hairElixir,
    avatar: IMAGES.aiScanPreview,
    creatorName: 'Meera Nair',
    handle: 'meera.haircare',
    verified: true,
    durationSec: 34,
    viewsLabel: '98.4K',
    audioTrack: 'Original Audio · Rosemary Density Ritual',
    match: '93% Scalp Match',
    title: '5-Min Rosemary Scalp Massage Before Wash',
    caption:
      'Warm 4 drops of Rosemary Elixir between palms, massage roots gently for 5 minutes, and rinse with a mild cleanser.',
    hashtags: ['#hairgrowth', '#rosemaryoil', '#scalpcare'],
    likes: 1290,
    shares: 198,
    prodKeywords: ['rosemary', 'hair', 'oil'],
    fallbackProdId: 'rosemary-serum',
    fallbackProdName: 'Rosemary Hair Density Serum',
    fallbackProdImg: IMAGES.hairElixir,
    fallbackPrice: 749,
    fallbackMrp: 950,
    initialComments: [
      {
        id: 'rc-4',
        author: 'ananya.glow',
        text: 'Saw baby hairs near my hairline by week 5!',
        time: '2h',
        likes: 14,
      },
      {
        id: 'rc-5',
        author: 'meera.haircare',
        isCreator: true,
        text: 'Consistency twice a week is key ❤️',
        time: '1h',
        likes: 19,
      },
    ],
  },
  {
    id: 'reel-detan',
    category: 'skincare',
    poster: IMAGES.detanPack,
    avatar: IMAGES.niacinamideSerum,
    creatorName: 'Kavya Rao',
    handle: 'kavya.skin',
    verified: true,
    durationSec: 29,
    viewsLabel: '186K',
    audioTrack: 'Sunday Reset · LUMEA Botanicals',
    match: '95% Tan Match',
    title: 'Sunday De-Tan Reset in 10 Minutes',
    caption:
      'Thin layer of Ubtan & Kojic De-Tan Pack after weekend sun exposure. Brightens uneven tone gently without stripping.',
    hashtags: ['#detan', '#sundayreset', '#ubtan'],
    likes: 2150,
    shares: 405,
    prodKeywords: ['tan', 'ubtan', 'pack', 'mask'],
    fallbackProdId: 'detan-pack',
    fallbackProdName: 'Botanical De-Tan Pack',
    fallbackProdImg: IMAGES.detanPack,
    fallbackPrice: 499,
    fallbackMrp: 649,
    initialComments: [
      {
        id: 'rc-6',
        author: 'riya.m',
        text: 'Used before a wedding function—instant fresh glow!',
        time: '3h',
        likes: 22,
      },
    ],
  },
  {
    id: 'reel-barrier',
    category: 'skincare',
    poster: IMAGES.saffronCream,
    avatar: IMAGES.saffronCream,
    creatorName: 'Riya Malhotra',
    handle: 'riya.m',
    verified: true,
    durationSec: 22,
    viewsLabel: '112K',
    audioTrack: 'PM Barrier Repair · Calm Skin',
    match: '94% Hydration Match',
    title: 'Overnight Saffron Barrier Slugging',
    caption:
      'Pea-sized Saffron & Niacinamide Cream over damp mist locks hydration overnight without clogging pores.',
    hashtags: ['#barrierrepair', '#nightroutine', '#saffroncream'],
    likes: 1620,
    shares: 264,
    prodKeywords: ['saffron', 'cream', 'moisturizer'],
    fallbackProdId: 'saffron-cream',
    fallbackProdName: 'Saffron & Niacinamide Cream',
    fallbackProdImg: IMAGES.saffronCream,
    fallbackPrice: 699,
    fallbackMrp: 899,
    initialComments: [
      {
        id: 'rc-7',
        author: 'kavya.skin',
        text: 'Texture feels like whipped silk!',
        time: '50m',
        likes: 11,
      },
    ],
  },
  {
    id: 'reel-serums',
    category: 'skincare',
    poster: IMAGES.catFaceSerums,
    avatar: IMAGES.heroGlow,
    creatorName: 'Ananya Sharma',
    handle: 'ananya.glow',
    verified: true,
    durationSec: 26,
    viewsLabel: '84.5K',
    audioTrack: 'Vitamin C + Niacinamide Layering',
    match: '97% Glow Match',
    title: 'How to Layer Serums Without Pilling',
    caption:
      'Watery serum first on damp skin, wait 20 seconds, seal with light gel moisturizer. Brightens dark spots fast!',
    hashtags: ['#serumlayering', '#darkspots', '#lumeaglow'],
    likes: 1470,
    shares: 229,
    prodKeywords: ['vitamin', 'serum', 'bright'],
    fallbackProdId: 'niacinamide-serum',
    fallbackProdName: '10% Niacinamide Glow Serum',
    fallbackProdImg: IMAGES.niacinamideSerum,
    fallbackPrice: 599,
    fallbackMrp: 749,
    initialComments: [
      {
        id: 'rc-8',
        author: 'meera.haircare',
        text: 'Waiting 20s changed my whole AM routine!',
        time: '2h',
        likes: 15,
      },
    ],
  },
];

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
  postalCode: string;
}

export interface SavedAddressBookEntry extends ShippingAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  isDefault?: boolean;
}

export interface AffiliatePayoutRecord {
  id: string;
  amount: number;
  upiId: string;
  dateLabel: string;
  status: 'Settled' | 'Processing';
}

export interface DiaryState {
  cityKey: 'mumbai' | 'delhi' | 'bengaluru' | 'jaipur';
  streakDays: number;
  lastLoggedDate: string | null;
  stepsCompleted: {
    cleanser: boolean;
    serum: boolean;
    moisturizer: boolean;
    spf: boolean;
  };
}

export interface RecycleState {
  jars: number;
  pickupScheduled: boolean;
  pickupSlot?: string;
}

export interface ConsultBooking {
  doctorId: string;
  doctorName: string;
  mode: 'video' | 'photo';
  slot: string;
  bookedAt: string;
}

export interface CreatorEarnings {
  totalEarned: number;
  availableBalance: number;
  lastPayoutUpi?: string;
  lastPayoutAmount?: number;
  referralClicks?: number;
  convertedOrders?: number;
  payoutHistory?: AffiliatePayoutRecord[];
}

export interface PromoValidation {
  valid: boolean;
  code: string;
  discount: number;
  description: string;
  error?: string;
}

export function validatePromoCode(rawCode: string, subtotal: number): PromoValidation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: true, code: '', discount: 0, description: 'No coupon applied' };
  }
  if (subtotal <= 0) {
    return {
      valid: false,
      code: '',
      discount: 0,
      description: 'Add items to apply coupon',
      error: 'Add items to your bag before applying a coupon.',
    };
  }
  if (code === 'GLOW20') {
    const discount = Math.min(subtotal, Math.round(subtotal * 0.2));
    return { valid: true, code, discount, description: '20% off with GLOW20' };
  }
  if (code === 'LUMEA10') {
    const discount = Math.min(subtotal, Math.round(subtotal * 0.1));
    return { valid: true, code, discount, description: '10% off with LUMEA10' };
  }
  if (code === 'WELCOME200' || code === 'GLOW200') {
    if (subtotal < 799) {
      return {
        valid: false,
        code: '',
        discount: 0,
        description: `Minimum ₹799 required for ${code}`,
        error: `Add ₹${799 - subtotal} more to unlock ₹200 off with ${code}.`,
      };
    }
    return { valid: true, code, discount: Math.min(subtotal, 200), description: `₹200 flat off with ${code}` };
  }
  return {
    valid: false,
    code: '',
    discount: 0,
    description: 'Invalid coupon code',
    error: `Code "${code}" is not valid. Try GLOW20 (20% off), LUMEA10 (10% off), or WELCOME200 (₹200 off ₹799+).`,
  };
}
