import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const DOCTORS = [
  { id: 'meera', role: 'MD Dermatologist', rating: '★ 4.9', name: 'Dr. Meera Nair', focus: 'Acne, Barrier & Humidity Care' },
  { id: 'kabir', role: 'Trichology Expert', rating: '★ 4.8', name: 'Dr. Kabir Verma', focus: 'Hair Fall & Scalp Health' },
  { id: 'anjali', role: 'PigmentationMD', rating: '★ 4.9', name: 'Dr. Anjali Rao', focus: 'Melasma, Tan & Uneven Tone' },
];

const EVENTS = {
  wedding: {
    chip: 'Wedding · 21 Days',
    title: '21-Day Bridal & Family Wedding Prep',
    steps: [
      { badge: 'D1–10', cls: 'bg-lime-accent text-on-lime-accent', text: 'Barrier & Hydration: 10% Niacinamide AM + Saffron Cream PM daily.' },
      { badge: 'D11–18', cls: 'bg-light-tertiary-container text-light-tertiary', text: 'Glow & De-Tan: Ubtan & Kojic Pack twice weekly for even tone.' },
      { badge: '48h Left', cls: 'bg-light-error-container text-light-error', text: 'Pause strong exfoliants; stick strictly to hydrating cream & SPF.' },
    ],
  },
  diwali: {
    chip: 'Diwali · 14 Days',
    title: '14-Day Festive Radiance Countdown',
    steps: [
      { badge: 'D1–7', cls: 'bg-lime-accent text-on-lime-accent', text: 'Prep & Brighten: Daily 10% Niacinamide Serum under matte SPF.' },
      { badge: 'D8–12', cls: 'bg-light-tertiary-container text-light-tertiary', text: 'De-Tan Reset: 10-min Ubtan Pack in the evening, twice a week.' },
      { badge: '48h Left', cls: 'bg-light-error-container text-light-error', text: 'No new actives; seal overnight glow with Saffron Peptide Cream.' },
    ],
  },
  trip: {
    chip: 'Goa Trip · 7 Days',
    title: '7-Day Beach & Sun Shield Prep',
    steps: [
      { badge: 'D1–4', cls: 'bg-lime-accent text-on-lime-accent', text: 'Hydration Lock: Build moisture barrier with Saffron Cream PM.' },
      { badge: 'Trip', cls: 'bg-light-tertiary-container text-light-tertiary', text: 'Re-apply SPF every 2 hrs + pack travel-size Gentle Cleanser.' },
      { badge: 'Return', cls: 'bg-light-secondary text-light-on-secondary', text: 'Post-sun soothing with Ubtan & Kojic De-Tan Pack.' },
    ],
  },
} as const;

export function DermConsultScreen() {
  const { bagCount, setBagModalOpen, navigate, showToast, bookedConsult, setBookedConsult } = useApp();

  const [selectedDoc, setSelectedDoc] = useState(bookedConsult?.doctorId || 'meera');
  const [mode, setMode] = useState<'video' | 'photo'>(bookedConsult?.mode || 'video');
  const [slot, setSlot] = useState(bookedConsult?.slot || 'Today 6:30 PM');
  const [eventKey, setEventKey] = useState<keyof typeof EVENTS>('wedding');
  const [waSync, setWaSync] = useState(true);

  const activeEvent = EVENTS[eventKey];
  const activeDocObj = DOCTORS.find((d) => d.id === selectedDoc) || DOCTORS[0];
  const isCurrentBooked =
    !!bookedConsult &&
    bookedConsult.doctorId === selectedDoc &&
    bookedConsult.mode === mode &&
    bookedConsult.slot === slot;

  const handleBook = () => {
    setBookedConsult({
      doctorId: activeDocObj.id,
      doctorName: activeDocObj.name,
      mode,
      slot,
      bookedAt: new Date().toISOString(),
    });
    showToast(`Reserved ${activeDocObj.name} · ${slot}`);
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('profile')}
          aria-label="Back to Profile"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface truncate">Derm &amp; Glow Planner</h1>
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
        {/* 1-on-1 Derm Consult */}
        <section aria-label="Dermatologist video and chat consult" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">1-on-1 Derm Consult</h2>
            <span className="rounded-full bg-light-tertiary-container text-light-tertiary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              Verified MD
            </span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
            {DOCTORS.map((doc) => {
              const active = selectedDoc === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDoc(doc.id)}
                  className={`shrink-0 w-52 text-left rounded-xl p-3 flex flex-col gap-1.5 ${
                    active
                      ? 'border-2 border-lime-accent bg-light-tertiary-container'
                      : 'border border-light-outline-variant bg-light-surface'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-label text-label-sm ${active ? 'text-light-tertiary' : 'text-light-secondary'}`}>
                      {doc.role}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface tabular-nums">{doc.rating}</span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface">{doc.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{doc.focus}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('video')}
                className={`rounded-lg p-2.5 text-left flex flex-col gap-0.5 ${
                  mode === 'video'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface text-light-on-surface border border-light-outline-variant'
                }`}
              >
                <span className="font-label text-label-md tabular-nums">10-Min Video · ₹199</span>
                <span className="font-body text-body-sm">100% Redeemable</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('photo')}
                className={`rounded-lg p-2.5 text-left flex flex-col gap-0.5 ${
                  mode === 'photo'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface text-light-on-surface border border-light-outline-variant'
                }`}
              >
                <span className="font-label text-label-md tabular-nums">Photo Review · ₹99</span>
                <span className="font-body text-body-sm">Reply in 4 hrs</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {['Today 6:30 PM', 'Today 8:00 PM', 'Tomorrow 11:00 AM'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  className={`rounded-full px-3 py-1 font-label text-label-sm ${
                    slot === s
                      ? 'bg-lime-accent text-on-lime-accent'
                      : 'bg-light-surface text-light-on-surface border border-light-outline-variant'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleBook}
              className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 px-4 font-label text-label-lg flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                video_call
              </span>
              <span>
                {isCurrentBooked
                  ? 'Consult Booked ✓'
                  : bookedConsult
                    ? `Update Booking · ${mode === 'video' ? '₹199' : '₹99'}`
                    : `Book Consult · Redeem ${mode === 'video' ? '₹199' : '₹99'} Later`}
              </span>
            </button>

            {bookedConsult && (
              <div className="rounded-lg bg-light-tertiary-container text-light-on-tertiary-container p-3 flex flex-col gap-2">
                <p className="font-body text-body-sm text-balance">
                  Slot reserved with {bookedConsult.doctorName} ({bookedConsult.mode === 'video' ? 'Video Consult' : 'Photo Review'} · {bookedConsult.slot})! Your cosmetic routine note will auto-save to your LUMEA Profile.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookedConsult(null);
                    showToast('Consultation booking cancelled');
                  }}
                  className="self-start rounded-full bg-light-surface text-light-on-surface px-3 py-1 font-label text-label-sm"
                >
                  Cancel Reservation
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Occasion Glow Countdown Planner */}
        <section aria-label="Wedding and festival glow countdown planner" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface truncate">Occasion Glow Countdown</h2>
            <span className="rounded-full bg-light-secondary-container text-light-secondary px-2.5 py-0.5 font-label text-label-sm shrink-0">
              Safe Prep
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {(['wedding', 'diwali', 'trip'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setEventKey(k)}
                className={`shrink-0 rounded-full px-3 py-1.5 font-label text-label-sm ${
                  eventKey === k
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {EVENTS[k].chip}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-light-secondary-container border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-label text-label-sm text-light-secondary">MILESTONE SCHEDULE</p>
                <h3 className="font-title text-title-md text-light-on-secondary-container">{activeEvent.title}</h3>
              </div>
              <span className="material-symbols-outlined text-title-lg text-light-secondary shrink-0" aria-hidden="true">
                event_available
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {activeEvent.steps.map((s) => (
                <div key={s.badge} className="rounded-lg bg-light-surface p-2.5 flex items-start gap-2.5">
                  <span className={`rounded-full px-2 py-0.5 font-label text-label-sm shrink-0 ${s.cls}`}>
                    {s.badge}
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface">{s.text}</p>
                </div>
              ))}
            </div>

            <label className="flex items-center justify-between rounded-lg bg-light-surface px-3 py-2.5 cursor-pointer">
              <span className="font-label text-label-md text-light-on-surface">Sync Milestones to WhatsApp</span>
              <input
                type="checkbox"
                checked={waSync}
                onChange={(e) => {
                  setWaSync(e.target.checked);
                  showToast(e.target.checked ? 'WhatsApp reminders enabled' : 'WhatsApp reminders paused');
                }}
                className="rounded border-light-outline text-light-tertiary"
              />
            </label>
          </div>
        </section>
      </main>
    </div>
  );
}
