import { useCallback, useEffect, useState } from 'react';
import { ActivePanel, Header } from './components/Header';
import { StorefrontView } from './components/StorefrontView';
import { BagDrawer } from './components/BagDrawer';
import { CustomerOrdersView } from './components/CustomerOrdersView';
import { AdminPanelView } from './components/AdminPanelView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import {
  DEFAULT_STORE_SETTINGS,
  PREVIEW_CATALOG_FALLBACK,
} from './lib/catalogData';
import { fetchProducts, fetchStoreSettings } from './services/commerceService';
import { CartItem, Product, StoreSettings } from './types/commerce';

const CART_STORAGE_KEY = 'online_store_multi_item_bag_v1';

function CommerceWorkspace() {
  const [activePanel, setActivePanel] = useState<ActivePanel>('storefront');
  const [bagOpen, setBagOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [isPreviewCatalog, setIsPreviewCatalog] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const loadStoreData = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [remoteProducts, remoteSettings] = await Promise.all([
        fetchProducts(),
        fetchStoreSettings(),
      ]);
      setSettings(remoteSettings);
      if (remoteProducts.length > 0) {
        setProducts(remoteProducts);
        setIsPreviewCatalog(false);
      } else {
        setProducts(PREVIEW_CATALOG_FALLBACK);
        setIsPreviewCatalog(true);
      }
    } catch {
      setProducts(PREVIEW_CATALOG_FALLBACK);
      setIsPreviewCatalog(true);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadStoreData();
  }, [loadStoreData]);

  const handleNavigate = (panel: ActivePanel, sectionId?: string) => {
    setActivePanel(panel);
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        const clamped = Math.min(item.product.stock, quantity);
        return { ...item, quantity: clamped };
      })
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B]">
      <Header
        storeName={settings.storeName}
        activePanel={activePanel}
        onNavigate={handleNavigate}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      {activePanel === 'storefront' && (
        <StorefrontView
          products={products}
          loading={loadingCatalog}
          isPreviewCatalog={isPreviewCatalog}
          settings={settings}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          onOpenBag={() => setBagOpen(true)}
          onNavigateAdmin={() => handleNavigate('admin')}
        />
      )}

      {activePanel === 'orders' && (
        <CustomerOrdersView onBackToStore={() => handleNavigate('storefront')} />
      )}

      {activePanel === 'admin' && (
        <AdminPanelView
          products={isPreviewCatalog ? [] : products}
          settings={settings}
          onRefreshStore={loadStoreData}
          onBackToStore={() => handleNavigate('storefront')}
        />
      )}

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        cart={cart}
        settings={settings}
        isPreviewCatalog={isPreviewCatalog}
        onSeedCatalog={async () => {
          const { seedStarterCatalog } = await import('./services/commerceService');
          await seedStarterCatalog();
          await loadStoreData();
        }}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onOrderSuccess={() => void loadStoreData()}
        onViewOrders={() => handleNavigate('orders')}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CommerceWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
