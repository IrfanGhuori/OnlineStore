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
  storeName: 'Vesper & Co.',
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

export interface LaravelScaffoldFile {
  path: string;
  label: string;
  code: string;
}

export const LARAVEL_13_SCAFFOLD_FILES: LaravelScaffoldFile[] = [
  {
    path: 'database/migrations/2026_01_01_000001_create_commerce_tables.php',
    label: 'Migration (Products, Orders, Order Items)',
    code: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('sku', 40)->unique();
            $table->string('name', 120);
            $table->enum('category', ['Lighting', 'Desk Objects', 'Ceramics', 'Audio', 'Carry']);
            $table->unsignedInteger('price_cents');
            $table->unsignedInteger('compare_at_cents')->default(0);
            $table->unsignedInteger('stock')->default(0);
            $table->string('variant_label', 60);
            $table->string('image_path', 240);
            $table->text('description');
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 24)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('customer_name', 100);
            $table->string('customer_email', 160);
            $table->string('customer_phone', 32);
            $table->string('shipping_address', 240);
            $table->string('city', 80);
            $table->string('postal_code', 24);
            $table->enum('payment_method', ['Cash on Delivery', 'Card on Delivery', 'Direct Invoice']);
            $table->enum('status', ['pending', 'processing', 'shipped', 'delivered', 'cancelled'])->default('pending');
            $table->unsignedInteger('subtotal_cents');
            $table->unsignedInteger('discount_cents')->default(0);
            $table->unsignedInteger('total_cents');
            $table->unsignedInteger('items_count');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->string('sku', 40);
            $table->string('product_name', 120);
            $table->string('variant_label', 60);
            $table->unsignedInteger('unit_price_cents');
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('line_total_cents');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('products');
    }
};`,
  },
  {
    path: 'routes/web.php',
    label: 'Routes (User Panel & Admin Panel)',
    code: `<?php

use App\\Http\\Controllers\\Admin\\DashboardController;
use App\\Http\\Controllers\\Admin\\OrderController as AdminOrderController;
use App\\Http\\Controllers\\Admin\\ProductController as AdminProductController;
use App\\Http\\Controllers\\User\\CatalogController;
use App\\Http\\Controllers\\User\\CheckoutController;
use App\\Http\\Controllers\\User\\OrderController as UserOrderController;
use Illuminate\\Support\\Facades\\Route;

// User Panel (Storefront, Multi-Item Cart & Orders)
Route::get('/', [CatalogController::class, 'index'])->name('store.index');
Route::middleware(['auth', 'verified'])->group(function () {
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::get('/my-orders', [UserOrderController::class, 'index'])->name('user.orders');
    Route::patch('/my-orders/{order}/cancel', [UserOrderController::class, 'cancel'])->name('user.orders.cancel');
});

// Admin Panel (Inventory CRUD & Fulfillment)
Route::prefix('admin')->name('admin.')->middleware(['auth', 'verified', 'can:admin-access'])->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    Route::resource('products', AdminProductController::class)->except(['show']);
    Route::get('orders', [AdminOrderController::class, 'index'])->name('orders.index');
    Route::patch('orders/{order}', [AdminOrderController::class, 'update'])->name('orders.update');
});`,
  },
  {
    path: 'app/Http/Controllers/User/CheckoutController.php',
    label: 'User Panel Multi-Item Checkout Controller',
    code: `<?php

namespace App\\Http\\Controllers\\User;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Order;
use App\\Models\\Product;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Str;

class CheckoutController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|min:2|max:100',
            'customer_email' => 'required|email|max:160',
            'customer_phone' => 'required|string|min:5|max:32',
            'shipping_address' => 'required|string|min:5|max:240',
            'city' => 'required|string|min:2|max:80',
            'postal_code' => 'required|string|min:2|max:24',
            'payment_method' => 'required|in:Cash on Delivery,Card on Delivery,Direct Invoice',
            'items' => 'required|array|min:1|max:50',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1|max:100',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            $subtotal = 0;
            $itemsCount = 0;
            $linePayloads = [];

            foreach ($validated['items'] as $entry) {
                $product = Product::lockForUpdate()->findOrFail($entry['product_id']);
                abort_if($product->stock < $entry['quantity'], 422, "Insufficient stock for {$product->name}");

                $lineTotal = $product->price_cents * $entry['quantity'];
                $subtotal += $lineTotal;
                $itemsCount += $entry['quantity'];

                $product->decrement('stock', $entry['quantity']);

                $linePayloads[] = [
                    'product_id' => $product->id,
                    'sku' => $product->sku,
                    'product_name' => $product->name,
                    'variant_label' => $product->variant_label,
                    'unit_price_cents' => $product->price_cents,
                    'quantity' => $entry['quantity'],
                    'line_total_cents' => $lineTotal,
                ];
            }

            $discount = $itemsCount >= 3 ? (int) round($subtotal * 0.10) : 0;

            $order = Order::create([
                'order_number' => 'ORD-' . strtoupper(Str::random(6)),
                'user_id' => $request->user()->id,
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'],
                'shipping_address' => $validated['shipping_address'],
                'city' => $validated['city'],
                'postal_code' => $validated['postal_code'],
                'payment_method' => $validated['payment_method'],
                'status' => 'pending',
                'subtotal_cents' => $subtotal,
                'discount_cents' => $discount,
                'total_cents' => $subtotal - $discount,
                'items_count' => $itemsCount,
            ]);

            $order->items()->createMany($linePayloads);

            return redirect()->route('user.orders')->with('status', 'Order placed: ' . $order->order_number);
        });
    }
}`,
  },
  {
    path: 'app/Http/Controllers/Admin/ProductController.php',
    label: 'Admin Panel Inventory Controller',
    code: `<?php

namespace App\\Http\\Controllers\\Admin;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Product;
use Illuminate\\Http\\Request;

class ProductController extends Controller
{
    public function index()
    {
        return view('admin.products.index', [
            'products' => Product::latest()->paginate(25),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'sku' => 'required|string|max:40|unique:products,sku',
            'name' => 'required|string|min:2|max:120',
            'category' => 'required|in:Lighting,Desk Objects,Ceramics,Audio,Carry',
            'price_cents' => 'required|integer|min:1',
            'compare_at_cents' => 'nullable|integer|min:0',
            'stock' => 'required|integer|min:0',
            'variant_label' => 'required|string|max:60',
            'image_path' => 'required|string|max:240',
            'description' => 'required|string|max:1200',
            'active' => 'boolean',
        ]);

        Product::create($data);
        return back()->with('status', 'Product added to catalog.');
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate([
            'name' => 'required|string|min:2|max:120',
            'category' => 'required|in:Lighting,Desk Objects,Ceramics,Audio,Carry',
            'price_cents' => 'required|integer|min:1',
            'compare_at_cents' => 'nullable|integer|min:0',
            'stock' => 'required|integer|min:0',
            'variant_label' => 'required|string|max:60',
            'description' => 'required|string|max:1200',
            'active' => 'boolean',
        ]);

        $product->update($data);
        return back()->with('status', 'Inventory updated.');
    }

    public function destroy(Product $product)
    {
        $product->delete();
        return back()->with('status', 'Product removed.');
    }
}`,
  },
];
