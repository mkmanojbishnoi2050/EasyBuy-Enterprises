import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { IMAGES, Product, REEL_DATA, ReelEntry } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { CreatorProfileSheet } from '../components/CreatorProfileSheet';
import { copyTextSafe, shareOrCopy } from '../utils/share';
import { getReelUrlPath } from '../utils/seo';

function formatCompactCount(num: number): string {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
}

interface ShareRecipient {
  handle: string;
  name: string;
  avatar: string;
  verified?: boolean;
  subtitle: string;
}

const SHARE_RECIPIENTS: ShareRecipient[] = [
  { handle: 'ananya.glow', name: 'Ananya Sharma', avatar: IMAGES.heroGlow, verified: true, subtitle: 'Mumbai · Glass Skin' },
  { handle: 'meera.haircare', name: 'Meera Nair', avatar: IMAGES.aiScanPreview, verified: true, subtitle: 'Bengaluru · Scalp Care' },
  { handle: 'kavya.skin', name: 'Kavya Rao', avatar: IMAGES.niacinamideSerum, verified: true, subtitle: 'Pune · De-Tan & Glow' },
  { handle: 'riya.m', name: 'Riya Malhotra', avatar: IMAGES.saffronCream, verified: true, subtitle: 'Delhi · Barrier Repair' },
  { handle: 'priya.derma', name: 'Priya Menon', avatar: IMAGES.catFaceSerums, subtitle: 'Active 12m ago' },
  { handle: 'tara.beauty', name: 'Tara Kapoor', avatar: IMAGES.detanPack, subtitle: 'Active now' },
  { handle: 'zoya.skincare', name: 'Zoya Khan', avatar: IMAGES.hairElixir, subtitle: 'Followed by you' },
  { handle: 'glow.squad', name: 'LUMEA Glow Squad', avatar: IMAGES.heroGlow, verified: true, subtitle: 'Group · 14 members' },
];

export function ShoppableReelsScreen() {
  const {
    products,
    bagCount,
    setBagModalOpen,
    setComposerModalOpen,
    addToBag,
    createPost,
    navigate,
    showToast,
    activeReelId,
    setActiveReelId,
    savedReels,
    toggleSaveReel,
    followedCreators,
    toggleFollowCreatorByHandle,
    likedReelIds,
    toggleLikeReel,
    reelCommentsMap,
    addReelComment,
  } = useApp();

  const [feedTab, setFeedTab] = useState<'for-you' | 'skincare' | 'haircare' | 'following'>('for-you');
  const [activeIdx, setActiveIdx] = useState(() => {
    const idx = REEL_DATA.findIndex((r) => r.id === activeReelId);
    return idx >= 0 ? idx : 0;
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [expandedCaption, setExpandedCaption] = useState<Record<string, boolean>>({});
  const [heartBurstReelId, setHeartBurstReelId] = useState<string | null>(null);
  const [commentsOpenReelId, setCommentsOpenReelId] = useState<string | null>(null);
  const [shareOpenReelId, setShareOpenReelId] = useState<string | null>(null);
  const [shareSearch, setShareSearch] = useState('');
  const [shareNote, setShareNote] = useState('');
  const [sentRecipientsMap, setSentRecipientsMap] = useState<Record<string, string[]>>({});
  const [extraSharesMap, setExtraSharesMap] = useState<Record<string, number>>({});
  const [copiedReelId, setCopiedReelId] = useState<string | null>(null);
  const [activeProfileHandle, setActiveProfileHandle] = useState<string | null>(null);
  const [likedCommentIds, setLikedCommentIds] = useState<Record<string, boolean>>({});
  const [commentText, setCommentText] = useState('');

  const feedContainerRef = useRef<HTMLDivElement>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const lastTapRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);

  const visibleReels = useMemo(() => {
    if (feedTab === 'following') {
      const list = REEL_DATA.filter((r) => followedCreators.includes(r.handle));
      return list.length > 0 ? list : REEL_DATA;
    }
    if (feedTab === 'skincare' || feedTab === 'haircare') {
      return REEL_DATA.filter((r) => r.category === feedTab);
    }
    return REEL_DATA;
  }, [feedTab, followedCreators]);

  const safeIdx = Math.min(activeIdx, Math.max(0, visibleReels.length - 1));
  const currentReel = visibleReels[safeIdx] || REEL_DATA[0];

  // Scroll to requested activeReelId on mount or when openReel is triggered externally
  useEffect(() => {
    const idx = visibleReels.findIndex((r) => r.id === activeReelId);
    if (idx >= 0 && idx !== safeIdx) {
      setActiveIdx(idx);
      const container = feedContainerRef.current;
      if (container && container.clientHeight > 0) {
        container.scrollTo({ top: idx * container.clientHeight, behavior: 'auto' });
      }
    }
  }, [activeReelId, visibleReels, safeIdx]);

  useEffect(() => {
    setProgress(0);
    if (currentReel?.id) {
      setActiveReelId(currentReel.id);
    }
  }, [currentReel?.id, setActiveReelId]);

  // Auto playback ticker
  useEffect(() => {
    if (!isPlaying || commentsOpenReelId || shareOpenReelId || activeProfileHandle) return;
    const stepMs = 150;
    const totalMs = (currentReel?.durationSec || 24) * 1000;
    const increment = (stepMs / totalMs) * 100;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) return 0;
        return prev + increment;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [isPlaying, commentsOpenReelId, shareOpenReelId, activeProfileHandle, currentReel?.durationSec]);

  const scrollToReelIndex = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(visibleReels.length - 1, idx));
      setActiveIdx(clamped);
      const container = feedContainerRef.current;
      if (container) {
        container.scrollTo({
          top: clamped * container.clientHeight,
          behavior: 'smooth',
        });
      }
    },
    [visibleReels.length]
  );

  // Keyboard ArrowUp / ArrowDown navigation like Instagram Web
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (commentsOpenReelId || shareOpenReelId || activeProfileHandle) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToReelIndex(safeIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToReelIndex(safeIdx - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeIdx, scrollToReelIndex, commentsOpenReelId, shareOpenReelId, activeProfileHandle]);

  const handleFeedScroll = () => {
    const container = feedContainerRef.current;
    if (!container || container.clientHeight === 0) return;
    const idx = Math.round(container.scrollTop / container.clientHeight);
    if (idx !== activeIdx && idx >= 0 && idx < visibleReels.length) {
      setActiveIdx(idx);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - wheelLockRef.current < 420) return;
    if (Math.abs(e.deltaY) > 28) {
      wheelLockRef.current = now;
      if (e.deltaY > 0) scrollToReelIndex(safeIdx + 1);
      else scrollToReelIndex(safeIdx - 1);
    }
  };

  const handleStageTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleStageTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const deltaY = touchStartYRef.current - endY;
    touchStartYRef.current = null;
    if (Math.abs(deltaY) > 48) {
      if (deltaY > 0) scrollToReelIndex(safeIdx + 1);
      else scrollToReelIndex(safeIdx - 1);
    }
  };

  const handleStageTap = (reelId: string) => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      if (!likedReelIds.includes(reelId)) {
        toggleLikeReel(reelId);
      }
      setHeartBurstReelId(reelId);
      setTimeout(() => setHeartBurstReelId(null), 650);
    } else {
      setIsPlaying((p) => !p);
    }
    lastTapRef.current = now;
  };

  const toggleFollowHandle = (handle: string) => {
    toggleFollowCreatorByHandle(handle);
  };

  const resolveTaggedProduct = (reel: ReelEntry): Product | null => {
    const matched = products.find((p) => {
      const hay = `${p.name} ${p.collectionTitle || ''}`.toLowerCase();
      return reel.prodKeywords.some((kw) => hay.includes(kw));
    });
    return matched || products.find((p) => p.id === reel.fallbackProdId) || null;
  };

  const activeCommentsReel = visibleReels.find((r) => r.id === commentsOpenReelId) || null;
  const activeComments = commentsOpenReelId ? reelCommentsMap[commentsOpenReelId] || [] : [];
  const activeShareReel = visibleReels.find((r) => r.id === shareOpenReelId) || null;

  const incrementReelShares = (reelId: string) => {
    setExtraSharesMap((prev) => ({ ...prev, [reelId]: (prev[reelId] || 0) + 1 }));
  };

  const handleSendReelToFriend = (reel: ReelEntry, recipient: ShareRecipient) => {
    const currentSent = sentRecipientsMap[reel.id] || [];
    if (currentSent.includes(recipient.handle)) return;
    setSentRecipientsMap((prev) => ({
      ...prev,
      [reel.id]: [...currentSent, recipient.handle],
    }));
    incrementReelShares(reel.id);
    const noteSuffix = shareNote.trim() ? ` with "${shareNote.trim()}"` : '';
    showToast(`Sent @${reel.handle}'s reel to @${recipient.handle}${noteSuffix}`);
  };

  const handleCopyReelLink = async (reel: ReelEntry) => {
    const url = `${window.location.origin}${getReelUrlPath(reel.id)}`;
    await copyTextSafe(url);
    setCopiedReelId(reel.id);
    incrementReelShares(reel.id);
    showToast('Reel link copied to clipboard!');
    setTimeout(() => {
      setCopiedReelId((curr) => (curr === reel.id ? null : curr));
    }, 2200);
  };

  const handleNativeShare = async (reel: ReelEntry) => {
    const url = `${window.location.origin}${getReelUrlPath(reel.id)}`;
    const text = `Watch @${reel.handle}'s "${reel.title}" on LUMEA`;
    const result = await shareOrCopy({
      title: `LUMEA Reel · @${reel.handle}`,
      text,
      url,
    });
    if (result === 'shared' || result === 'copied') {
      incrementReelShares(reel.id);
      if (result === 'copied') setCopiedReelId(reel.id);
      showToast(result === 'shared' ? 'Shared reel!' : 'Reel link copied to clipboard!');
    }
  };

  const handleRepostToFeed = (reel: ReelEntry) => {
    const taggedProd = resolveTaggedProduct(reel);
    const prodName = taggedProd?.name || reel.fallbackProdName;
    const prodPrice = taggedProd?.price || reel.fallbackPrice;
    createPost({
      type: 'video',
      caption: `Reposted @${reel.handle}'s reel: ${reel.title} — ${reel.caption}`,
      productName: prodName,
      productPrice: prodPrice,
      imageUrl: reel.poster,
    });
    incrementReelShares(reel.id);
    setShareOpenReelId(null);
  };

  const filteredShareRecipients = useMemo(() => {
    const q = shareSearch.trim().toLowerCase();
    if (!q) return SHARE_RECIPIENTS;
    return SHARE_RECIPIENTS.filter(
      (r) =>
        r.handle.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q)
    );
  }, [shareSearch]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentsOpenReelId || !commentText.trim()) return;
    addReelComment(commentsOpenReelId, commentText);
    setCommentText('');
  };

  const creatorProfileReels = useMemo(() => {
    if (!activeProfileHandle) return [];
    const clean = activeProfileHandle.replace(/^@/, '');
    return REEL_DATA.filter((r) => r.handle === clean).map((r) => ({
      id: r.id,
      poster: r.poster,
      title: r.title,
      viewsLabel: r.viewsLabel,
    }));
  }, [activeProfileHandle]);

  return (
    <div className="relative flex flex-col flex-1 bg-black text-white h-[100dvh] w-full overflow-hidden">
      {/* Ambient Blurred Full-Screen Theater Backdrop (Desktop) */}
      <div className="hidden lg:block absolute inset-0 overflow-hidden pointer-events-none">
        <SafeImage
          src={currentReel.poster}
          alt=""
          className="w-full h-full object-cover opacity-25 blur-3xl scale-110"
        />
        <div className="absolute inset-0 bg-black/55" />
      </div>

      {/* Desktop Minimal Quick-Nav Rail inside Full-Screen Theater */}
      <div className="hidden lg:flex fixed left-5 top-1/2 -translate-y-1/2 z-30 flex-col gap-2 rounded-2xl bg-black/60 backdrop-blur-md border border-white/15 p-2 shadow-xl">
        {(
          [
            { id: 'home', icon: 'home', label: 'Home' },
            { id: 'discover', icon: 'explore', label: 'Discover' },
            { id: 'shop', icon: 'storefront', label: 'Shop' },
            { id: 'face-scan', icon: 'face_retouching_natural', label: 'AI Scan' },
            { id: 'profile', icon: 'person', label: 'Profile' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            title={item.label}
            aria-label={item.label}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white/80 hover:text-black hover:bg-lime-accent transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {item.icon}
            </span>
          </button>
        ))}
      </div>

      {/* Transparent Top Instagram Reels Overlay Header */}
      <header className="absolute top-0 inset-x-0 lg:max-w-[460px] lg:mx-auto z-30 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-3.5 pt-3 pb-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-label="Back to Home"
              className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs text-white flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <h1 className="font-title text-title-lg text-white tracking-tight">Reels</h1>
            <span className="rounded-full bg-white/15 px-2 py-0.5 font-label text-[11px] text-white/90 tabular-nums">
              {safeIdx + 1}/{visibleReels.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setComposerModalOpen(true)}
              aria-label="Create Reel"
              className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs text-white flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                photo_camera
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs text-white flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isMuted ? 'volume_off' : 'volume_up'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBagModalOpen(true)}
              aria-label="Shopping Bag"
              className="relative w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs text-white flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-accent text-on-lime-accent font-label text-[10px] flex items-center justify-center tabular-nums">
                {bagCount}
              </span>
            </button>
          </div>
        </div>

        {/* Feed Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'for-you', label: 'For You' },
              { id: 'skincare', label: 'Skincare' },
              { id: 'haircare', label: 'Haircare' },
              { id: 'following', label: 'Following' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFeedTab(tab.id);
                setActiveIdx(0);
                feedContainerRef.current?.scrollTo({ top: 0 });
              }}
              className={`shrink-0 rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                feedTab === tab.id
                  ? 'bg-lime-accent text-on-lime-accent'
                  : 'bg-white/15 text-white/85 hover:bg-white/25'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Vertical Scroll-Snap Instagram Reels Stage */}
      <div
        ref={feedContainerRef}
        onScroll={handleFeedScroll}
        onWheel={handleWheel}
        onTouchStart={handleStageTouchStart}
        onTouchEnd={handleStageTouchEnd}
        className="flex-1 w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar relative"
      >
        {visibleReels.map((reel, idx) => {
          const isCurrent = idx === safeIdx;
          const isLiked = likedReelIds.includes(reel.id);
          const isSaved = savedReels.includes(reel.id);
          const isFollowing = followedCreators.includes(reel.handle);
          const isExpanded = !!expandedCaption[reel.id];
          const commentsList = reelCommentsMap[reel.id] || [];
          const taggedProd = resolveTaggedProduct(reel);

          const prodId = taggedProd?.id || reel.fallbackProdId;
          const prodName = taggedProd?.name || reel.fallbackProdName;
          const prodImg = taggedProd?.image || reel.fallbackProdImg;
          const prodPrice = taggedProd?.price || reel.fallbackPrice;
          const prodMrp = taggedProd?.mrp || reel.fallbackMrp;
          const prodRating = taggedProd?.rating || 4.9;
          const prodVariantId = taggedProd?.defaultVariantId;
          const prodSize = taggedProd?.sizeLabel || '30 ml';

          return (
            <section
              key={reel.id}
              className="relative w-full lg:max-w-[460px] lg:mx-auto h-full snap-start snap-always flex flex-col justify-end overflow-hidden select-none lg:border-x lg:border-white/10"
            >
              {/* Full-Bleed Visual Stage */}
              <div
                role="button"
                tabIndex={0}
                aria-label={`${reel.title} — tap to pause or double-tap to like`}
                onClick={() => handleStageTap(reel.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ') {
                    e.preventDefault();
                    setIsPlaying((p) => !p);
                  }
                }}
                className="absolute inset-0 cursor-pointer"
              >
                <SafeImage
                  src={reel.poster}
                  alt={reel.title}
                  className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                    isCurrent && isPlaying ? 'scale-105' : 'scale-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                {/* Pause Overlay Badge */}
                {isCurrent && !isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-14 h-14 rounded-full bg-black/55 backdrop-blur-xs text-white flex items-center justify-center">
                      <span
                        className="material-symbols-outlined text-display-lg-mobile"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </span>
                  </div>
                )}

                {/* Double-Tap Heart Burst */}
                {heartBurstReelId === reel.id && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-bounce">
                    <span
                      className="material-symbols-outlined text-[84px] text-lime-accent drop-shadow-xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Overlay */}
              <div className="relative z-20 px-3.5 pb-[68px] lg:pb-3 pt-2 flex flex-col gap-1.5">
                <div className="flex items-end justify-between gap-2.5">
                  {/* Left Clickable Creator Profile + Caption */}
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setActiveProfileHandle(reel.handle)}
                        className="inline-flex items-center gap-1.5 text-left group"
                      >
                        <SafeImage
                          src={reel.avatar}
                          alt={reel.creatorName}
                          className="w-8 h-8 rounded-full object-cover border border-lime-accent shrink-0 group-hover:scale-105 transition-transform"
                        />
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="font-title text-label-md text-white truncate drop-shadow group-hover:underline">
                            @{reel.handle}
                          </span>
                          {reel.verified && (
                            <span
                              className="material-symbols-outlined text-body-sm text-verified-blue shrink-0"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                              aria-hidden="true"
                            >
                              verified
                            </span>
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleFollowHandle(reel.handle)}
                        className={`rounded-full px-2 py-0.5 font-label text-[11px] border transition-colors ${
                          isFollowing
                            ? 'border-white/35 bg-white/15 text-white'
                            : 'border-white/80 bg-transparent text-white hover:bg-white hover:text-black'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCaption((prev) => ({ ...prev, [reel.id]: !isExpanded }))
                      }
                      className="text-left font-body text-[12px] leading-snug text-white/95 drop-shadow"
                    >
                      <span className={isExpanded ? 'block rounded-lg bg-black/55 backdrop-blur-xs p-2' : 'line-clamp-1'}>
                        <span className="font-title text-white">{reel.title}</span>
                        {' · '}
                        {reel.caption}{' '}
                        <span className="text-lime-accent">{reel.hashtags.join(' ')}</span>
                      </span>
                    </button>

                    <div className="inline-flex items-center gap-1 font-label text-[11px] text-white/80 drop-shadow">
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        music_note
                      </span>
                      <span className="truncate max-w-[200px]">{reel.audioTrack}</span>
                      <span className="text-lime-accent/90">· {reel.match}</span>
                    </div>
                  </div>

                  {/* Right Instagram Engagement Rail */}
                  <div className="flex flex-col items-center gap-3 shrink-0 pb-1">
                    <button
                      type="button"
                      onClick={() => toggleLikeReel(reel.id)}
                      aria-label="Like reel"
                      className="flex flex-col items-center gap-0.5"
                    >
                      <span
                        className={`material-symbols-outlined text-[28px] drop-shadow ${
                          isLiked ? 'text-lime-accent' : 'text-white'
                        }`}
                        style={isLiked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span className="font-label text-[11px] text-white tabular-nums drop-shadow">
                        {formatCompactCount(reel.likes + (isLiked ? 1 : 0))}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCommentsOpenReelId(reel.id)}
                      aria-label="Open reel comments"
                      className="flex flex-col items-center gap-0.5"
                    >
                      <span
                        className="material-symbols-outlined text-[26px] text-white drop-shadow"
                        aria-hidden="true"
                      >
                        chat_bubble_outline
                      </span>
                      <span className="font-label text-[11px] text-white tabular-nums drop-shadow">
                        {commentsList.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShareSearch('');
                        setShareNote('');
                        setShareOpenReelId(reel.id);
                      }}
                      aria-label="Share reel"
                      className="flex flex-col items-center gap-0.5"
                    >
                      <span
                        className="material-symbols-outlined text-[26px] text-white drop-shadow"
                        aria-hidden="true"
                      >
                        send
                      </span>
                      <span className="font-label text-[11px] text-white tabular-nums drop-shadow">
                        {formatCompactCount(reel.shares + (extraSharesMap[reel.id] || 0))}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSaveReel(reel.id)}
                      aria-label="Save reel"
                      className="flex flex-col items-center gap-0.5"
                    >
                      <span
                        className={`material-symbols-outlined text-[26px] drop-shadow ${
                          isSaved ? 'text-lime-accent' : 'text-white'
                        }`}
                        style={isSaved ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {isSaved ? 'bookmark' : 'bookmark_border'}
                      </span>
                    </button>

                    {/* Spinning Audio / Product Cover */}
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: prodId })}
                      aria-label="View tagged product"
                      className={`w-8 h-8 rounded-lg border-2 border-white overflow-hidden bg-white ${
                        isCurrent && isPlaying ? 'animate-spin' : ''
                      }`}
                      style={isCurrent && isPlaying ? { animationDuration: '6s' } : undefined}
                    >
                      <SafeImage src={prodImg} alt={prodName} className="w-full h-full object-contain" />
                    </button>
                  </div>
                </div>

                {/* Compact Translucent Shoppable Product Bar */}
                <div className="rounded-xl bg-black/45 backdrop-blur-md text-white px-2.5 py-1.5 flex items-center gap-2 border border-white/15">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: prodId })}
                    className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0"
                  >
                    <SafeImage
                      src={prodImg}
                      alt={prodName}
                      className="w-full h-full object-contain"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: prodId })}
                    className="flex-1 min-w-0 text-left"
                  >
                    <p className="font-title text-[12px] text-white truncate leading-tight">
                      {prodName}
                    </p>
                    <p className="font-label text-[11px] text-white/85 tabular-nums leading-tight mt-0.5">
                      ₹{prodPrice.toLocaleString('en-IN')}{' '}
                      <span className="line-through text-white/50 text-[10px]">
                        ₹{prodMrp.toLocaleString('en-IN')}
                      </span>
                      <span className="text-lime-accent ml-1.5">★ {prodRating}</span>
                    </p>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        addToBag({
                          name: prodName,
                          price: prodPrice,
                          meta: prodSize,
                          image: prodImg,
                          variantId: prodVariantId,
                          productId: prodId,
                        })
                      }
                      className="rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-1 font-label text-[11px]"
                    >
                      + Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addToBag({
                          name: prodName,
                          price: prodPrice,
                          meta: prodSize,
                          image: prodImg,
                          variantId: prodVariantId,
                          productId: prodId,
                        });
                        navigate('checkout');
                      }}
                      className="rounded-full bg-white/15 hover:bg-white/25 text-white px-2.5 py-1 font-label text-[11px]"
                    >
                      Buy
                    </button>
                  </div>
                </div>

                {/* Live Playback Progress Line */}
                <div className="w-full h-0.5 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full bg-lime-accent transition-all duration-150"
                    style={{ width: isCurrent ? `${progress}%` : '0%' }}
                  />
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Instagram-Style Reel Comments Bottom Sheet (with Clickable Users!) */}
      {activeCommentsReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reel comments"
          onClick={() => setCommentsOpenReelId(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-light-surface text-light-on-surface border border-light-outline-variant shadow-2xl flex flex-col max-h-[80vh]"
          >
            <div className="pt-2.5 pb-3 px-4 border-b border-light-outline-variant flex flex-col gap-2">
              <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto" />
              <div className="flex items-center justify-between">
                <span className="w-8" />
                <div className="flex items-center gap-1.5">
                  <h3 className="font-title text-title-md">Comments</h3>
                  <span className="rounded-full bg-light-surface-container-low px-2 py-0.5 font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    {activeComments.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCommentsOpenReelId(null)}
                  aria-label="Close comments"
                  className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3.5">
              {/* Pinned Creator Caption (Clickable to open creator profile) */}
              <div className="flex items-start gap-2.5 pb-3 border-b border-light-outline-variant/70">
                <button
                  type="button"
                  onClick={() => {
                    setCommentsOpenReelId(null);
                    setActiveProfileHandle(activeCommentsReel.handle);
                  }}
                  className="shrink-0"
                >
                  <SafeImage
                    src={activeCommentsReel.avatar}
                    alt={activeCommentsReel.creatorName}
                    className="w-8 h-8 rounded-full object-cover border border-lime-accent"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="font-body text-body-sm leading-snug">
                    <button
                      type="button"
                      onClick={() => {
                        setCommentsOpenReelId(null);
                        setActiveProfileHandle(activeCommentsReel.handle);
                      }}
                      className="font-title mr-1 hover:underline"
                    >
                      @{activeCommentsReel.handle}
                    </button>
                    {activeCommentsReel.caption}
                  </p>
                </div>
              </div>

              {activeComments.map((c) => {
                const liked = !!likedCommentIds[c.id];
                return (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCommentsOpenReelId(null);
                        setActiveProfileHandle(c.author);
                      }}
                      className="w-8 h-8 rounded-full bg-light-tertiary-container text-light-on-tertiary-container flex items-center justify-center font-title text-label-md shrink-0 uppercase"
                    >
                      {c.author.slice(0, 1)}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setCommentsOpenReelId(null);
                            setActiveProfileHandle(c.author);
                          }}
                          className="font-title text-label-md hover:underline"
                        >
                          @{c.author}
                        </button>
                        {c.isCreator && (
                          <span className="rounded-full bg-lime-accent text-on-lime-accent px-1.5 py-0.5 font-label text-[10px]">
                            Creator
                          </span>
                        )}
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {c.time}
                        </span>
                      </div>
                      <p className="font-body text-body-sm leading-snug mt-0.5">{c.text}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setCommentText(`@${c.author} `);
                          commentInputRef.current?.focus();
                        }}
                        className="mt-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
                      >
                        Reply
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLikedCommentIds((prev) => ({ ...prev, [c.id]: !liked }))
                      }
                      aria-label="Like comment"
                      className={`shrink-0 flex flex-col items-center gap-0.5 pt-1 ${
                        liked ? 'text-light-error' : 'text-light-on-surface-variant'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={liked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span className="font-label text-[10px] tabular-nums">
                        {c.likes + (liked ? 1 : 0)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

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
              <form onSubmit={handlePostComment} className="flex items-center gap-2">
                <input
                  ref={commentInputRef}
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={`Comment on @${activeCommentsReel.handle}'s reel...`}
                  className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-sm text-light-on-surface"
                />
                <button
                  type="submit"
                  className={`rounded-full px-3.5 py-2 font-label text-label-sm ${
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

      {/* Instagram-Style Reel Share Bottom Sheet */}
      {activeShareReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share reel"
          onClick={() => setShareOpenReelId(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] flex items-end sm:items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-light-surface text-light-on-surface border border-light-outline-variant shadow-2xl flex flex-col max-h-[82vh]"
          >
            {/* Header + Handle */}
            <div className="pt-2.5 pb-3 px-4 border-b border-light-outline-variant flex flex-col gap-2.5">
              <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto" />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <SafeImage
                    src={activeShareReel.poster}
                    alt={activeShareReel.title}
                    className="w-10 h-12 rounded-lg object-cover shrink-0 border border-light-outline-variant"
                  />
                  <div className="min-w-0">
                    <p className="font-title text-title-md truncate">Share Reel</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      @{activeShareReel.handle} · {activeShareReel.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShareOpenReelId(null)}
                  aria-label="Close share sheet"
                  className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              {/* Search Bar */}
              <div className="flex items-center gap-2 rounded-xl bg-light-surface-container-low border border-light-outline-variant px-3 py-2">
                <span
                  className="material-symbols-outlined text-title-md text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="text"
                  value={shareSearch}
                  onChange={(e) => setShareSearch(e.target.value)}
                  placeholder="Search friends or creators..."
                  className="flex-1 bg-transparent font-body text-body-sm text-light-on-surface outline-none"
                />
              </div>
            </div>

            {/* DM Quick-Send Avatar Grid */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-3">
                {filteredShareRecipients.map((person) => {
                  const isSent = (sentRecipientsMap[activeShareReel.id] || []).includes(person.handle);
                  return (
                    <div key={person.handle} className="flex flex-col items-center gap-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleSendReelToFriend(activeShareReel, person)}
                        className="relative group"
                      >
                        <SafeImage
                          src={person.avatar}
                          alt={person.name}
                          className={`w-14 h-14 rounded-full object-cover border-2 transition-transform group-hover:scale-105 ${
                            isSent ? 'border-lime-accent' : 'border-light-outline-variant'
                          }`}
                        />
                        {isSent && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center border border-light-surface">
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              check
                            </span>
                          </span>
                        )}
                      </button>
                      <span className="font-label text-[11px] text-light-on-surface truncate w-full">
                        {person.name.split(' ')[0]}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSendReelToFriend(activeShareReel, person)}
                        className={`w-full rounded-full py-1 font-label text-[11px] transition-colors ${
                          isSent
                            ? 'bg-light-surface-container-low text-light-on-surface-variant'
                            : 'bg-light-primary text-light-on-primary hover:opacity-90'
                        }`}
                      >
                        {isSent ? 'Sent' : 'Send'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {filteredShareRecipients.length === 0 && (
                <p className="text-center font-body text-body-sm text-light-on-surface-variant py-4">
                  No friends matched "{shareSearch}".
                </p>
              )}

              {/* Optional Message Input */}
              <input
                type="text"
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                placeholder="Write a message with this reel..."
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-sm text-light-on-surface"
              />
            </div>

            {/* Bottom Instagram Action Strip */}
            <div className="border-t border-light-outline-variant px-4 py-3 bg-light-surface-container-low/60 rounded-b-2xl">
              <div className="flex items-start gap-4 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => handleRepostToFeed(activeShareReel)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-16"
                >
                  <span className="w-12 h-12 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      add_to_photos
                    </span>
                  </span>
                  <span className="font-label text-[11px] text-light-on-surface text-center leading-tight">
                    Add to Feed
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyReelLink(activeShareReel)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-16"
                >
                  <span className="w-12 h-12 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {copiedReelId === activeShareReel.id ? 'check' : 'link'}
                    </span>
                  </span>
                  <span className="font-label text-[11px] text-light-on-surface text-center leading-tight">
                    {copiedReelId === activeShareReel.id ? 'Copied!' : 'Copy Link'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNativeShare(activeShareReel)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-16"
                >
                  <span className="w-12 h-12 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      ios_share
                    </span>
                  </span>
                  <span className="font-label text-[11px] text-light-on-surface text-center leading-tight">
                    Share via
                  </span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Check out @${activeShareReel.handle}'s "${activeShareReel.title}" on LUMEA: ${window.location.origin}${getReelUrlPath(activeShareReel.id)}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => incrementReelShares(activeShareReel.id)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-16"
                >
                  <span className="w-12 h-12 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      chat
                    </span>
                  </span>
                  <span className="font-label text-[11px] text-light-on-surface text-center leading-tight">
                    WhatsApp
                  </span>
                </a>

                <button
                  type="button"
                  onClick={async () => {
                    await copyTextSafe(
                      `${activeShareReel.title} by @${activeShareReel.handle}\n${activeShareReel.caption} ${activeShareReel.hashtags.join(' ')}`
                    );
                    showToast('Reel caption & hashtags copied!');
                  }}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-16"
                >
                  <span className="w-12 h-12 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      content_copy
                    </span>
                  </span>
                  <span className="font-label text-[11px] text-light-on-surface text-center leading-tight">
                    Caption
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instagram-Style User / Creator Profile Sheet */}
      <CreatorProfileSheet
        handle={activeProfileHandle}
        isFollowing={
          activeProfileHandle
            ? followedCreators.includes(activeProfileHandle.replace(/^@/, ''))
            : false
        }
        onToggleFollow={toggleFollowHandle}
        onClose={() => setActiveProfileHandle(null)}
        reels={creatorProfileReels}
        onSelectReel={(reelId) => {
          setFeedTab('for-you');
          const foundIdx = REEL_DATA.findIndex((r) => r.id === reelId);
          if (foundIdx >= 0) {
            setTimeout(() => scrollToReelIndex(foundIdx), 60);
          }
        }}
      />
    </div>
  );
}
