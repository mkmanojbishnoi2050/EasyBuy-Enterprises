import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { validatePromoCode } from '../data/lumeaData';

export function CheckoutScreen() {
  const {
    bag,
    bagCount,
    bagSubtotal,
    updateBagQty,
    removeBagItem,
    placeOrder,
    shippingOptions,
    selectedShippingOptionId,
    setSelectedShippingOptionId,
    shippingAddress,
    setShippingAddress,
    cartSyncing,
    navigate,
    showToast,
  } = useApp();

  const [couponInput, setCouponInput] = useState('GLOW20');
  const [appliedCoupon, setAppliedCoupon] = useState('GLOW20');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [editingAddress, setEditingAddress] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState(shippingAddress.fullName);
  const [customerEmail, setCustomerEmail] = useState(shippingAddress.email);
  const [customerPhone, setCustomerPhone] = useState(shippingAddress.phone);
  const [address1, setAddress1] = useState(shippingAddress.address1);
  const [city, setCity] = useState(shippingAddress.city);
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode);

  useEffect(() => {
    setCustomerName(shippingAddress.fullName);
    setCustomerEmail(shippingAddress.email);
    setCustomerPhone(shippingAddress.phone);
    setAddress1(shippingAddress.address1);
    setCity(shippingAddress.city);
    setPostalCode(shippingAddress.postalCode);
  }, [shippingAddress]);

  const selectedShip = shippingOptions.find((s) => s.id === selectedShippingOptionId) || shippingOptions[0];
  const shippingAmount = Math.round(selectedShip?.calculated_price?.calculated_amount ?? selectedShip?.amount ?? 0);

  const promoResult = validatePromoCode(appliedCoupon, bagSubtotal);
  const activeCouponCode = promoResult.valid ? promoResult.code : '';
  const discount = promoResult.valid ? promoResult.discount : 0;
  const finalTotal = Math.max(0, bagSubtotal - discount + shippingAmount);
  const freeGiftUnlocked = bagSubtotal >= 999;

  const applyCode = (raw: string) => {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned) {
      setAppliedCoupon('');
      setCouponError(null);
      showToast('Coupon removed');
      return;
    }
    const check = validatePromoCode(cleaned, bagSubtotal);
    if (!check.valid) {
      setCouponError(check.error || 'Invalid coupon code');
      showToast(check.error || 'Invalid coupon');
      return;
    }
    setCouponError(null);
    setAppliedCoupon(check.code);
    setCouponInput(check.code);
    showToast(`${check.code} applied (-₹${check.discount})`);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    applyCode(couponInput);
  };

  const validateAddress = (): string | null => {
    if (customerName.trim().length < 2) return 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) return 'Enter a valid email address.';
    if (!/^\d{10}$/.test(customerPhone.replace(/\D/g, ''))) return 'Enter a valid 10-digit mobile number.';
    if (address1.trim().length < 5) return 'Enter your street/flat delivery address.';
    if (city.trim().length < 2) return 'Enter your city.';
    if (!/^\d{6}$/.test(postalCode.trim())) return 'Enter a valid 6-digit Indian pincode.';
    return null;
  };

  const handleSaveAddress = () => {
    const err = validateAddress();
    if (err) {
      setAddressError(err);
      showToast(err);
      return;
    }
    setAddressError(null);
    setShippingAddress({
      fullName: customerName.trim(),
      email: customerEmail.trim(),
      phone: customerPhone.replace(/\D/g, '').slice(-10),
      address1: address1.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
    });
    setEditingAddress(false);
    showToast('Delivery address saved');
  };

  const handlePlaceOrder = async () => {
    if (confirmedOrderId) return;
    if (bag.length === 0) {
      showToast('Add an item to your bag first.');
      return;
    }
    const err = validateAddress();
    if (err) {
      setAddressError(err);
      setEditingAddress(true);
      showToast(err);
      return;
    }
    setAddressError(null);
    setPlacingOrder(true);
    try {
      const parts = customerName.trim().split(/\s+/);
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
          email: customerEmail.trim(),
          phone: customerPhone.replace(/\D/g, '').slice(-10),
          address1: address1.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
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
        {/* Order Confirmation Banner */}
        {confirmedOrderId && (
          <div className="rounded-xl bg-light-tertiary-container text-light-on-tertiary-container p-4 border border-light-outline-variant flex items-center justify-between gap-3 font-body text-body-sm">
            <div className="flex items-start gap-2.5">
              <span
                className="material-symbols-outlined text-title-lg text-light-tertiary shrink-0 mt-0.5"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                check_circle
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-title-md text-light-on-tertiary-container">
                  Order #{confirmedOrderId} Confirmed!
                </span>
                <span>Ships from Mumbai within 24h · +25 GlowCoins credited</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-label-sm"
              >
                Track
              </button>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-1.5 font-label text-label-sm"
              >
                Shop More
              </button>
            </div>
          </div>
        )}

        {/* Free Gift Progress Banner */}
        <section className="rounded-lg bg-light-tertiary-container border border-light-outline-variant p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-light-on-tertiary-container">
              {freeGiftUnlocked
                ? 'Free Oat Mini Cleanser Unlocked!'
                : `Add ₹${(999 - bagSubtotal).toLocaleString('en-IN')} more for Free Oat Mini Cleanser`}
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
              <p className="font-body text-body-md text-light-on-surface-variant">
                {confirmedOrderId
                  ? 'Your order has been placed. Ready to start another routine?'
                  : 'Your bag is currently empty.'}
              </p>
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
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-low px-2.5 py-1 border border-light-outline-variant">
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
                  <button
                    type="button"
                    disabled={cartSyncing}
                    onClick={() => removeBagItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-error flex items-center justify-center disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      delete_outline
                    </span>
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Coupon Code */}
        <section className="rounded-lg bg-trending-bg p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-trending-title">Apply Offer Code</span>
            <span className="font-label text-label-sm text-light-tertiary tabular-nums">
              {activeCouponCode && discount > 0
                ? `${activeCouponCode} Applied (-₹${discount.toLocaleString('en-IN')})`
                : 'No coupon'}
            </span>
          </div>
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value);
                if (couponError) setCouponError(null);
              }}
              placeholder="Enter code (GLOW20, LUMEA10, WELCOME200)"
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 font-label text-label-md text-light-on-surface uppercase"
            />
            <button
              type="submit"
              className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
            >
              Apply
            </button>
          </form>
          {couponError && (
            <p className="font-body text-body-sm text-light-error">{couponError}</p>
          )}
          <div className="flex gap-1.5 flex-wrap pt-0.5">
            {['GLOW20', 'LUMEA10', 'WELCOME200'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => applyCode(code)}
                className={`rounded-full px-2.5 py-0.5 font-label text-label-sm border ${
                  activeCouponCode === code
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface text-light-on-surface border-light-outline-variant'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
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
                  Deliver to {customerName.split(' ')[0] || 'Guest'} · {postalCode || '000000'}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {address1}, {city} · Est. Delivery: 2–3 Days
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => (editingAddress ? handleSaveAddress() : setEditingAddress(true))}
              className="font-label text-label-sm text-light-secondary shrink-0 hover:underline"
            >
              {editingAddress ? 'Save' : 'Edit'}
            </button>
          </div>

          {editingAddress && (
            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              {addressError && (
                <p className="font-body text-body-sm text-light-error">{addressError}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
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
                  placeholder="6-digit Pincode"
                  className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm tabular-nums"
                />
                <input
                  type="tel"
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit Mobile Number"
                  className="col-span-2 rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm tabular-nums"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveAddress}
                  className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-sm"
                >
                  Save Address
                </button>
              </div>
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
              Coupon Discount {activeCouponCode ? `(${activeCouponCode})` : ''}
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
      </main>

      {/* Fixed Checkout CTA above mobile nav or bottom */}
      <div className="sticky bottom-16 lg:bottom-0 z-30 bg-light-surface border-t border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-light-on-surface-variant">Total Payable</span>
          <span className="font-title text-title-lg text-light-on-surface tabular-nums">
            ₹{finalTotal.toLocaleString('en-IN')}
          </span>
        </div>
        {confirmedOrderId ? (
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="flex-1 rounded-full bg-light-primary text-light-on-primary py-3 px-5 font-label text-label-lg"
          >
            Track Order #{confirmedOrderId} →
          </button>
        ) : (
          <button
            type="button"
            disabled={placingOrder || bag.length === 0}
            onClick={handlePlaceOrder}
            className="flex-1 rounded-full bg-lime-accent text-on-lime-accent py-3 px-5 font-label text-label-lg tabular-nums disabled:opacity-50"
          >
            {placingOrder
              ? 'Confirming Order…'
              : bag.length === 0
                ? 'Bag is Empty'
                : `Place Order · ₹${finalTotal.toLocaleString('en-IN')}`}
          </button>
        )}
      </div>
    </div>
  );
}
