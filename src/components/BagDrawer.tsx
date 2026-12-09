import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { computeCartTotals, formatCents } from '../lib/catalogData';
import { placeMultiItemOrder } from '../services/commerceService';
import {
  CartItem,
  PAYMENT_METHODS,
  PaymentMethod,
  StoreSettings,
} from '../types/commerce';
import { ProductVisual } from './ProductVisual';

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  settings: StoreSettings;
  isPreviewCatalog: boolean;
  onSeedCatalog: () => Promise<void>;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderSuccess: (orderNumber: string) => void;
  onViewOrders: () => void;
}

export function BagDrawer({
  open,
  onClose,
  cart,
  settings,
  isPreviewCatalog,
  onSeedCatalog,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
  onViewOrders,
}: BagDrawerProps) {
  const { user, isAdmin, userProfile, signInWithGoogle } = useAuth();
  const [seeding, setSeeding] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || userProfile?.email || user.email || '');
    }
    if (userProfile) {
      setCustomerPhone((prev) => prev || userProfile.phone || '');
      setShippingAddress((prev) => prev || userProfile.shippingAddress || '');
      setCity((prev) => prev || userProfile.city || '');
      setPostalCode((prev) => prev || userProfile.postalCode || '');
    }
  }, [user, userProfile]);

  if (!open) return null;

  const totals = computeCartTotals(cart, settings);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await placeMultiItemOrder({
        userId: user.uid,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        city,
        postalCode,
        paymentMethod,
        notes,
        items: cart,
        settings,
      });
      setConfirmedOrderNumber(result.orderNumber);
      onClearCart();
      onOrderSuccess(result.orderNumber);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <aside
        aria-label="Shopping Bag and Checkout"
        className="w-full max-w-lg bg-[#FAF9F6] h-full border-l border-[#E6E4DD] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E6E4DD] flex items-center justify-between bg-white">
          <div>
            <h2 className="font-display text-xl font-medium text-zinc-900">
              Shopping Bag
            </h2>
            <p className="text-xs text-zinc-500 tabular-nums">
              {totals.distinctItems} distinct items · {totals.totalUnits} total units
            </p>
          </div>
          <button
            type="button"
            aria-label="Close bag drawer"
            onClick={() => {
              setConfirmedOrderNumber(null);
              onClose();
            }}
            className="p-2 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-[#F3F1EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrderNumber ? (
            <div className="bg-white border border-[#E6E4DD] rounded-lg p-7 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" strokeWidth={1.75} />
              <div>
                <p className="font-mono text-xs text-zinc-500 mb-1">
                  Order Confirmed
                </p>
                <h3 className="font-display text-2xl font-medium text-zinc-900">
                  Order #{confirmedOrderNumber}
                </h3>
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Your multi-item order has been recorded and queued for fulfillment. You can track each line item and delivery status inside My Orders.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderNumber(null);
                    onClose();
                    onViewOrders();
                  }}
                  className="px-5 py-2.5 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
                >
                  Track in My Orders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrderNumber(null);
                    onClose();
                  }}
                  className="px-5 py-2.5 bg-white border border-[#D4D1C7] text-zinc-900 text-xs font-semibold rounded-md hover:bg-[#F3F1EC] cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="bg-white border border-[#E6E4DD] rounded-lg p-10 text-center">
              <p className="font-display text-lg font-medium text-zinc-900 mb-2">
                Your bag is currently empty
              </p>
              <p className="text-sm text-zinc-500 mb-5">
                Add {settings.bundleMinItems}+ items across any category to receive a {settings.bundleDiscountPercent}% multi-item order discount.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <>
              {/* Multi-Item Bundle Progress Banner */}
              <div className="p-4 bg-[#F3F1EC] border border-[#E2DFD7] rounded-lg text-xs text-zinc-700">
                {totals.qualifiesForBundle ? (
                  <p className="font-medium text-zinc-900 tabular-nums">
                    Multi-item bundle unlocked: {settings.bundleDiscountPercent}% savings (-{formatCents(totals.discountCents)}) applied.
                  </p>
                ) : (
                  <p className="tabular-nums">
                    Add <span className="font-semibold text-zinc-900">{totals.unitsNeededForBundle}</span> more unit{totals.unitsNeededForBundle === 1 ? '' : 's'} to unlock {settings.bundleDiscountPercent}% multi-item savings.
                  </p>
                )}
              </div>

              {/* Line Items */}
              <div className="divide-y divide-[#E6E4DD] border border-[#E6E4DD] rounded-lg bg-white">
                {cart.map(({ product, quantity }) => (
                  <div key={product.id} className="p-4 flex gap-4">
                    <div className="w-20 h-16 rounded bg-[#F2F0EA] overflow-hidden shrink-0 border border-[#ECEAE3]">
                      <ProductVisual
                        imageKey={product.imageKey}
                        alt={product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-zinc-900 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-zinc-500 truncate">
                            {product.variantLabel} · {product.sku}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => onRemoveItem(product.id)}
                          className="p-1 text-zinc-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#D4D1C7] rounded">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              onUpdateQuantity(product.id, quantity - 1)
                            }
                            className="px-2 py-1 text-zinc-700 hover:bg-[#F3F1EC] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={quantity >= product.stock}
                            onClick={() =>
                              onUpdateQuantity(product.id, quantity + 1)
                            }
                            className="px-2 py-1 text-zinc-700 hover:bg-[#F3F1EC] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                          {formatCents(product.priceCents * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals Summary */}
              <div className="p-4 bg-white border border-[#E6E4DD] rounded-lg space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal ({totals.totalUnits} items)</span>
                  <span>{formatCents(totals.subtotalCents)}</span>
                </div>
                {totals.discountCents > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Multi-Item Bundle ({settings.bundleDiscountPercent}%)</span>
                    <span>-{formatCents(totals.discountCents)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="pt-2 border-t border-[#ECEAE3] flex justify-between text-base font-semibold text-zinc-900">
                  <span>Total Due</span>
                  <span>{formatCents(totals.totalCents)}</span>
                </div>
              </div>

              {/* Checkout Verification Form */}
              {!user ? (
                <div className="p-5 bg-white border border-[#E6E4DD] rounded-lg space-y-3">
                  <h3 className="font-semibold text-sm text-zinc-900">
                    Sign in to Complete Multi-Item Order
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Sign in with Google so your order receipt, line items, and delivery tracking are securely bound to your customer account.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="w-full py-2.5 px-4 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
                  >
                    Continue with Google
                  </button>
                </div>
              ) : isPreviewCatalog ? (
                <div className="p-5 bg-white border border-[#E6E4DD] rounded-lg space-y-3">
                  <h3 className="font-semibold text-sm text-zinc-900">
                    Store Catalog Initialization Required
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {isAdmin
                      ? 'Load the 6 starter products into Firestore so live multi-item orders can be validated against persisted inventory.'
                      : 'The storefront is currently displaying preview items. Please ask a store administrator to publish the starter catalog in the Admin Panel.'}
                  </p>
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => {
                        setSeeding(true);
                        void onSeedCatalog().finally(() => setSeeding(false));
                      }}
                      className="w-full py-2.5 px-4 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                    >
                      {seeding ? 'Publishing Catalog...' : 'Publish Starter Catalog to Store'}
                    </button>
                  )}
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handlePlaceOrder(e)}
                  className="p-5 bg-white border border-[#E6E4DD] rounded-lg space-y-4"
                >
                  <h3 className="font-semibold text-sm text-zinc-900">
                    Shipping &amp; Payment Verification
                  </h3>

                  {errorMsg && (
                    <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={32}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+1 555 014 2200"
                        className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">
                      Receipt Email
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">
                      Street Address
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={240}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="420 Mercer Street, Apt 4B"
                      className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={24}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">
                      Payment Terms
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as PaymentMethod)
                      }
                      className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md bg-white focus:outline-none focus:border-zinc-900"
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">
                      Delivery Note (Optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Gate code, studio hours, or gift note..."
                      className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 bg-zinc-900 text-[#FAF9F6] text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-60 transition-colors cursor-pointer tabular-nums"
                  >
                    {submitting
                      ? 'Submitting Order...'
                      : `Place Multi-Item Order · ${formatCents(totals.totalCents)}`}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
