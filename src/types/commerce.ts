export type ProductCategory =
  | 'Lighting'
  | 'Desk Objects'
  | 'Ceramics'
  | 'Audio'
  | 'Carry';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Lighting',
  'Desk Objects',
  'Ceramics',
  'Audio',
  'Carry',
];

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'Card on Delivery'
  | 'Direct Invoice';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash on Delivery',
  'Card on Delivery',
  'Direct Invoice',
];

export const BLUEPRINT_LIMITS = {
  skuRegex: /^[A-Z0-9_-]+$/,
  skuMin: 2,
  skuMax: 40,
  nameMin: 2,
  nameMax: 120,
  variantMin: 1,
  variantMax: 60,
  imageKeyMax: 240,
  descriptionMax: 1200,
  priceMaxCents: 10000000,
  stockMax: 100000,
  orderNumberRegex: /^ORD-[A-Z0-9-]+$/,
  customerNameMin: 2,
  customerNameMax: 100,
  emailMax: 160,
  phoneMin: 5,
  phoneMax: 32,
  addressMin: 5,
  addressMax: 240,
  cityMin: 2,
  cityMax: 80,
  postalMin: 2,
  postalMax: 24,
  notesMax: 400,
  idRegex: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  priceCents: number;
  compareAtCents: number;
  stock: number;
  variantLabel: string;
  imageKey: string;
  description: string;
  active: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface ProductInput {
  sku: string;
  name: string;
  category: ProductCategory;
  priceCents: number;
  compareAtCents: number;
  stock: number;
  variantLabel: string;
  imageKey: string;
  description: string;
  active: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  itemsCount: number;
  notes: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface OrderItem {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  sku: string;
  productName: string;
  variantLabel: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  createdAt?: Date | null;
}

export interface UserAccount {
  id: string;
  displayName: string;
  role: 'customer';
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface UserPrivateProfile {
  email: string;
  phone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  updatedAt?: Date | null;
}

export interface AdminRecord {
  id: string;
  email: string;
  grantedBy: string;
  createdAt?: Date | null;
}

export interface StoreSettings {
  storeName: string;
  bundleMinItems: number;
  bundleDiscountPercent: number;
  catalogSeeded: boolean;
  updatedAt?: Date | null;
}
