import React, { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Package, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCents } from '../lib/catalogData';
import {
  cancelUserOrder,
  fetchOrderItems,
  fetchUserOrders,
  saveUserPrivateProfile,
} from '../services/commerceService';
import { Order, OrderItem, OrderStatus } from '../types/commerce';

interface CustomerOrdersViewProps {
  onBackToStore: () => void;
}

const STATUS_LABELS: Record<OrderStatus, { label: string; tone: string }> = {
  pending: { label: 'Pending Review', tone: 'text-amber-700' },
  processing: { label: 'Preparing Shipment', tone: 'text-sky-700' },
  shipped: { label: 'In Transit', tone: 'text-indigo-700' },
  delivered: { label: 'Delivered', tone: 'text-emerald-700' },
  cancelled: { label: 'Cancelled', tone: 'text-zinc-500' },
};

export function CustomerOrdersView({ onBackToStore }: CustomerOrdersViewProps) {
  const { user, authReady, userProfile, signInWithGoogle, refreshProfile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderItemsMap, setOrderItemsMap] = useState<Record<string, OrderItem[]>>({});
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await fetchUserOrders(user.uid);
      setOrders(list);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadOrders();
    }
  }, [authReady, user, loadOrders]);

  useEffect(() => {
    if (userProfile) {
      setPhone(userProfile.phone);
      setShippingAddress(userProfile.shippingAddress);
      setCity(userProfile.city);
      setPostalCode(userProfile.postalCode);
    }
  }, [userProfile]);

  const toggleOrderDetails = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!orderItemsMap[orderId]) {
      const items = await fetchOrderItems(orderId);
      setOrderItemsMap((prev) => ({ ...prev, [orderId]: items }));
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelUserOrder(orderId);
      await loadOrders();
    } finally {
      setCancellingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      await saveUserPrivateProfile(user.uid, {
        email: user.email || userProfile?.email || 'customer@example.com',
        phone,
        shippingAddress,
        city,
        postalCode,
      });
      await refreshProfile();
      setProfileSavedMsg('Default shipping details saved.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16 text-sm text-zinc-500">
        Loading customer portal...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-lg mx-auto bg-white border border-[#E6E4DD] rounded-lg p-8 text-center space-y-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            User Panel
          </p>
          <h1 className="font-display text-2xl font-medium text-zinc-900">
            Customer Orders &amp; Saved Shipping
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Sign in with your Google account to inspect itemized multi-item receipts, track shipment progress, or manage your default delivery address.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2.5 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
            >
              Sign In with Google
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="px-5 py-2.5 bg-white border border-[#D4D1C7] text-zinc-900 text-xs font-semibold rounded-md hover:bg-[#F3F1EC] cursor-pointer"
            >
              Back to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E4DD]">
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
            User Panel · {user.email}
          </p>
          <h1 className="font-display text-3xl font-medium text-zinc-900">
            My Multi-Item Orders
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToStore}
          className="px-4 py-2 text-xs font-semibold bg-white border border-[#D4D1C7] text-zinc-900 rounded-md hover:bg-[#F3F1EC] cursor-pointer self-start sm:self-auto"
        >
          Continue Shopping
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Orders List */}
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <div className="bg-white border border-[#E6E4DD] rounded-lg p-8 text-sm text-zinc-500">
              Loading your order history...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-[#E6E4DD] rounded-lg p-12 text-center space-y-3">
              <Package className="w-8 h-8 text-zinc-400 mx-auto" strokeWidth={1.5} />
              <h2 className="font-display text-xl font-medium text-zinc-900">
                No orders placed yet
              </h2>
              <p className="text-sm text-zinc-500 max-w-md mx-auto">
                Add items from the storefront catalog to place your first multi-item order.
              </p>
              <button
                type="button"
                onClick={onBackToStore}
                className="px-5 py-2.5 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const items = orderItemsMap[order.id] ?? [];
              const statusInfo = STATUS_LABELS[order.status];

              return (
                <div
                  key={order.id}
                  className="bg-white border border-[#E6E4DD] rounded-lg overflow-hidden"
                >
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-medium text-zinc-900">
                          {order.orderNumber}
                        </span>
                        <span aria-hidden="true" className="text-zinc-300">·</span>
                        <span className={`font-semibold ${statusInfo.tone}`}>
                          {statusInfo.label}
                        </span>
                        <span aria-hidden="true" className="text-zinc-300">·</span>
                        <span className="text-zinc-500 tabular-nums">
                          {order.createdAt
                            ? order.createdAt.toLocaleDateString()
                            : 'Just now'}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-600 tabular-nums">
                        {order.itemsCount} total units · {order.paymentMethod} · Deliver to {order.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right tabular-nums">
                        <p className="text-xs text-zinc-500">Order Total</p>
                        <p className="text-base font-semibold text-zinc-900">
                          {formatCents(order.totalCents)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void toggleOrderDetails(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#D4D1C7] rounded-md text-zinc-800 hover:bg-[#F3F1EC] cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Items' : 'View Items'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-[#ECEAE3] bg-[#FAF9F6] p-5 space-y-4">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#E6E4DD] text-zinc-500">
                              <th className="pb-2 font-medium">Item</th>
                              <th className="pb-2 font-medium">SKU</th>
                              <th className="pb-2 font-medium text-right">Qty</th>
                              <th className="pb-2 font-medium text-right">Unit</th>
                              <th className="pb-2 font-medium text-right">Line Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#ECEAE3] tabular-nums">
                            {items.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="py-3 text-zinc-500">
                                  Loading line items...
                                </td>
                              </tr>
                            ) : (
                              items.map((item) => (
                                <tr key={item.id}>
                                  <td className="py-2.5 pr-3">
                                    <p className="font-medium text-zinc-900">
                                      {item.productName}
                                    </p>
                                    <p className="text-zinc-500">{item.variantLabel}</p>
                                  </td>
                                  <td className="py-2.5 pr-3 font-mono text-zinc-600">
                                    {item.sku}
                                  </td>
                                  <td className="py-2.5 text-right text-zinc-900">
                                    {item.quantity}
                                  </td>
                                  <td className="py-2.5 text-right text-zinc-600">
                                    {formatCents(item.unitPriceCents)}
                                  </td>
                                  <td className="py-2.5 text-right font-semibold text-zinc-900">
                                    {formatCents(item.lineTotalCents)}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      <div className="pt-3 border-t border-[#E6E4DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                        <div className="text-zinc-600 space-y-0.5">
                          <p>
                            <span className="font-medium text-zinc-900">Ship To:</span>{' '}
                            {order.customerName} — {order.shippingAddress}, {order.city} {order.postalCode}
                          </p>
                          {order.notes && (
                            <p>
                              <span className="font-medium text-zinc-900">Note:</span>{' '}
                              {order.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-4 tabular-nums">
                          {order.discountCents > 0 && (
                            <span className="text-emerald-700 font-medium">
                              Bundle Savings: -{formatCents(order.discountCents)}
                            </span>
                          )}
                          {order.status === 'pending' && (
                            <button
                              type="button"
                              disabled={cancellingId === order.id}
                              onClick={() => void handleCancelOrder(order.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 bg-white rounded hover:bg-red-50 cursor-pointer disabled:opacity-50"
                            >
                              {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Saved Shipping Profile */}
        <aside className="lg:col-span-4 bg-white border border-[#E6E4DD] rounded-lg p-6">
          <h2 className="font-display text-lg font-medium text-zinc-900 mb-1">
            Saved Shipping Profile
          </h2>
          <p className="text-xs text-zinc-500 mb-5">
            Automatically pre-fills future multi-item checkouts.
          </p>

          <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-3.5">
            <div>
              <label className="block text-xs text-zinc-600 mb-1">Phone</label>
              <input
                type="tel"
                maxLength={32}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 014 2200"
                className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600 mb-1">
                Street Address
              </label>
              <input
                type="text"
                maxLength={240}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="420 Mercer Street, Apt 4B"
                className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-600 mb-1">City</label>
                <input
                  type="text"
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
                  maxLength={24}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>

            {profileSavedMsg && (
              <p className="text-xs text-emerald-700 font-medium">
                {profileSavedMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingProfile ? 'Saving...' : 'Save Shipping Profile'}</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
