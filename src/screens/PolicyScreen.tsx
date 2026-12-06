import React, { useState } from 'react';
import { PolicySlug } from '../data/lumeaData';
import { useApp } from '../context/AppContext';
import { StorefrontFooter } from '../components/StorefrontFooter';

interface PolicyDoc {
  slug: PolicySlug;
  tabLabel: string;
  icon: string;
  title: string;
  updated: string;
  highlight: string;
  sections: { heading: string; points: string[] }[];
}

const POLICY_DOCS: Record<PolicySlug, PolicyDoc> = {
  shipping: {
    slug: 'shipping',
    tabLabel: 'Shipping',
    icon: 'local_shipping',
    title: 'Shipping & Delivery Policy',
    updated: 'Last updated · Dec 2026',
    highlight: 'Free PAN-India shipping on prepaid orders above ₹499 · Dispatched within 24 hours.',
    sections: [
      {
        heading: 'Dispatch & Delivery Timelines',
        points: [
          'Orders placed before 2:00 PM IST (Mon–Sat) are packed and dispatched the same business day from our Mumbai or Bengaluru fulfillment hub.',
          'Metro cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Pune, Chennai, Kolkata): 2–3 business days.',
          'Rest of India & PIN codes served by BlueDart / Delhivery Express: 3–6 business days.',
        ],
      },
      {
        heading: 'Shipping Charges & Cash on Delivery',
        points: [
          'Free shipping applies automatically on orders of ₹499 and above.',
          'For orders below ₹499, a flat ₹49 standard delivery fee applies.',
          'Cash on Delivery (COD) is available across 18,000+ Indian PIN codes with OTP confirmation at dispatch.',
        ],
      },
      {
        heading: 'Live Order Tracking',
        points: [
          'Once shipped, tracking details appear immediately inside Profile → Orders and via WhatsApp/SMS notifications.',
        ],
      },
    ],
  },
  returns: {
    slug: 'returns',
    tabLabel: 'Returns & Refunds',
    icon: 'assignment_return',
    title: 'Return, Replacement & Refund Policy',
    updated: 'Last updated · Dec 2026',
    highlight: '7-day hassle-free replacement or full refund on damaged, leaked, or incorrect items.',
    sections: [
      {
        heading: 'Eligible Return & Replacement Cases',
        points: [
          'Product received damaged, leaking, broken seal, expired, or different from what was ordered.',
          'Missing items or complimentary mini gift from a qualifying bundle order.',
          'Raise a request within 7 days of delivery with 2 clear photos or a brief unboxing clip.',
        ],
      },
      {
        heading: 'Non-Returnable Safety Exceptions',
        points: [
          'For hygiene and skincare safety, opened or used personal-care bottles without transit damage or quality defects cannot be reshelved.',
        ],
      },
      {
        heading: 'Refund Timelines',
        points: [
          'UPI & Card orders: refunded to original payment source within 3–5 business days after pickup verification.',
          'Cash on Delivery (COD) orders: instant refund to your chosen UPI ID or LUMEA Glow Wallet.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    tabLabel: 'Privacy',
    icon: 'verified_user',
    title: 'Privacy & Cosmetic Data Policy',
    updated: 'Last updated · Dec 2026',
    highlight: 'Zero third-party data resale · AI Skin Scan photos are processed strictly with your explicit consent.',
    sections: [
      {
        heading: 'Information We Collect',
        points: [
          'Order & checkout details (name, phone, shipping address, email) strictly needed to fulfill and deliver your LUMEA order.',
          'Optional cosmetic skin preferences (skin type, weather concerns, routine reminders) stored only to personalize your Skin Passport.',
        ],
      },
      {
        heading: 'AI Face Scan & Photo Consent',
        points: [
          'Selfie analysis requires explicit opt-in permission before any scan begins.',
          'LUMEA provides cosmetic skincare guidance only and never collects medical diagnostic records.',
        ],
      },
      {
        heading: 'Your Rights & Controls',
        points: [
          'Request export or permanent deletion of your profile, saved routines, or order contact data anytime via care@lumea.in.',
        ],
      },
    ],
  },
  terms: {
    slug: 'terms',
    tabLabel: 'Terms',
    icon: 'gavel',
    title: 'Terms & Conditions',
    updated: 'Last updated · Dec 2026',
    highlight: 'All prices in INR (₹) are inclusive of applicable GST · Cosmetic skincare guidance only.',
    sections: [
      {
        heading: 'Pricing, Offers & Coupons',
        points: [
          'Promotional codes like GLOW20 apply eligible discounts at checkout and cannot be combined with flash-drop clearance pricing unless stated.',
          'Free Oat Mini Cleanser auto-unlocks when qualifying bag subtotal reaches ₹999 before shipping.',
        ],
      },
      {
        heading: 'Cosmetic Usage Disclaimer',
        points: [
          'LUMEA products and AI skin-score tools offer cosmetic skincare routines and ingredient transparency (Lab COA) — they are not medical prescriptions.',
          'Always perform a 24-hour patch test before introducing concentrated actives like 10% Niacinamide or AHA/BHA exfoliants.',
        ],
      },
      {
        heading: 'Governing Law',
        points: [
          'Storefront orders, promotions, and disputes are governed by applicable consumer and e-commerce laws of India.',
        ],
      },
    ],
  },
  contact: {
    slug: 'contact',
    tabLabel: 'Support',
    icon: 'support_agent',
    title: 'Customer Care & Order Support',
    updated: 'Mon–Sat · 9 AM – 8 PM IST',
    highlight: 'Average response under 15 minutes on WhatsApp & Email Support.',
    sections: [
      {
        heading: 'Direct Support Channels',
        points: [
          'Email Support: care@lumea.in (Order edits, invoice copies, bulk gifting, or policy inquiries).',
          'WhatsApp Concierge: +91 98200 54321 for instant PIN code checks, courier escalations, and routine help.',
          'Registered Studio Hub: LUMEA Botanicals Pvt. Ltd., Lower Parel, Mumbai 400013, India.',
        ],
      },
      {
        heading: 'Quick Self-Service Actions',
        points: [
          'Track active shipments or download order summaries under Profile → Orders.',
          'Inspect batch-wise third-party test reports anytime under Lab COA & Safety.',
        ],
      },
    ],
  },
};

const TICKET_STORAGE_KEY = 'lumea_support_ticket_v1';

export function PolicyScreen() {
  const { activePolicy, setActivePolicy, navigate, showToast } = useApp();
  const [supportMsg, setSupportMsg] = useState('');
  const [supportError, setSupportError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TICKET_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const doc = POLICY_DOCS[activePolicy] || POLICY_DOCS.shipping;

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = supportMsg.trim();
    if (cleaned.length < 5) {
      setSupportError('Please write at least 5 characters so we can help you quickly.');
      return;
    }
    const newId = `LUM-${Math.floor(1000 + Math.random() * 8999)}`;
    try {
      localStorage.setItem(TICKET_STORAGE_KEY, newId);
    } catch {
      // ignore storage errors
    }
    setSupportError(null);
    setTicketId(newId);
    setSupportMsg('');
    showToast(`Support ticket #${newId} created! Expect a reply within 15 mins.`);
  };

  const handleResetTicket = () => {
    try {
      localStorage.removeItem(TICKET_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setTicketId(null);
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2.5 flex items-center justify-between gap-3 border-b border-light-outline-variant/60">
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="inline-flex items-center gap-1 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1.5 font-label text-label-sm text-light-on-surface"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Shop</span>
        </button>

        <span className="font-title text-title-md text-light-on-surface truncate">
          LUMEA Policies
        </span>

        <button
          type="button"
          onClick={() => navigate('profile')}
          className="rounded-full bg-light-surface border border-light-outline-variant px-3 py-1.5 font-label text-label-sm text-light-on-surface"
        >
          Orders
        </button>
      </header>

      {/* Policy Switcher Tabs */}
      <nav aria-label="Policy sections" className="px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar bg-light-background">
        {(Object.values(POLICY_DOCS) as PolicyDoc[]).map((item) => {
          const active = item.slug === doc.slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setActivePolicy(item.slug)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface border border-light-outline-variant text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.tabLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Policy Document Body */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-5 pb-8 flex flex-col gap-5">
        <section className="rounded-2xl bg-light-primary text-light-on-primary p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-accent text-on-lime-accent px-2.5 py-0.5 font-label text-label-sm">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                {doc.icon}
              </span>
              <span>{doc.tabLabel}</span>
            </span>
            <span className="font-label text-label-sm text-white/75">{doc.updated}</span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile text-white">{doc.title}</h1>
          <p className="font-body text-body-sm text-white/90">{doc.highlight}</p>
        </section>

        <div className="flex flex-col gap-3.5">
          {doc.sections.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2"
            >
              <h2 className="font-title text-title-md text-light-on-surface">{sec.heading}</h2>
              <ul className="flex flex-col gap-2 list-disc pl-4 font-body text-body-sm text-light-on-surface-variant">
                {sec.points.map((pt) => (
                  <li key={pt} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Interactive Quick Support Form on Contact / Any Policy */}
        <section className="rounded-xl bg-trending-bg border border-light-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-md text-trending-title">
                Have an Order or Policy Question?
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Send a note directly to LUMEA Support or email care@lumea.in.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('lab-safety')}
              className="shrink-0 rounded-full bg-light-surface border border-light-outline-variant px-3 py-1.5 font-label text-label-sm text-light-on-surface"
            >
              Lab COA →
            </button>
          </div>

          {ticketId ? (
            <div className="rounded-lg bg-light-surface p-3 flex items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-tertiary">
                Message received! Ticket #{ticketId} assigned to a specialist.
              </span>
              <button
                type="button"
                onClick={handleResetTicket}
                className="font-label text-label-sm text-light-primary underline shrink-0"
              >
                New note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSupportSubmit} className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={supportMsg}
                  onChange={(e) => {
                    setSupportMsg(e.target.value);
                    if (supportError) setSupportError(null);
                  }}
                  placeholder="Order #LUM-8492 or question..."
                  className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-sm text-light-on-surface"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-sm"
                >
                  Send
                </button>
              </div>
              {supportError && (
                <p className="font-body text-body-sm text-light-error px-2">{supportError}</p>
              )}
            </form>
          )}
          <div className="flex items-center justify-between text-body-sm pt-1">
            <a href="mailto:care@lumea.in" className="font-label text-label-sm text-light-primary underline">
              care@lumea.in
            </a>
            <span className="font-body text-body-sm text-light-on-surface-variant">Mon–Sat · 9 AM – 8 PM IST</span>
          </div>
        </section>

        <StorefrontFooter />
      </main>
    </div>
  );
}
