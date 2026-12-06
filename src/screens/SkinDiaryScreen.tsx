import React from 'react';
import { IMAGES } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

const CITIES = {
  mumbai: {
    label: 'Mumbai',
    icon: 'water_drop',
    title: 'Mumbai · Humid & Coastal',
    metrics: '31°C · Humidity 78% · UV Index 7 (High)',
    advice:
      'High humidity increases T-zone shine. Use 2 drops of 10% Niacinamide Serum + lightweight gel SPF every 3 hours.',
    pick: 'Recommended: 10% Niacinamide Serum',
    productId: 'niacinamide-serum',
    productName: 'Niacinamide Glow Serum',
    price: 599,
  },
  delhi: {
    label: 'Delhi NCR',
    icon: 'air',
    title: 'Delhi NCR · High AQI & Dust',
    metrics: '34°C · AQI 210 (Poor) · UV Index 8',
    advice:
      'PM2.5 pollution can dull skin tone. Double cleanse at night and apply Saffron & Peptide Barrier Cream.',
    pick: 'Recommended: Saffron Glow Cream',
    productId: 'saffron-cream',
    productName: 'Saffron & Niacinamide Cream',
    price: 699,
  },
  bengaluru: {
    label: 'Bengaluru',
    icon: 'wb_sunny',
    title: 'Bengaluru · Crisp & High UV',
    metrics: '26°C · Humidity 52% · UV Index 7',
    advice: 'Mild breeze hides strong midday UV. Layer hydrating mist + Ubtan De-Tan Pack twice a week.',
    pick: 'Recommended: Ubtan De-Tan Pack',
    productId: 'detan-pack',
    productName: 'Botanical De-Tan Pack',
    price: 499,
  },
  jaipur: {
    label: 'Jaipur',
    icon: 'thermostat',
    title: 'Jaipur · Dry Heat & Tanning',
    metrics: '38°C · Humidity 28% · UV Index 9',
    advice: 'Dry heat depletes moisture barrier fast. Lock hydration with Saffron Cream and re-apply SPF.',
    pick: 'Recommended: Saffron Glow Cream',
    productId: 'saffron-cream',
    productName: 'Saffron & Niacinamide Cream',
    price: 699,
  },
} as const;

const DAILY_STEPS = [
  { key: 'cleanser' as const, label: 'AM Gentle Oat Cleanse' },
  { key: 'serum' as const, label: '10% Niacinamide Serum' },
  { key: 'moisturizer' as const, label: 'PM Saffron Barrier Cream' },
  { key: 'spf' as const, label: 'Broad-Spectrum SPF 50' },
];

export function SkinDiaryScreen() {
  const {
    bagCount,
    setBagModalOpen,
    addToBag,
    navigate,
    glowCoins,
    addGlowCoins,
    showToast,
    diaryState,
    setDiaryState,
  } = useApp();

  const todayIso = new Date().toISOString().slice(0, 10);
  const { cityKey, streakDays, lastLoggedDate, stepsCompleted } = diaryState;
  const loggedToday = lastLoggedDate === todayIso;
  const city = CITIES[cityKey] || CITIES.mumbai;

  const toggleStep = (stepKey: keyof typeof stepsCompleted) => {
    setDiaryState((prev) => ({
      ...prev,
      stepsCompleted: {
        ...prev.stepsCompleted,
        [stepKey]: !prev.stepsCompleted[stepKey],
      },
    }));
  };

  const handleCheckIn = () => {
    if (loggedToday) {
      showToast("Today's routine is already logged ✓");
      return;
    }
    setDiaryState((prev) => ({
      ...prev,
      streakDays: Math.min(28, prev.streakDays + 1),
      lastLoggedDate: todayIso,
      stepsCompleted: {
        cleanser: true,
        serum: true,
        moisturizer: true,
        spf: true,
      },
    }));
    addGlowCoins(15);
    showToast('+15 Glow Coins earned for logging AM & PM!');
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
        <h1 className="font-title text-title-lg text-light-on-surface">Skin Diary &amp; Weather</h1>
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
        {/* City Weather & UV Alert */}
        <section aria-label="City weather and UV routine alerts" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">City Weather &amp; UV Alert</h2>
            <span className="rounded-full bg-light-secondary-container text-light-secondary px-2.5 py-0.5 font-label text-label-sm">
              Climate Sync
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {(['mumbai', 'delhi', 'bengaluru', 'jaipur'] as const).map((key) => {
              const active = cityKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDiaryState((prev) => ({ ...prev, cityKey: key }))}
                  className={`shrink-0 rounded-full px-3 py-1.5 font-label text-label-sm ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  {CITIES[key].label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-light-secondary-container border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="w-10 h-10 rounded-full bg-light-surface text-light-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  {city.icon}
                </span>
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-secondary-container">{city.title}</p>
                <p className="font-body text-body-sm text-light-on-secondary-container tabular-nums">{city.metrics}</p>
              </div>
            </div>

            <div className="rounded-lg bg-light-surface p-3 flex flex-col gap-1">
              <p className="font-label text-label-sm text-light-secondary">TODAY&apos;S ROUTINE ADJUSTMENT</p>
              <p className="font-body text-body-sm text-light-on-surface text-balance">{city.advice}</p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="font-label text-label-sm text-light-on-secondary-container truncate">{city.pick}</span>
              <button
                type="button"
                onClick={() =>
                  addToBag({
                    productId: city.productId,
                    name: city.productName,
                    price: city.price,
                    meta: `${city.label} Weather Pick`,
                  })
                }
                className="shrink-0 rounded-full bg-lime-accent text-on-lime-accent px-3.5 py-1.5 font-label text-label-sm tabular-nums"
              >
                Add Pick · ₹{city.price}
              </button>
            </div>
          </div>
        </section>

        {/* 28-Day Skin Diary & Streak Tracker */}
        <section aria-label="28-day skin progress diary and streak" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">28-Day Skin Diary</h2>
            <span className="rounded-full bg-light-tertiary-container text-light-tertiary px-3 py-1 font-label text-label-sm tabular-nums">
              {glowCoins} Glow Coins
            </span>
          </div>

          <div className="rounded-xl bg-light-tertiary-container border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-label text-label-sm text-light-tertiary">AM / PM ROUTINE STREAK</p>
                <p className="font-headline text-headline-lg-mobile text-light-on-tertiary-container tabular-nums">
                  {streakDays} / 28 Days Active
                </p>
              </div>
              <span className="w-11 h-11 rounded-full bg-lime-accent text-on-lime-accent flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  local_fire_department
                </span>
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-light-surface overflow-hidden">
              <div
                className="h-full rounded-full bg-lime-accent transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((streakDays / 28) * 100))}%` }}
              />
            </div>

            {/* Interactive AM/PM 4-Step Checklist */}
            <div className="grid grid-cols-2 gap-2">
              {DAILY_STEPS.map((st) => {
                const done = stepsCompleted[st.key];
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => toggleStep(st.key)}
                    className={`rounded-lg px-2.5 py-2 text-left flex items-center gap-2 border transition-colors ${
                      done
                        ? 'bg-light-surface border-lime-accent text-light-on-surface'
                        : 'bg-light-surface/70 border-light-outline-variant text-light-on-surface-variant'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-title-md shrink-0 ${
                        done ? 'text-light-tertiary' : 'text-light-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {done ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <span className="font-label text-label-sm leading-tight">{st.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCheckIn}
              disabled={loggedToday}
              className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 px-4 font-label text-label-lg flex items-center justify-center gap-2 disabled:opacity-80"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                task_alt
              </span>
              <span>
                {loggedToday ? "Today's AM & PM Logged ✓ (+15 Coins)" : "Log Today's AM & PM (+15 Glow Coins)"}
              </span>
            </button>
          </div>

          {/* Week 1 vs Week 4 Comparison */}
          <div className="grid grid-cols-2 gap-3">
            <article className="rounded-xl border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-light-surface-container-low text-light-on-surface px-2.5 py-0.5 font-label text-label-sm">
                  Week 1
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">72/100</span>
              </div>
              <SafeImage src={IMAGES.journalRoutine} alt="Week 1 baseline" className="w-full h-24 rounded-lg object-cover" />
              <p className="font-label text-label-sm text-light-on-surface">Baseline Check-In</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Mild T-zone oil &amp; dullness</p>
            </article>

            <article className="rounded-xl border-2 border-lime-accent bg-light-surface p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-0.5 font-label text-label-sm">
                  Week 4
                </span>
                <span className="font-label text-label-sm text-light-tertiary tabular-nums">88/100</span>
              </div>
              <SafeImage src={IMAGES.heroGlow} alt="Week 4 glowing skin" className="w-full h-24 rounded-lg object-cover" />
              <p className="font-label text-label-sm text-light-on-surface">+16 Clarity Improvement</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Balanced glow &amp; smoother texture</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
