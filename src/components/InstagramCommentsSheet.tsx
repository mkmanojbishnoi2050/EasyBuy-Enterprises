import React, { useState, useRef } from 'react';
import { IMAGES, SocialPost } from '../data/lumeaData';
import { SafeImage } from './SafeImage';

interface InstagramCommentsSheetProps {
  post: SocialPost | null;
  onClose: () => void;
  onAddComment: (postId: string, text: string) => void;
}

export function InstagramCommentsSheet({
  post,
  onClose,
  onAddComment,
}: InstagramCommentsSheetProps) {
  const [commentText, setCommentText] = useState('');
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  if (!post) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instagram style comments"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-light-surface text-light-on-surface border border-light-outline-variant shadow-2xl flex flex-col max-h-[84vh]"
      >
        {/* Drag Handle & Header */}
        <div className="pt-2.5 pb-3 px-4 border-b border-light-outline-variant flex flex-col gap-2">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto" />
          <div className="flex items-center justify-between">
            <span className="w-8" />
            <div className="flex items-center gap-1.5">
              <h3 className="font-title text-title-md text-light-on-surface">Comments</h3>
              <span className="rounded-full bg-light-surface-container-low px-2 py-0.5 font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {post.commentsCount}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comments"
              className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Comments Thread */}
        <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
          {/* Pinned Author Caption */}
          <div className="flex items-start gap-2.5 pb-3 border-b border-light-outline-variant/70">
            <SafeImage
              src={post.avatar}
              alt={post.creatorName}
              className="w-8 h-8 rounded-full object-cover border border-lime-accent shrink-0 mt-0.5"
            />
            <div className="flex-1 min-w-0">
              <p className="font-body text-body-sm text-light-on-surface leading-snug">
                <span className="font-title mr-1">{post.handle}</span>
                {post.verified && (
                  <span
                    className="material-symbols-outlined text-body-sm text-verified-blue align-middle mr-1"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    verified
                  </span>
                )}
                {post.caption}
              </p>
              <span className="font-label text-label-sm text-light-on-surface-variant mt-1 block">
                {post.meta}
              </span>
            </div>
          </div>

          {/* Comment Items */}
          {post.comments.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center gap-1">
              <p className="font-title text-title-md text-light-on-surface">No comments yet</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Start the conversation below.
              </p>
            </div>
          ) : (
            post.comments.map((c, idx) => {
              const isLiked = Boolean(likedComments[c.id]);
              const baseLikes = idx === 0 ? 14 : idx === 1 ? 7 : 1;
              const avatarSrc = c.author.includes('ananya')
                ? IMAGES.heroGlow
                : c.author.includes('kavya')
                  ? IMAGES.niacinamideSerum
                  : c.author.includes('meera')
                    ? IMAGES.aiScanPreview
                    : c.author.includes('riya')
                      ? IMAGES.saffronCream
                      : IMAGES.journalRoutine;

              return (
                <div key={c.id} className="flex items-start gap-2.5">
                  <SafeImage
                    src={avatarSrc}
                    alt={c.author}
                    className="w-8 h-8 rounded-full object-cover border border-light-outline-variant shrink-0 mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-title text-label-md text-light-on-surface">{c.author}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {idx === 0 ? '1h' : idx === 1 ? '42m' : 'Just now'}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface leading-snug mt-0.5">
                      {c.text}
                    </p>
                    <div className="flex items-center gap-3 mt-1 font-label text-label-sm text-light-on-surface-variant">
                      <button
                        type="button"
                        onClick={() => {
                          setCommentText(`@${c.author.split(' ')[0]} `);
                          inputRef.current?.focus();
                        }}
                        className="hover:text-light-on-surface"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLikedComments((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
                    aria-label="Like comment"
                    className={`shrink-0 flex flex-col items-center gap-0.5 pt-1 ${
                      isLiked ? 'text-light-error' : 'text-light-on-surface-variant'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      style={isLiked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                    <span className="font-label text-[10px] tabular-nums">
                      {baseLikes + (isLiked ? 1 : 0)}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Emoji Bar + Sticky Instagram Comment Input */}
        <div className="border-t border-light-outline-variant p-3 flex flex-col gap-2 bg-light-surface rounded-b-2xl">
          <div className="flex items-center justify-around text-title-md">
            {['❤️', '🙌', '🔥', '😍', '👏', '✨'].map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  setCommentText((prev) => `${prev}${emoji}`);
                  inputRef.current?.focus();
                }}
                className="hover:scale-125 transition-transform px-1.5 py-0.5"
                aria-label={`Insert ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <SafeImage
              src={IMAGES.heroGlow}
              alt="You"
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-light-outline-variant"
            />
            <input
              ref={inputRef}
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={`Add a comment for ${post.handle}...`}
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-sm text-light-on-surface"
            />
            <button
              type="submit"
              className={`rounded-full px-3.5 py-2 font-label text-label-sm transition-colors ${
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
  );
}
