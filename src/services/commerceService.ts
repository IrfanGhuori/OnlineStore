import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_STORE_SETTINGS,
  STARTER_PRODUCTS,
  computeCartTotals,
} from '../lib/catalogData';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  AdminRecord,
  BLUEPRINT_LIMITS,
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductInput,
  StoreSettings,
  UserAccount,
  UserPrivateProfile,
} from '../types/commerce';

function toDate(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  return null;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned.length > 0 ? cleaned : `item-${Date.now()}`;
}

export function validateProductInput(input: ProductInput): string | null {
  const sku = input.sku.trim().toUpperCase();
  if (
    sku.length < BLUEPRINT_LIMITS.skuMin ||
    sku.length > BLUEPRINT_LIMITS.skuMax ||
    !BLUEPRINT_LIMITS.skuRegex.test(sku)
  ) {
    return 'SKU must be 2–40 uppercase letters, numbers, underscores, or hyphens.';
  }
  const name = input.name.trim();
  if (name.length < BLUEPRINT_LIMITS.nameMin || name.length > BLUEPRINT_LIMITS.nameMax) {
    return 'Product name must be 2–120 characters.';
  }
  if (!Number.isInteger(input.priceCents) || input.priceCents <= 0 || input.priceCents > BLUEPRINT_LIMITS.priceMaxCents) {
    return 'Price must be greater than $0.00.';
  }
  if (!Number.isInteger(input.compareAtCents) || input.compareAtCents < 0 || input.compareAtCents > BLUEPRINT_LIMITS.priceMaxCents) {
    return 'Compare-at price must be 0 or a positive dollar amount.';
  }
  if (!Number.isInteger(input.stock) || input.stock < 0 || input.stock > BLUEPRINT_LIMITS.stockMax) {
    return 'Stock must be an integer between 0 and 100,000.';
  }
  const variant = input.variantLabel.trim();
  if (variant.length < BLUEPRINT_LIMITS.variantMin || variant.length > BLUEPRINT_LIMITS.variantMax) {
    return 'Material / variant label must be 1–60 characters.';
  }
  if (input.description.trim().length < 1 || input.description.trim().length > BLUEPRINT_LIMITS.descriptionMax) {
    return 'Description must be 1–1200 characters.';
  }
  if (input.imageKey.trim().length < 1 || input.imageKey.trim().length > BLUEPRINT_LIMITS.imageKeyMax) {
    return 'Please select or enter a valid image path.';
  }
  return null;
}

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sku: String(data.sku ?? ''),
        name: String(data.name ?? ''),
        category: (data.category as ProductCategory) ?? 'Desk Objects',
        priceCents: Number(data.priceCents ?? 0),
        compareAtCents: Number(data.compareAtCents ?? 0),
        stock: Number(data.stock ?? 0),
        variantLabel: String(data.variantLabel ?? ''),
        imageKey: String(data.imageKey ?? ''),
        description: String(data.description ?? ''),
        active: Boolean(data.active),
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProduct(input: ProductInput): Promise<string> {
  const validationError = validateProductInput(input);
  if (validationError) throw new Error(validationError);

  const productRef = doc(collection(db, 'products'));
  const path = `products/${productRef.id}`;
  try {
    await setDoc(productRef, {
      sku: input.sku.trim().toUpperCase().slice(0, BLUEPRINT_LIMITS.skuMax),
      name: input.name.trim().slice(0, BLUEPRINT_LIMITS.nameMax),
      category: input.category,
      priceCents: Math.round(input.priceCents),
      compareAtCents: Math.round(input.compareAtCents),
      stock: Math.round(input.stock),
      variantLabel: input.variantLabel.trim().slice(0, BLUEPRINT_LIMITS.variantMax),
      imageKey: input.imageKey.trim().slice(0, BLUEPRINT_LIMITS.imageKeyMax),
      description: input.description.trim().slice(0, BLUEPRINT_LIMITS.descriptionMax),
      active: Boolean(input.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return productRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(productId: string, input: ProductInput): Promise<void> {
  const validationError = validateProductInput(input);
  if (validationError) throw new Error(validationError);

  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      sku: input.sku.trim().toUpperCase().slice(0, BLUEPRINT_LIMITS.skuMax),
      name: input.name.trim().slice(0, BLUEPRINT_LIMITS.nameMax),
      category: input.category,
      priceCents: Math.round(input.priceCents),
      compareAtCents: Math.round(input.compareAtCents),
      stock: Math.round(input.stock),
      variantLabel: input.variantLabel.trim().slice(0, BLUEPRINT_LIMITS.variantMax),
      imageKey: input.imageKey.trim().slice(0, BLUEPRINT_LIMITS.imageKeyMax),
      description: input.description.trim().slice(0, BLUEPRINT_LIMITS.descriptionMax),
      active: Boolean(input.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adjustProductStock(productId: string, nextStock: number): Promise<void> {
  const clamped = Math.max(0, Math.min(BLUEPRINT_LIMITS.stockMax, Math.round(nextStock)));
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      stock: clamped,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCatalog(): Promise<void> {
  const batch = writeBatch(db);
  for (const item of STARTER_PRODUCTS) {
    const productRef = doc(db, 'products', item.id);
    batch.set(productRef, {
      sku: item.sku,
      name: item.name,
      category: item.category,
      priceCents: item.priceCents,
      compareAtCents: item.compareAtCents,
      stock: item.stock,
      variantLabel: item.variantLabel,
      imageKey: item.imageKey,
      description: item.description,
      active: item.active,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  const settingsRef = doc(db, 'settings', 'store');
  batch.set(settingsRef, {
    storeName: DEFAULT_STORE_SETTINGS.storeName,
    bundleMinItems: DEFAULT_STORE_SETTINGS.bundleMinItems,
    bundleDiscountPercent: DEFAULT_STORE_SETTINGS.bundleDiscountPercent,
    catalogSeeded: true,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products/seed');
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  const path = 'settings/store';
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return DEFAULT_STORE_SETTINGS;
    const data = snap.data();
    const rawName = String(data.storeName ?? DEFAULT_STORE_SETTINGS.storeName);
    return {
      storeName: rawName === 'Vesper & Co.' ? 'Online Store' : rawName,
      bundleMinItems: Number(data.bundleMinItems ?? DEFAULT_STORE_SETTINGS.bundleMinItems),
      bundleDiscountPercent: Number(
        data.bundleDiscountPercent ?? DEFAULT_STORE_SETTINGS.bundleDiscountPercent
      ),
      catalogSeeded: Boolean(data.catalogSeeded),
      updatedAt: toDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      storeName: settings.storeName.trim().slice(0, 80) || 'Online Store',
      bundleMinItems: Math.max(2, Math.min(20, Math.round(settings.bundleMinItems))),
      bundleDiscountPercent: Math.max(
        0,
        Math.min(50, Math.round(settings.bundleDiscountPercent))
      ),
      catalogSeeded: Boolean(settings.catalogSeeded),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface PlaceOrderPayload {
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  notes: string;
  items: CartItem[];
  settings: StoreSettings;
}

export async function placeMultiItemOrder(
  payload: PlaceOrderPayload
): Promise<{ orderId: string; orderNumber: string }> {
  if (payload.items.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  const name = payload.customerName.trim().slice(0, BLUEPRINT_LIMITS.customerNameMax);
  const email = payload.customerEmail.trim().slice(0, BLUEPRINT_LIMITS.emailMax);
  const phone = payload.customerPhone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax);
  const address = payload.shippingAddress.trim().slice(0, BLUEPRINT_LIMITS.addressMax);
  const city = payload.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax);
  const postalCode = payload.postalCode.trim().slice(0, BLUEPRINT_LIMITS.postalMax);
  const notes = payload.notes.trim().slice(0, BLUEPRINT_LIMITS.notesMax);

  if (name.length < BLUEPRINT_LIMITS.customerNameMin) throw new Error('Please enter your full name.');
  if (email.length < 3) throw new Error('Please enter a valid email address.');
  if (phone.length < BLUEPRINT_LIMITS.phoneMin) throw new Error('Please enter a contact phone number.');
  if (address.length < BLUEPRINT_LIMITS.addressMin) throw new Error('Please enter a street shipping address.');
  if (city.length < BLUEPRINT_LIMITS.cityMin) throw new Error('Please enter your city.');
  if (postalCode.length < BLUEPRINT_LIMITS.postalMin) throw new Error('Please enter your postal code.');

  const totals = computeCartTotals(payload.items, payload.settings);
  const orderRef = doc(collection(db, 'orders'));
  const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
  const orderNumber = `ORD-${randomCode}`;

  const batch = writeBatch(db);
  batch.set(orderRef, {
    orderNumber,
    userId: payload.userId,
    customerName: name,
    customerEmail: email,
    customerPhone: phone,
    shippingAddress: address,
    city,
    postalCode,
    paymentMethod: payload.paymentMethod,
    status: 'pending',
    subtotalCents: totals.subtotalCents,
    discountCents: totals.discountCents,
    totalCents: totals.totalCents,
    itemsCount: totals.totalUnits,
    notes,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  payload.items.forEach((cartItem, index) => {
    const itemId = sanitizeId(`line-${index + 1}-${cartItem.product.id}`);
    const itemRef = doc(db, 'orders', orderRef.id, 'items', itemId);
    const unitPriceCents = Math.round(cartItem.product.priceCents);
    const quantity = Math.max(1, Math.min(100, Math.round(cartItem.quantity)));
    batch.set(itemRef, {
      orderId: orderRef.id,
      userId: payload.userId,
      productId: cartItem.product.id,
      sku: cartItem.product.sku.slice(0, BLUEPRINT_LIMITS.skuMax),
      productName: cartItem.product.name.slice(0, BLUEPRINT_LIMITS.nameMax),
      variantLabel: cartItem.product.variantLabel.slice(0, BLUEPRINT_LIMITS.variantMax),
      unitPriceCents,
      quantity,
      lineTotalCents: unitPriceCents * quantity,
      createdAt: serverTimestamp(),
    });
  });

  // Also save shipping details into isolated private profile for faster future checkouts
  batch.set(doc(db, 'users', payload.userId, 'private', 'profile'), {
    email,
    phone,
    shippingAddress: address,
    city,
    postalCode,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { orderId: orderRef.id, orderNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderRef.id}`);
  }
}

function mapOrderDoc(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    orderNumber: String(data.orderNumber ?? ''),
    userId: String(data.userId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    shippingAddress: String(data.shippingAddress ?? ''),
    city: String(data.city ?? ''),
    postalCode: String(data.postalCode ?? ''),
    paymentMethod: (data.paymentMethod as PaymentMethod) ?? 'Cash on Delivery',
    status: (data.status as OrderStatus) ?? 'pending',
    subtotalCents: Number(data.subtotalCents ?? 0),
    discountCents: Number(data.discountCents ?? 0),
    totalCents: Number(data.totalCents ?? 0),
    itemsCount: Number(data.itemsCount ?? 0),
    notes: String(data.notes ?? ''),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const orders = snap.docs.map((d) => mapOrderDoc(d.id, d.data()));
    return orders.sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrders(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOrderDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOrderItems(orderId: string): Promise<OrderItem[]> {
  const path = `orders/${orderId}/items`;
  try {
    const q = query(collection(db, 'orders', orderId, 'items'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderId: String(data.orderId ?? orderId),
        userId: String(data.userId ?? ''),
        productId: String(data.productId ?? ''),
        sku: String(data.sku ?? ''),
        productName: String(data.productName ?? ''),
        variantLabel: String(data.variantLabel ?? ''),
        unitPriceCents: Number(data.unitPriceCents ?? 0),
        quantity: Number(data.quantity ?? 0),
        lineTotalCents: Number(data.lineTotalCents ?? 0),
        createdAt: toDate(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelUserOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOrderFulfillment(
  orderId: string,
  status: OrderStatus,
  notes: string,
  decrementStockItems?: { productId: string; quantity: number; currentStock: number }[]
): Promise<void> {
  const path = `orders/${orderId}`;
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId), {
    status,
    notes: notes.trim().slice(0, BLUEPRINT_LIMITS.notesMax),
    updatedAt: serverTimestamp(),
  });

  if (decrementStockItems && decrementStockItems.length > 0) {
    for (const item of decrementStockItems) {
      const nextStock = Math.max(0, item.currentStock - item.quantity);
      batch.update(doc(db, 'products', item.productId), {
        stock: nextStock,
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserPrivateProfile(
  uid: string,
  profile: UserPrivateProfile
): Promise<void> {
  const path = `users/${uid}/private/profile`;
  try {
    await setDoc(doc(db, 'users', uid, 'private', 'profile'), {
      email: profile.email.trim().slice(0, BLUEPRINT_LIMITS.emailMax),
      phone: profile.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
      shippingAddress: profile.shippingAddress.trim().slice(0, BLUEPRINT_LIMITS.addressMax),
      city: profile.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax),
      postalCode: profile.postalCode.trim().slice(0, BLUEPRINT_LIMITS.postalMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCustomerDirectory(): Promise<UserAccount[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        displayName: String(data.displayName ?? 'Customer'),
        role: 'customer',
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminDirectory(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: String(data.email ?? ''),
        grantedBy: String(data.grantedBy ?? ''),
        createdAt: toDate(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantAdminAccess(
  targetUid: string,
  targetEmail: string,
  grantedByUid: string
): Promise<void> {
  const cleanUid = targetUid.trim();
  if (!BLUEPRINT_LIMITS.idRegex.test(cleanUid)) {
    throw new Error('Admin UID may only contain letters, numbers, underscores, and hyphens.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: targetEmail.trim().slice(0, BLUEPRINT_LIMITS.emailMax),
      grantedBy: grantedByUid.slice(0, 128),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminAccess(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
