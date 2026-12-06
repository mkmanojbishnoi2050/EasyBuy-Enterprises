import React, { useMemo, useState } from 'react';
import { IMAGES, REEL_DATA, SavedAddressBookEntry, STORIES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { StorefrontFooter } from '../components/StorefrontFooter';
import { copyTextSafe } from '../utils/share';

const SKIN_TYPE_LABELS: Record<'combo' | 'oily' | 'dry' | 'tan', string> = {
  combo: 'Combination Skin',
  oily: 'Oily & Acne-Prone',
  dry: 'Dry & Sensitive',
  tan: 'Tan & Sun-Exposed',
};

const CITY_LABELS: Record<'mumbai' | 'delhi' | 'bengaluru' | 'jaipur', string> = {
  mumbai: 'Mumbai',
  delhi: 'Delhi NCR',
  bengaluru: 'Bengaluru',
  jaipur: 'Jaipur',
};

interface FollowerProfile {
  handle: string;
  name: string;
  avatar: string;
  citySkin: string;
  verified?: boolean;
  mutualNote: string;
}

const SAMPLE_FOLLOWERS: FollowerProfile[] = [
  {
    handle: 'meera.care',
    name: 'Meera Nair',
    avatar: IMAGES.aiScanPreview,
    citySkin: 'Bengaluru · Scalp & Hair',
    verified: true,
    mutualNote: 'Follows you · Liked your serum reel',
  },
  {
    handle: 'kavya.skin',
    name: 'Kavya Rao',
    avatar: IMAGES.niacinamideSerum,
    citySkin: 'Pune · De-Tan & Glow',
    verified: true,
    mutualNote: 'Follows you · Commented on post',
  },
  {
    handle: 'riya.m',
    name: 'Riya Malhotra',
    avatar: IMAGES.saffronCream,
    citySkin: 'Delhi NCR · Barrier Care',
    verified: true,
    mutualNote: 'Follows you · Saved Saffron routine',
  },
  {
    handle: 'zoya.glow',
    name: 'Zoya Khan',
    avatar: IMAGES.detanPack,
    citySkin: 'Hyderabad · Combination',
    mutualNote: 'Follows you · Joined via Bio Link',
  },
  {
    handle: 'aarohi.v',
    name: 'Aarohi Verma',
    avatar: IMAGES.hairElixir,
    citySkin: 'Mumbai · Humid Weather',
    mutualNote: 'Follows you · Active Privé member',
  },
  {
    handle: 'nisha.studio',
    name: 'Nisha Kapoor',
    avatar: IMAGES.catFaceCreams,
    citySkin: 'Jaipur · Dry & Sensitive',
    mutualNote: 'Follows you · 14d routine streak',
  },
];

type ProfileTab = 'overview' | 'earnings' | 'addresses' | 'studio' | 'followers' | 'collections' | 'orders';

export function ProfileScreen() {
  const {
    products,
    posts,
    addToBag,
    bagCount,
    bagSubtotal,
    setBagModalOpen,
    glowCoins,
    skinScore,
    skinProfileKey,
    setSkinProfileKey,
    wishlist,
    savedReels,
    likedReelIds,
    followedCreators,
    toggleFollowCreatorByHandle,
    orders,
    reorderOrder,
    requestOrderReturn,
    autoReplenishActive,
    toggleAutoReplenish,
    newsletterSubscribed,
    setNewsletterSubscribed,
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
    recycleState,
    bookedConsult,
    creatorEarnings,
    withdrawCreatorEarnings,
    setActiveStory,
    setComposerModalOpen,
    setInfoModal,
    setStudioMenuOpen,
    navigate,
    openPolicy,
    openReel,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [networkMode, setNetworkMode] = useState<'followers' | 'following'>('followers');
  const [networkSearch, setNetworkSearch] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // Sign-In Form (when logged out)
  const [loginName, setLoginName] = useState(shippingAddress.fullName || 'Ananya Sharma');
  const [loginPhone, setLoginPhone] = useState(shippingAddress.phone || '9820012345');
  const [loginEmail, setLoginEmail] = useState(shippingAddress.email || 'ananya@lumea.in');

  // UPI Affiliate Input
  const [upiInput, setUpiInput] = useState(
    savedPayoutUpis[0] || creatorEarnings.lastPayoutUpi || 'ananya@okicici'
  );

  // Profile Quick Edit Form
  const [formState, setFormState] = useState({
    fullName: shippingAddress.fullName,
    email: shippingAddress.email,
    phone: shippingAddress.phone,
    address1: shippingAddress.address1,
    city: shippingAddress.city,
    postalCode: shippingAddress.postalCode,
    skinProfileKey,
  });

  // Multiple Addresses CRUD Form
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrDraft, setAddrDraft] = useState<{
    label: 'Home' | 'Work' | 'Other';
    fullName: string;
    phone: string;
    email: string;
    address1: string;
    city: string;
    postalCode: string;
    isDefault: boolean;
  }>({
    label: 'Home',
    fullName: shippingAddress.fullName,
    phone: shippingAddress.phone,
    email: shippingAddress.email,
    address1: '',
    city: shippingAddress.city,
    postalCode: '',
    isDefault: false,
  });

  const savedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );
  const savedReelEntries = useMemo(
    () => REEL_DATA.filter((r) => savedReels.includes(r.id)),
    [savedReels]
  );
  const myPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.handle === 'ananya.glow' ||
          p.handle === '@ananya.glow' ||
          p.handle === 'you' ||
          p.creatorName.toLowerCase().includes(shippingAddress.fullName.toLowerCase()) ||
          p.id.startsWith('post-user-')
      ),
    [posts, shippingAddress.fullName]
  );
  const activeOrder = orders.find((o) => o.isActive) || orders[0];
  const completedStepsCount = Object.values(diaryState.stepsCompleted).filter(Boolean).length;

  const baseFollowersCount = 48200;
  const totalFollowingCount = 311 + followedCreators.length;

  const filteredNetworkList = useMemo(() => {
    const q = networkSearch.trim().toLowerCase();
    const list =
      networkMode === 'followers'
        ? SAMPLE_FOLLOWERS
        : SAMPLE_FOLLOWERS.filter(
            (f) => followedCreators.includes(f.handle) || followedCreators.includes(`@${f.handle}`)
          ).concat(
            followedCreators
              .filter((h) => !SAMPLE_FOLLOWERS.some((f) => f.handle === h.replace(/^@/, '')))
              .map((h) => {
                const clean = h.replace(/^@/, '');
                return {
                  handle: clean,
                  name: clean,
                  avatar: IMAGES.catFaceSerums,
                  citySkin: 'LUMEA Beauty Creator',
                  mutualNote: 'You follow this creator',
                };
              })
          );

    if (!q) return list;
    return list.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.handle.toLowerCase().includes(q) ||
        item.citySkin.toLowerCase().includes(q)
    );
  }, [networkMode, networkSearch, followedCreators]);

  const openEditDrawer = () => {
    setFormState({
      fullName: shippingAddress.fullName,
      email: shippingAddress.email,
      phone: shippingAddress.phone,
      address1: shippingAddress.address1,
      city: shippingAddress.city,
      postalCode: shippingAddress.postalCode,
      skinProfileKey,
    });
    setEditOpen((prev) => !prev);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.fullName.trim() || !formState.phone.trim() || !formState.address1.trim()) {
      showToast('Please enter your name, phone number, and address.');
      return;
    }
    setShippingAddress({
      fullName: formState.fullName.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      address1: formState.address1.trim(),
      city: formState.city.trim() || 'Mumbai',
      postalCode: formState.postalCode.trim() || '400050',
    });
    setSkinProfileKey(formState.skinProfileKey);
    const defaultEntry = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
    if (defaultEntry) {
      updateSavedAddress(defaultEntry.id, {
        fullName: formState.fullName.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
        address1: formState.address1.trim(),
        city: formState.city.trim() || 'Mumbai',
        postalCode: formState.postalCode.trim() || '400050',
      });
    }
    setEditOpen(false);
    showToast('Profile & primary address updated!');
  };

  const openNewAddressForm = () => {
    setEditingAddrId(null);
    setAddrDraft({
      label: 'Other',
      fullName: shippingAddress.fullName,
      phone: shippingAddress.phone,
      email: shippingAddress.email,
      address1: '',
      city: shippingAddress.city,
      postalCode: '',
      isDefault: false,
    });
    setAddrFormOpen(true);
  };

  const openEditAddressForm = (entry: SavedAddressBookEntry) => {
    setEditingAddrId(entry.id);
    setAddrDraft({
      label: entry.label,
      fullName: entry.fullName,
      phone: entry.phone,
      email: entry.email,
      address1: entry.address1,
      city: entry.city,
      postalCode: entry.postalCode,
      isDefault: Boolean(entry.isDefault),
    });
    setAddrFormOpen(true);
  };

  const handleAddressFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addrDraft.fullName.trim().length < 2) {
      showToast('Enter recipient full name.');
      return;
    }
    if (!/^\d{10}$/.test(addrDraft.phone.replace(/\D/g, ''))) {
      showToast('Enter a valid 10-digit mobile number.');
      return;
    }
    if (addrDraft.address1.trim().length < 5) {
      showToast('Enter complete flat, street or landmark address.');
      return;
    }
    if (!/^\d{6}$/.test(addrDraft.postalCode.trim())) {
      showToast('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    if (editingAddrId) {
      updateSavedAddress(editingAddrId, {
        ...addrDraft,
        fullName: addrDraft.fullName.trim(),
        phone: addrDraft.phone.replace(/\D/g, ''),
        email: addrDraft.email.trim() || shippingAddress.email,
        address1: addrDraft.address1.trim(),
        city: addrDraft.city.trim() || 'Mumbai',
        postalCode: addrDraft.postalCode.trim(),
      });
    } else {
      addSavedAddress({
        ...addrDraft,
        fullName: addrDraft.fullName.trim(),
        phone: addrDraft.phone.replace(/\D/g, ''),
        email: addrDraft.email.trim() || shippingAddress.email,
        address1: addrDraft.address1.trim(),
        city: addrDraft.city.trim() || 'Mumbai',
        postalCode: addrDraft.postalCode.trim(),
      });
    }
    setAddrFormOpen(false);
    setEditingAddrId(null);
  };

  const handleSaveUpiOnly = () => {
    addPayoutUpi(upiInput);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    withdrawCreatorEarnings(upiInput);
  };

  const openTabAndScroll = (tab: ProfileTab, mode?: 'followers' | 'following') => {
    if (mode) setNetworkMode(mode);
    setActiveTab(tab);
    document.getElementById('profile-tab-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginName.trim().length < 2 || loginPhone.replace(/\D/g, '').length < 10) {
      showToast('Enter your name and 10-digit mobile number to sign in.');
      return;
    }
    loginCustomer({
      fullName: loginName.trim(),
      phone: loginPhone.replace(/\D/g, '').slice(0, 10),
      email: loginEmail.trim() || 'ananya@lumea.in',
    });
  };

  const studioTools = [
    {
      id: 'face-scan' as const,
      title: 'AI Face Scan',
      badge: `${skinScore}/100 Score`,
      desc: 'Analyze hydration, pores & dark spots in seconds.',
      icon: 'face_retouching_natural',
      gradient: 'from-[#ECFDF5] via-[#D1FAE5]/70 to-[#F0FDF4]',
      border: 'border-[#A7F3D0]',
      iconBg: 'bg-[#09120B] text-[#DCF780]',
    },
    {
      id: 'skin-passport' as const,
      title: 'Skin Passport & Layering',
      badge: 'Verified Safe',
      desc: 'Check active ingredient compatibility & batch codes.',
      icon: 'verified_user',
      gradient: 'from-[#F7FEE7] via-[#ECFCCB]/85 to-[#F0FDF4]',
      border: 'border-[#BEF264]',
      iconBg: 'bg-[#2E5A1C] text-white',
    },
    {
      id: 'skin-diary' as const,
      title: 'Skin Diary & UV',
      badge: `${diaryState.streakDays}d Streak`,
      desc: `${CITY_LABELS[diaryState.cityKey]} UV guidance · ${completedStepsCount}/4 steps today.`,
      icon: 'wb_sunny',
      gradient: 'from-[#ECFEFF] via-[#E0F2FE] to-[#F0F9FF]',
      border: 'border-[#BAE6FD]',
      iconBg: 'bg-[#0284C7] text-white',
    },
    {
      id: 'bundle-builder' as const,
      title: 'Bundle Builder & Quiz',
      badge: 'Save 25%',
      desc: 'Build a custom 3-step AM/PM kit tailored to your skin.',
      icon: 'auto_awesome_mosaic',
      gradient: 'from-[#F3F5FB] via-[#E8EDF9] to-[#F8FAFC]',
      border: 'border-[#C7D2FE]',
      iconBg: 'bg-[#4B63A6] text-white',
    },
    {
      id: 'derm-consult' as const,
      title: 'Derm Consult 1:1',
      badge: bookedConsult ? bookedConsult.slot : 'Book Video',
      desc: bookedConsult
        ? `Booked with ${bookedConsult.doctorName} (${bookedConsult.mode})`
        : 'Video or photo consult with a verified dermatologist.',
      icon: 'medical_services',
      gradient: 'from-[#FFF1F2] via-[#FFE4E6]/75 to-[#FFF5F5]',
      border: 'border-[#FECDD3]',
      iconBg: 'bg-[#E11D48] text-white',
    },
    {
      id: 'lab-safety' as const,
      title: 'Lab COA & Safety',
      badge: 'NABL Certified',
      desc: 'View pH balance, stability & purity lab certificates.',
      icon: 'biotech',
      gradient: 'from-[#F0FDFA] via-[#CCFBF1]/70 to-[#F8FAFC]',
      border: 'border-[#99F6E4]',
      iconBg: 'bg-[#0F766E] text-white',
    },
    {
      id: 'barcode-recycle' as const,
      title: 'Barcode & Jar Recycle',
      badge: `${recycleState.jars} Jars`,
      desc: `${glowCoins} Glow Coins · Scan empty jars for ₹200 credit.`,
      icon: 'qr_code_scanner',
      gradient: 'from-[#FFFBEB] via-[#FEF3C7]/75 to-[#FFF7ED]',
      border: 'border-[#FDE68A]',
      iconBg: 'bg-[#B45309] text-white',
    },
    {
      id: 'live-drops' as const,
      title: 'Live Drops & Squad',
      badge: 'LIVE 8 PM',
      desc: 'Join tonight’s squad deal & creator routine livestream.',
      icon: 'videocam',
      gradient: 'from-[#F5F3FF] via-[#EDE9FE] to-[#F8FAFC]',
      border: 'border-[#DDD6FE]',
      iconBg: 'bg-[#6D28D9] text-white',
    },
  ];

  const orderSteps = [
    { label: 'Confirmed', icon: 'check', done: true },
    { label: 'Packed', icon: 'inventory_2', done: true },
    { label: 'Shipped', icon: 'local_shipping', done: true, current: true },
    { label: 'Delivered', icon: 'home', done: false },
  ];

  // Signed-Out Customer Experience (Full Production Auth Flow)
  if (!isLoggedIn) {
    return (
      <div id="top" className="flex flex-col flex-1 bg-light-background text-light-on-surface">
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-light-outline-variant/80 px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-label="Back to Home"
              className="w-10 h-10 rounded-2xl bg-light-surface-container-low flex items-center justify-center text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back_ios_new
              </span>
            </button>
            <h1 className="font-headline text-title-lg text-light-on-surface">Sign In to LUMEA</h1>
          </div>
          <button
            type="button"
            onClick={() => setBagModalOpen(true)}
            aria-label="Open Bag"
            className="relative w-10 h-10 rounded-2xl bg-light-surface-container-low flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-lime-accent text-on-lime-accent font-label text-[10px] flex items-center justify-center tabular-nums">
                {bagCount}
              </span>
            )}
          </button>
        </header>

        <main className="flex-1 px-4 py-8 flex flex-col items-center justify-center gap-6 max-w-lg mx-auto w-full">
          <div className="w-full rounded-[28px] bg-gradient-to-br from-[#09120B] via-[#122219] to-[#1A2E1A] text-white p-6 shadow-xl flex flex-col gap-3 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DCF780] text-[#09120B] flex items-center justify-center font-display text-headline-lg-mobile font-bold">
              L
            </div>
            <h2 className="font-headline text-headline-lg-mobile text-white">
              Welcome back to LUMEA Privé
            </h2>
            <p className="font-body text-body-sm text-white/75">
              Sign in to access your Skin Passport, Affiliate UPI Earnings, Saved Addresses, Orders &amp; Followers.
            </p>
          </div>

          <form
            onSubmit={handleLoginSubmit}
            className="w-full rounded-2xl bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3.5 shadow-sm"
          >
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Full Name</span>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="Ananya Sharma"
                className="min-h-[44px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Mobile Number</span>
              <input
                type="tel"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="9820012345"
                className="min-h-[44px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] text-light-on-surface-variant">Email Address</span>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="ananya@lumea.in"
                className="min-h-[44px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
              />
            </label>

            <button
              type="submit"
              className="min-h-[48px] rounded-full bg-[#111913] text-[#DCF780] font-label text-label-lg mt-1 transition-transform active:scale-[0.98]"
            >
              Sign In to My Account
            </button>

            <button
              type="button"
              onClick={() => loginCustomer()}
              className="min-h-[44px] rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm"
            >
              Quick Demo Sign-In (Ananya Sharma)
            </button>
          </form>

          <StorefrontFooter />
        </main>
      </div>
    );
  }

  return (
    <div id="top" className="flex flex-col flex-1 bg-light-background text-light-on-surface">
      {/* Sticky Frosted App Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-light-outline-variant/80 px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-label="Back to Home"
            className="w-10 h-10 -ml-1 rounded-2xl bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center text-light-on-surface shrink-0 transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back_ios_new
            </span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-headline text-title-lg text-light-on-surface truncate">@ananya.glow</span>
              <span
                className="material-symbols-outlined text-body-lg text-verified-blue shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                verified
              </span>
            </div>
            <p className="font-body text-[11px] text-light-on-surface-variant truncate">
              LUMEA Privé · {shippingAddress.city} · 48.2K Followers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setBagModalOpen(true)}
            aria-label="Open Shopping Bag"
            className="relative w-10 h-10 rounded-2xl bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center text-light-on-surface transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-lime-accent text-on-lime-accent font-label text-[10px] flex items-center justify-center tabular-nums border border-white">
                {bagCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setComposerModalOpen(true)}
            aria-label="Create new post"
            className="w-10 h-10 rounded-2xl bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center text-light-on-surface transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add_box
            </span>
          </button>
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            aria-label="Log out of account"
            title="Log Out"
            className="w-10 h-10 rounded-2xl bg-light-error-container text-light-error hover:opacity-90 flex items-center justify-center transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
          </button>
          <button
            type="button"
            onClick={() => setStudioMenuOpen(true)}
            aria-label="Open LUMEA Studio tools"
            className="lg:hidden w-10 h-10 rounded-2xl bg-[#111913] text-[#DCF780] flex items-center justify-center transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              apps
            </span>
          </button>
        </div>
      </header>

      {/* Inline Logout Confirmation Banner */}
      {logoutConfirmOpen && (
        <div className="mx-4 mt-3 rounded-2xl bg-light-error-container border border-light-error/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-lumea-card">
          <div>
            <h2 className="font-title text-title-md text-light-on-error-container">Sign out of your account?</h2>
            <p className="font-body text-[12px] text-light-on-error-container/80">
              Your saved addresses, cart, and affiliate earnings remain safely stored on this device.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(false)}
              className="min-h-[38px] rounded-full bg-white text-light-on-surface px-4 py-1.5 font-label text-label-sm border border-light-outline-variant"
            >
              Stay Signed In
            </button>
            <button
              type="button"
              onClick={() => {
                setLogoutConfirmOpen(false);
                logoutCustomer();
              }}
              className="min-h-[38px] rounded-full bg-light-error text-white px-4 py-1.5 font-label text-label-sm"
            >
              Yes, Log Out
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col gap-5 pb-8">
        {/* Atmospheric LUMEA Botanical Hero Banner + Overlapping Profile Card */}
        <section aria-label="User profile header" className="relative flex flex-col">
          <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-[#09120B]">
            <SafeImage
              src={IMAGES.journalRoutine}
              alt="Ananya Glow Studio Cover"
              className="w-full h-full object-cover opacity-50 scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#09120B]/40 via-[#122219]/70 to-light-background"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 right-8 w-52 h-52 rounded-full bg-[#9ED368]/30 blur-3xl animate-lumea-ambient"
            />

            <div className="relative z-10 px-4 pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate('categories')}
                className="min-h-[34px] rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/15 px-3 py-1 font-label text-[11px] text-white inline-flex items-center gap-1 transition-colors"
              >
                <span className="material-symbols-outlined text-body-sm text-[#DCF780]" aria-hidden="true">
                  grid_view
                </span>
                <span>Browse Categories</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !newsletterSubscribed;
                  setNewsletterSubscribed(next);
                  showToast(next ? 'VIP drop alerts enabled!' : 'VIP drop alerts paused');
                }}
                className="min-h-[34px] rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/15 px-3 py-1 font-label text-[11px] text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <span
                  className={`material-symbols-outlined text-body-sm ${
                    newsletterSubscribed ? 'text-[#DCF780]' : 'text-white/70'
                  }`}
                  aria-hidden="true"
                >
                  notifications
                </span>
                <span>{newsletterSubscribed ? 'Alerts On' : 'Alerts Off'}</span>
              </button>
            </div>
          </div>

          <div className="relative z-10 px-4 -mt-12 sm:-mt-14 flex flex-col items-center text-center gap-3.5">
            <button
              type="button"
              onClick={() => setActiveStory(STORIES[0])}
              aria-label="Watch active story"
              className="relative group focus:outline-none"
            >
              <div className="p-[3px] rounded-full bg-gradient-to-tr from-[#9ED368] via-[#10B981] to-[#3B82F6] shadow-lg group-hover:scale-105 transition-transform duration-300">
                <div className="p-[2.5px] rounded-full bg-light-surface">
                  <SafeImage
                    src={IMAGES.heroGlow}
                    alt={shippingAddress.fullName}
                    className="w-24 h-24 rounded-full object-cover"
                  />
                </div>
              </div>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#111913] text-[#DCF780] border-2 border-white px-2.5 py-0.5 font-label text-[10px] leading-none whitespace-nowrap shadow-xs">
                Story
              </span>
            </button>

            <div className="flex flex-col items-center gap-0.5">
              <div className="flex items-center gap-1.5">
                <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
                  {shippingAddress.fullName}
                </h1>
                <span
                  className="material-symbols-outlined text-title-md text-verified-blue"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  verified
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                @ananya.glow · {SKIN_TYPE_LABELS[skinProfileKey]} · {shippingAddress.city}
              </p>
            </div>

            {/* Centered 3-Column Metrics */}
            <div className="w-full max-w-md rounded-2xl bg-light-surface border border-light-outline-variant/80 shadow-xs grid grid-cols-3 items-center py-3 animate-lumea-card">
              <button
                type="button"
                onClick={() => openTabAndScroll('followers', 'followers')}
                className="flex flex-col items-center px-2 border-r border-light-outline-variant hover:opacity-80 transition-opacity"
              >
                <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {(baseFollowersCount / 1000).toFixed(1)}K
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">Followers</span>
              </button>

              <button
                type="button"
                onClick={() => openTabAndScroll('orders')}
                className="flex flex-col items-center px-2 border-r border-light-outline-variant hover:opacity-80 transition-opacity"
              >
                <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {orders.length}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">My Orders</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('skin-passport')}
                className="flex flex-col items-center px-2 hover:opacity-80 transition-opacity"
              >
                <span className="font-headline text-title-lg text-light-tertiary tabular-nums">
                  {skinScore}/100
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">Skin Score</span>
              </button>
            </div>

            {/* Profile Setup & Wallet Strip */}
            <div className="w-full rounded-2xl bg-light-surface border border-light-outline-variant/80 p-4 flex items-center justify-between gap-3 text-left shadow-xs animate-lumea-card">
              <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                <p className="font-title text-title-md text-light-on-surface">
                  Skin Profile &amp; Account Summary
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate tabular-nums">
                  {glowCoins} Coins (₹{glowCoins}) · {savedAddresses.length} Addresses · ₹
                  {creatorEarnings.availableBalance} Payout Ready
                </p>
              </div>
              <button
                type="button"
                onClick={openEditDrawer}
                className={`shrink-0 min-h-[40px] rounded-full px-4 py-1.5 font-label text-label-sm whitespace-nowrap transition-all active:scale-95 ${
                  editOpen
                    ? 'bg-[#111913] text-[#DCF780]'
                    : 'bg-lime-accent text-on-lime-accent shadow-xs'
                }`}
              >
                {editOpen ? 'Close' : '+ Edit'}
              </button>
            </div>

            {/* Quick Edit Personal Details Form */}
            {editOpen && (
              <form
                onSubmit={handleSaveProfile}
                className="w-full rounded-2xl bg-light-surface border border-[#9ED368] p-4 sm:p-5 flex flex-col gap-3.5 text-left shadow-md animate-lumea-card"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Edit Profile &amp; Default Address
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Full Name</span>
                    <input
                      type="text"
                      value={formState.fullName}
                      onChange={(e) => setFormState((s) => ({ ...s, fullName: e.target.value }))}
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Phone Number</span>
                    <input
                      type="tel"
                      value={formState.phone}
                      onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Email</span>
                    <input
                      type="email"
                      value={formState.email}
                      onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Skin Type</span>
                    <select
                      value={formState.skinProfileKey}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          skinProfileKey: e.target.value as 'combo' | 'oily' | 'dry' | 'tan',
                        }))
                      }
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    >
                      <option value="combo">Combination Skin</option>
                      <option value="oily">Oily &amp; Acne-Prone</option>
                      <option value="dry">Dry &amp; Sensitive</option>
                      <option value="tan">Tan &amp; Sun-Exposed</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Delivery Address</span>
                    <input
                      type="text"
                      value={formState.address1}
                      onChange={(e) => setFormState((s) => ({ ...s, address1: e.target.value }))}
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">City</span>
                    <input
                      type="text"
                      value={formState.city}
                      onChange={(e) => setFormState((s) => ({ ...s, city: e.target.value }))}
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">PIN Code</span>
                    <input
                      type="text"
                      value={formState.postalCode}
                      onChange={(e) => setFormState((s) => ({ ...s, postalCode: e.target.value }))}
                      className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                    />
                  </label>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-full bg-[#111913] text-[#DCF780] px-6 py-2 font-label text-label-sm"
                  >
                    Save Details
                  </button>
                </div>
              </form>
            )}

            {/* Dual Signature LUMEA Action Buttons */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => openTabAndScroll('earnings')}
                className="relative overflow-hidden min-h-[48px] rounded-full bg-[#111913] text-[#DCF780] font-label text-label-lg px-5 py-2.5 shadow-sm flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-lumea-sheen"
                />
                <span className="relative z-10 material-symbols-outlined text-title-md" aria-hidden="true">
                  account_balance_wallet
                </span>
                <span className="relative z-10 tabular-nums">
                  Affiliate Earnings · ₹{creatorEarnings.availableBalance.toLocaleString('en-IN')} Ready
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('face-scan')}
                className="min-h-[48px] rounded-full bg-lime-accent text-on-lime-accent font-label text-label-lg px-5 py-2.5 shadow-xs flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  face_retouching_natural
                </span>
                <span>AI Face Scan · Refresh Score</span>
              </button>
            </div>
          </div>
        </section>

        {/* Pill Navigation Tabs (Full Production Hub) */}
        <section id="profile-tab-section" aria-label="Profile hub sections" className="px-4 flex flex-col gap-4">
          <div role="tablist" aria-label="Profile sections" className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: 'overview' as const, label: 'Overview' },
              { id: 'earnings' as const, label: 'Earnings & UPI' },
              { id: 'addresses' as const, label: `Addresses (${savedAddresses.length})` },
              { id: 'studio' as const, label: 'AI Studio' },
              { id: 'followers' as const, label: 'Followers' },
              { id: 'collections' as const, label: `Saved (${savedProducts.length + savedReelEntries.length})` },
              { id: 'orders' as const, label: `Orders (${orders.length})` },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 min-h-[40px] rounded-full px-4 py-1.5 font-label text-label-sm whitespace-nowrap transition-all ${
                    selected
                      ? 'bg-[#111913] text-[#DCF780] shadow-sm'
                      : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-4 animate-lumea-card">
              <div className="flex items-center justify-between gap-3 px-1">
                <span className="font-title text-title-md text-light-on-surface">Primary delivery address</span>
                <button
                  type="button"
                  onClick={() => openTabAndScroll('addresses')}
                  className="rounded-full bg-light-surface border border-light-outline-variant px-3.5 py-1.5 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
                >
                  {shippingAddress.city} · {shippingAddress.postalCode} ({savedAddresses.length} saved)
                </button>
              </div>

              {bagCount > 0 && (
                <div className="rounded-2xl bg-gradient-to-r from-[#ECFDF5] to-[#EBF6DF] border border-[#9ED368]/70 p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-label text-[11px] uppercase tracking-wider text-light-tertiary">
                      In Your Shopping Bag
                    </span>
                    <p className="font-title text-title-md text-light-on-surface tabular-nums">
                      {bagCount} {bagCount === 1 ? 'item' : 'items'} · ₹{bagSubtotal.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setBagModalOpen(true)}
                      className="min-h-[38px] rounded-full bg-white border border-light-outline-variant px-3.5 py-1.5 font-label text-label-sm text-light-on-surface"
                    >
                      View Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('checkout')}
                      className="min-h-[38px] rounded-full bg-[#111913] text-[#DCF780] px-4 py-1.5 font-label text-label-sm"
                    >
                      Checkout →
                    </button>
                  </div>
                </div>
              )}

              {activeOrder && (
                <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-3.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">Active Shipment</span>
                    <button
                      type="button"
                      onClick={() => openPolicy('contact')}
                      className="font-label text-label-sm text-trending-title hover:underline"
                    >
                      WhatsApp Help →
                    </button>
                  </div>

                  <div className="flex gap-3.5 items-center">
                    <div className="w-20 h-20 rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                      <SafeImage
                        src={IMAGES.niacinamideSerum}
                        alt={activeOrder.itemsSummary}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          Order #{activeOrder.id}
                        </span>
                        <span className="font-title text-title-md text-light-on-surface tabular-nums shrink-0">
                          ₹{activeOrder.total.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="font-body text-[12px] text-light-on-surface-variant line-clamp-1">
                        {activeOrder.itemsSummary}
                      </p>
                      <p className="font-label text-[12px] text-[#059669]">{activeOrder.dateLabel}</p>
                    </div>
                  </div>

                  <div className="relative pt-1">
                    <div aria-hidden="true" className="absolute top-4 left-6 right-6 h-1 rounded-full bg-light-surface-container">
                      <div className="h-full w-2/3 rounded-full bg-lime-accent transition-all duration-700" />
                    </div>
                    <div className="relative grid grid-cols-4 gap-1 text-center">
                      {orderSteps.map((step) => (
                        <div key={step.label} className="flex flex-col items-center gap-1">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${
                              step.current
                                ? 'bg-[#111913] text-[#DCF780] border-white shadow-sm'
                                : step.done
                                  ? 'bg-lime-accent text-on-lime-accent border-white'
                                  : 'bg-light-surface-container-low text-light-on-surface-variant border-white'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              {step.icon}
                            </span>
                          </span>
                          <span className="font-label text-[10px] text-light-on-surface">{step.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Account Action Rows */}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => openTabAndScroll('earnings')}
                  className="w-full rounded-2xl bg-light-surface hover:bg-light-surface-container-low/60 border border-light-outline-variant px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        account_balance_wallet
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block">
                        Creator Earnings &amp; UPI Payouts
                      </span>
                      <span className="font-body text-[12px] text-[#059669] tabular-nums truncate block">
                        ₹{creatorEarnings.availableBalance.toLocaleString('en-IN')} Ready · ₹
                        {creatorEarnings.totalEarned.toLocaleString('en-IN')} Earned · Enter UPI ID
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-light-on-surface-variant shrink-0" aria-hidden="true">
                    chevron_right
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openTabAndScroll('addresses')}
                  className="w-full rounded-2xl bg-light-surface hover:bg-light-surface-container-low/60 border border-light-outline-variant px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-light-tertiary-container text-light-tertiary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        location_on
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block">
                        Saved Delivery Addresses ({savedAddresses.length})
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant truncate block">
                        Default: {shippingAddress.address1}, {shippingAddress.city} — Add Home, Work or Other
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-light-on-surface-variant shrink-0" aria-hidden="true">
                    chevron_right
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openTabAndScroll('followers', 'followers')}
                  className="w-full rounded-2xl bg-light-surface hover:bg-light-surface-container-low/60 border border-light-outline-variant px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#FDF2F8] text-[#DB2777] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        group
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block">
                        Followers &amp; Following Network
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums truncate block">
                        48.2K Followers · {totalFollowingCount} Following
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-light-on-surface-variant shrink-0" aria-hidden="true">
                    chevron_right
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openTabAndScroll('studio')}
                  className="w-full rounded-2xl bg-light-surface hover:bg-light-surface-container-low/60 border border-light-outline-variant px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#ECFEFF] text-[#0284C7] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        auto_awesome
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block">
                        AI &amp; Clinical Skin Studio (8 Tools)
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant truncate block">
                        Face Scan · UV Diary · Derm Consult · Lab COA · Jar Recycle · Live Drops
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-light-on-surface-variant shrink-0" aria-hidden="true">
                    chevron_right
                  </span>
                </button>

                <div className="rounded-2xl bg-light-surface border border-light-outline-variant px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#EBF6DF] text-[#2E5A1C] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        autorenew
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block">
                        30-Day Auto-Replenish &amp; Privé
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant block">
                        Save 10% on monthly refills · Liked {likedReelIds.length} reels
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleAutoReplenish();
                      showToast(autoReplenishActive ? 'Auto-Replenish paused' : 'Auto-Replenish resumed');
                    }}
                    className={`min-h-[36px] rounded-full px-3.5 py-1 font-label text-label-sm whitespace-nowrap transition-colors ${
                      autoReplenishActive
                        ? 'bg-[#111913] text-[#DCF780]'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant'
                    }`}
                  >
                    {autoReplenishActive ? 'Active ✓' : 'Paused'}
                  </button>
                </div>

                {/* Policies, Support & Logout Row */}
                <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => openPolicy('shipping')}
                      className="min-h-[36px] rounded-full bg-light-surface-container-low px-3.5 py-1 font-label text-[11px] text-light-on-surface"
                    >
                      Shipping
                    </button>
                    <button
                      type="button"
                      onClick={() => openPolicy('returns')}
                      className="min-h-[36px] rounded-full bg-light-surface-container-low px-3.5 py-1 font-label text-[11px] text-light-on-surface"
                    >
                      Returns
                    </button>
                    <button
                      type="button"
                      onClick={() => openPolicy('privacy')}
                      className="min-h-[36px] rounded-full bg-light-surface-container-low px-3.5 py-1 font-label text-[11px] text-light-on-surface"
                    >
                      Privacy
                    </button>
                    <button
                      type="button"
                      onClick={() => openPolicy('contact')}
                      className="min-h-[36px] rounded-full bg-light-surface-container-low px-3.5 py-1 font-label text-[11px] text-light-on-surface"
                    >
                      Support
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(true)}
                    className="min-h-[38px] rounded-full bg-light-error-container text-light-error px-4 py-1.5 font-label text-label-sm inline-flex items-center gap-1.5 hover:opacity-90"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      logout
                    </span>
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RICH AFFILIATE EARNINGS & UPI DASHBOARD */}
          {activeTab === 'earnings' && (
            <div className="flex flex-col gap-4 animate-lumea-card">
              {/* Rich Forest-Obsidian Affiliate Hero */}
              <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#09120B] via-[#122219] to-[#111A2E] text-white p-5 shadow-md">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full bg-[#DCF780]/20 blur-3xl animate-lumea-ambient"
                />
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-label text-[11px] uppercase tracking-wider text-[#DCF780]">
                        LUMEA Affiliate Program · 15% Commission
                      </span>
                      <h2 className="font-headline text-display-lg-mobile text-white tabular-nums mt-0.5">
                        ₹{creatorEarnings.totalEarned.toLocaleString('en-IN')} Total Earned
                      </h2>
                      <p className="font-body text-body-sm text-white/75 mt-0.5">
                        Friends get 10% off with your link or code · Instant UPI settlement in seconds.
                      </p>
                    </div>
                    <span className="rounded-2xl bg-[#DCF780] text-[#09120B] px-3.5 py-2 font-headline text-title-md tabular-nums shrink-0">
                      ₹{creatorEarnings.availableBalance.toLocaleString('en-IN')} Ready
                    </span>
                  </div>

                  {/* 4 Affiliate KPI Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                      <span className="font-label text-[10px] uppercase tracking-wider text-white/70 block">
                        Ready Balance
                      </span>
                      <span className="font-headline text-title-lg text-[#DCF780] tabular-nums">
                        ₹{creatorEarnings.availableBalance.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                      <span className="font-label text-[10px] uppercase tracking-wider text-white/70 block">
                        Link Clicks
                      </span>
                      <span className="font-headline text-title-lg text-white tabular-nums">
                        {creatorEarnings.referralClicks ?? 184}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                      <span className="font-label text-[10px] uppercase tracking-wider text-white/70 block">
                        Orders Referred
                      </span>
                      <span className="font-headline text-title-lg text-white tabular-nums">
                        {creatorEarnings.convertedOrders ?? 14}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                      <span className="font-label text-[10px] uppercase tracking-wider text-white/70 block">
                        Commission Rate
                      </span>
                      <span className="font-headline text-title-lg text-[#7DD3FC] tabular-nums">15%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enter UPI ID & Instant Payout Card */}
              <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4 shadow-xs">
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Affiliate UPI Payout &amp; Saved UPI IDs
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Enter your UPI ID (GPay, PhonePe, Paytm, BHIM) to withdraw earnings directly to your bank.
                  </p>
                </div>

                {/* Saved UPI ID Chips */}
                {savedPayoutUpis.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {savedPayoutUpis.map((upi) => (
                      <div
                        key={upi}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-label-sm ${
                          upiInput === upi
                            ? 'bg-light-tertiary-container border-[#9ED368] text-light-on-tertiary-container'
                            : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                        }`}
                      >
                        <button type="button" onClick={() => setUpiInput(upi)} className="hover:underline">
                          {upi}
                        </button>
                        {savedPayoutUpis.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePayoutUpi(upi)}
                            aria-label={`Remove ${upi}`}
                            className="text-light-on-surface-variant hover:text-light-error"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleWithdraw} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={upiInput}
                    onChange={(e) => setUpiInput(e.target.value)}
                    placeholder="yourname@okicici / number@ybl"
                    aria-label="Enter Affiliate Payout UPI ID"
                    className="flex-1 min-h-[44px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 font-body text-body-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSaveUpiOnly}
                    className="min-h-[44px] rounded-full bg-light-surface border border-light-outline-variant px-4 py-2 font-label text-label-sm text-light-on-surface whitespace-nowrap"
                  >
                    Save UPI
                  </button>
                  <button
                    type="submit"
                    disabled={creatorEarnings.availableBalance <= 0}
                    className={`min-h-[44px] rounded-full px-5 py-2 font-label text-label-sm whitespace-nowrap transition-transform active:scale-95 ${
                      creatorEarnings.availableBalance > 0
                        ? 'bg-[#111913] text-[#DCF780]'
                        : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                    }`}
                  >
                    {creatorEarnings.availableBalance > 0
                      ? `Withdraw ₹${creatorEarnings.availableBalance} Now`
                      : 'Balance ₹0 (Settled ✓)'}
                  </button>
                </form>

                {/* Referral Link & Code Share Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-light-outline-variant/70">
                  <div className="rounded-xl bg-light-surface-container-low px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-label text-[10px] uppercase tracking-wider text-light-on-surface-variant block">
                        Referral Bio Link
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface truncate block">
                        med.barg.in/@ananya.glow
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await copyTextSafe('https://med.barg.in/@ananya.glow');
                        showToast('Referral link copied!');
                      }}
                      className="min-h-[34px] shrink-0 rounded-full bg-[#111913] text-[#DCF780] px-3 py-1 font-label text-[11px]"
                    >
                      Copy Link
                    </button>
                  </div>

                  <div className="rounded-xl bg-light-surface-container-low px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-label text-[10px] uppercase tracking-wider text-light-on-surface-variant block">
                        Affiliate Coupon Code
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface font-semibold block">
                        LUMEA10 (10% Off)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await copyTextSafe('LUMEA10');
                        showToast('Affiliate code LUMEA10 copied!');
                      }}
                      className="min-h-[34px] shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3 py-1 font-label text-[11px]"
                    >
                      Copy Code
                    </button>
                  </div>
                </div>
              </div>

              {/* Payout History Table */}
              <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-title text-title-md text-light-on-surface">Payout History</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'My Bio Storefront',
                        subtitle: 'med.barg.in/@ananya.glow',
                        body: 'Featured Shelf:\n1. 10% Niacinamide Glow Serum (₹599)\n2. Saffron & Niacinamide Cream (₹699)\n3. Brightening Glow Duo (₹1,149)\n\nFollowers earn extra 10% off using your Bio Storefront link.',
                        ctaLabel: 'View Shop Catalog',
                        ctaScreen: 'shop',
                      })
                    }
                    className="font-label text-label-sm text-trending-title hover:underline"
                  >
                    Bio Storefront →
                  </button>
                </div>

                {(creatorEarnings.payoutHistory || []).length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No payouts initiated yet. Enter your UPI ID above to withdraw your ready balance.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {(creatorEarnings.payoutHistory || []).map((pay) => (
                      <div
                        key={pay.id}
                        className="rounded-xl bg-light-surface-container-low px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="font-title text-body-md text-light-on-surface block truncate">
                            {pay.upiId} · #{pay.id}
                          </span>
                          <span className="font-body text-[11px] text-light-on-surface-variant block">
                            {pay.dateLabel}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-title text-title-md text-[#059669] tabular-nums block">
                            +₹{pay.amount.toLocaleString('en-IN')}
                          </span>
                          <span className="font-label text-[10px] text-[#059669]">{pay.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MULTIPLE DELIVERY ADDRESSES BOOK */}
          {activeTab === 'addresses' && (
            <div className="flex flex-col gap-4 animate-lumea-card">
              <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Saved Delivery Addresses ({savedAddresses.length})
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Add Home, Work, or family addresses. Your Default address auto-fills at Checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewAddressForm}
                  className="min-h-[42px] rounded-full bg-[#111913] text-[#DCF780] px-4 py-2 font-label text-label-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    add_location_alt
                  </span>
                  <span>Add New Address</span>
                </button>
              </div>

              {addrFormOpen && (
                <form
                  onSubmit={handleAddressFormSubmit}
                  className="rounded-2xl bg-light-surface border border-[#9ED368] p-4 sm:p-5 flex flex-col gap-3.5 shadow-md animate-lumea-card"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {editingAddrId ? 'Edit Saved Address' : 'Add New Delivery Address'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setAddrFormOpen(false)}
                      className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Label Picker */}
                  <div className="flex gap-2">
                    {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setAddrDraft((d) => ({ ...d, label: lbl }))}
                        className={`min-h-[36px] rounded-full px-4 py-1 font-label text-label-sm transition-colors ${
                          addrDraft.label === lbl
                            ? 'bg-[#111913] text-[#DCF780]'
                            : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[11px] text-light-on-surface-variant">Recipient Name</span>
                      <input
                        type="text"
                        value={addrDraft.fullName}
                        onChange={(e) => setAddrDraft((d) => ({ ...d, fullName: e.target.value }))}
                        placeholder="Full name"
                        className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[11px] text-light-on-surface-variant">10-Digit Mobile</span>
                      <input
                        type="tel"
                        value={addrDraft.phone}
                        onChange={(e) => setAddrDraft((d) => ({ ...d, phone: e.target.value }))}
                        placeholder="9820012345"
                        className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1 sm:col-span-2">
                      <span className="font-label text-[11px] text-light-on-surface-variant">
                        Flat / House No., Street &amp; Landmark
                      </span>
                      <input
                        type="text"
                        value={addrDraft.address1}
                        onChange={(e) => setAddrDraft((d) => ({ ...d, address1: e.target.value }))}
                        placeholder="Flat 402, Sea Breeze, Bandra West"
                        className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[11px] text-light-on-surface-variant">City</span>
                      <input
                        type="text"
                        value={addrDraft.city}
                        onChange={(e) => setAddrDraft((d) => ({ ...d, city: e.target.value }))}
                        placeholder="Mumbai"
                        className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[11px] text-light-on-surface-variant">6-Digit PIN Code</span>
                      <input
                        type="text"
                        value={addrDraft.postalCode}
                        onChange={(e) => setAddrDraft((d) => ({ ...d, postalCode: e.target.value }))}
                        placeholder="400050"
                        className="min-h-[42px] rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-sm"
                      />
                    </label>
                  </div>

                  <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addrDraft.isDefault}
                      onChange={(e) => setAddrDraft((d) => ({ ...d, isDefault: e.target.checked }))}
                      className="w-4 h-4 accent-[#111913]"
                    />
                    <span>Set as default delivery address</span>
                  </label>

                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      className="min-h-[42px] rounded-full bg-[#111913] text-[#DCF780] px-6 py-2 font-label text-label-sm"
                    >
                      {editingAddrId ? 'Update Address' : 'Save Address'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {savedAddresses.map((addr, idx) => (
                  <div
                    key={addr.id}
                    style={{ animationDelay: `${idx * 40}ms` }}
                    className={`rounded-2xl bg-light-surface p-4 flex flex-col justify-between gap-3 border shadow-xs animate-lumea-card ${
                      addr.isDefault ? 'border-[#9ED368] ring-1 ring-[#9ED368]/40' : 'border-light-outline-variant'
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface">{addr.label}</span>
                        {addr.isDefault ? (
                          <span className="rounded-full bg-light-tertiary-container text-light-tertiary px-2.5 py-0.5 font-label text-[11px]">
                            Default ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDefaultAddress(addr.id)}
                            className="font-label text-[11px] text-trending-title hover:underline"
                          >
                            Set Default
                          </button>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface font-medium">
                        {addr.fullName} · +91 {addr.phone}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {addr.address1}, {addr.city} — {addr.postalCode}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/60">
                      <button
                        type="button"
                        onClick={() => openEditAddressForm(addr)}
                        className="font-label text-label-sm text-light-on-surface hover:underline"
                      >
                        Edit Address
                      </button>
                      {savedAddresses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteSavedAddress(addr.id)}
                          className="font-label text-label-sm text-light-error hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: AI & CLINICAL SKIN STUDIO */}
          {activeTab === 'studio' && (
            <div className="flex flex-col gap-3.5 animate-lumea-card">
              <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4">
                <h2 className="font-title text-title-md text-light-on-surface">All LUMEA AI &amp; Skincare Tools</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Every smart tool across the app in one organized place — tap any card to launch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {studioTools.map((tool, idx) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => navigate(tool.id)}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${tool.gradient} border ${tool.border} p-4 text-left flex flex-col justify-between gap-3 min-h-[132px] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all active:scale-[0.98] animate-lumea-card`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className={`w-10 h-10 rounded-xl ${tool.iconBg} flex items-center justify-center shadow-xs`}>
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {tool.icon}
                        </span>
                      </span>
                      <span className="font-label text-[11px] uppercase tracking-wider text-light-on-surface/75">
                        {tool.badge}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-title text-title-md text-[#111913]">{tool.title}</span>
                        <span
                          className="material-symbols-outlined text-body-md text-[#111913]/50 group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        >
                          arrow_forward
                        </span>
                      </div>
                      <p className="font-body text-[12px] text-[#111913]/75 mt-1 leading-snug">{tool.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: FOLLOWERS & FOLLOWING */}
          {activeTab === 'followers' && (
            <div className="flex flex-col gap-4 animate-lumea-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNetworkMode('followers')}
                    className={`min-h-[38px] rounded-full px-4 py-1.5 font-label text-label-sm whitespace-nowrap transition-all ${
                      networkMode === 'followers'
                        ? 'bg-[#111913] text-[#DCF780]'
                        : 'bg-light-surface text-light-on-surface border border-light-outline-variant'
                    }`}
                  >
                    Followers (48.2K)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNetworkMode('following')}
                    className={`min-h-[38px] rounded-full px-4 py-1.5 font-label text-label-sm whitespace-nowrap transition-all ${
                      networkMode === 'following'
                        ? 'bg-[#111913] text-[#DCF780]'
                        : 'bg-light-surface text-light-on-surface border border-light-outline-variant'
                    }`}
                  >
                    Following ({totalFollowingCount})
                  </button>
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <span
                    className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={networkSearch}
                    onChange={(e) => setNetworkSearch(e.target.value)}
                    placeholder={`Search ${networkMode}...`}
                    aria-label="Search followers or following"
                    className="w-full min-h-[40px] rounded-full bg-light-surface border border-light-outline-variant pl-9 pr-3 py-1.5 font-body text-body-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredNetworkList.map((person, idx) => {
                  const isFollowing =
                    followedCreators.includes(person.handle) ||
                    followedCreators.includes(`@${person.handle}`);
                  return (
                    <div
                      key={person.handle}
                      style={{ animationDelay: `${idx * 40}ms` }}
                      className="rounded-2xl bg-light-surface border border-light-outline-variant hover:border-[#9ED368] p-4 flex flex-col justify-between gap-4 shadow-xs transition-all hover:-translate-y-0.5 animate-lumea-card"
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-title text-title-md text-light-on-surface truncate">
                            {person.name}
                          </span>
                          {person.verified && (
                            <span
                              className="material-symbols-outlined text-body-sm text-verified-blue shrink-0"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                              aria-hidden="true"
                            >
                              verified
                            </span>
                          )}
                        </div>
                        <span className="font-body text-[12px] text-light-on-surface-variant truncate">
                          @{person.handle} · {person.citySkin}
                        </span>
                        <span className="font-body text-[11px] text-[#059669] truncate mt-0.5">
                          {person.mutualNote}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={person.avatar}
                          alt={person.name}
                          className="w-10 h-10 rounded-full object-cover border border-light-outline-variant shrink-0"
                        />
                        <div aria-hidden="true" className="flex-1 h-px bg-light-outline-variant" />
                        <button
                          type="button"
                          onClick={() => toggleFollowCreatorByHandle(person.handle, person.name)}
                          aria-label={isFollowing ? `Unfollow ${person.name}` : `Follow back ${person.name}`}
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 ${
                            isFollowing
                              ? 'bg-light-tertiary-container text-light-tertiary border border-[#9ED368]'
                              : 'bg-[#111913] text-[#DCF780] shadow-xs'
                          }`}
                        >
                          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                            {isFollowing ? 'check' : 'add'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 6: SAVED PRODUCTS (WITH 1-TAP ADD TO BAG), REELS & POSTS */}
          {activeTab === 'collections' && (
            <div className="flex flex-col gap-4 animate-lumea-card">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-light-surface border border-light-outline-variant p-3.5">
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">Saved Vault &amp; Community Posts</h2>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    {savedProducts.length} formulas · {savedReelEntries.length} reels · {myPosts.length} posts
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('shop')}
                    className="min-h-[36px] rounded-full bg-light-surface-container-low px-3.5 py-1 font-label text-label-sm text-light-on-surface"
                  >
                    Shop Catalog
                  </button>
                  <button
                    type="button"
                    onClick={() => openReel()}
                    className="min-h-[36px] rounded-full bg-[#111913] text-[#DCF780] px-3.5 py-1 font-label text-label-sm"
                  >
                    Watch Reels
                  </button>
                </div>
              </div>

              {savedProducts.length === 0 && savedReelEntries.length === 0 && myPosts.length === 0 ? (
                <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-6 text-center flex flex-col items-center gap-3">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No saved items yet. Bookmark serums or reels to organize your routine here.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('shop')}
                    className="min-h-[42px] rounded-full bg-[#111913] text-[#DCF780] px-5 py-2 font-label text-label-sm"
                  >
                    Explore Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedProducts.map((prod, idx) => (
                    <div
                      key={prod.id}
                      style={{ animationDelay: `${idx * 40}ms` }}
                      className="rounded-2xl bg-light-surface border border-light-outline-variant hover:border-[#9ED368] p-3.5 flex items-center gap-3.5 shadow-xs animate-lumea-card"
                    >
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: prod.id })}
                        className="w-16 h-16 rounded-xl bg-light-surface-container-low p-1.5 shrink-0 flex items-center justify-center"
                      >
                        <SafeImage src={prod.image} alt={prod.name} className="w-full h-full object-contain" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <span className="font-label text-[10px] uppercase tracking-wider text-light-tertiary">
                          Saved Formula
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate('product', { productId: prod.id })}
                          className="font-title text-title-md text-light-on-surface truncate block text-left w-full hover:underline"
                        >
                          {prod.shortName}
                        </button>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          ₹{prod.price} · {prod.sizeLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToBag({
                            productId: prod.id,
                            variantId: prod.defaultVariantId || prod.sizes[0]?.variantId,
                            name: prod.name,
                            price: prod.price,
                            meta: prod.sizeLabel,
                            image: prod.image,
                          })
                        }
                        className="min-h-[36px] shrink-0 rounded-full bg-[#111913] text-[#DCF780] px-3 py-1 font-label text-[11px] whitespace-nowrap"
                      >
                        + Bag
                      </button>
                    </div>
                  ))}

                  {savedReelEntries.map((reel, idx) => (
                    <button
                      key={reel.id}
                      type="button"
                      onClick={() => openReel(reel.id)}
                      style={{ animationDelay: `${(savedProducts.length + idx) * 40}ms` }}
                      className="rounded-2xl bg-light-surface border border-light-outline-variant hover:border-[#9ED368] p-3.5 flex items-center gap-3.5 text-left shadow-xs transition-all hover:-translate-y-0.5 animate-lumea-card"
                    >
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#111913]">
                        <SafeImage src={reel.poster} alt={reel.title} className="w-full h-full object-cover" />
                        <span
                          className="material-symbols-outlined absolute inset-0 m-auto w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-body-md"
                          aria-hidden="true"
                        >
                          play_arrow
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-label text-[10px] uppercase tracking-wider text-trending-title">
                          Saved Reel · 0:{String(reel.durationSec).padStart(2, '0')}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface truncate">{reel.title}</h3>
                        <p className="font-body text-[12px] text-light-on-surface-variant truncate">@{reel.handle}</p>
                      </div>
                      <span
                        className="material-symbols-outlined text-light-on-surface-variant shrink-0"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </button>
                  ))}

                  {myPosts.map((post, idx) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => navigate('community')}
                      style={{ animationDelay: `${(savedProducts.length + savedReelEntries.length + idx) * 40}ms` }}
                      className="rounded-2xl bg-light-surface border border-light-outline-variant hover:border-[#9ED368] p-3.5 flex items-center gap-3.5 text-left shadow-xs transition-all hover:-translate-y-0.5 animate-lumea-card"
                    >
                      <SafeImage
                        src={post.image || IMAGES.journalRoutine}
                        alt={post.caption || post.creatorName}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="font-label text-[10px] uppercase tracking-wider text-[#059669]">
                          Your Community Post
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {post.taggedProduct?.name || post.questionTitle || post.caption}
                        </h3>
                        <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                          ♥ {post.likes} likes
                        </p>
                      </div>
                      <span
                        className="material-symbols-outlined text-light-on-surface-variant shrink-0"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: ORDERS WITH REORDER, INVOICE RECEIPT & RETURN REQUEST */}
          {activeTab === 'orders' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-lumea-card">
              {orders.map((ord, idx) => (
                <div
                  key={ord.id}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className="rounded-2xl bg-light-surface border border-light-outline-variant p-4 flex flex-col justify-between gap-3 shadow-xs animate-lumea-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-title text-title-md text-light-on-surface">Order #{ord.id}</span>
                        <span className="font-label text-[11px] text-[#059669]">· {ord.status}</span>
                      </div>
                      <p className="font-body text-[12px] text-light-on-surface-variant truncate">{ord.dateLabel}</p>
                      <p className="font-body text-body-sm text-light-on-surface truncate">{ord.itemsSummary}</p>
                    </div>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums shrink-0">
                      ₹{ord.total.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setInfoModal({
                            title: `Tax Invoice · #${ord.id}`,
                            subtitle: `${ord.dateLabel} · Paid via ${ord.paymentMethod}`,
                            body: `Billed to: ${shippingAddress.fullName}\nAddress: ${shippingAddress.address1}, ${shippingAddress.city} - ${shippingAddress.postalCode}\n\nItems: ${ord.itemsSummary}\nTotal Paid: ₹${ord.total.toLocaleString('en-IN')} (Incl. GST)\nStatus: ${ord.status}`,
                            ctaLabel: 'Need Help?',
                            ctaScreen: 'policy',
                          })
                        }
                        className="min-h-[34px] rounded-full bg-light-surface-container-low px-3 py-1 font-label text-[11px] text-light-on-surface"
                      >
                        Invoice
                      </button>
                      {ord.status !== 'Return Requested' && (
                        <button
                          type="button"
                          onClick={() => requestOrderReturn(ord.id)}
                          className="min-h-[34px] rounded-full bg-light-surface-container-low px-3 py-1 font-label text-[11px] text-light-on-surface-variant hover:text-light-error"
                        >
                          Return / Exchange
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => reorderOrder(ord)}
                      className="min-h-[36px] rounded-full bg-[#111913] text-[#DCF780] px-4 py-1 font-label text-label-sm whitespace-nowrap transition-transform active:scale-95"
                    >
                      Reorder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="px-4">
          <StorefrontFooter />
        </div>
      </main>
    </div>
  );
}
