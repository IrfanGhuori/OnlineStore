import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export type ActivePanel = 'storefront' | 'orders' | 'admin';

interface HeaderProps {
  storeName: string;
  activePanel: ActivePanel;
  onNavigate: (panel: ActivePanel, sectionId?: string) => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function Header({
  storeName,
  activePanel,
  onNavigate,
  bagCount,
  onOpenBag,
}: HeaderProps) {
  const { user, signInWithGoogle, signOutUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (panel: ActivePanel, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(panel, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E6E4DD]">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('storefront')}
          className="font-display text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-sm"
        >
          {storeName}
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'catalog-section')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activePanel === 'storefront'
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent hover:text-zinc-900 hover:border-zinc-300'
            }`}
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'bundle-section')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-zinc-900 hover:border-zinc-300 transition-colors cursor-pointer"
          >
            Bundles
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('orders')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activePanel === 'orders'
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent hover:text-zinc-900 hover:border-zinc-300'
            }`}
          >
            My Orders
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activePanel === 'admin'
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent hover:text-zinc-900 hover:border-zinc-300'
            }`}
          >
            Admin
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-zinc-900 hover:border-zinc-300 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-zinc-900 hover:border-zinc-300 transition-colors cursor-pointer"
            >
              Sign In
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-zinc-900 text-[#FAF9F6] rounded-md hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Bag ({bagCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 text-zinc-700 hover:text-zinc-900 rounded-md border border-[#E6E4DD]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E4DD] bg-[#FAF9F6] px-6 py-4 flex flex-col gap-3 text-sm font-medium text-zinc-700">
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'catalog-section')}
            className="text-left py-2 border-b border-[#ECEAE3]"
          >
            Shop Catalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('storefront', 'bundle-section')}
            className="text-left py-2 border-b border-[#ECEAE3]"
          >
            Multi-Item Bundles
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('orders')}
            className="text-left py-2 border-b border-[#ECEAE3]"
          >
            My Orders
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="text-left py-2 border-b border-[#ECEAE3]"
          >
            Admin Panel
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                void signOutUser();
              }}
              className="text-left py-2 text-zinc-900"
            >
              Sign Out ({user.displayName || user.email})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                void signInWithGoogle();
              }}
              className="text-left py-2 text-zinc-900"
            >
              Sign In with Google
            </button>
          )}
        </div>
      )}
    </header>
  );
}
