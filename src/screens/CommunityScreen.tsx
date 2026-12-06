import React, { useState } from 'react';
import { IMAGES, STORIES, REEL_DATA } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { InstagramCommentsSheet } from '../components/InstagramCommentsSheet';
import { CreatorProfileSheet } from '../components/CreatorProfileSheet';
import { shareOrCopy } from '../utils/share';

export function CommunityScreen() {
  const {
    bagCount,
    setBagModalOpen,
    setComposerModalOpen,
    setActiveStory,
    setStudioMenuOpen,
    posts,
    followedCreators,
    toggleFollowCreatorByHandle,
    toggleLikePost,
    toggleFollowCreator,
    toggleBookmarkPost,
    addCommentToPost,
    addToBag,
    openReel,
    showToast,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'video' | 'photo' | 'qa'>('all');
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [creatorProfileHandle, setCreatorProfileHandle] = useState<string | null>(null);

  const activeCommentPost = posts.find((p) => p.id === activeCommentPostId) || null;

  const visiblePosts = posts.filter((p) => {
    const typeMatch = filter === 'all' || p.type === filter;
    const tagMatch =
      !activeHashtag ||
      p.caption.toLowerCase().includes(activeHashtag.replace('#', '').trim().toLowerCase()) ||
      (p.questionTitle || '').toLowerCase().includes(activeHashtag.replace('#', '').trim().toLowerCase()) ||
      p.hashtags?.some((h) => h.toLowerCase().includes(activeHashtag.replace('#', '').trim().toLowerCase()));
    return typeMatch && tagMatch;
  });

  const handleCommentSubmit = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const val = (commentInputs[postId] || '').trim();
    if (!val) return;
    addCommentToPost(postId, val);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div id="top" className="flex flex-col flex-1">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">Community</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setComposerModalOpen(true)}
            className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              edit_square
            </span>
            <span>Post</span>
          </button>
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

      {/* Stories Row */}
      <section aria-label="Community Stories" className="px-4 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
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
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-5">
        {/* Post Composer Bar */}
        <section aria-label="Create post" className="rounded-lg bg-light-surface border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <SafeImage src={IMAGES.heroGlow} alt="Your profile" className="w-9 h-9 rounded-full object-cover shrink-0" />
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

        {/* Feed Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Posts' },
            { id: 'video', label: 'Reels & Video' },
            { id: 'photo', label: 'Routines' },
            { id: 'qa', label: 'Q&A' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm ${
                filter === tab.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeHashtag && (
          <div className="flex items-center justify-between rounded-lg bg-trending-bg px-3 py-2">
            <span className="font-label text-label-sm text-trending-title">Filtering by {activeHashtag}</span>
            <button
              type="button"
              onClick={() => setActiveHashtag(null)}
              className="font-label text-label-sm text-light-on-surface underline"
            >
              Clear
            </button>
          </div>
        )}

        {/* Community Feed */}
        <section className="flex flex-col gap-4">
          {visiblePosts.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low p-6 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-light-on-surface-variant">No community posts match this filter.</p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setActiveHashtag(null);
                }}
                className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
              >
                Show All Posts
              </button>
            </div>
          ) : (
            visiblePosts.map((post) => {
              if (post.type === 'qa') {
                return (
                  <article
                    key={post.id}
                    className="rounded-lg bg-light-surface border border-light-outline-variant p-3.5 flex flex-col gap-2.5"
                  >
                    <header className="flex items-center justify-between">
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
                          <span className="font-title text-title-md text-light-on-surface group-hover:underline">
                            {post.creatorName}
                          </span>
                          <p className="font-body text-body-sm text-light-on-surface-variant">{post.meta}</p>
                        </div>
                      </button>
                      <span className="rounded-full bg-trending-bg text-trending-title px-2.5 py-1 font-label text-label-sm">
                        Q&amp;A
                      </span>
                    </header>
                    <p className="font-title text-title-md text-light-on-surface">{post.questionTitle}</p>
                    <div className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant font-body text-body-sm">
                      {post.comments.map((c) => (
                        <p key={c.id}>
                          <span className="font-title text-light-on-surface">{c.author}</span> {c.text}
                        </p>
                      ))}
                    </div>
                    <form onSubmit={(e) => handleCommentSubmit(post.id, e)} className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        placeholder={`Reply to ${post.creatorName.split(' ')[0]}...`}
                        className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-body text-body-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm"
                      >
                        Post
                      </button>
                    </form>
                  </article>
                );
              }

              return (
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
                      className={`rounded-full px-3 py-1 font-label text-label-sm ${
                        post.following || followedCreators.includes(post.handle)
                          ? 'bg-light-primary text-light-on-primary'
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
                            aria-label="Open reel player"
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
                            addToBag({ name: post.taggedProduct!.name, price: post.taggedProduct!.price })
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
                            post.liked ? 'text-light-tertiary' : 'text-light-on-surface'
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
                              text: post.caption || `Check out @${post.handle}'s post on LUMEA`,
                              url: `${window.location.origin}/community`,
                            });
                            if (res === 'shared') showToast(`Shared @${post.handle}'s post!`);
                            else if (res === 'copied') showToast(`Copied @${post.handle}'s post link!`);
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
                        onClick={() => toggleBookmarkPost(post.id)}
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

                    <div className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant font-body text-body-sm">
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
                        id={`comm-input-${post.id}`}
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
              );
            })
          )}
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
                className={`rounded-full px-3 py-1.5 font-body text-body-sm shadow-sm ${
                  activeHashtag === tag ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface text-light-on-surface'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>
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
