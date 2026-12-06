import React, { useState } from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { copyTextSafe } from '../utils/share';

const HINGLISH_MATCHES = {
  daag: {
    chip: '"chehre ke daag"',
    query: 'chehre ke daag',
    productId: 'niacinamide-serum',
    img: IMAGES.niacinamideSerum,
    tag: 'Best Match for Marks & Daag',
    name: 'Niacinamide Glow Serum',
    price: 599,
  },
  baal: {
    chip: '"baal jhadne ka oil"',
    query: 'baal jhadne ka oil',
    productId: 'rosemary-serum',
    img: IMAGES.hairElixir,
    tag: 'Best Match for Hair Fall',
    name: 'Rosemary Hair Density Serum',
    price: 749,
  },
  tan: {
    chip: '"dhoop se tan"',
    query: 'dhoop se tan',
    productId: 'detan-pack',
    img: IMAGES.detanPack,
    tag: 'Best Match for Sun Tan',
    name: 'Botanical De-Tan Pack',
    price: 499,
  },
} as const;

export function LiveDropsScreen() {
  const { bagCount, setBagModalOpen, addToBag, navigate, showToast } = useApp();

  const [squadSent, setSquadSent] = useState(false);
  const [hinglishKey, setHinglishKey] = useState<keyof typeof HINGLISH_MATCHES>('daag');
  const [searchInput, setSearchInput] = useState('chehre ke daag');
  const [listening, setListening] = useState(false);
  const [waNudges, setWaNudges] = useState(true);

  const resolveMatch = (val: string): keyof typeof HINGLISH_MATCHES => {
    const q = val.toLowerCase();
    if (q.includes('baal') || q.includes('hair') || q.includes('oil') || q.includes('scalp')) return 'baal';
    if (q.includes('tan') || q.includes('dhoop') || q.includes('sun')) return 'tan';
    return 'daag';
  };

  const activeMatch = HINGLISH_MATCHES[hinglishKey];

  const squadInviteText = `Join my LUMEA Live Squad for the Niacinamide + Saffron Duo at ₹899 (save ₹399): ${
    typeof window !== 'undefined' ? `${window.location.origin}/live-drops` : ''
  }`;

  const handleShareSquad = async () => {
    const copied = await copyTextSafe(squadInviteText);
    setSquadSent(true);
    showToast(copied ? 'WhatsApp Squad invite link copied!' : 'Squad invite link ready below!');
  };

  const cycleVoicePreset = () => {
    const order: (keyof typeof HINGLISH_MATCHES)[] = ['daag', 'baal', 'tan'];
    const next = order[(order.indexOf(hinglishKey) + 1) % order.length];
    setHinglishKey(next);
    setSearchInput(HINGLISH_MATCHES[next].query);
    showToast(`Voice captured: "${HINGLISH_MATCHES[next].query}"`);
  };

  const handleVoiceCycle = () => {
    const SpeechRec =
      typeof window !== 'undefined'
        ? ((window as unknown as Record<string, unknown>).SpeechRecognition ||
            (window as unknown as Record<string, unknown>).webkitSpeechRecognition)
        : null;

    if (typeof SpeechRec === 'function') {
      try {
        const rec = new (SpeechRec as new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
        })();
        rec.lang = 'en-IN';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        setListening(true);
        rec.onresult = (ev) => {
          const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
          if (transcript) {
            setSearchInput(transcript);
            setHinglishKey(resolveMatch(transcript));
            showToast(`Heard: "${transcript}"`);
          } else {
            cycleVoicePreset();
          }
          setListening(false);
        };
        rec.onerror = () => {
          setListening(false);
          cycleVoicePreset();
        };
        rec.onend = () => setListening(false);
        rec.start();
        return;
      } catch {
        setListening(false);
      }
    }
    cycleVoicePreset();
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('home')}
          aria-label="Back to Home"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface truncate">Live Drops &amp; Search</h1>
        <button
          type="button"
          onClick={() => setBagModalOpen(true)}
          aria-label="Shopping Bag"
          className="relative w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            shopping_bag
          </span>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-accent text-on-lime-accent font-label text-label-sm flex items-center justify-center tabular-nums">
            {bagCount}
          </span>
        </button>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-6 flex flex-col gap-5">
        {/* Live Creator Drop & Squad Save */}
        <section aria-label="Live creator drop and squad buy" className="flex flex-col gap-3">
          <div className="relative rounded-xl overflow-hidden bg-light-primary min-h-[220px] flex flex-col justify-between p-3.5">
            <SafeImage
              src={IMAGES.heroGlow}
              alt="Live monsoon acne Q&A session"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-light-primary/65 via-light-primary/25 to-light-primary/95 pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="rounded-full bg-light-error text-light-on-error px-2.5 py-0.5 font-label text-label-sm">
                ● LIVE · 1.4k Watching
              </span>
              <span className="rounded-full bg-light-primary/85 text-light-on-primary px-2.5 py-0.5 font-label text-label-sm tabular-nums">
                Ends 14:22
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-1.5 mt-auto">
              <span className="w-fit rounded-full bg-light-primary/90 text-lime-accent px-2.5 py-0.5 font-label text-label-sm">
                Dr. Meera &amp; @ananya.glow
              </span>
              <h2 className="font-title text-title-lg text-light-on-primary">Monsoon Acne &amp; Glass Skin Q&amp;A</h2>
            </div>
          </div>

          {/* Pinned Squad Deal Card */}
          <div className="rounded-xl bg-light-tertiary-container border border-lime-accent p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <SafeImage
                  src={IMAGES.niacinamideSerum}
                  alt="Niacinamide and Saffron Duo"
                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="font-label text-label-sm text-light-tertiary">LIVE SQUAD DEAL · SAVE ₹399</span>
                  <p className="font-title text-title-md text-light-on-tertiary-container truncate">
                    Niacinamide + Saffron Duo
                  </p>
                  <p className="font-label text-label-md text-light-on-tertiary-container tabular-nums">
                    Squad: ₹899 <span className="font-body text-body-sm text-light-on-surface-variant line-through">Solo ₹1,099</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  addToBag({
                    name: 'Niacinamide + Saffron Squad Duo',
                    price: 899,
                    meta: 'Live Squad Deal',
                    image: IMAGES.niacinamideSerum,
                    isBundle: true,
                  })
                }
                className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3 py-1.5 font-label text-label-sm"
              >
                Grab · ₹899
              </button>
            </div>

            {/* 3-Seat Squad Tracker */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-lime-accent text-on-lime-accent py-1.5 font-label text-label-sm">You ✓</div>
              <div
                className={`rounded-lg py-1.5 font-label text-label-sm ${
                  squadSent
                    ? 'bg-lime-accent text-on-lime-accent'
                    : 'bg-light-surface text-light-on-surface-variant border border-light-outline-variant'
                }`}
              >
                {squadSent ? 'Invite Copied ✓' : 'Friend 1 · Open'}
              </div>
              <div className="rounded-lg bg-light-surface text-light-on-surface-variant border border-light-outline-variant py-1.5 font-label text-label-sm">
                Friend 2 · Open
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleShareSquad}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 px-4 font-label text-label-lg flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  group_add
                </span>
                <span>{squadSent ? 'WhatsApp Squad Link Copied ✓' : 'Copy Squad Invite Link'}</span>
              </button>
              {squadSent && (
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(squadInviteText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface py-2 font-label text-label-sm text-center"
                >
                  Open in WhatsApp →
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Hinglish Voice Search & WhatsApp Routine Nudges */}
        <section aria-label="Hinglish voice search and WhatsApp reminders" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Hinglish Search &amp; Nudges</h2>
            <span className="rounded-full bg-light-secondary-container text-light-secondary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              {listening ? 'Listening...' : 'Voice Ready'}
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2">
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
              search
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setHinglishKey(resolveMatch(e.target.value));
              }}
              placeholder="Search in Hinglish or English..."
              className="flex-1 bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface focus:outline-none"
            />
            <button
              type="button"
              onClick={handleVoiceCycle}
              aria-label="Voice search"
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                listening ? 'bg-light-error text-light-on-error animate-pulse' : 'bg-lime-accent text-on-lime-accent'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                mic
              </span>
            </button>
          </div>

          {/* Quick Hinglish Prompts */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {(['daag', 'baal', 'tan'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setHinglishKey(k);
                  setSearchInput(HINGLISH_MATCHES[k].query);
                }}
                className={`shrink-0 rounded-full px-3 py-1 font-label text-label-sm ${
                  hinglishKey === k
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {HINGLISH_MATCHES[k].chip}
              </button>
            ))}
          </div>

          {/* Matched Product Card */}
          <div className="rounded-xl border border-light-outline-variant bg-light-surface p-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('product', { productId: activeMatch.productId })}
              className="shrink-0"
            >
              <SafeImage src={activeMatch.img} alt={activeMatch.name} className="w-14 h-14 rounded-lg object-cover" />
            </button>
            <div className="flex-1 min-w-0">
              <span className="font-label text-label-sm text-light-tertiary">{activeMatch.tag}</span>
              <button
                type="button"
                onClick={() => navigate('product', { productId: activeMatch.productId })}
                className="block text-left font-title text-title-md text-light-on-surface truncate hover:underline"
              >
                {activeMatch.name}
              </button>
              <p className="font-label text-label-md text-light-on-surface tabular-nums">₹{activeMatch.price}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                addToBag({
                  productId: activeMatch.productId,
                  name: activeMatch.name,
                  price: activeMatch.price,
                  image: activeMatch.img,
                })
              }
              className="rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm shrink-0"
            >
              Add
            </button>
          </div>

          {/* WhatsApp AM/PM Reminder Opt-In */}
          <label className="rounded-xl bg-light-secondary-container border border-light-outline-variant p-3.5 flex items-center justify-between gap-3 cursor-pointer">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-light-surface text-light-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  notifications_active
                </span>
              </span>
              <div className="min-w-0">
                <p className="font-title text-title-md text-light-on-secondary-container truncate">
                  WhatsApp AM / PM Nudges
                </p>
                <p className="font-body text-body-sm text-light-on-secondary-container truncate">
                  8:00 AM SPF &amp; 9:30 PM Serum alert
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={waNudges}
              onChange={(e) => {
                setWaNudges(e.target.checked);
                showToast(e.target.checked ? 'AM/PM WhatsApp nudges active' : 'WhatsApp nudges paused');
              }}
              className="rounded border-light-outline text-light-tertiary shrink-0"
            />
          </label>
        </section>
      </main>
    </div>
  );
}
