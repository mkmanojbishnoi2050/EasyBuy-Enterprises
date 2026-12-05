import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

export function CheckoutScreen() {
  const {
    bag,
    bagCount,
    bagSubtotal,
    updateBagQty,
    placeOrder,
    shippingOptions,
    selectedShippingOptionId,
    setSelectedShippingOptionId,
    cartSyncing,
    navigate,
    showToast,
  } = useApp();

  const [couponInput, setCouponInput] = useState('GLOW20');
  const [appliedCoupon, setAppliedCoupon] = useState('GLOW20');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [editingAddress, setEditingAddress] = useState(false);
  const [customerName, setCustomerName] = useState('Ananya Sharma');
  const [customerEmail, setCustomerEmail] = useState('ananya@lumea.in');
  const [customerPhone, setCustomerPhone] = useState('9820012345');
  const [address1, setAddress1] = useState('14 Pali Hill, Bandra West');
  const [city, setCity] = useState('Mumbai');
  const [postalCode, setPostalCode] = useState('400001');

  const selectedShip = shippingOptions.find((s) => s.id === selectedShippingOptionId) || shippingOptions[0];
  const shippingAmount = Math.round(selectedShip?.calculated_price?.calculated_amount ?? selectedShip?.amount ?? 0);

  const discount =
    appliedCoupon && bagSubtotal > 0
      ? Math.min(bagSubtotal, appliedCoupon === 'GLOW20' ? Math.round(bagSubtotal * 0.2) : 200)
      : 0;
  const finalTotal = Math.max(0, bagSubtotal - discount + shippingAmount);
  const freeGiftUnlocked = bagSubtotal >= 999;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponInput.trim().toUpperCase();
    setAppliedCoupon(cleaned);
    showToast(cleaned ? `Coupon ${cleaned} applied` : 'Coupon cleared');
  };

  const handlePlaceOrder = async () => {
    if (bag.length === 0) {
      showToast('Add an item to your bag first.');
      return;
    }
    setPlacingOrder(true);
    try {
      const parts = customerName.trim().split(' ');
      const firstName = parts[0] || 'Ananya';
      const lastName = parts.slice(1).join(' ') || 'Sharma';
      const summary = bag.map((i) => `${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}`).join(' + ');
      const orderId = await placeOrder({
        paymentMethod,
        total: finalTotal,
        itemsSummary: summary,
        customer: {
          firstName,
          lastName,
          email: customerEmail.trim() || 'ananya@lumea.in',
          phone: customerPhone.trim() || '9820012345',
          address1: address1.trim() || '14 Pali Hill, Bandra West',
          city: city.trim() || 'Mumbai',
          postalCode: postalCode.trim() || '400001',
        },
      });
      setConfirmedOrderId(orderId);
      showToast(`Order ${orderId} confirmed! +25 Glow Coins`);
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 pb-20">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-30 bg-light-background px-4 pt-3 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('shop')}
          aria-label="Back to Shop"
          className="w-9 h-9 rounded-full bg-light-surface text-light-on-surface flex items-center justify-center shadow-sm"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-lg text-light-on-surface">Bag &amp; Checkout</h1>
        <span className="inline-flex items-center gap-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container px-2.5 py-1 font-label text-label-sm">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            lock
          </span>
          <span>Secure</span>
        </span>
      </header>

      {/* Main White Rounded Sheet */}
      <main className="flex-1 rounded-t-xl bg-light-surface px-4 pt-4 pb-8 flex flex-col gap-5">
        {/* Free Gift Progress Banner */}
        <section className="rounded-lg bg-light-tertiary-container border border-light-outline-variant p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-light-on-tertiary-container">
              {freeGiftUnlocked
                ? 'Free Oat Mini Cleanser Unlocked!'
                : `Add ₹${999 - bagSubtotal} more for Free Oat Mini Cleanser`}
            </span>
            <span
              className="material-symbols-outlined text-title-lg text-light-tertiary"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              {freeGiftUnlocked ? 'check_circle' : 'redeem'}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-light-surface overflow-hidden">
            <div
              className="h-full rounded-full bg-lime-accent transition-all duration-300"
              style={{ width: `${Math.min(100, Math.round((bagSubtotal / 999) * 100))}%` }}
            />
          </div>
          <span className="font-body text-body-sm text-light-on-tertiary-container">
            Auto-added free on orders above ₹999
          </span>
        </section>

        {/* Bag Items */}
        <section aria-label="Your bag items" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
              Your Bag ({bagCount})
            </h2>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
            >
              Add More
            </button>
          </div>

          {bag.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low p-5 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-light-on-surface-variant">Your bag is currently empty.</p>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="rounded-full bg-lime-accent text-on-lime-accent px-4 py-2 font-label text-label-sm"
              >
                Browse Skincare
              </button>
            </div>
          ) : (
            bag.map((item) => (
              <article
                key={item.id}
                className="rounded-lg bg-light-surface border border-light-outline-variant p-3 flex items-center gap-3"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-md object-cover shrink-0"
                />
                <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface truncate">{item.name}</h3>
                  <span className="font-body text-body-sm text-light-on-surface-variant truncate">{item.meta}</span>
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-low px-2.5 py-1 border border-light-outline-variant shrink-0">
                  <button
                    type="button"
                    disabled={cartSyncing}
                    onClick={() => updateBagQty(item.id, -1)}
                    className="font-title text-title-md text-light-on-surface px-1 disabled:opacity-50"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="font-label text-label-md tabular-nums">{item.qty}</span>
                  <button
                    type="button"
                    disabled={cartSyncing}
                    onClick={() => updateBagQty(item.id, 1)}
                    className="font-title text-title-md text-light-on-surface px-1 disabled:opacity-50"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Coupon Code */}
        <section className="rounded-lg bg-trending-bg p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-trending-title">Apply Offer Code</span>
            <span className="font-label text-label-sm text-light-tertiary tabular-nums">
              {appliedCoupon ? `${appliedCoupon} Applied (-₹${discount})` : 'No coupon'}
            </span>
          </div>
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Enter code (e.g. GLOW20)"
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 font-label text-label-md text-light-on-surface"
            />
            <button
              type="submit"
              className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
            >
              Apply
            </button>
          </form>
        </section>

        {/* Delivery Address */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-title-lg text-light-tertiary mt-0.5 shrink-0" aria-hidden="true">
                location_on
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-title-md text-light-on-surface truncate">
                  Deliver to {customerName.split(' ')[0]} · {postalCode}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {address1}, {city} · Est. Delivery: 2–3 Days
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditingAddress((v) => !v)}
              className="font-label text-label-sm text-light-secondary shrink-0 hover:underline"
            >
              {editingAddress ? 'Done' : 'Edit'}
            </button>
          </div>

          {editingAddress && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name"
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
              />
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Email"
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
              />
              <input
                type="text"
                value={address1}
                onChange={(e) => setAddress1(e.target.value)}
                placeholder="Street Address"
                className="col-span-2 rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm"
              />
              <input
                type="text"
                maxLength={6}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Pincode"
                className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm tabular-nums"
              />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile Number"
                className="col-span-2 rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm tabular-nums"
              />
            </div>
          )}
        </section>

        {/* Shipping Options from Medusa */}
        {shippingOptions.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Shipping Method</h2>
            {shippingOptions.map((opt) => {
              const active = (selectedShippingOptionId || shippingOptions[0]?.id) === opt.id;
              const amt = Math.round(opt.calculated_price?.calculated_amount ?? opt.amount ?? 0);
              return (
                <label
                  key={opt.id}
                  className={`rounded-lg p-3 flex items-center justify-between cursor-pointer ${
                    active
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant bg-light-surface'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="ship-option"
                      checked={active}
                      onChange={() => setSelectedShippingOptionId(opt.id)}
                      className="accent-lime-accent"
                    />
                    <div>
                      <p className="font-title text-title-md text-light-on-surface">{opt.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {opt.type?.description || 'Standard India shipping'}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-light-tertiary tabular-nums">
                    {amt === 0 ? 'FREE' : `₹${amt}`}
                  </span>
                </label>
              );
            })}
          </section>
        )}

        {/* Payment Method */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-lg text-light-on-surface">Payment Method</h2>
          <div className="flex flex-col gap-2">
            {[
              { id: 'UPI' as const, title: 'UPI (GPay, PhonePe, Paytm)', sub: 'Instant confirmation · Zero fee', badge: 'Fastest' },
              { id: 'Card' as const, title: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
              { id: 'COD' as const, title: 'Cash on Delivery (COD)', sub: 'Pay at your doorstep' },
            ].map((pm) => {
              const active = paymentMethod === pm.id;
              return (
                <label
                  key={pm.id}
                  className={`rounded-lg p-3 flex items-center justify-between cursor-pointer ${
                    active
                      ? 'border-2 border-light-primary bg-light-surface-container-low'
                      : 'border border-light-outline-variant bg-light-surface'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="pay-method"
                      checked={active}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="accent-lime-accent"
                    />
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-light-on-surface">{pm.title}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{pm.sub}</span>
                    </div>
                  </div>
                  {pm.badge && (
                    <span className="rounded-full bg-lime-accent text-on-lime-accent px-2 py-0.5 font-label text-label-sm">
                      {pm.badge}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </section>

        {/* Bill Summary */}
        <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 font-body text-body-sm">
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">Item Subtotal</span>
            <span className="font-title text-light-on-surface tabular-nums">
              ₹{bagSubtotal.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">
              Coupon Discount {appliedCoupon ? `(${appliedCoupon})` : ''}
            </span>
            <span className="font-title text-light-tertiary tabular-nums">−₹{discount.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-light-on-surface-variant">India Shipping</span>
            <span className="font-title text-light-tertiary tabular-nums">
              {shippingAmount === 0 ? 'FREE' : `₹${shippingAmount}`}
            </span>
          </div>
          <div className="pt-2 border-t border-light-outline-variant flex justify-between font-title text-title-lg text-light-on-surface tabular-nums">
            <span>Total Payable</span>
            <span>₹{finalTotal.toLocaleString('en-IN')}</span>
          </div>
        </section>

        {/* Order Confirmation */}
        {confirmedOrderId && (
          <div className="rounded-lg bg-light-tertiary-container text-light-on-tertiary-container p-3.5 flex items-center justify-between gap-2.5 font-body text-body-sm">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-title-lg text-light-tertiary shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>Order {confirmedOrderId} placed! Ships from Mumbai within 24h.</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="shrink-0 rounded-full bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm"
            >
              Track
            </button>
          </div>
        )}
      </main>

      {/* Fixed Checkout CTA above mobile nav or bottom */}
      <div className="sticky bottom-16 lg:bottom-0 z-30 bg-light-surface border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-light-on-surface-variant">Total Payable</span>
          <span className="font-title text-title-lg text-light-on-surface tabular-nums">
            ₹{finalTotal.toLocaleString('en-IN')}
          </span>
        </div>
        <button
          type="button"
          disabled={placingOrder}
          onClick={handlePlaceOrder}
          className="flex-1 rounded-full bg-lime-accent text-on-lime-accent py-3 px-5 font-label text-label-lg tabular-nums disabled:opacity-60"
        >
          {placingOrder
            ? 'Confirming Order…'
            : confirmedOrderId
              ? 'Order Confirmed ✓'
              : `Place Order · ₹${finalTotal.toLocaleString('en-IN')}`}
        </button>
      </div>
    </div>
  );
}
