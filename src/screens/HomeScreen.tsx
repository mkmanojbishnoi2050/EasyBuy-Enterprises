import React, { useState } from 'react';
import { IMAGES, STORIES, REEL_DATA } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { CategoryShortcuts } from '../components/CategoryShortcuts';
import { StorefrontFooter } from '../components/StorefrontFooter';
import { InstagramCommentsSheet } from '../components/InstagramCommentsSheet';
import { CreatorProfileSheet } from '../components/CreatorProfileSheet';
import { shareOrCopy } from '../utils/share';

const CONCERN_MATCHES = [
  { concern: 'Dark Spots', productName: 'Saffron & Niacinamide Cream', price: 699, productId: 'saffron-cream' },
  { concern: 'Acne & Pimples', productName: 'Niacinamide Glow Serum', price: 599, productId: 'niacinamide-serum' },
  { concern: 'Dry Skin', productName: 'Saffron & Niacinamide Cream', price: 699, productId: 'saffron-cream' },
  { concern: 'Oily Skin', productName: 'Niacinamide Glow Serum', price: 599, productId: 'niacinamide-serum' },
  { concern: 'Dull Skin', productName: 'Niacinamide Glow Serum', price: 599, productId: 'niacinamide-serum' },
  { concern: 'Tanning', productName: 'Botanical De-Tan Pack', price: 499, productId: 'detan-pack' },
  { concern: 'Uneven Tone', productName: 'Saffron & Niacinamide Cream', price: 699, productId: 'saffron-cream' },
  { concern: 'Fine Lines', productName: 'Brightening Glow Duo', price: 1149, productId: 'brightening-duo' },
];

export function HomeScreen() {
  const {
    products,
    collections,
    setSelectedShopCollectionId,
    homeMode,
    setHomeMode,
    bagCount,
    setBagModalOpen,
    setScanModalOpen,
    setComposerModalOpen,
    setActiveStory,
    setStudioMenuOpen,
    setInfoModal,
    posts,
    followedCreators,
    toggleFollowCreatorByHandle,
    toggleLikePost,
    toggleFollowCreator,
    toggleBookmarkPost,
    addCommentToPost,
    addToBag,
    wishlist,
    toggleWishlist,
    navigate,
    openReel,
    newsletterSubscribed,
    setNewsletterSubscribed,
    showToast,
  } = useApp();

  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [creatorProfileHandle, setCreatorProfileHandle] = useState<string | null>(null);
  const [selectedConcern, setSelectedConcern] = useState(CONCERN_MATCHES[0]);
  const [newsletterInput, setNewsletterInput] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const activeCommentPost = posts.find((p) => p.id === activeCommentPostId) || null;

  const visiblePosts = activeHashtag
    ? posts.filter(
        (p) =>
          p.caption.toLowerCase().includes(activeHashtag.replace('#', '').trim().toLowerCase()) ||
          p.hashtags?.some((h) => h.toLowerCase().includes(activeHashtag.replace('#', '').trim().toLowerCase()))
      )
    : posts.filter((p) => p.type !== 'qa');

  const handleCommentSubmit = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const val = (commentInputs[postId] || '').trim();
    if (!val) return;
    addCommentToPost(postId, val);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newsletterInput.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const isPhone = /^\+?91?\s?\d{10}$/.test(val.replace(/[\s-]/g, ''));
    if (!isEmail && !isPhone) {
      setNewsletterError('Enter a valid email or 10-digit Indian mobile number.');
      return;
    }
    setNewsletterError(null);
    setNewsletterSubscribed(true);
    setNewsletterInput('');
    showToast('Welcome to LUMEA! Code GLOW20 unlocked.');
  };

  const trendingShowcaseProducts = products.slice(0, 4);

  return (
    <div id="top" className="flex flex-col flex-1">
      {/* Top Header: Social / Shop Segmented Pill + Notification & Bag */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Mode switch" className="inline-flex items-center rounded-full bg-light-surface-container p-1">
          <button
            role="tab"
            aria-selected={homeMode === 'social'}
            type="button"
            onClick={() => setHomeMode('social')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors duration-state-change ${
              homeMode === 'social'
                ? 'bg-light-surface text-light-on-surface shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              group
            </span>
            <span>Social</span>
          </button>
          <button
            role="tab"
            aria-selected={homeMode === 'shop'}
            type="button"
            onClick={() => setHomeMode('shop')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors duration-state-change ${
              homeMode === 'shop'
                ? 'bg-light-surface text-light-on-surface shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              shopping_basket
            </span>
            <span>Shop</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStudioMenuOpen(true)}
            aria-label="Open LUMEA Studio tools"
            className="lg:hidden w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              apps
            </span>
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() =>
              setInfoModal({
                title: 'Notifications & Glow Alerts',
                subtitle: 'LUMEA Community & Orders',
                body: '• Your order #LUM-8492 is out for dispatch (Arriving Thursday).\n• Live Drop tonight at 8 PM IST with @ananya.glow — 3-seat Squad Deal unlocked.\n• Mumbai Humidity Alert (78%): switch to lightweight Niacinamide layering.',
                ctaLabel: 'Open Live Drops',
                ctaScreen: 'live-drops',
              })
            }
            className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              notifications
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBagModalOpen(true)}
            aria-label="Shopping Bag"
            className="relative w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              shopping_bag
            </span>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm flex items-center justify-center tabular-nums">
              {bagCount}
            </span>
          </button>
        </div>
      </header>

      {/* Stories / Reels Row */}
      <section aria-label="Beauty Stories and Reels" className="px-4 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setComposerModalOpen(true)}
          className="shrink-0 flex flex-col items-center gap-1.5"
        >
          <span className="w-16 h-16 rounded-full bg-light-surface flex items-center justify-center border border-light-outline-variant">
            <span className="material-symbols-outlined text-headline-md text-light-on-surface" aria-hidden="true">
              add
            </span>
          </span>
          <span className="font-body text-body-sm text-light-on-surface">Add Story</span>
        </button>

        {STORIES.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveStory(story)}
            className="shrink-0 flex flex-col items-center gap-1.5"
          >
            <span className="relative w-16 h-16 rounded-full p-0.5 bg-lime-accent">
              <SafeImage
                src={story.avatar}
                alt={story.shortName}
                className="w-full h-full rounded-full object-cover border-2 border-light-surface"
              />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-light-primary text-light-on-primary px-1.5 py-0.5 font-label text-label-sm tabular-nums whitespace-nowrap">
                ★ {story.rating}
              </span>
            </span>
            <span className="font-body text-body-sm text-light-on-surface">{story.shortName}</span>
          </button>
        ))}
      </section>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-5 pb-6 flex flex-col gap-6">
        {homeMode === 'social' ? (
          <div className="flex flex-col gap-6">
            {/* Social Post Composer */}
            <section aria-label="Create post" className="rounded-lg bg-light-surface border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <SafeImage
                  src={IMAGES.heroGlow}
                  alt="Your profile"
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
                <button
                  type="button"
                  onClick={() => setComposerModalOpen(true)}
                  className="flex-1 text-left rounded-full bg-light-surface-container-low px-4 py-2 font-body text-body-sm text-light-on-surface-variant"
                >
                  Share your routine, review, or ask...
                </button>
              </div>
              <div className="flex items-center justify-around pt-1 border-t border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <button
                  type="button"
                  onClick={() => setComposerModalOpen(true)}
                  className="inline-flex items-center gap-1.5 py-1 hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-body-md text-light-tertiary" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComposerModalOpen(true)}
                  className="inline-flex items-center gap-1.5 py-1 hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-body-md text-light-secondary" aria-hidden="true">
                    videocam
                  </span>
                  <span>Video Reel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComposerModalOpen(true)}
                  className="inline-flex items-center gap-1.5 py-1 hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-body-md text-light-on-surface" aria-hidden="true">
                    sell
                  </span>
                  <span>Tag Product</span>
                </button>
              </div>
            </section>

            {/* Social Media Feed */}
            <section className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Community Feed</h2>
                <button
                  type="button"
                  onClick={() => navigate('community')}
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span>All Posts</span>
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    north_east
                  </span>
                </button>
              </div>

              {activeHashtag && (
                <div className="flex items-center justify-between rounded-lg bg-trending-bg px-3 py-2">
                  <span className="font-label text-label-sm text-trending-title">
                    Filtered by {activeHashtag}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveHashtag(null)}
                    className="font-label text-label-sm text-light-on-surface underline"
                  >
                    Clear
                  </button>
                </div>
              )}

              {(visiblePosts.length > 0 ? visiblePosts : posts.slice(0, 2)).map((post) => (
                <article
                  key={post.id}
                  className="rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden flex flex-col"
                >
                  <header className="p-3.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCreatorProfileHandle(post.handle)}
                      className="flex items-center gap-2.5 text-left group"
                    >
                      <SafeImage
                        src={post.avatar}
                        alt={post.creatorName}
                        className="w-9 h-9 rounded-full object-cover border border-lime-accent"
                      />
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="font-title text-title-md text-light-on-surface group-hover:underline">
                            {post.creatorName}
                          </span>
                          {post.verified && (
                            <span
                              className="material-symbols-outlined text-body-md text-verified-blue"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                              aria-hidden="true"
                            >
                              verified
                            </span>
                          )}
                        </div>
                        <span className="font-body text-body-sm text-light-on-surface-variant">{post.meta}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFollowCreator(post.id)}
                      className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                        post.following || followedCreators.includes(post.handle)
                          ? 'bg-lime-accent text-on-lime-accent'
                          : 'bg-light-surface-container-low text-light-on-surface'
                      }`}
                    >
                      {post.following || followedCreators.includes(post.handle) ? 'Following' : 'Follow'}
                    </button>
                  </header>

                  {post.image && (
                    <div className={`relative ${post.type === 'video' ? 'bg-light-primary' : ''}`}>
                      <SafeImage
                        src={post.image}
                        alt={post.caption || post.creatorName}
                        className={`w-full ${post.type === 'video' ? 'h-64' : 'h-60'} object-cover`}
                      />
                      {post.type === 'video' && (
                        <>
                          <span className="absolute top-3 left-3 rounded-full bg-light-primary/80 text-light-on-primary px-2.5 py-1 font-label text-label-sm tabular-nums">
                            VIDEO · {post.videoDuration || '0:34'}
                          </span>
                          <button
                            type="button"
                            onClick={() => openReel(post.handle.includes('meera') ? 'reel-scalp' : 'reel-glow')}
                            aria-label="Play shoppable reel"
                            className="absolute inset-0 flex items-center justify-center"
                          >
                            <span className="w-12 h-12 rounded-full bg-light-surface/95 text-light-on-surface flex items-center justify-center shadow-lg">
                              <span
                                className="material-symbols-outlined text-headline-lg-mobile"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                              >
                                play_arrow
                              </span>
                            </span>
                          </button>
                        </>
                      )}
                      {post.taggedProduct && (
                        <button
                          type="button"
                          onClick={() =>
                            addToBag({
                              name: post.taggedProduct!.name,
                              price: post.taggedProduct!.price,
                            })
                          }
                          className={`absolute bottom-3 left-3 rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-md font-label text-label-sm ${
                            post.type === 'video'
                              ? 'bg-lime-accent text-on-lime-accent'
                              : 'bg-light-surface/95 text-light-on-surface'
                          }`}
                        >
                          <span className="material-symbols-outlined text-body-md text-light-tertiary" aria-hidden="true">
                            shopping_bag
                          </span>
                          <span>{post.taggedProduct.shortLabel}</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div className="p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => toggleLikePost(post.id)}
                          className={`inline-flex items-center gap-1 font-label text-label-sm tabular-nums ${
                            post.liked ? 'text-light-error' : 'text-light-on-surface'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-title-lg"
                            style={post.liked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                            aria-hidden="true"
                          >
                            favorite
                          </span>
                          <span>{post.likes}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveCommentPostId(post.id)}
                          aria-label="Open comments"
                          className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface tabular-nums"
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            chat_bubble_outline
                          </span>
                          <span>{post.commentsCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await shareOrCopy({
                              title: `LUMEA · ${post.creatorName}`,
                              text: post.caption || `Check out @${post.handle}'s skincare routine on LUMEA`,
                              url: `${window.location.origin}/community`,
                            });
                            if (res === 'shared') showToast(`Shared @${post.handle}'s routine!`);
                            else if (res === 'copied') showToast(`Copied @${post.handle}'s routine link!`);
                          }}
                          aria-label="Share post"
                          className="inline-flex items-center text-light-on-surface-variant"
                        >
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            share
                          </span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          toggleBookmarkPost(post.id);
                          showToast(post.bookmarked ? 'Removed from Saved' : 'Saved to Profile');
                        }}
                        aria-label="Save post"
                        className={post.bookmarked ? 'text-light-tertiary' : 'text-light-on-surface-variant'}
                      >
                        <span
                          className="material-symbols-outlined text-title-lg"
                          style={post.bookmarked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          {post.bookmarked ? 'bookmark' : 'bookmark_border'}
                        </span>
                      </button>
                    </div>

                    <p className="font-body text-body-sm text-light-on-surface">
                      <span className="font-title">{post.handle}</span> {post.caption}{' '}
                      {post.hashtags && <span className="text-light-secondary">{post.hashtags.join(' ')}</span>}
                    </p>

                    <div className="flex flex-col gap-1 pt-1 border-t border-light-outline-variant font-body text-body-sm">
                      <button
                        type="button"
                        onClick={() => setActiveCommentPostId(post.id)}
                        className="text-left text-light-on-surface-variant hover:text-light-on-surface"
                      >
                        View all {post.commentsCount} comments
                      </button>
                      {post.comments.slice(0, 2).map((c) => (
                        <p key={c.id}>
                          <span className="font-title text-light-on-surface">{c.author}</span> {c.text}
                        </p>
                      ))}
                    </div>

                    <form onSubmit={(e) => handleCommentSubmit(post.id, e)} className="flex items-center gap-2 pt-1">
                      <input
                        id={`comment-input-${post.id}`}
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        placeholder="Add a comment..."
                        className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-body text-body-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm"
                      >
                        Post
                      </button>
                    </form>
                  </div>
                </article>
              ))}
            </section>

            {/* Now Trending Hashtag Card */}
            <section className="rounded-lg bg-trending-bg p-4 flex flex-col items-center gap-3">
              <h2 className="font-title text-title-md text-trending-title">Now Trending</h2>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {['#acnetips', '#niacinamide', '#detancare', '#hairserum', '#glowingskin'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveHashtag((prev) => (prev === tag ? null : tag))}
                    className={`rounded-full px-3 py-1.5 font-body text-body-sm shadow-sm transition-colors ${
                      activeHashtag === tag
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface text-light-on-surface'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </section>

            {/* Beauty Reels Carousel */}
            <section id="reels-section" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">More Beauty Reels</h2>
                <button
                  type="button"
                  onClick={() => openReel()}
                  className="font-label text-label-md text-trending-title"
                >
                  Watch Theater
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {REEL_DATA.slice(0, 4).map((reel) => (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => openReel(reel.id)}
                    className="shrink-0 w-40 rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden text-left"
                  >
                    <div className="relative h-52">
                      <SafeImage src={reel.poster} alt={reel.title} className="w-full h-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-md">
                          <span
                            className="material-symbols-outlined text-title-lg"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            play_arrow
                          </span>
                        </span>
                      </span>
                    </div>
                    <div className="p-2.5">
                      <span className="font-label text-label-sm text-light-on-surface-variant">@{reel.handle}</span>
                      <p className="font-title text-title-md text-light-on-surface line-clamp-1">{reel.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Hero Offer & Editorial Banner */}
            <section aria-label="Hero Offer" className="rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
              <div className="relative">
                <SafeImage src={IMAGES.heroGlow} alt="LUMEA skincare hero" className="w-full h-56 object-cover" />
                <span className="absolute top-3 left-3 rounded-full bg-lime-accent text-on-lime-accent px-3 py-1 font-label text-label-sm">
                  Up to 25% Off
                </span>
              </div>
              <div className="p-4 flex flex-col gap-2.5">
                <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
                  Your Skin. Your Story. Your Glow.
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Curated skincare &amp; haircare essentials designed for Indian weather, paired with AI skin guidance.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('shop')}
                    className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary py-2.5 px-4 font-label text-label-md"
                  >
                    Shop Offers
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('face-scan')}
                    className="inline-flex items-center justify-center rounded-full bg-lime-accent text-on-lime-accent py-2.5 px-4 font-label text-label-md"
                  >
                    AI Skin Scan
                  </button>
                </div>
              </div>
            </section>

            {/* Today's Beauty Offers */}
            <section id="offers" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Today&apos;s Offers</h2>
                <span className="font-label text-label-sm text-light-tertiary">Code: GLOW20</span>
              </div>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                <div className="shrink-0 w-64 rounded-lg bg-light-tertiary-container border border-light-outline-variant p-3.5 flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-tertiary">COMBO OFFER · SAVE 22%</span>
                  <p className="font-title text-title-md text-light-on-surface">Brightening Cream + Serum</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">₹1,149 (MRP ₹1,648)</p>
                  <button
                    type="button"
                    onClick={() =>
                      addToBag({ name: 'Brightening Glow Duo', price: 1149, meta: 'Combo Offer · Save 30%' })
                    }
                    className="self-start mt-1 rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm"
                  >
                    Grab Offer
                  </button>
                </div>
                <div className="shrink-0 w-64 rounded-lg bg-trending-bg border border-light-outline-variant p-3.5 flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-trending-title">FREE GIFT ON ₹999+</span>
                  <p className="font-title text-title-md text-light-on-surface">Free Oat Mini Cleanser</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Auto-added on orders above ₹999</p>
                  <button
                    type="button"
                    onClick={() => navigate('shop')}
                    className="self-start mt-1 rounded-full bg-light-surface px-3.5 py-1.5 font-label text-label-sm text-light-on-surface shadow-sm"
                  >
                    Browse Products
                  </button>
                </div>
              </div>
            </section>

            {/* Shop by Category / Medusa Collections */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Shop by Collection</h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedShopCollectionId(null);
                    navigate('shop');
                  }}
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant"
                >
                  <span>All {collections.length || 8}</span>
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    north_east
                  </span>
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {collections.map((col) => {
                  const handle = col.handle.toLowerCase();
                  const img =
                    products.find((p) => p.collectionId === col.id && p.image)?.image ||
                    (handle.includes('serum')
                      ? IMAGES.catFaceSerums
                      : handle.includes('hair') || handle.includes('shampoo')
                        ? IMAGES.catHairCare
                        : handle.includes('tan') || handle.includes('mask')
                          ? IMAGES.catDetanCare
                          : handle.includes('kit') || handle.includes('combo')
                            ? IMAGES.journalRoutine
                            : IMAGES.catFaceCreams);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => {
                        setSelectedShopCollectionId(col.id);
                        navigate('shop');
                      }}
                      className="shrink-0 w-32 rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden text-left"
                    >
                      <SafeImage src={img} alt={col.title} className="w-full h-28 object-cover" />
                      <div className="p-2.5 flex items-center justify-between gap-1">
                        <span className="font-title text-label-md text-light-on-surface line-clamp-1">{col.title}</span>
                        <span className="material-symbols-outlined text-body-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                          arrow_forward
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Interactive Skin Discovery */}
            <section className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Let&apos;s Understand Your Skin</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Cosmetic guidance only — tap a concern to see matching products.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {CONCERN_MATCHES.map((item) => {
                  const active = selectedConcern.concern === item.concern;
                  return (
                    <button
                      key={item.concern}
                      type="button"
                      onClick={() => setSelectedConcern(item)}
                      className={`rounded-full px-3 py-1.5 font-label text-label-sm transition-colors ${
                        active
                          ? 'bg-lime-accent text-on-lime-accent'
                          : 'bg-light-surface-container-low text-light-on-surface'
                      }`}
                    >
                      {item.concern}
                    </button>
                  );
                })}
              </div>
              <div className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: selectedConcern.productId })}
                  className="text-left"
                >
                  <span className="font-title text-title-md text-light-on-surface">
                    Matched for {selectedConcern.concern}
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {selectedConcern.productName} · ₹{selectedConcern.price}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addToBag({
                      name: selectedConcern.productName,
                      price: selectedConcern.price,
                      productId: selectedConcern.productId,
                    })
                  }
                  className="rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-sm shrink-0"
                >
                  Add
                </button>
              </div>
            </section>

            {/* Trending Products */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Trending Products</h2>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="font-label text-label-sm text-trending-title"
                >
                  Full Catalog →
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {trendingShowcaseProducts.map((prod) => (
                  <article
                    key={prod.id}
                    className="rounded-lg bg-light-surface border border-light-outline-variant p-2.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: prod.id })}
                        className="relative w-full h-36 rounded-md bg-white border border-light-outline-variant/50 flex items-center justify-center p-1.5 overflow-hidden"
                      >
                        <SafeImage src={prod.image} alt={prod.name} className="w-full h-full object-contain" />
                        <span className="absolute top-2 left-2 rounded-full bg-light-primary text-light-on-primary px-2 py-0.5 font-label text-label-sm">
                          {prod.discountBadge}
                        </span>
                      </button>
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums truncate">
                        ★ {prod.rating} · {prod.tagLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: prod.id })}
                        className="text-left font-title text-title-md text-light-on-surface leading-snug hover:underline line-clamp-2"
                      >
                        {prod.name}
                      </button>
                      <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="font-title text-title-md">₹{prod.price.toLocaleString('en-IN')}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                          ₹{prod.mrp.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addToBag({
                          name: prod.name,
                          price: prod.price,
                          meta: `${prod.sizeLabel} · ${prod.discountBadge}`,
                          image: prod.image,
                          variantId: prod.defaultVariantId,
                          productId: prod.id,
                        })
                      }
                      className="w-full rounded-full bg-lime-accent text-on-lime-accent py-1.5 font-label text-label-sm"
                    >
                      Add to Bag
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* AI Skin Consultant Feature */}
            <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-tertiary">AI SKIN CONSULTANT</span>
                <h2 className="font-title text-title-md text-light-on-surface">Free Cosmetic Skin Analysis</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Selfie scan with explicit photo consent.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScanModalOpen(true)}
                className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-sm"
              >
                Scan Face
              </button>
            </section>

            {/* Build Your Skincare Routine */}
            <section className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">Build Your Routine</h2>
                <button
                  type="button"
                  onClick={() => navigate('bundle-builder')}
                  className="font-label text-label-sm text-light-tertiary hover:underline"
                >
                  Customise Kit →
                </button>
              </div>
              <div className="flex flex-col gap-2 font-body text-body-sm">
                <div className="flex justify-between">
                  <span>1. Gentle Oat &amp; Rice Face Wash</span>
                  <span className="font-title tabular-nums">₹399</span>
                </div>
                <div className="flex justify-between">
                  <span>2. Niacinamide Glow Serum</span>
                  <span className="font-title tabular-nums">₹599</span>
                </div>
                <div className="flex justify-between">
                  <span>3. Saffron &amp; Niacinamide Cream</span>
                  <span className="font-title tabular-nums">₹699</span>
                </div>
                <div className="flex justify-between">
                  <span>4. Fluid Dewy SPF 50 PA++++</span>
                  <span className="font-title tabular-nums">₹549</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  addToBag({
                    name: '4-Step Morning Routine',
                    price: 2246,
                    meta: 'AM Complete Kit · 4 Steps',
                    image: IMAGES.journalRoutine,
                    isBundle: true,
                  })
                }
                className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md tabular-nums"
              >
                Add Complete Routine · ₹2,246
              </button>
            </section>

            {/* Newsletter */}
            <section className="rounded-lg bg-light-surface-container-low p-4 flex flex-col gap-2.5">
              <h2 className="font-title text-title-md text-light-on-surface">
                Get a Little More Glow in Your Inbox
              </h2>
              {newsletterSubscribed ? (
                <p className="font-body text-body-sm text-light-tertiary">
                  Joined! Use code GLOW20 at checkout for 20% off your routine.
                </p>
              ) : (
                <form onSubmit={handleNewsletter} className="flex flex-col gap-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newsletterInput}
                      onChange={(e) => {
                        setNewsletterInput(e.target.value);
                        if (newsletterError) setNewsletterError(null);
                      }}
                      placeholder="Email or +91 mobile"
                      className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm"
                    >
                      Join
                    </button>
                  </div>
                  {newsletterError && (
                    <p className="font-body text-body-sm text-light-error px-1">{newsletterError}</p>
                  )}
                </form>
              )}
            </section>

            {/* Footer Menu & Policy Links */}
            <StorefrontFooter />
          </div>
        ) : (
          /* High-Converting Inline Shop Tab View */
          <div className="flex flex-col gap-5">
            {/* Hero Offer Strip */}
            <div className="rounded-xl bg-light-primary text-light-on-primary p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 self-start rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-0.5 font-label text-label-sm">
                  CODE: GLOW20 · SAVE 20%
                </span>
                <h2 className="font-headline text-headline-lg-mobile text-white">Shop LUMEA Bestsellers</h2>
                <p className="font-body text-body-sm text-white/80">
                  Free Oat Mini Cleanser on ₹999+ · Express India Delivery
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-2 font-label text-label-sm"
              >
                All Deals →
              </button>
            </div>

            {/* Quick Category Shortcuts */}
            <CategoryShortcuts title="Category Shortcuts" />

            {/* Category Offers Quick Grid */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-lg text-light-on-surface">Category Offers</h3>
                <button
                  type="button"
                  onClick={() => navigate('bundle-builder')}
                  className="font-label text-label-sm text-trending-title hover:underline"
                >
                  Build 3-Step Kit →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { handle: 'face-serums', title: 'Face Serums', offer: 'Up to 40% Off', bg: 'bg-light-tertiary-container', img: IMAGES.catFaceSerums },
                  { handle: 'face-creams-moisturizers', title: 'Face Creams', offer: 'Extra 20% Off', bg: 'bg-trending-bg', img: IMAGES.catFaceCreams },
                  { handle: 'de-tan-packs-kits', title: 'De-Tan Kits', offer: 'Combo Saver', bg: 'bg-light-secondary-container', img: IMAGES.catDetanCare },
                  { handle: 'hair-oils', title: 'Hair Oils', offer: 'Bestseller', bg: 'bg-light-surface-container-low', img: IMAGES.catHairCare },
                ].map((cat) => {
                  const matchedCol = collections.find((c) => c.handle === cat.handle);
                  return (
                    <button
                      key={cat.handle}
                      type="button"
                      onClick={() => {
                        setSelectedShopCollectionId(matchedCol?.id || null);
                        navigate('shop');
                      }}
                      className={`rounded-xl border border-light-outline-variant p-3 flex items-center justify-between gap-2 text-left ${cat.bg}`}
                    >
                      <div className="min-w-0">
                        <span className="font-label text-label-sm text-light-tertiary block">{cat.offer}</span>
                        <span className="font-title text-title-md text-light-on-surface truncate block">{cat.title}</span>
                      </div>
                      <SafeImage src={cat.img} alt={cat.title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Top Selling Products Rail */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-lg text-light-on-surface">Top Selling Products</h3>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedShopCollectionId(null);
                    navigate('shop');
                  }}
                  className="font-label text-label-sm text-trending-title hover:underline"
                >
                  Open Full Shop →
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {products.slice(0, 12).map((prod, idx) => {
                  const isWish = wishlist.includes(prod.id);
                  const couponPrice = Math.max(1, Math.round(prod.price * 0.8));
                  const rankLabel = idx < 3 ? `#${idx + 1} Bestseller` : 'Bestseller';
                  return (
                    <article
                      key={prod.id}
                      className="rounded-xl bg-light-surface border border-light-outline-variant overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col">
                        <div className="relative w-full aspect-[4/5] bg-white border-b border-light-outline-variant/60 overflow-hidden group">
                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: prod.id })}
                            className="w-full h-full flex items-center justify-center p-2"
                          >
                            <SafeImage
                              src={prod.image}
                              alt={prod.name}
                              className="w-full h-full object-contain object-center contrast-[1.03] saturate-[1.06] transition-transform duration-300 group-hover:scale-105"
                            />
                          </button>
                          <span
                            className={`absolute top-2 left-2 rounded-md px-2 py-0.5 font-label text-label-sm shadow-sm uppercase tracking-wide ${
                              idx < 3
                                ? 'bg-lime-accent text-on-lime-accent'
                                : 'bg-light-primary text-light-on-primary'
                            }`}
                          >
                            {rankLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              toggleWishlist(prod.id);
                              showToast(isWish ? 'Removed from wishlist' : 'Saved to wishlist');
                            }}
                            aria-label="Save to wishlist"
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-light-surface/90 backdrop-blur-xs flex items-center justify-center shadow-sm ${
                              isWish ? 'text-light-error' : 'text-light-on-surface'
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-body-md"
                              style={isWish ? { fontVariationSettings: "'FILL' 1" } : undefined}
                              aria-hidden="true"
                            >
                              favorite
                            </span>
                          </button>
                          <span className="absolute bottom-2 left-2 rounded-md bg-light-surface/90 backdrop-blur-xs text-light-on-surface px-2 py-0.5 font-label text-label-sm shadow-xs">
                            {prod.sizeLabel}
                          </span>
                        </div>

                        <div className="p-2.5 pb-1.5 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface tabular-nums">
                              <span className="text-light-tertiary" aria-hidden="true">★</span>
                              <span>{prod.rating}</span>
                              <span className="text-light-on-surface-variant font-body">
                                ({prod.reviewsCount})
                              </span>
                            </span>
                            <span className="font-label text-label-sm text-light-tertiary shrink-0">
                              {prod.discountBadge}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: prod.id })}
                            className="text-left font-title text-label-md text-light-on-surface leading-snug line-clamp-2 hover:underline min-h-[2.4rem]"
                          >
                            {prod.name}
                          </button>

                          <div className="flex items-baseline gap-1.5 tabular-nums">
                            <span className="font-title text-title-md text-light-on-surface">
                              ₹{prod.price.toLocaleString('en-IN')}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                              ₹{prod.mrp.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div className="rounded-md bg-trending-bg px-2 py-1 flex items-center gap-1 font-label text-label-sm text-trending-title tabular-nums">
                            <span className="material-symbols-outlined text-body-sm shrink-0" aria-hidden="true">
                              sell
                            </span>
                            <span className="truncate">
                              Get at ₹{couponPrice.toLocaleString('en-IN')} with GLOW20
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-2.5 pb-2.5 pt-1 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            addToBag({
                              name: prod.name,
                              price: prod.price,
                              meta: `${prod.sizeLabel} · ${prod.discountBadge}`,
                              image: prod.image,
                              variantId: prod.defaultVariantId,
                              productId: prod.id,
                            })
                          }
                          className="flex-1 rounded-lg bg-light-primary text-light-on-primary py-2 px-2 font-label text-label-sm inline-flex items-center justify-center gap-1"
                        >
                          <span>Add to Cart</span>
                          <span aria-hidden="true">→</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            addToBag({
                              name: prod.name,
                              price: prod.price,
                              meta: `${prod.sizeLabel} · ${prod.discountBadge}`,
                              image: prod.image,
                              variantId: prod.defaultVariantId,
                              productId: prod.id,
                            });
                            navigate('checkout');
                          }}
                          className="shrink-0 rounded-lg bg-lime-accent text-on-lime-accent py-2 px-2.5 font-label text-label-sm"
                        >
                          Buy
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <StorefrontFooter />
          </div>
        )}
      </main>

      <InstagramCommentsSheet
        post={activeCommentPost}
        onClose={() => setActiveCommentPostId(null)}
        onAddComment={addCommentToPost}
      />

      <CreatorProfileSheet
        handle={creatorProfileHandle}
        isFollowing={
          creatorProfileHandle ? followedCreators.includes(creatorProfileHandle.replace(/^@/, '')) : false
        }
        onToggleFollow={(h) => toggleFollowCreatorByHandle(h)}
        onClose={() => setCreatorProfileHandle(null)}
        reels={REEL_DATA.filter((r) =>
          creatorProfileHandle
            ? r.handle.toLowerCase().includes(creatorProfileHandle.split('.')[0].toLowerCase())
            : false
        ).map((r) => ({
          id: r.id,
          poster: r.poster,
          title: r.title,
          viewsLabel: r.viewsLabel,
        }))}
        onSelectReel={(rid) => {
          setCreatorProfileHandle(null);
          openReel(rid);
        }}
      />
    </div>
  );
}
