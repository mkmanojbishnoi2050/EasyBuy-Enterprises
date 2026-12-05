export type ScreenId =
  | 'home'
  | 'discover'
  | 'shop'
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

export interface StoryItem {
  id: string;
  creator: string;
  shortName: string;
  handle: string;
  avatar: string;
  media: string;
  productId: string;
  productName: string;
  rating: string;
  reviews: string;
  price: number;
  thumb: string;
}

export const STORIES: StoryItem[] = [
  {
    id: 'ananya',
    creator: 'Ananya Sharma',
    shortName: 'Ananya',
    handle: '@ananya.glow',
    avatar: IMAGES.heroGlow,
    media: IMAGES.journalRoutine,
    productId: 'niacinamide-serum',
    productName: 'Niacinamide Glow Serum',
    rating: '4.9',
    reviews: '1,240',
    price: 599,
    thumb: IMAGES.niacinamideSerum,
  },
  {
    id: 'meera',
    creator: 'Meera Nair',
    shortName: 'Meera',
    handle: '@meera.care',
    avatar: IMAGES.aiScanPreview,
    media: IMAGES.hairElixir,
    productId: 'rosemary-serum',
    productName: 'Rosemary Hair Density Serum',
    rating: '4.8',
    reviews: '860',
    price: 749,
    thumb: IMAGES.hairElixir,
  },
  {
    id: 'kavya',
    creator: 'Kavya Rao',
    shortName: 'Kavya',
    handle: '@kavya.skin',
    avatar: IMAGES.niacinamideSerum,
    media: IMAGES.detanPack,
    productId: 'detan-pack',
    productName: 'Botanical De-Tan Pack',
    rating: '4.7',
    reviews: '640',
    price: 499,
    thumb: IMAGES.detanPack,
  },
  {
    id: 'riya',
    creator: 'Riya Malhotra',
    shortName: 'Riya',
    handle: '@riya.m',
    avatar: IMAGES.saffronCream,
    media: IMAGES.saffronCream,
    productId: 'saffron-cream',
    productName: 'Saffron & Niacinamide Cream',
    rating: '4.8',
    reviews: '1,510',
    price: 699,
    thumb: IMAGES.saffronCream,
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

export interface OrderRecord {
  id: string;
  dateLabel: string;
  status: string;
  paymentMethod: string;
  total: number;
  itemsSummary: string;
  isActive?: boolean;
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
  },
  {
    id: 'LUM-7910',
    dateLabel: 'Delivered Nov 18 · UPI',
    status: 'Delivered',
    paymentMethod: 'UPI',
    total: 1298,
    itemsSummary: 'Saffron & Niacinamide Cream + Niacinamide Glow Serum',
    isActive: false,
  },
];
