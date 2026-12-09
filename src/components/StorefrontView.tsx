import { useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus, Search, X } from 'lucide-react';
import { HERO_STUDIO_IMAGE, formatCents } from '../lib/catalogData';
import {
  CartItem,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/commerce';
import { ProductVisual } from './ProductVisual';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface StorefrontViewProps {
  products: Product[];
  loading: boolean;
  isPreviewCatalog: boolean;
  settings: StoreSettings;
  cart: CartItem[];
  onAddToCart: (product: Product, quantity?: number) => void;
  onUpdateCartQuantity: (productId: string, quantity: number) => void;
  onOpenBag: () => void;
  onNavigateAdmin: () => void;
}

export function StorefrontView({
  products,
  loading,
  isPreviewCatalog,
  settings,
  cart,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenBag,
  onNavigateAdmin,
}: StorefrontViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  const visibleProducts = useMemo(() => {
    const activeOnly = products.filter((p) => p.active);
    const filtered = activeOnly.filter((p) => {
      const matchesCat =
        selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.variantLabel.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.priceCents - b.priceCents);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.priceCents - a.priceCents);
    }
    return filtered;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const getCartQuantity = (productId: string): number => {
    return cart.find((item) => item.product.id === productId)?.quantity ?? 0;
  };

  const openDetailModal = (product: Product) => {
    setActiveProduct(product);
    setDetailQty(1);
  };

  return (
    <main className="bg-[#FAF9F6]">
      {/* Section 1: Editorial Split Hero */}
      <section className="max-w-[1360px] mx-auto px-6 pt-8 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 bg-[#F3F1EC] border border-[#E6E4DD] rounded-lg p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-zinc-500 mb-4">
                Autumn / Winter Release · Multi-Item Storefront
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.35rem)] font-medium leading-[1.08] tracking-tight text-zinc-900 mb-5">
                Objects Built for Quiet Daily Rituals
              </h1>
              <p className="text-[15px] leading-relaxed text-zinc-600 max-w-md">
                Architectural lighting, wheel-thrown stoneware, and precision desk hardware. Combine any{' '}
                <span className="font-semibold text-zinc-900 tabular-nums">
                  {settings.bundleMinItems}+
                </span>{' '}
                items in one order for an automatic{' '}
                <span className="font-semibold text-zinc-900 tabular-nums">
                  {settings.bundleDiscountPercent}%
                </span>{' '}
                studio bundle savings.
              </p>
            </div>

            <div className="pt-8 mt-8 border-t border-[#E2DFD7] flex flex-wrap items-center gap-5">
              <a
                href="#catalog-section"
                className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-900 text-[#FAF9F6] text-sm font-semibold rounded-md hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Shop Multi-Item Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenBag}
                className="text-sm font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                Review Bag
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative rounded-lg overflow-hidden border border-[#E6E4DD] min-h-[300px] lg:min-h-[440px] bg-[#ECEAE3]">
            <img
              src={HERO_STUDIO_IMAGE}
              alt="Curated brass desk lamp, ceramic carafe, and walnut organizer on travertine"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-white flex items-end justify-between gap-4">
              <div>
                <p className="text-xs tracking-wider uppercase text-zinc-200">
                  Featured Desk &amp; Living Trio
                </p>
                <p className="font-display text-lg font-medium text-white">
                  Atelier Lamp · Kanso Carafe · Walnut Valet
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-zinc-200 whitespace-nowrap shrink-0">
                In Stock · Ready to Ship
              </span>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI / Studio Promise Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 border border-[#E6E4DD] rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#E6E4DD]">
          <div className="p-5">
            <p className="text-xs text-zinc-500 mb-1">Multi-Item Bundle</p>
            <p className="text-sm font-semibold text-zinc-900 tabular-nums">
              {settings.bundleDiscountPercent}% off {settings.bundleMinItems}+ items
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-zinc-500 mb-1">Active Catalog</p>
            <p className="text-sm font-semibold text-zinc-900 tabular-nums">
              {products.filter((p) => p.active).length} Curated SKUs
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-zinc-500 mb-1">Payment Options</p>
            <p className="text-sm font-semibold text-zinc-900">
              COD, Card &amp; Direct Invoice
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-zinc-500 mb-1">Order Fulfillment</p>
            <p className="text-sm font-semibold text-zinc-900">
              Live Status Tracking
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Multi-Item Product Grid & Filters */}
      <section id="catalog-section" className="max-w-[1360px] mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E4DD]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
              Catalog
            </p>
            <h2 className="font-display text-3xl font-medium text-zinc-900">
              Multi-Item Studio Collection
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, SKU, or finish..."
                aria-label="Search products"
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3 py-2 text-sm bg-white border border-[#DEDBD2] rounded-md text-zinc-900 focus:outline-none focus:border-zinc-900"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Segmented Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div
            role="tablist"
            aria-label="Product Categories"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-lg"
          >
            {(['All', ...PRODUCT_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {isPreviewCatalog && (
            <div className="text-xs text-zinc-500 flex items-center gap-3">
              <span>Showing starter studio catalog.</span>
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="font-semibold text-zinc-900 underline underline-offset-4 cursor-pointer"
              >
                Manage in Admin Panel
              </button>
            </div>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="border border-[#E6E4DD] rounded-lg bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#ECEAE3]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-[#ECEAE3] rounded" />
                  <div className="h-5 w-48 bg-[#ECEAE3] rounded" />
                  <div className="h-4 w-24 bg-[#ECEAE3] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="border border-[#E6E4DD] rounded-lg bg-white p-12 text-center">
            <h3 className="font-display text-xl font-medium text-zinc-900 mb-2">
              No matching items found
            </h3>
            <p className="text-sm text-zinc-500 mb-5">
              Try clearing your search filter or switching to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold bg-zinc-900 text-white rounded-md hover:bg-zinc-800 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleProducts.map((product) => {
              const inBagQty = getCartQuantity(product.id);
              const outOfStock = product.stock <= 0;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-[#E6E4DD] rounded-lg overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => openDetailModal(product)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#F2F0EA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                  >
                    <ProductVisual
                      imageKey={product.imageKey}
                      alt={product.name}
                      className="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-1.5">
                        <span className="uppercase tracking-wider truncate">
                          {product.category} · {product.variantLabel}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">
                          {outOfStock ? 'Out of stock' : `${product.stock} left`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openDetailModal(product)}
                        className="text-left font-semibold text-base text-zinc-900 hover:underline underline-offset-4 cursor-pointer line-clamp-1"
                      >
                        {product.name}
                      </button>
                    </div>

                    <div className="pt-3 border-t border-[#F0EEE8] flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="text-[15px] font-semibold text-zinc-900">
                          {formatCents(product.priceCents)}
                        </span>
                        {product.compareAtCents > product.priceCents && (
                          <span className="text-xs text-zinc-400 line-through">
                            {formatCents(product.compareAtCents)}
                          </span>
                        )}
                      </div>

                      {inBagQty > 0 ? (
                        <div className="inline-flex items-center border border-zinc-900 rounded-md overflow-hidden">
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name} quantity`}
                            onClick={() =>
                              onUpdateCartQuantity(product.id, inBagQty - 1)
                            }
                            className="px-2.5 py-1.5 text-zinc-900 hover:bg-[#F3F1EC] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-zinc-900 tabular-nums">
                            {inBagQty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name} quantity`}
                            disabled={inBagQty >= product.stock}
                            onClick={() =>
                              onUpdateCartQuantity(product.id, inBagQty + 1)
                            }
                            className="px-2.5 py-1.5 text-zinc-900 hover:bg-[#F3F1EC] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onAddToCart(product, 1)}
                          className="px-4 py-2 text-xs font-semibold bg-zinc-900 text-[#FAF9F6] rounded-md hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {outOfStock ? 'Sold Out' : 'Add to Bag'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Multi-Item Bundle & Materials Story */}
      <section
        id="bundle-section"
        className="max-w-[1360px] mx-auto px-6 py-12 border-t border-[#E6E4DD]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
              Multi-Item Orders
            </p>
            <h2 className="font-display text-3xl font-medium text-zinc-900 mb-4">
              Built for Complete Room &amp; Desk Pairings
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Every order supports mixing lighting, stoneware, audio, and leather carry in a single unified checkout. Select {settings.bundleMinItems} or more total units to automatically unlock a {settings.bundleDiscountPercent}% multi-item discount at checkout.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 bg-white border border-[#E6E4DD] rounded-lg">
              <p className="font-mono text-xs text-zinc-500 mb-2">01. Select</p>
              <h3 className="font-semibold text-sm text-zinc-900 mb-1.5">
                Mix Any SKUs
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600">
                Combine multiple categories and quantities directly from the grid or detail view.
              </p>
            </div>
            <div className="p-6 bg-white border border-[#E6E4DD] rounded-lg">
              <p className="font-mono text-xs text-zinc-500 mb-2">02. Save</p>
              <h3 className="font-semibold text-sm text-zinc-900 mb-1.5">
                Automatic Tiering
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600">
                {settings.bundleMinItems}+ units trigger a live {settings.bundleDiscountPercent}% subtotal reduction in your bag.
              </p>
            </div>
            <div className="p-6 bg-white border border-[#E6E4DD] rounded-lg">
              <p className="font-mono text-xs text-zinc-500 mb-2">03. Track</p>
              <h3 className="font-semibold text-sm text-zinc-900 mb-1.5">
                Line-Item Fulfillment
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600">
                Inspect every line item and follow shipment status in your My Orders panel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E6E4DD] bg-[#F3F1EC]">
        <div className="max-w-[1360px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-zinc-900">
              {settings.storeName}
            </span>
            <span aria-hidden="true">·</span>
            <span>Curated Multi-Item Commerce</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#catalog-section" className="hover:text-zinc-900">
              Catalog
            </a>
            <button
              type="button"
              onClick={onOpenBag}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Shopping Bag
            </button>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Merchant Admin
            </button>
            <button
              type="button"
              onClick={() => {
                void import('../lib/laravelExtensionPackage').then((m) =>
                  m.downloadLaravelExtensionZip()
                );
              }}
              className="hover:text-zinc-900 cursor-pointer font-medium text-zinc-700"
            >
              Download Laravel 13 Extension (.zip)
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail Contiguous Purchase Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="bg-[#FAF9F6] border border-[#E6E4DD] rounded-lg max-w-4xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3] md:aspect-auto md:min-h-[420px] bg-[#ECEAE3]">
              <ProductVisual
                imageKey={activeProduct.imageKey}
                alt={activeProduct.name}
              />
            </div>

            <div className="p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    {activeProduct.category} · {activeProduct.sku}
                  </p>
                  <button
                    type="button"
                    aria-label="Close product detail"
                    onClick={() => setActiveProduct(null)}
                    className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-[#ECEAE3] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-display text-2xl font-medium text-zinc-900 mb-2">
                  {activeProduct.name}
                </h3>

                <div className="flex items-baseline gap-3 mb-5 tabular-nums">
                  <span className="text-lg font-semibold text-zinc-900">
                    {formatCents(activeProduct.priceCents)}
                  </span>
                  {activeProduct.compareAtCents > activeProduct.priceCents && (
                    <span className="text-sm text-zinc-400 line-through">
                      {formatCents(activeProduct.compareAtCents)}
                    </span>
                  )}
                  <span className="text-xs text-zinc-500 ml-auto">
                    {activeProduct.stock > 0
                      ? `${activeProduct.stock} units available`
                      : 'Out of stock'}
                  </span>
                </div>

                <div className="py-4 border-y border-[#E6E4DD] space-y-3 mb-5">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Finish / Material</span>
                    <span className="font-medium text-zinc-900">
                      {activeProduct.variantLabel}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-600">
                    {activeProduct.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#D4D1C7] bg-white rounded-md">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2.5 text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold tabular-nums text-zinc-900">
                    {detailQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setDetailQty((q) =>
                        Math.min(Math.max(1, activeProduct.stock), q + 1)
                      )
                    }
                    className="px-3 py-2.5 text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={activeProduct.stock <= 0}
                  onClick={() => {
                    onAddToCart(activeProduct, detailQty);
                    setActiveProduct(null);
                    onOpenBag();
                  }}
                  className="flex-1 py-2.5 px-5 bg-zinc-900 text-[#FAF9F6] text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 transition-colors cursor-pointer"
                >
                  {activeProduct.stock > 0
                    ? `Add to Bag · ${formatCents(activeProduct.priceCents * detailQty)}`
                    : 'Currently Sold Out'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
