import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { STORIES, StoryItem, StorySlide, REEL_DATA } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';
import { CreatorProfileSheet } from './CreatorProfileSheet';
import { shareOrCopy } from '../utils/share';

const SLIDE_DURATION_MS = 5200;

interface InstagramStoryViewerProps {
  activeStory: StoryItem;
  onSelectStory: (story: StoryItem | null) => void;
}

export function InstagramStoryViewer({ activeStory, onSelectStory }: InstagramStoryViewerProps) {
  const {
    addToBag,
    navigate,
    showToast,
    openReel,
    followedCreators,
    toggleFollowCreatorByHandle,
  } = useApp();

  const storyIndex = useMemo(
    () => Math.max(0, STORIES.findIndex((s) => s.id === activeStory.id)),
    [activeStory.id]
  );

  const slides: StorySlide[] = useMemo(() => {
    if (activeStory.slides && activeStory.slides.length > 0) {
      return activeStory.slides;
    }
    return [
      {
        id: `${activeStory.id}-0`,
        media: activeStory.media,
        caption: `Daily glow pick by ${activeStory.creator}`,
        productId: activeStory.productId,
        productName: activeStory.productName,
        price: activeStory.price,
        thumb: activeStory.thumb,
      },
    ];
  }, [activeStory]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [likedSlides, setLikedSlides] = useState<Record<string, boolean>>({});
  const [heartBurst, setHeartBurst] = useState(false);
  const [profileHandle, setProfileHandle] = useState<string | null>(null);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const didHoldRef = useRef(false);

  const safeSlideIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIdx] || slides[0];
  const slideKey = currentSlide.id || `${activeStory.id}-${safeSlideIdx}`;
  const isLiked = !!likedSlides[slideKey];

  const slideProductId = currentSlide.productId || activeStory.productId;
  const slideProductName = currentSlide.productName || activeStory.productName;
  const slidePrice = currentSlide.price ?? activeStory.price;
  const slideThumb = currentSlide.thumb || activeStory.thumb;

  // Reset slide & progress whenever switching creator story
  useEffect(() => {
    setSlideIdx(0);
    setProgress(0);
    setDragX(0);
    setDragY(0);
    setIsHolding(false);
  }, [activeStory.id]);

  // Reset progress when changing slide within same story
  useEffect(() => {
    setProgress(0);
  }, [safeSlideIdx]);

  const swapNextCreator = useCallback(() => {
    onSelectStory(STORIES[(storyIndex + 1) % STORIES.length]);
  }, [storyIndex, onSelectStory]);

  const swapPrevCreator = useCallback(() => {
    onSelectStory(STORIES[(storyIndex - 1 + STORIES.length) % STORIES.length]);
  }, [storyIndex, onSelectStory]);

  const goNextStory = useCallback(() => {
    if (storyIndex < STORIES.length - 1) {
      onSelectStory(STORIES[storyIndex + 1]);
    } else {
      onSelectStory(null);
    }
  }, [storyIndex, onSelectStory]);

  const goPrevStory = useCallback(() => {
    if (storyIndex > 0) {
      onSelectStory(STORIES[storyIndex - 1]);
    } else {
      setSlideIdx(0);
      setProgress(0);
    }
  }, [storyIndex, onSelectStory]);

  const goNextSlide = useCallback(() => {
    if (safeSlideIdx < slides.length - 1) {
      setSlideIdx((prev) => prev + 1);
      setProgress(0);
    } else {
      goNextStory();
    }
  }, [safeSlideIdx, slides.length, goNextStory]);

  const goPrevSlide = useCallback(() => {
    if (safeSlideIdx > 0) {
      setSlideIdx((prev) => prev - 1);
      setProgress(0);
    } else {
      goPrevStory();
    }
  }, [safeSlideIdx, goPrevStory]);

  // Story timer
  useEffect(() => {
    const paused =
      isPaused ||
      isHolding ||
      isReplying ||
      !!profileHandle ||
      Math.abs(dragX) > 6 ||
      dragY > 6;
    if (paused) return;

    const tickMs = 50;
    const step = (tickMs / SLIDE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          goNextSlide();
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPaused, isHolding, isReplying, profileHandle, dragX, dragY, goNextSlide]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight, Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isReplying || profileHandle) {
        if (e.key === 'Escape') {
          setProfileHandle(null);
        }
        return;
      }
      if (e.key === 'Escape') {
        onSelectStory(null);
      } else if (e.key === 'ArrowRight') {
        goNextSlide();
      } else if (e.key === 'ArrowLeft') {
        goPrevSlide();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isReplying, profileHandle, onSelectStory, goNextSlide, goPrevSlide]);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => () => clearHoldTimer(), []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    didHoldRef.current = false;
    clearHoldTimer();
    holdTimerRef.current = window.setTimeout(() => {
      didHoldRef.current = true;
      setIsHolding(true);
    }, 180);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.hypot(dx, dy) > 10) {
      clearHoldTimer();
      setIsHolding(false);
      if (Math.abs(dx) > Math.abs(dy)) {
        // Horizontal swap feedback
        setDragX(Math.max(-140, Math.min(140, dx)));
        setDragY(0);
      } else if (dy > 0) {
        // Vertical pull down to dismiss
        setDragY(Math.min(180, dy));
        setDragX(0);
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    clearHoldTimer();
    const start = pointerStartRef.current;
    pointerStartRef.current = null;

    if (!start) {
      setIsHolding(false);
      setDragX(0);
      setDragY(0);
      return;
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const elapsed = Date.now() - start.time;

    setIsHolding(false);
    setDragX(0);
    setDragY(0);

    // Release after long-press hold -> resume playback only
    if (didHoldRef.current) {
      didHoldRef.current = false;
      return;
    }

    // Horizontal swipe -> swap creator story (Instagram cube/swap gesture)
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        swapNextCreator();
      } else {
        swapPrevCreator();
      }
      return;
    }

    // Swipe down -> dismiss full-screen story
    if (dy > 80 && dy > Math.abs(dx)) {
      onSelectStory(null);
      return;
    }

    // Quick tap left/right -> previous / next slide
    if (elapsed < 300 && Math.hypot(dx, dy) < 14 && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (relX < 0.32) {
        goPrevSlide();
      } else {
        goNextSlide();
      }
    }
  };

  const handleStagePointerCancel = () => {
    clearHoldTimer();
    pointerStartRef.current = null;
    didHoldRef.current = false;
    setIsHolding(false);
    setDragX(0);
    setDragY(0);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setReplyText('');
    setIsReplying(false);
    showToast(`Reply sent to ${activeStory.handle}: "${trimmed}"`);
  };

  const handleToggleLike = () => {
    const nextLiked = !isLiked;
    setLikedSlides((prev) => ({ ...prev, [slideKey]: nextLiked }));
    if (nextLiked) {
      setHeartBurst(true);
      window.setTimeout(() => setHeartBurst(false), 650);
    }
  };

  const handleShareStory = async () => {
    const shareUrl = `${window.location.origin}/`;
    const result = await shareOrCopy({
      title: `${activeStory.creator} · LUMEA Story`,
      text: `${currentSlide.caption} (${slideProductName} · ₹${slidePrice})`,
      url: shareUrl,
    });
    if (result === 'copied') {
      showToast('Story link copied to share!');
    } else if (result === 'shared') {
      showToast('Story shared!');
    }
  };

  const cleanHandle = activeStory.handle.replace(/^@/, '');
  const creatorReels = useMemo(
    () =>
      REEL_DATA.filter(
        (r) =>
          r.handle === cleanHandle ||
          (cleanHandle === 'meera.care' && r.handle === 'meera.haircare')
      ).map((r) => ({
        id: r.id,
        poster: r.poster,
        title: r.title,
        viewsLabel: r.viewsLabel,
      })),
    [cleanHandle]
  );

  const stageTransformStyle: React.CSSProperties | undefined =
    dragX !== 0 || dragY !== 0
      ? {
          transform: `translate3d(${dragX * 0.45}px, ${dragY * 0.65}px, 0) scale(${
            dragY > 0 ? Math.max(0.92, 1 - dragY / 1000) : 1
          })`,
          transition: 'none',
        }
      : {
          transform: 'translate3d(0, 0, 0) scale(1)',
          transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        };

  return (
    <div
      className="fixed inset-0 z-50 bg-black flex items-center justify-center p-0"
      onClick={() => onSelectStory(null)}
    >
      {/* Desktop Left Story Arrow */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          swapPrevCreator();
        }}
        aria-label="Previous creator story"
        className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white mr-4 transition-colors"
      >
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          chevron_left
        </span>
      </button>

      {/* Main Full-Screen Instagram Story Stage */}
      <div
        ref={stageRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${activeStory.creator} story`}
        style={stageTransformStyle}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerCancel}
        className="relative w-full h-[100dvh] sm:h-[min(94dvh,860px)] sm:w-[min(92vw,440px)] sm:rounded-2xl overflow-hidden bg-black text-white shadow-2xl select-none touch-none"
      >
        {/* Full-Bleed Story Media */}
        <SafeImage
          src={currentSlide.media}
          alt={slideProductName}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Subtle Top & Bottom Legibility Scrims */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none" />

        {/* Heart Burst Feedback */}
        {heartBurst && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <span
              className="material-symbols-outlined text-[84px] text-lime-accent drop-shadow-xl animate-ping"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              favorite
            </span>
          </div>
        )}

        {/* Top Chrome: Segmented Progress + Creator Header */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          className={`relative z-20 pt-3 px-3 flex flex-col gap-2.5 transition-opacity duration-150 ${
            isHolding ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Multi-Segment Instagram Progress Bars */}
          <div className="flex items-center gap-1" role="tablist" aria-label="Story slides">
            {slides.map((sl, idx) => {
              const fillPct =
                idx < safeSlideIdx ? 100 : idx === safeSlideIdx ? Math.min(100, progress) : 0;
              return (
                <button
                  key={sl.id || idx}
                  type="button"
                  onClick={() => {
                    setSlideIdx(idx);
                    setProgress(0);
                  }}
                  aria-label={`Story slide ${idx + 1} of ${slides.length}`}
                  className="flex-1 py-1.5 -my-1.5 group cursor-pointer"
                >
                  <span className="block w-full h-0.5 rounded-full bg-white/30 overflow-hidden">
                    <span
                      className="block h-full bg-white rounded-full"
                      style={{ width: `${fillPct}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Creator Row + Controls */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setProfileHandle(cleanHandle)}
              className="flex items-center gap-2.5 min-w-0 text-left min-h-[44px]"
            >
              <span className="w-9 h-9 rounded-full p-0.5 bg-lime-accent shrink-0">
                <SafeImage
                  src={activeStory.avatar}
                  alt={activeStory.creator}
                  className="w-full h-full rounded-full object-cover border border-black"
                />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-title text-title-md text-white truncate">
                    {activeStory.creator}
                  </span>
                  <span
                    className="material-symbols-outlined text-body-sm text-lime-accent shrink-0"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  <span className="font-label text-label-sm text-white/70 shrink-0">
                    {activeStory.timeAgo || '2h'}
                  </span>
                </div>
                <p className="font-body text-body-sm text-white/80 truncate">
                  {currentSlide.tagLabel || activeStory.handle}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Play story' : 'Pause story'}
                className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/15"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  {isPaused ? 'play_arrow' : 'pause'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectStory(null)}
                aria-label="Close story"
                className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/15"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Overlay: Caption + Tagged Shoppable Product + Instagram Reply/Heart/Share */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          className={`absolute inset-x-0 bottom-0 z-20 px-3.5 pb-4 pt-3 flex flex-col gap-2.5 transition-opacity duration-150 ${
            isHolding ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Story Caption */}
          {currentSlide.caption && (
            <p className="font-body text-body-md text-white drop-shadow-sm text-balance px-0.5">
              {currentSlide.caption}
            </p>
          )}

          {/* Frosted Shoppable Product Card */}
          <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/20 p-2.5 flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSelectStory(null);
                navigate('product', { productId: slideProductId });
              }}
              className="flex items-center gap-2.5 min-w-0 text-left flex-1"
            >
              <SafeImage
                src={slideThumb}
                alt={slideProductName}
                className="w-11 h-11 rounded-xl object-cover shrink-0 bg-white"
              />
              <div className="min-w-0">
                <p className="font-title text-title-md text-white truncate">{slideProductName}</p>
                <p className="font-label text-label-sm text-white/80 tabular-nums">
                  ★ {activeStory.rating} · ₹{slidePrice.toLocaleString('en-IN')}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() =>
                addToBag({
                  productId: slideProductId,
                  name: slideProductName,
                  price: slidePrice,
                  image: slideThumb,
                })
              }
              className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm whitespace-nowrap"
            >
              Add to Bag
            </button>
          </div>

          {/* Instagram Reply Bar + Heart + Share */}
          <div className="flex items-center gap-2 pt-0.5">
            <form onSubmit={handleSendReply} className="flex-1 flex items-center gap-1.5 rounded-full border border-white/35 bg-black/35 backdrop-blur-sm px-3.5 py-1.5">
              <input
                type="text"
                value={replyText}
                onFocus={() => setIsReplying(true)}
                onBlur={() => setIsReplying(false)}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${activeStory.shortName}...`}
                className="flex-1 min-w-0 bg-transparent border-0 p-0 font-body text-body-sm text-white placeholder:text-white/70 focus:outline-none"
              />
              {replyText.trim().length > 0 && (
                <button
                  type="submit"
                  className="font-label text-label-sm text-lime-accent shrink-0 px-1"
                >
                  Send
                </button>
              )}
            </form>

            <button
              type="button"
              onClick={handleToggleLike}
              aria-label={isLiked ? 'Unlike story' : 'Like story'}
              className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/15 shrink-0"
            >
              <span
                className={`material-symbols-outlined text-headline-md transition-transform ${
                  isLiked ? 'text-lime-accent scale-110' : 'text-white'
                }`}
                style={{ fontVariationSettings: isLiked ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                favorite
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareStory}
              aria-label="Share story"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/15 shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                send
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Right Story Arrow */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          swapNextCreator();
        }}
        aria-label="Next creator story"
        className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white ml-4 transition-colors"
      >
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          chevron_right
        </span>
      </button>

      {/* Creator Profile Sheet from Story Header */}
      <CreatorProfileSheet
        handle={profileHandle}
        isFollowing={!!profileHandle && followedCreators.includes(profileHandle)}
        onToggleFollow={(h) => toggleFollowCreatorByHandle(h)}
        onClose={() => setProfileHandle(null)}
        reels={creatorReels}
        onSelectReel={(reelId) => {
          setProfileHandle(null);
          onSelectStory(null);
          openReel(reelId);
        }}
      />
    </div>
  );
}
