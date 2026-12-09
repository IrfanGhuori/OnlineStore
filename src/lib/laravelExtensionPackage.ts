import JSZip from 'jszip';

export interface ExtensionFile {
  path: string;
  category: 'Manifest' | 'Service Provider' | 'Database' | 'Models' | 'Controllers' | 'Routes & Config' | 'Views';
  description: string;
  code: string;
}

export const LARAVEL_EXTENSION_FILES: ExtensionFile[] = [
  {
    path: 'composer.json',
    category: 'Manifest',
    description: 'Composer & Packagist manifest with Laravel 13 auto-discovery',
    code: `{
  "name": "online-store/laravel-commerce",
  "description": "Installable Laravel 13 multi-item Online Store extension with Admin Panel and User Panel.",
  "keywords": [
    "laravel",
    "laravel-13",
    "ecommerce",
    "multi-item",
    "admin-panel",
    "online-store"
  ],
  "type": "library",
  "license": "MIT",
  "authors": [
    {
      "name": "Online Store",
      "email": "support@onlinestore.example"
    }
  ],
  "require": {
    "php": "^8.3|^8.4",
    "illuminate/support": "^13.0",
    "illuminate/database": "^13.0",
    "illuminate/routing": "^13.0",
    "illuminate/console": "^13.0"
  },
  "autoload": {
    "psr-4": {
      "OnlineStore\\\\Commerce\\\\": "src/"
    }
  },
  "extra": {
    "laravel": {
      "providers": [
        "OnlineStore\\\\Commerce\\\\OnlineStoreServiceProvider"
      ]
    }
  },
  "minimum-stability": "stable",
  "prefer-stable": true
}`,
  },
  {
    path: 'package.json',
    category: 'Manifest',
    description: 'Frontend Vite & Tailwind build manifest for optional asset publishing',
    code: `{
  "name": "@online-store/laravel-commerce",
  "version": "1.0.0",
  "private": false,
  "description": "Frontend assets and build scripts for the Online Store Laravel 13 Composer extension.",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "laravel-vite-plugin": "^1.2.0",
    "tailwindcss": "^4.0.0",
    "vite": "^6.0.0"
  }
}`,
  },
  {
    path: 'README.md',
    category: 'Manifest',
    description: 'Complete GitHub README with Packagist, Laravel 13 install, and usage tutorial',
    code: `# Online Store — Laravel 13 Multi-Item Extension

[![Laravel 13](https://img.shields.io/badge/Laravel-13.x-FF2D20?style=flat-square&logo=laravel&logoColor=white)](https://laravel.com)
[![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net)
[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=flat-square)](LICENSE)

Installable Laravel 13 Composer package providing a complete **User Panel** (Storefront, Multi-Item Bag, Bundle Discount Checkout, Order Tracking) and **Admin Panel** (Dashboard KPIs, Product/Stock CRUD, Order Fulfillment).

> **Composer & Packagist Note:** Composer and [packagist.org](https://packagist.org) use \`composer.json\` at the package root. \`package.json\` is included alongside it for optional Vite/Tailwind frontend asset compilation.

---

## Requirements

- PHP \`8.3\` or \`8.4\`
- Laravel \`13.x\`
- Composer \`2.x\`

---

## Tutorial 1: Install Locally in Your Laravel 13 Project

1. Extract this package into \`packages/online-store/laravel-commerce\` inside your Laravel 13 project:

\`\`\`bash
mkdir -p packages/online-store
mv online-store-laravel-commerce packages/online-store/laravel-commerce
\`\`\`

2. Add the local path repository to your Laravel app's root \`composer.json\`:

\`\`\`json
{
  "repositories": [
    {
      "type": "path",
      "url": "packages/online-store/laravel-commerce"
    }
  ]
}
\`\`\`

3. Install the extension, publish config/migrations, and migrate:

\`\`\`bash
composer require online-store/laravel-commerce:@dev
php artisan online-store:install
php artisan migrate
\`\`\`

---

## Tutorial 2: Publish to GitHub & Packagist

1. Push this directory to a public GitHub repository:

\`\`\`bash
git init
git add .
git commit -m "Initial release of Online Store Laravel 13 extension"
git branch -M main
git remote add origin https://github.com/your-org/online-store-laravel-commerce.git
git push -u origin main
git tag v1.0.0
git push origin v1.0.0
\`\`\`

2. Submit your repository URL at [packagist.org/packages/submit](https://packagist.org/packages/submit).
3. Install in any Laravel 13 project with:

\`\`\`bash
composer require online-store/laravel-commerce
php artisan online-store:install
php artisan migrate
\`\`\`

---

## Tutorial 3: Configure Admin Access & Custom Views

Publish views if you want to customize the Blade templates:

\`\`\`bash
php artisan vendor:publish --tag=online-store-views
\`\`\`

Update \`config/online-store.php\` to restrict Admin Panel access with your authorization gate:

\`\`\`php
'admin_middleware' => ['web', 'auth', 'verified', 'can:admin-access'],
\`\`\`

---

## Routes Reference

| Panel | Route | Action |
| :--- | :--- | :--- |
| **User Storefront** | \`/shop\` | Multi-item catalog & search |
| **User Checkout** | \`POST /shop/checkout\` | Atomic order creation & stock lock |
| **User Orders** | \`/shop/my-orders\` | Order receipts & cancellation |
| **Admin Dashboard** | \`/admin/store\` | Revenue KPIs & alerts |
| **Admin Products** | \`/admin/store/products\` | Inventory CRUD |
| **Admin Orders** | \`/admin/store/orders\` | Fulfillment updates |

---

## License

MIT License.
`,
  },
  {
    path: 'config/online-store.php',
    category: 'Routes & Config',
    description: 'Publishable configuration for route prefixes, middleware, and bundle discounts',
    code: `<?php

return [
    'store_name' => env('ONLINE_STORE_NAME', 'Online Store'),

    // User Panel route prefix
    'route_prefix' => 'shop',

    // Admin Panel route prefix & middleware
    'admin_prefix' => 'admin/store',
    'admin_middleware' => ['web', 'auth'],

    // Multi-item bundle pricing rule
    'bundle_min_items' => 3,
    'bundle_discount_percent' => 10,

    // Supported categories
    'categories' => [
        'Lighting',
        'Desk Objects',
        'Ceramics',
        'Audio',
        'Carry',
    ],
];`,
  },
  {
    path: 'src/OnlineStoreServiceProvider.php',
    category: 'Service Provider',
    description: 'Laravel 13 ServiceProvider registering routes, migrations, views, config, and Artisan installer',
    code: `<?php

namespace OnlineStore\\Commerce;

use Illuminate\\Support\\ServiceProvider;
use OnlineStore\\Commerce\\Console\\InstallCommand;

class OnlineStoreServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(
            __DIR__ . '/../config/online-store.php',
            'online-store'
        );
    }

    public function boot(): void
    {
        $this->loadRoutesFrom(__DIR__ . '/../routes/web.php');
        $this->loadMigrationsFrom(__DIR__ . '/../database/migrations');
        $this->loadViewsFrom(__DIR__ . '/../resources/views', 'online-store');

        if ($this->app->runningInConsole()) {
            $this->commands([
                InstallCommand::class,
            ]);

            $this->publishes([
                __DIR__ . '/../config/online-store.php' => config_path('online-store.php'),
            ], 'online-store-config');

            $this->publishes([
                __DIR__ . '/../resources/views' => resource_path('views/vendor/online-store'),
            ], 'online-store-views');

            $this->publishes([
                __DIR__ . '/../database/migrations' => database_path('migrations'),
            ], 'online-store-migrations');
        }
    }
}`,
  },
  {
    path: 'src/Console/InstallCommand.php',
    category: 'Service Provider',
    description: 'Artisan command: php artisan online-store:install',
    code: `<?php

namespace OnlineStore\\Commerce\\Console;

use Illuminate\\Console\\Command;

class InstallCommand extends Command
{
    protected $signature = 'online-store:install {--force : Overwrite existing published files}';
    protected $description = 'Install the Online Store Laravel 13 extension (config and migrations)';

    public function handle(): int
    {
        $this->info('Installing Online Store Laravel 13 Extension...');

        $this->call('vendor:publish', [
            '--tag' => 'online-store-config',
            '--force' => (bool) $this->option('force'),
        ]);

        $this->call('vendor:publish', [
            '--tag' => 'online-store-migrations',
            '--force' => (bool) $this->option('force'),
        ]);

        $this->newLine();
        $this->info('Online Store installed! Run "php artisan migrate" to create tables.');

        return self::SUCCESS;
    }
}`,
  },
  {
    path: 'database/migrations/2026_01_01_000001_create_online_store_tables.php',
    category: 'Database',
    description: 'Database schema for products, multi-item orders, and order line items',
    code: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('online_store_products', function (Blueprint $table) {
            $table->id();
            $table->string('sku', 40)->unique();
            $table->string('name', 120);
            $table->string('category', 60);
            $table->unsignedInteger('price_cents');
            $table->unsignedInteger('compare_at_cents')->default(0);
            $table->unsignedInteger('stock')->default(0);
            $table->string('variant_label', 60);
            $table->string('image_path', 240)->nullable();
            $table->text('description');
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('online_store_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 24)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('customer_name', 100);
            $table->string('customer_email', 160);
            $table->string('customer_phone', 32);
            $table->string('shipping_address', 240);
            $table->string('city', 80);
            $table->string('postal_code', 24);
            $table->string('payment_method', 40)->default('Cash on Delivery');
            $table->string('status', 24)->default('pending');
            $table->unsignedInteger('subtotal_cents');
            $table->unsignedInteger('discount_cents')->default(0);
            $table->unsignedInteger('total_cents');
            $table->unsignedInteger('items_count');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('online_store_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')
                ->constrained('online_store_orders')
                ->cascadeOnDelete();
            $table->foreignId('product_id')
                ->constrained('online_store_products')
                ->restrictOnDelete();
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
        Schema::dropIfExists('online_store_order_items');
        Schema::dropIfExists('online_store_orders');
        Schema::dropIfExists('online_store_products');
    }
};`,
  },
  {
    path: 'src/Models/Product.php',
    category: 'Models',
    description: 'Product Eloquent model with formatted price accessor',
    code: `<?php

namespace OnlineStore\\Commerce\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Product extends Model
{
    protected $table = 'online_store_products';

    protected $fillable = [
        'sku',
        'name',
        'category',
        'price_cents',
        'compare_at_cents',
        'stock',
        'variant_label',
        'image_path',
        'description',
        'active',
    ];

    protected $casts = [
        'price_cents' => 'integer',
        'compare_at_cents' => 'integer',
        'stock' => 'integer',
        'active' => 'boolean',
    ];

    public function getFormattedPriceAttribute(): string
    {
        return '$' . number_format($this->price_cents / 100, 2);
    }
}`,
  },
  {
    path: 'src/Models/Order.php',
    category: 'Models',
    description: 'Order Eloquent model with line-item relationship',
    code: `<?php

namespace OnlineStore\\Commerce\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\HasMany;

class Order extends Model
{
    protected $table = 'online_store_orders';

    protected $fillable = [
        'order_number',
        'user_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'shipping_address',
        'city',
        'postal_code',
        'payment_method',
        'status',
        'subtotal_cents',
        'discount_cents',
        'total_cents',
        'items_count',
        'notes',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'order_id');
    }
}`,
  },
  {
    path: 'src/Models/OrderItem.php',
    category: 'Models',
    description: 'OrderItem Eloquent model belonging to an Order and Product',
    code: `<?php

namespace OnlineStore\\Commerce\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\BelongsTo;

class OrderItem extends Model
{
    protected $table = 'online_store_order_items';

    protected $fillable = [
        'order_id',
        'product_id',
        'sku',
        'product_name',
        'variant_label',
        'unit_price_cents',
        'quantity',
        'line_total_cents',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
}`,
  },
  {
    path: 'routes/web.php',
    category: 'Routes & Config',
    description: 'Package routes for User Storefront, Multi-Item Checkout, and Admin Panel',
    code: `<?php

use Illuminate\\Support\\Facades\\Route;
use OnlineStore\\Commerce\\Http\\Controllers\\Admin\\DashboardController;
use OnlineStore\\Commerce\\Http\\Controllers\\Admin\\OrderController as AdminOrderController;
use OnlineStore\\Commerce\\Http\\Controllers\\Admin\\ProductController as AdminProductController;
use OnlineStore\\Commerce\\Http\\Controllers\\User\\CatalogController;
use OnlineStore\\Commerce\\Http\\Controllers\\User\\CheckoutController;
use OnlineStore\\Commerce\\Http\\Controllers\\User\\OrderController as UserOrderController;

Route::middleware('web')
    ->prefix(config('online-store.route_prefix', 'shop'))
    ->name('online-store.')
    ->group(function () {
        Route::get('/', [CatalogController::class, 'index'])->name('catalog');

        Route::middleware('auth')->group(function () {
            Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout');
            Route::get('/my-orders', [UserOrderController::class, 'index'])->name('user.orders');
            Route::patch('/my-orders/{order}/cancel', [UserOrderController::class, 'cancel'])->name('user.orders.cancel');
        });
    });

Route::middleware(config('online-store.admin_middleware', ['web', 'auth']))
    ->prefix(config('online-store.admin_prefix', 'admin/store'))
    ->name('online-store.admin.')
    ->group(function () {
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/products', [AdminProductController::class, 'index'])->name('products.index');
        Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
        Route::patch('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');
        Route::get('/orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::patch('/orders/{order}', [AdminOrderController::class, 'update'])->name('orders.update');
    });`,
  },
  {
    path: 'src/Http/Controllers/User/CatalogController.php',
    category: 'Controllers',
    description: 'User Panel storefront catalog controller with search and category filtering',
    code: `<?php

namespace OnlineStore\\Commerce\\Http\\Controllers\\User;

use Illuminate\\Http\\Request;
use Illuminate\\Routing\\Controller;
use OnlineStore\\Commerce\\Models\\Product;

class CatalogController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::query()->where('active', true);

        if ($category = $request->string('category')->toString()) {
            if ($category !== 'All') {
                $query->where('category', $category);
            }
        }

        if ($search = $request->string('q')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%")
                  ->orWhere('variant_label', 'like', "%{$search}%");
            });
        }

        return view('online-store::user.catalog', [
            'products' => $query->latest()->get(),
            'categories' => config('online-store.categories', []),
            'storeName' => config('online-store.store_name', 'Online Store'),
            'bundleMin' => config('online-store.bundle_min_items', 3),
            'bundlePercent' => config('online-store.bundle_discount_percent', 10),
        ]);
    }
}`,
  },
  {
    path: 'src/Http/Controllers/User/CheckoutController.php',
    category: 'Controllers',
    description: 'Atomic multi-item checkout controller with stock locking and bundle discount',
    code: `<?php

namespace OnlineStore\\Commerce\\Http\\Controllers\\User;

use Illuminate\\Http\\Request;
use Illuminate\\Routing\\Controller;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Str;
use OnlineStore\\Commerce\\Models\\Order;
use OnlineStore\\Commerce\\Models\\Product;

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
            'notes' => 'nullable|string|max:400',
            'items' => 'required|array|min:1|max:50',
            'items.*.product_id' => 'required|integer|exists:online_store_products,id',
            'items.*.quantity' => 'required|integer|min:1|max:100',
        ]);

        $order = DB::transaction(function () use ($request, $validated) {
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

            $minItems = (int) config('online-store.bundle_min_items', 3);
            $discountPercent = (int) config('online-store.bundle_discount_percent', 10);
            $discount = $itemsCount >= $minItems
                ? (int) round($subtotal * ($discountPercent / 100))
                : 0;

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
                'notes' => $validated['notes'] ?? '',
            ]);

            $order->items()->createMany($linePayloads);

            return $order;
        });

        return redirect()
            ->route('online-store.user.orders')
            ->with('status', "Order {$order->order_number} confirmed.");
    }
}`,
  },
  {
    path: 'src/Http/Controllers/User/OrderController.php',
    category: 'Controllers',
    description: 'User Panel order history and pending order cancellation controller',
    code: `<?php

namespace OnlineStore\\Commerce\\Http\\Controllers\\User;

use Illuminate\\Http\\Request;
use Illuminate\\Routing\\Controller;
use OnlineStore\\Commerce\\Models\\Order;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with('items')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return view('online-store::user.orders', [
            'orders' => $orders,
            'storeName' => config('online-store.store_name', 'Online Store'),
        ]);
    }

    public function cancel(Request $request, Order $order)
    {
        abort_unless($order->user_id === $request->user()->id, 403);
        abort_unless($order->status === 'pending', 422, 'Only pending orders can be cancelled.');

        $order->update(['status' => 'cancelled']);

        return back()->with('status', "Order {$order->order_number} cancelled.");
    }
}`,
  },
  {
    path: 'src/Http/Controllers/Admin/DashboardController.php',
    category: 'Controllers',
    description: 'Admin Panel overview KPIs and recent orders controller',
    code: `<?php

namespace OnlineStore\\Commerce\\Http\\Controllers\\Admin;

use Illuminate\\Routing\\Controller;
use OnlineStore\\Commerce\\Models\\Order;
use OnlineStore\\Commerce\\Models\\Product;

class DashboardController extends Controller
{
    public function index()
    {
        $validOrders = Order::where('status', '!=', 'cancelled');

        return view('online-store::admin.dashboard', [
            'storeName' => config('online-store.store_name', 'Online Store'),
            'grossRevenueCents' => (int) $validOrders->sum('total_cents'),
            'ordersCount' => Order::count(),
            'pendingCount' => Order::where('status', 'pending')->count(),
            'productsCount' => Product::count(),
            'lowStockCount' => Product::where('stock', '<=', 10)->count(),
            'recentOrders' => Order::with('items')->latest()->limit(10)->get(),
        ]);
    }
}`,
  },
  {
    path: 'src/Http/Controllers/Admin/ProductController.php',
    category: 'Controllers',
    description: 'Admin Panel multi-item product CRUD controller',
    code: `<?php

namespace OnlineStore\\Commerce\\Http\\Controllers\\Admin;

use Illuminate\\Http\\Request;
use Illuminate\\Routing\\Controller;
use OnlineStore\\Commerce\\Models\\Product;

class ProductController extends Controller
{
    public function index()
    {
        return view('online-store::admin.products', [
            'storeName' => config('online-store.store_name', 'Online Store'),
            'products' => Product::latest()->paginate(25),
            'categories' => config('online-store.categories', []),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'sku' => 'required|string|max:40|unique:online_store_products,sku',
            'name' => 'required|string|min:2|max:120',
            'category' => 'required|string|max:60',
            'price_cents' => 'required|integer|min:1',
            'compare_at_cents' => 'nullable|integer|min:0',
            'stock' => 'required|integer|min:0',
            'variant_label' => 'required|string|max:60',
            'image_path' => 'nullable|string|max:240',
            'description' => 'required|string|max:1200',
            'active' => 'boolean',
        ]);

        Product::create($data);

        return back()->with('status', 'Product added to Online Store.');
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate([
            'name' => 'required|string|min:2|max:120',
            'category' => 'required|string|max:60',
            'price_cents' => 'required|integer|min:1',
            'compare_at_cents' => 'nullable|integer|min:0',
            'stock' => 'required|integer|min:0',
            'variant_label' => 'required|string|max:60',
            'description' => 'required|string|max:1200',
            'active' => 'boolean',
        ]);

        $product->update($data);

        return back()->with('status', 'Product updated.');
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return back()->with('status', 'Product deleted.');
    }
}`,
  },
  {
    path: 'src/Http/Controllers/Admin/OrderController.php',
    category: 'Controllers',
    description: 'Admin Panel order fulfillment controller',
    code: `<?php

namespace OnlineStore\\Commerce\\Http\\Controllers\\Admin;

use Illuminate\\Http\\Request;
use Illuminate\\Routing\\Controller;
use OnlineStore\\Commerce\\Models\\Order;

class OrderController extends Controller
{
    public function index()
    {
        return view('online-store::admin.orders', [
            'storeName' => config('online-store.store_name', 'Online Store'),
            'orders' => Order::with('items')->latest()->paginate(25),
        ]);
    }

    public function update(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled',
            'notes' => 'nullable|string|max:400',
        ]);

        $order->update($data);

        return back()->with('status', "Order {$order->order_number} updated.");
    }
}`,
  },
  {
    path: 'resources/views/layouts/app.blade.php',
    category: 'Views',
    description: 'Shared Blade layout for Online Store User & Admin panels',
    code: `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $storeName ?? 'Online Store' }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-50 text-zinc-900 antialiased">
    <header class="bg-white border-b border-stone-200">
        <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <a href="{{ route('online-store.catalog') }}" class="text-lg font-semibold tracking-tight">
                {{ $storeName ?? 'Online Store' }}
            </a>
            <nav class="flex items-center gap-6 text-sm font-medium text-zinc-600">
                <a href="{{ route('online-store.catalog') }}" class="hover:text-zinc-900">Shop</a>
                @auth
                    <a href="{{ route('online-store.user.orders') }}" class="hover:text-zinc-900">My Orders</a>
                    <a href="{{ route('online-store.admin.dashboard') }}" class="hover:text-zinc-900">Admin Panel</a>
                @endauth
            </nav>
        </div>
    </header>
    <main class="max-w-6xl mx-auto px-6 py-8">
        @if(session('status'))
            <div class="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-md">
                {{ session('status') }}
            </div>
        @endif
        @yield('content')
    </main>
</body>
</html>`,
  },
  {
    path: 'resources/views/user/catalog.blade.php',
    category: 'Views',
    description: 'User Panel multi-item storefront Blade template',
    code: `@extends('online-store::layouts.app')

@section('content')
<div class="mb-8 flex items-end justify-between border-b border-stone-200 pb-6">
    <div>
        <p class="text-xs uppercase tracking-wider text-zinc-500">Multi-Item Catalog</p>
        <h1 class="text-3xl font-semibold mt-1">{{ $storeName }}</h1>
        <p class="text-sm text-zinc-600 mt-1">Order {{ $bundleMin }}+ items together to save {{ $bundlePercent }}% automatically.</p>
    </div>
</div>

<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    @forelse($products as $product)
        <div class="bg-white border border-stone-200 rounded-lg p-5 flex flex-col justify-between">
            <div>
                <p class="text-xs uppercase tracking-wider text-zinc-500">{{ $product->category }} · {{ $product->variant_label }}</p>
                <h2 class="text-base font-semibold mt-1">{{ $product->name }}</h2>
                <p class="text-sm text-zinc-600 mt-2">{{ $product->description }}</p>
            </div>
            <div class="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between">
                <span class="font-mono font-semibold">{{ $product->formatted_price }}</span>
                <span class="text-xs text-zinc-500">{{ $product->stock }} in stock</span>
            </div>
        </div>
    @empty
        <p class="text-sm text-zinc-500">No products published yet.</p>
    @endforelse
</div>
@endsection`,
  },
  {
    path: 'resources/views/user/orders.blade.php',
    category: 'Views',
    description: 'User Panel customer orders Blade template',
    code: `@extends('online-store::layouts.app')

@section('content')
<h1 class="text-2xl font-semibold mb-6">My Orders</h1>
<div class="space-y-4">
    @forelse($orders as $order)
        <div class="bg-white border border-stone-200 rounded-lg p-5">
            <div class="flex items-center justify-between">
                <div>
                    <span class="font-mono font-semibold">{{ $order->order_number }}</span>
                    <span class="text-xs text-zinc-500 ml-2 capitalize">{{ $order->status }}</span>
                </div>
                <span class="font-mono font-semibold">\${{ number_format($order->total_cents / 100, 2) }}</span>
            </div>
            <ul class="mt-3 text-sm text-zinc-600 space-y-1">
                @foreach($order->items as $item)
                    <li>{{ $item->product_name }} × {{ $item->quantity }} — \${{ number_format($item->line_total_cents / 100, 2) }}</li>
                @endforeach
            </ul>
        </div>
    @empty
        <p class="text-sm text-zinc-500">You have not placed any orders yet.</p>
    @endforelse
</div>
@endsection`,
  },
  {
    path: 'resources/views/admin/dashboard.blade.php',
    category: 'Views',
    description: 'Admin Panel overview Blade template',
    code: `@extends('online-store::layouts.app')

@section('content')
<div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-semibold">{{ $storeName }} — Admin Dashboard</h1>
    <div class="flex gap-3 text-xs font-semibold">
        <a href="{{ route('online-store.admin.products.index') }}" class="px-4 py-2 bg-zinc-900 text-white rounded-md">Manage Products</a>
        <a href="{{ route('online-store.admin.orders.index') }}" class="px-4 py-2 border border-stone-300 bg-white rounded-md">Manage Orders</a>
    </div>
</div>
<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
    <div class="bg-white border border-stone-200 rounded-lg p-4">
        <p class="text-xs text-zinc-500">Gross Revenue</p>
        <p class="text-xl font-mono font-semibold mt-1">\${{ number_format($grossRevenueCents / 100, 2) }}</p>
    </div>
    <div class="bg-white border border-stone-200 rounded-lg p-4">
        <p class="text-xs text-zinc-500">Total Orders</p>
        <p class="text-xl font-mono font-semibold mt-1">{{ $ordersCount }}</p>
    </div>
    <div class="bg-white border border-stone-200 rounded-lg p-4">
        <p class="text-xs text-zinc-500">Products</p>
        <p class="text-xl font-mono font-semibold mt-1">{{ $productsCount }}</p>
    </div>
    <div class="bg-white border border-stone-200 rounded-lg p-4">
        <p class="text-xs text-zinc-500">Low Stock Alerts</p>
        <p class="text-xl font-mono font-semibold mt-1">{{ $lowStockCount }}</p>
    </div>
</div>
@endsection`,
  },
];

export async function downloadLaravelExtensionZip(): Promise<void> {
  const zip = new JSZip();
  const rootFolder = zip.folder('online-store-laravel-commerce');
  if (!rootFolder) return;

  for (const file of LARAVEL_EXTENSION_FILES) {
    rootFolder.file(file.path, file.code);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'online-store-laravel-13-extension.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
