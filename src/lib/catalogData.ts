import { CartItem, Product, ProductInput, StoreSettings } from '../types/commerce';

export const HERO_STUDIO_IMAGE =
  '/src/assets/images/hero_studio_collection_1796784036302.jpg';

export interface ImagePreset {
  key: string;
  label: string;
  url: string;
}

export const PRODUCT_IMAGE_PRESETS: ImagePreset[] = [
  {
    key: '/src/assets/images/product_brass_lamp_1796784037051.jpg',
    label: 'Brushed Brass Dome Lamp',
    url: '/src/assets/images/product_brass_lamp_1796784037051.jpg',
  },
  {
    key: '/src/assets/images/product_ceramic_carafe_1796784037701.jpg',
    label: 'Sand Stoneware Carafe',
    url: '/src/assets/images/product_ceramic_carafe_1796784037701.jpg',
  },
  {
    key: '/src/assets/images/product_walnut_dock_1796784037401.jpg',
    label: 'Walnut & Aluminum Tray',
    url: '/src/assets/images/product_walnut_dock_1796784037401.jpg',
  },
  {
    key: '/src/assets/images/product_studio_speaker_1796784037787.jpg',
    label: 'Acoustic Wool Speaker',
    url: '/src/assets/images/product_studio_speaker_1796784037787.jpg',
  },
  {
    key: '/src/assets/images/product_leather_folio_1796784038243.jpg',
    label: 'Vegetable-Tanned Folio',
    url: '/src/assets/images/product_leather_folio_1796784038243.jpg',
  },
  {
    key: 'svg:architect-mat',
    label: 'Merino Felt Desk Pad (Schematic)',
    url: 'svg:architect-mat',
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'Online Store',
  bundleMinItems: 3,
  bundleDiscountPercent: 10,
  catalogSeeded: false,
};

export interface StarterProductSeed extends ProductInput {
  id: string;
}

export const STARTER_PRODUCTS: StarterProductSeed[] = [
  {
    id: 'prod-dome-lamp-01',
    sku: 'VSP-LMP-01',
    name: 'Atelier Brass Dome Lamp',
    category: 'Lighting',
    priceCents: 24500,
    compareAtCents: 28000,
    stock: 18,
    variantLabel: 'Brushed Brass',
    imageKey: '/src/assets/images/product_brass_lamp_1796784037051.jpg',
    description:
      'Turned solid brass dome task lamp with woven linen cord and warm 2700K integrated diffuser. Weighted travertine-balanced base prevents desktop glare.',
    active: true,
  },
  {
    id: 'prod-stoneware-carafe-02',
    sku: 'VSP-CRM-02',
    name: 'Kanso Pour-Over Carafe Set',
    category: 'Ceramics',
    priceCents: 9800,
    compareAtCents: 0,
    stock: 26,
    variantLabel: 'Raw Sand Stoneware',
    imageKey: '/src/assets/images/product_ceramic_carafe_1796784037701.jpg',
    description:
      'Wheel-thrown high-fire stoneware dripper, 600ml server carafe, and matching tasting cup. Speckled iron-rich clay retains thermal stability during extraction.',
    active: true,
  },
  {
    id: 'prod-walnut-valet-03',
    sku: 'VSP-DSK-03',
    name: 'Milled Walnut & Anodized Valet',
    category: 'Desk Objects',
    priceCents: 13500,
    compareAtCents: 16000,
    stock: 14,
    variantLabel: 'American Walnut / Slate',
    imageKey: '/src/assets/images/product_walnut_dock_1796784037401.jpg',
    description:
      'CNC-milled kiln-dried walnut frame housing bead-blasted anodized aluminum compartments for timepieces, pens, and daily pocket hardware.',
    active: true,
  },
  {
    id: 'prod-acoustic-speaker-04',
    sku: 'VSP-AUD-04',
    name: 'Monolith Wireless Tabletop Speaker',
    category: 'Audio',
    priceCents: 34000,
    compareAtCents: 39000,
    stock: 9,
    variantLabel: 'Charcoal Wool / Aluminum',
    imageKey: '/src/assets/images/product_studio_speaker_1796784037787.jpg',
    description:
      'Bespoke acoustic wool cabinet paired with machined aluminum rotary encoder and Class-D bi-amplified drivers tuned for near-field studio clarity.',
    active: true,
  },
  {
    id: 'prod-leather-folio-05',
    sku: 'VSP-CRY-05',
    name: 'Saddle Leather Studio Folio',
    category: 'Carry',
    priceCents: 17500,
    compareAtCents: 0,
    stock: 22,
    variantLabel: 'Cognac Vegetable-Tan',
    imageKey: '/src/assets/images/product_leather_folio_1796784038243.jpg',
    description:
      'Full-grain Italian vegetable-tanned sleeve sized for 14-inch and 16-inch workstations, finished with micro-suede lining and solid brass closure.',
    active: true,
  },
  {
    id: 'prod-merino-deskpad-06',
    sku: 'VSP-DSK-06',
    name: 'Architectural Merino Felt Desk Mat',
    category: 'Desk Objects',
    priceCents: 7400,
    compareAtCents: 8800,
    stock: 34,
    variantLabel: 'Heather Stone / Brass Corner',
    imageKey: 'svg:architect-mat',
    description:
      '4mm dense German merino wool felt surface with natural latex backing and numbered brass corner datum plate. Dampens keyboard acoustics across wide desks.',
    active: true,
  },
];

export const PREVIEW_CATALOG_FALLBACK: Product[] = STARTER_PRODUCTS.map((item) => ({
  ...item,
  createdAt: null,
  updatedAt: null,
}));

export function formatCents(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function computeCartTotals(
  items: CartItem[],
  settings: StoreSettings
): {
  totalUnits: number;
  distinctItems: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  qualifiesForBundle: boolean;
  unitsNeededForBundle: number;
} {
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const distinctItems = items.length;
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );
  const qualifiesForBundle =
    settings.bundleDiscountPercent > 0 && totalUnits >= settings.bundleMinItems;
  const discountCents = qualifiesForBundle
    ? Math.round((subtotalCents * settings.bundleDiscountPercent) / 100)
    : 0;
  const totalCents = Math.max(0, subtotalCents - discountCents);
  const unitsNeededForBundle = Math.max(0, settings.bundleMinItems - totalUnits);

  return {
    totalUnits,
    distinctItems,
    subtotalCents,
    discountCents,
    totalCents,
    qualifiesForBundle,
    unitsNeededForBundle,
  };
}
