import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Edit3,
  LayoutDashboard,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  PRODUCT_IMAGE_PRESETS,
  formatCents,
} from '../lib/catalogData';
import {
  LARAVEL_EXTENSION_FILES,
  downloadLaravelExtensionZip,
} from '../lib/laravelExtensionPackage';
import {
  adjustProductStock,
  createProduct,
  deleteProduct,
  fetchAdminDirectory,
  fetchAllOrders,
  fetchCustomerDirectory,
  fetchOrderItems,
  grantAdminAccess,
  revokeAdminAccess,
  saveStoreSettings,
  seedStarterCatalog,
  updateOrderFulfillment,
  updateProduct,
} from '../services/commerceService';
import {
  AdminRecord,
  ORDER_STATUSES,
  Order,
  OrderItem,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  ProductInput,
  StoreSettings,
  UserAccount,
} from '../types/commerce';
import { ProductVisual } from './ProductVisual';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'laravel';

interface AdminPanelViewProps {
  products: Product[];
  settings: StoreSettings;
  onRefreshStore: () => Promise<void>;
  onBackToStore: () => void;
}

const EMPTY_PRODUCT_FORM: ProductInput = {
  sku: '',
  name: '',
  category: 'Desk Objects',
  priceCents: 12000,
  compareAtCents: 0,
  stock: 15,
  variantLabel: 'Brushed Brass',
  imageKey: PRODUCT_IMAGE_PRESETS[0].key,
  description: '',
  active: true,
};

export function AdminPanelView({
  products,
  settings,
  onRefreshStore,
  onBackToStore,
}: AdminPanelViewProps) {
  const { user, authReady, isAdmin, signInWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserAccount[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // Inventory filters & product modal
  const [productQuery, setProductQuery] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductInput>(EMPTY_PRODUCT_FORM);
  const [priceDollars, setPriceDollars] = useState('120.00');
  const [compareAtDollars, setCompareAtDollars] = useState('0.00');
  const [productError, setProductError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seedingCatalog, setSeedingCatalog] = useState(false);

  // Store bundle settings state
  const [bundleMin, setBundleMin] = useState(settings.bundleMinItems);
  const [bundleDiscount, setBundleDiscount] = useState(settings.bundleDiscountPercent);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);

  // Order filters & fulfillment drawer
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orderQuery, setOrderQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<OrderItem[]>([]);
  const [orderNextStatus, setOrderNextStatus] = useState<OrderStatus>('pending');
  const [orderNotes, setOrderNotes] = useState('');
  const [deductStockOnProcess, setDeductStockOnProcess] = useState(true);
  const [savingOrder, setSavingOrder] = useState(false);

  // Admin role assignment form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminRoleError, setAdminRoleError] = useState<string | null>(null);

  // Laravel 13 extension viewer
  const [selectedLaravelIdx, setSelectedLaravelIdx] = useState(0);
  const [copiedLaravel, setCopiedLaravel] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  useEffect(() => {
    setBundleMin(settings.bundleMinItems);
    setBundleDiscount(settings.bundleDiscountPercent);
  }, [settings]);

  const loadAdminWorkspace = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [allOrders, allCustomers, allAdmins] = await Promise.all([
        fetchAllOrders(),
        fetchCustomerDirectory(),
        fetchAdminDirectory(),
      ]);
      setOrders(allOrders);
      setCustomers(allCustomers);
      setAdmins(allAdmins);
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminWorkspace();
    }
  }, [authReady, isAdmin, loadAdminWorkspace]);

  // Metrics
  const kpis = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenueCents = validOrders.reduce((sum, o) => sum + o.totalCents, 0);
    const totalUnitsSold = validOrders.reduce((sum, o) => sum + o.itemsCount, 0);
    const lowStockCount = products.filter((p) => p.stock <= 10).length;
    const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
    return {
      revenueCents,
      orderCount: orders.length,
      totalUnitsSold,
      lowStockCount,
      pendingOrdersCount,
    };
  }, [orders, products]);

  const categoryBreakdown = useMemo(() => {
    return PRODUCT_CATEGORIES.map((category) => {
      const items = products.filter((p) => p.category === category);
      const totalStock = items.reduce((s, p) => s + p.stock, 0);
      const avgPriceCents =
        items.length > 0
          ? Math.round(items.reduce((s, p) => s + p.priceCents, 0) / items.length)
          : 0;
      return {
        category,
        skuCount: items.length,
        totalStock,
        avgPriceCents,
      };
    });
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        productCategoryFilter === 'All' || p.category === productCategoryFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.variantLabel.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, productCategoryFilter, productQuery]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus =
        orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const matchesSearch =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderStatusFilter, orderQuery]);

  const openNewProductModal = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setPriceDollars('120.00');
    setCompareAtDollars('0.00');
    setProductError(null);
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      sku: product.sku,
      name: product.name,
      category: product.category,
      priceCents: product.priceCents,
      compareAtCents: product.compareAtCents,
      stock: product.stock,
      variantLabel: product.variantLabel,
      imageKey: product.imageKey,
      description: product.description,
      active: product.active,
    });
    setPriceDollars((product.priceCents / 100).toFixed(2));
    setCompareAtDollars((product.compareAtCents / 100).toFixed(2));
    setProductError(null);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductError(null);
    const parsedPrice = Math.round(parseFloat(priceDollars || '0') * 100);
    const parsedCompare = Math.round(parseFloat(compareAtDollars || '0') * 100);
    const payload: ProductInput = {
      ...productForm,
      priceCents: Number.isFinite(parsedPrice) ? parsedPrice : 0,
      compareAtCents: Number.isFinite(parsedCompare) ? parsedCompare : 0,
    };

    setSavingProduct(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await createProduct(payload);
      }
      setProductModalOpen(false);
      await onRefreshStore();
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSeedCatalog = async () => {
    setSeedingCatalog(true);
    try {
      await seedStarterCatalog();
      await onRefreshStore();
    } finally {
      setSeedingCatalog(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    await deleteProduct(product.id);
    await onRefreshStore();
  };

  const handleStockStep = async (product: Product, delta: number) => {
    await adjustProductStock(product.id, product.stock + delta);
    await onRefreshStore();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsFeedback(null);
    try {
      await saveStoreSettings({
        ...settings,
        bundleMinItems: bundleMin,
        bundleDiscountPercent: bundleDiscount,
      });
      await onRefreshStore();
      setSettingsFeedback('Bundle pricing rules updated.');
    } finally {
      setSavingSettings(false);
    }
  };

  const openOrderDrawer = async (order: Order) => {
    setSelectedOrder(order);
    setOrderNextStatus(order.status);
    setOrderNotes(order.notes);
    setDeductStockOnProcess(order.status === 'pending');
    const items = await fetchOrderItems(order.id);
    setSelectedOrderItems(items);
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);
    try {
      const shouldDeduct =
        deductStockOnProcess &&
        selectedOrder.status === 'pending' &&
        orderNextStatus === 'processing';

      const stockAdjustments = shouldDeduct
        ? selectedOrderItems
            .map((line) => {
              const prod = products.find((p) => p.id === line.productId);
              if (!prod) return null;
              return {
                productId: prod.id,
                quantity: line.quantity,
                currentStock: prod.stock,
              };
            })
            .filter(
              (x): x is { productId: string; quantity: number; currentStock: number } =>
                x !== null
            )
        : undefined;

      await updateOrderFulfillment(
        selectedOrder.id,
        orderNextStatus,
        orderNotes,
        stockAdjustments
      );
      setSelectedOrder(null);
      await Promise.all([loadAdminWorkspace(), onRefreshStore()]);
    } finally {
      setSavingOrder(false);
    }
  };

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setAdminRoleError(null);
    try {
      await grantAdminAccess(newAdminUid, newAdminEmail, user.uid);
      setNewAdminUid('');
      setNewAdminEmail('');
      await loadAdminWorkspace();
    } catch (err) {
      setAdminRoleError(err instanceof Error ? err.message : 'Unable to grant admin.');
    }
  };

  const handleRevokeAdmin = async (uid: string) => {
    await revokeAdminAccess(uid);
    await loadAdminWorkspace();
  };

  const handleCopyLaravel = async () => {
    const file = LARAVEL_EXTENSION_FILES[selectedLaravelIdx];
    await navigator.clipboard.writeText(file.code);
    setCopiedLaravel(true);
    setTimeout(() => setCopiedLaravel(false), 1800);
  };

  const handleDownloadExtensionZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadLaravelExtensionZip();
    } finally {
      setDownloadingZip(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16 text-sm text-zinc-500">
        Checking administrator session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-lg mx-auto bg-white border border-[#E6E4DD] rounded-lg p-8 text-center space-y-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            Admin Panel · Restricted Access
          </p>
          <h1 className="font-display text-2xl font-medium text-zinc-900">
            Merchant Operations Console
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            {user
              ? `Signed in as ${user.email}. This account does not have store administrator privileges.`
              : 'Sign in with an authorized store administrator account to manage multi-item inventory, fulfill customer orders, and configure pricing.'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {!user && (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-5 py-2.5 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
              >
                Sign In with Google
              </button>
            )}
            <button
              type="button"
              onClick={onBackToStore}
              className="px-5 py-2.5 bg-white border border-[#D4D1C7] text-zinc-900 text-xs font-semibold rounded-md hover:bg-[#F3F1EC] cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products & Stock', icon: <Package className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers & Roles', icon: <Users className="w-4 h-4" /> },
    { id: 'laravel', label: 'Laravel 13 Extension', icon: <Code2 className="w-4 h-4" /> },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label ?? 'Overview';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] flex flex-col lg:flex-row">
      {/* Sidebar (240px desktop) */}
      <aside className="lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-[#E6E4DD] bg-white">
        <div className="p-4 lg:p-5 border-b border-[#ECEAE3]">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            Admin Workspace
          </p>
          <p className="text-sm font-semibold text-zinc-900 truncate mt-0.5">
            {user.email}
          </p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-[#FAF9F6]'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-[#F3F1EC]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Workspace Viewport */}
      <div className="flex-1 min-w-0">
        {/* Contextual Workspace Header */}
        <div className="bg-white border-b border-[#E6E4DD] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-zinc-500 flex items-center gap-2">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-zinc-900">{activeNavLabel}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!settings.catalogSeeded && (
              <button
                type="button"
                disabled={seedingCatalog}
                onClick={() => void handleSeedCatalog()}
                className="px-4 py-2 text-xs font-semibold border border-[#D4D1C7] bg-white text-zinc-900 rounded-md hover:bg-[#F3F1EC] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seedingCatalog ? 'Loading...' : 'Load Starter Catalog (6 Items)'}
              </button>
            )}
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-zinc-900 text-[#FAF9F6] rounded-md hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        <div className="p-6 max-w-[1200px] space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E6E4DD] rounded-lg p-5">
                  <p className="text-xs text-zinc-500 mb-1">Gross Revenue</p>
                  <p className="text-2xl font-semibold text-zinc-900 tabular-nums font-mono">
                    {formatCents(kpis.revenueCents)}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 tabular-nums">
                    {kpis.totalUnitsSold} units ordered
                  </p>
                </div>
                <div className="bg-white border border-[#E6E4DD] rounded-lg p-5">
                  <p className="text-xs text-zinc-500 mb-1">Total Orders</p>
                  <p className="text-2xl font-semibold text-zinc-900 tabular-nums font-mono">
                    {kpis.orderCount}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 tabular-nums">
                    {kpis.pendingOrdersCount} pending review
                  </p>
                </div>
                <div className="bg-white border border-[#E6E4DD] rounded-lg p-5">
                  <p className="text-xs text-zinc-500 mb-1">Catalog SKUs</p>
                  <p className="text-2xl font-semibold text-zinc-900 tabular-nums font-mono">
                    {products.length}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 tabular-nums">
                    {products.filter((p) => p.active).length} active on storefront
                  </p>
                </div>
                <div className="bg-white border border-[#E6E4DD] rounded-lg p-5">
                  <p className="text-xs text-zinc-500 mb-1">Low Stock Alerts</p>
                  <p
                    className={`text-2xl font-semibold tabular-nums font-mono ${
                      kpis.lowStockCount > 0 ? 'text-amber-700' : 'text-zinc-900'
                    }`}
                  >
                    {kpis.lowStockCount}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    SKUs with 10 or fewer units
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Category Inventory Breakdown */}
                <div className="lg:col-span-5 bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#ECEAE3]">
                    <h2 className="text-sm font-semibold text-zinc-900">
                      Inventory by Category
                    </h2>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#ECEAE3] text-zinc-500">
                        <th className="px-5 py-2.5 font-medium">Category</th>
                        <th className="px-3 py-2.5 font-medium text-right">SKUs</th>
                        <th className="px-3 py-2.5 font-medium text-right">Units</th>
                        <th className="px-5 py-2.5 font-medium text-right">Avg Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F1EC] tabular-nums">
                      {categoryBreakdown.map((row) => (
                        <tr key={row.category} className="hover:bg-[#FAF9F6]">
                          <td className="px-5 py-3 font-medium text-zinc-900">
                            {row.category}
                          </td>
                          <td className="px-3 py-3 text-right text-zinc-600">
                            {row.skuCount}
                          </td>
                          <td className="px-3 py-3 text-right text-zinc-600">
                            {row.totalStock}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-zinc-900">
                            {formatCents(row.avgPriceCents)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Recent Orders */}
                <div className="lg:col-span-7 bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#ECEAE3] flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-zinc-900">
                      Recent Multi-Item Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-medium text-zinc-600 hover:text-zinc-900 underline underline-offset-4 cursor-pointer"
                    >
                      View All Orders
                    </button>
                  </div>
                  {loadingAdminData ? (
                    <div className="p-6 text-xs text-zinc-500">Loading orders...</div>
                  ) : orders.length === 0 ? (
                    <div className="p-8 text-center text-xs text-zinc-500">
                      No customer orders yet. Place a test order from the storefront bag to see it here.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#ECEAE3] text-zinc-500">
                            <th className="px-5 py-2.5 font-medium">Order</th>
                            <th className="px-3 py-2.5 font-medium">Customer</th>
                            <th className="px-3 py-2.5 font-medium">Status</th>
                            <th className="px-3 py-2.5 font-medium text-right">Units</th>
                            <th className="px-5 py-2.5 font-medium text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F3F1EC] tabular-nums">
                          {orders.slice(0, 6).map((order) => (
                            <tr
                              key={order.id}
                              onClick={() => void openOrderDrawer(order)}
                              className="hover:bg-[#FAF9F6] cursor-pointer"
                            >
                              <td className="px-5 py-3 font-mono font-medium text-zinc-900">
                                {order.orderNumber}
                              </td>
                              <td className="px-3 py-3 text-zinc-700">
                                {order.customerName}
                              </td>
                              <td className="px-3 py-3 capitalize text-zinc-700">
                                {order.status}
                              </td>
                              <td className="px-3 py-3 text-right text-zinc-600">
                                {order.itemsCount}
                              </td>
                              <td className="px-5 py-3 text-right font-mono font-semibold text-zinc-900">
                                {formatCents(order.totalCents)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: PRODUCTS & STOCK */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Bundle Pricing Settings Bar */}
              <form
                onSubmit={(e) => void handleSaveSettings(e)}
                className="bg-white border border-[#E6E4DD] rounded-lg p-5 flex flex-col md:flex-row md:items-end justify-between gap-4"
              >
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900">
                    Multi-Item Bundle Discount Rule
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Applies automatically in customer bags when total units meet the threshold.
                  </p>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">
                      Min Units
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={bundleMin}
                      onChange={(e) => setBundleMin(Number(e.target.value))}
                      className="w-24 px-3 py-1.5 text-sm border border-[#DEDBD2] rounded-md tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={bundleDiscount}
                      onChange={(e) => setBundleDiscount(Number(e.target.value))}
                      className="w-24 px-3 py-1.5 text-sm border border-[#DEDBD2] rounded-md tabular-nums"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-4 py-2 text-xs font-semibold bg-zinc-900 text-[#FAF9F6] rounded-md hover:bg-zinc-800 cursor-pointer"
                  >
                    {savingSettings ? 'Saving...' : 'Save Rule'}
                  </button>
                  {settingsFeedback && (
                    <span className="text-xs text-emerald-700 font-medium">
                      {settingsFeedback}
                    </span>
                  )}
                </div>
              </form>

              {/* Inventory Filters */}
              <div className="bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
                <div className="p-4 border-b border-[#ECEAE3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      placeholder="Filter by SKU, title, or finish..."
                      className="w-full sm:w-72 pl-9 pr-3 py-1.5 text-xs border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) =>
                      setProductCategoryFilter(
                        e.target.value as 'All' | ProductCategory
                      )
                    }
                    className="px-3 py-1.5 text-xs border border-[#DEDBD2] rounded-md bg-white"
                  >
                    <option value="All">All Categories</option>
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-medium text-zinc-900">
                      No products in Firestore catalog
                    </p>
                    <p className="text-xs text-zinc-500">
                      Add your first SKU or load the 6-item studio starter catalog above.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#ECEAE3] text-zinc-500">
                          <th className="px-5 py-3 font-medium">Item</th>
                          <th className="px-3 py-3 font-medium">SKU</th>
                          <th className="px-3 py-3 font-medium">Category</th>
                          <th className="px-3 py-3 font-medium text-right">Price</th>
                          <th className="px-3 py-3 font-medium text-center">Stock</th>
                          <th className="px-3 py-3 font-medium">Visibility</th>
                          <th className="px-5 py-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F3F1EC] tabular-nums">
                        {filteredProducts.map((product) => (
                          <tr key={product.id} className="hover:bg-[#FAF9F6]">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-9 rounded overflow-hidden bg-[#ECEAE3] shrink-0 border border-[#E6E4DD]">
                                  <ProductVisual
                                    imageKey={product.imageKey}
                                    alt={product.name}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-zinc-900 truncate max-w-[200px]">
                                    {product.name}
                                  </p>
                                  <p className="text-zinc-500 truncate max-w-[200px]">
                                    {product.variantLabel}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-3 font-mono text-zinc-700">
                              {product.sku}
                            </td>
                            <td className="px-3 py-3 text-zinc-700">
                              {product.category}
                            </td>
                            <td className="px-3 py-3 text-right font-mono font-medium text-zinc-900">
                              {formatCents(product.priceCents)}
                            </td>
                            <td className="px-3 py-3">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  aria-label={`Decrease stock for ${product.name}`}
                                  onClick={() => void handleStockStep(product, -1)}
                                  className="p-1 border border-[#D4D1C7] rounded hover:bg-[#F3F1EC] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span
                                  className={`w-10 text-center font-mono font-semibold ${
                                    product.stock <= 10
                                      ? 'text-amber-700'
                                      : 'text-zinc-900'
                                  }`}
                                >
                                  {product.stock}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase stock for ${product.name}`}
                                  onClick={() => void handleStockStep(product, 1)}
                                  className="p-1 border border-[#D4D1C7] rounded hover:bg-[#F3F1EC] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className={
                                  product.active
                                    ? 'text-emerald-700 font-medium'
                                    : 'text-zinc-500'
                                }
                              >
                                {product.active ? 'Active' : 'Hidden'}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditProductModal(product)}
                                  className="p-1.5 text-zinc-600 hover:text-zinc-900 border border-[#E6E4DD] rounded hover:bg-[#F3F1EC] cursor-pointer"
                                  aria-label={`Edit ${product.name}`}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(product)}
                                  className="p-1.5 text-zinc-500 hover:text-red-700 border border-[#E6E4DD] rounded hover:bg-red-50 cursor-pointer"
                                  aria-label={`Delete ${product.name}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS & FULFILLMENT */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
              <div className="p-4 border-b border-[#ECEAE3] flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F1EC] rounded-md">
                  {(['all', ...ORDER_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3 py-1 text-xs font-medium rounded capitalize cursor-pointer ${
                        orderStatusFilter === status
                          ? 'bg-white text-zinc-900 shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Search order # or customer..."
                    className="w-full sm:w-64 pl-9 pr-3 py-1.5 text-xs border border-[#DEDBD2] rounded-md focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-10 text-center text-xs text-zinc-500">
                  No orders match the current filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#ECEAE3] text-zinc-500">
                        <th className="px-5 py-3 font-medium">Order #</th>
                        <th className="px-3 py-3 font-medium">Customer</th>
                        <th className="px-3 py-3 font-medium">Destination</th>
                        <th className="px-3 py-3 font-medium">Payment</th>
                        <th className="px-3 py-3 font-medium">Status</th>
                        <th className="px-3 py-3 font-medium text-right">Units</th>
                        <th className="px-3 py-3 font-medium text-right">Total</th>
                        <th className="px-5 py-3 font-medium text-right">Manage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F1EC] tabular-nums">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#FAF9F6]">
                          <td className="px-5 py-3 font-mono font-medium text-zinc-900">
                            {order.orderNumber}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-zinc-900">
                              {order.customerName}
                            </p>
                            <p className="text-zinc-500">{order.customerEmail}</p>
                          </td>
                          <td className="px-3 py-3 text-zinc-600">
                            {order.city}, {order.postalCode}
                          </td>
                          <td className="px-3 py-3 text-zinc-600">
                            {order.paymentMethod}
                          </td>
                          <td className="px-3 py-3 capitalize font-medium text-zinc-900">
                            {order.status}
                          </td>
                          <td className="px-3 py-3 text-right text-zinc-700">
                            {order.itemsCount}
                          </td>
                          <td className="px-3 py-3 text-right font-mono font-semibold text-zinc-900">
                            {formatCents(order.totalCents)}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => void openOrderDrawer(order)}
                              className="px-3 py-1.5 text-xs font-semibold border border-[#D4D1C7] rounded hover:bg-[#F3F1EC] cursor-pointer"
                            >
                              Fulfill
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CUSTOMERS & ROLES */}
          {activeTab === 'customers' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-[#ECEAE3]">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    Registered Customers ({customers.length})
                  </h2>
                </div>
                {customers.length === 0 ? (
                  <div className="p-8 text-xs text-zinc-500 text-center">
                    No customer accounts recorded yet.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#ECEAE3] text-zinc-500">
                        <th className="px-5 py-2.5 font-medium">Name</th>
                        <th className="px-3 py-2.5 font-medium">User UID</th>
                        <th className="px-5 py-2.5 font-medium">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F1EC]">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#FAF9F6]">
                          <td className="px-5 py-3 font-medium text-zinc-900">
                            {c.displayName}
                          </td>
                          <td className="px-3 py-3 font-mono text-zinc-600">
                            {c.id}
                          </td>
                          <td className="px-5 py-3 capitalize text-zinc-600">
                            {c.role}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <form
                  onSubmit={(e) => void handleGrantAdmin(e)}
                  className="bg-white border border-[#E6E4DD] rounded-lg p-5 space-y-3"
                >
                  <h2 className="text-sm font-semibold text-zinc-900">
                    Grant Store Admin Role
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Add a verified user UID from the customer list to grant inventory &amp; order management privileges.
                  </p>
                  {adminRoleError && (
                    <p className="text-xs text-red-700">{adminRoleError}</p>
                  )}
                  <input
                    type="text"
                    required
                    placeholder="Firebase User UID"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DEDBD2] rounded-md"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Admin Email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DEDBD2] rounded-md"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 px-4 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 cursor-pointer"
                  >
                    Grant Admin Access
                  </button>
                </form>

                <div className="bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#ECEAE3]">
                    <h3 className="text-xs font-semibold text-zinc-900">
                      Delegated Admin Records ({admins.length})
                    </h3>
                  </div>
                  <div className="divide-y divide-[#F3F1EC] text-xs">
                    {admins.length === 0 ? (
                      <p className="p-4 text-zinc-500">
                        Only the primary store owner is currently active.
                      </p>
                    ) : (
                      admins.map((adm) => (
                        <div
                          key={adm.id}
                          className="p-4 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-zinc-900 truncate">
                              {adm.email}
                            </p>
                            <p className="font-mono text-zinc-500 truncate">
                              {adm.id}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleRevokeAdmin(adm.id)}
                            className="px-2.5 py-1 text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                          >
                            Revoke
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LARAVEL 13 EXTENSION PACKAGE */}
          {activeTab === 'laravel' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E6E4DD] rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900">
                    Online Store — Installable Laravel 13 Composer Extension
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1 max-w-2xl">
                    Packaged as <span className="font-mono text-zinc-800">online-store/laravel-commerce</span> with auto-discovered ServiceProvider, Artisan installer (<span className="font-mono text-zinc-800">php artisan online-store:install</span>), <span className="font-mono text-zinc-800">composer.json</span> for Packagist/Composer, and <span className="font-mono text-zinc-800">package.json</span> for Vite assets.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCopyLaravel()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#D4D1C7] bg-white text-zinc-900 rounded-md hover:bg-[#F3F1EC] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLaravel ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy File</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={downloadingZip}
                    onClick={() => void handleDownloadExtensionZip()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-zinc-900 text-[#FAF9F6] rounded-md hover:bg-zinc-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {downloadingZip ? 'Packaging ZIP...' : 'Download Extension (.zip)'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-[#E6E4DD] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#ECEAE3] bg-[#F8F7F4] p-3 space-y-1 max-h-[540px] overflow-y-auto">
                  {LARAVEL_EXTENSION_FILES.map((file, idx) => (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedLaravelIdx(idx)}
                      className={`w-full text-left px-3 py-2 rounded-md transition-colors cursor-pointer ${
                        selectedLaravelIdx === idx
                          ? 'bg-zinc-900 text-white'
                          : 'text-zinc-700 hover:bg-[#ECEAE3]'
                      }`}
                    >
                      <p className="text-xs font-mono truncate">{file.path}</p>
                      <p
                        className={`text-[11px] truncate ${
                          selectedLaravelIdx === idx ? 'text-zinc-300' : 'text-zinc-500'
                        }`}
                      >
                        {file.category}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-8 p-5 bg-[#18181B] text-zinc-100 overflow-x-auto max-h-[540px]">
                  <p className="text-xs font-mono text-zinc-400 mb-3">
                    {LARAVEL_EXTENSION_FILES[selectedLaravelIdx].path} —{' '}
                    {LARAVEL_EXTENSION_FILES[selectedLaravelIdx].description}
                  </p>
                  <pre className="text-xs font-mono leading-relaxed">
                    <code>{LARAVEL_EXTENSION_FILES[selectedLaravelIdx].code}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setProductModalOpen(false)}
        >
          <div
            className="bg-[#FAF9F6] border border-[#E6E4DD] rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6E4DD] flex items-center justify-between">
              <h3 className="font-display text-lg font-medium text-zinc-900">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Create Catalog Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSaveProduct(e)}
              className="p-6 space-y-4"
            >
              {productError && (
                <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded">
                  {productError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={productForm.sku}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        sku: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="VSP-DSK-07"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DEDBD2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-600 mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  placeholder="Architectural Desk Lamp"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={priceDollars}
                    onChange={(e) => setPriceDollars(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Compare-At (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={compareAtDollars}
                    onChange={(e) => setCompareAtDollars(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Stock Units
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    required
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        stock: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Material / Finish
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={productForm.variantLabel}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        variantLabel: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Studio Photography Preset
                  </label>
                  <select
                    value={productForm.imageKey}
                    onChange={(e) =>
                      setProductForm({ ...productForm, imageKey: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md"
                  >
                    {PRODUCT_IMAGE_PRESETS.map((preset) => (
                      <option key={preset.key} value={preset.key}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={1200}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.active}
                  onChange={(e) =>
                    setProductForm({ ...productForm, active: e.target.checked })
                  }
                  className="rounded border-zinc-300"
                />
                <span>Visible on public storefront</span>
              </label>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold border border-[#D4D1C7] bg-white rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 text-xs font-semibold bg-zinc-900 text-[#FAF9F6] rounded-md hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {savingProduct
                    ? 'Saving...'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Fulfillment Slide-Over Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex justify-end"
          onClick={() => setSelectedOrder(null)}
        >
          <aside
            className="w-full max-w-lg bg-[#FAF9F6] h-full border-l border-[#E6E4DD] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6E4DD] flex items-center justify-between">
              <div>
                <p className="font-mono text-xs text-zinc-500">
                  {selectedOrder.orderNumber}
                </p>
                <h3 className="font-display text-lg font-medium text-zinc-900">
                  Order Fulfillment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="bg-white border border-[#E6E4DD] rounded-lg p-4 text-xs space-y-1.5">
                <p className="font-semibold text-zinc-900 text-sm">
                  {selectedOrder.customerName}
                </p>
                <p className="text-zinc-600">
                  {selectedOrder.customerEmail} · {selectedOrder.customerPhone}
                </p>
                <p className="text-zinc-600">
                  {selectedOrder.shippingAddress}, {selectedOrder.city}{' '}
                  {selectedOrder.postalCode}
                </p>
                <p className="text-zinc-500 pt-1">
                  Payment: {selectedOrder.paymentMethod}
                </p>
              </div>

              <div className="bg-white border border-[#E6E4DD] rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-[#ECEAE3] text-xs font-semibold text-zinc-900">
                  Line Items ({selectedOrder.itemsCount} units)
                </div>
                <div className="divide-y divide-[#F3F1EC] text-xs tabular-nums">
                  {selectedOrderItems.map((line) => (
                    <div
                      key={line.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-medium text-zinc-900">
                          {line.productName} × {line.quantity}
                        </p>
                        <p className="text-zinc-500 font-mono">
                          {line.sku} · {line.variantLabel}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-zinc-900">
                        {formatCents(line.lineTotalCents)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 bg-[#FAF9F6] border-t border-[#ECEAE3] text-xs space-y-1 tabular-nums">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal</span>
                    <span>{formatCents(selectedOrder.subtotalCents)}</span>
                  </div>
                  {selectedOrder.discountCents > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Multi-Item Bundle Discount</span>
                      <span>-{formatCents(selectedOrder.discountCents)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-zinc-900 text-sm pt-1">
                    <span>Total</span>
                    <span>{formatCents(selectedOrder.totalCents)}</span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={(e) => void handleUpdateOrder(e)}
                className="bg-white border border-[#E6E4DD] rounded-lg p-4 space-y-4"
              >
                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Fulfillment Status
                  </label>
                  <select
                    value={orderNextStatus}
                    onChange={(e) =>
                      setOrderNextStatus(e.target.value as OrderStatus)
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md capitalize"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedOrder.status === 'pending' &&
                  orderNextStatus === 'processing' && (
                    <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deductStockOnProcess}
                        onChange={(e) =>
                          setDeductStockOnProcess(e.target.checked)
                        }
                      />
                      <span>
                        Deduct ordered quantities from catalog inventory automatically
                      </span>
                    </label>
                  )}

                <div>
                  <label className="block text-xs text-zinc-600 mb-1">
                    Order / Dispatch Notes
                  </label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Courier tracking reference or packing notes..."
                    className="w-full px-3 py-2 text-sm border border-[#DEDBD2] rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingOrder}
                  className="w-full py-2.5 px-4 bg-zinc-900 text-[#FAF9F6] text-xs font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {savingOrder ? 'Updating Order...' : 'Save Fulfillment Update'}
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
