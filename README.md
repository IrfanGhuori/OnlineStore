# Online Store — Multi-Item Commerce & Laravel 13 Extension

[![Laravel 13](https://img.shields.io/badge/Laravel-13.x-FF2D20?style=flat-square&logo=laravel&logoColor=white)](https://laravel.com)
[![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)](https://react.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=flat-square)](LICENSE)

**Online Store** is a multi-item e-commerce platform featuring a **User Panel** (Storefront, Multi-Item Bag, Bundle Tier Discounts, Checkout, Order Tracking) and an **Admin Panel** (KPI Overview, Product & Inventory CRUD, Order Fulfillment, Role Management).

This repository contains:
1. **Live Interactive Web Application** (React 19 + TypeScript + Tailwind CSS v4 + Firebase Auth & Cloud Firestore)
2. **Installable Laravel 13 Composer Extension** (`online-store/laravel-commerce`) — downloadable directly as a `.zip` from the web UI and ready to install in any Laravel 13 project or publish to Packagist.

---

## Table of Contents

- [Features](#features)
- [Part 1: Running the Live Web App](#part-1-running-the-live-web-app)
- [Part 2: Installing the Laravel 13 Extension (Tutorial)](#part-2-installing-the-laravel-13-extension-tutorial)
  - [Option A: Install Locally from the Downloaded ZIP](#option-a-install-locally-from-the-downloaded-zip)
  - [Option B: Publish to GitHub & Packagist](#option-b-publish-to-github--packagist)
- [Part 3: Using the User & Admin Panels](#part-3-using-the-user--admin-panels)
- [Package Structure](#package-structure)
- [Configuration Reference](#configuration-reference)
- [License](#license)

---

## Features

### User Panel
- **Multi-Item Storefront**: Searchable, category-filtered product grid (`Lighting`, `Desk Objects`, `Ceramics`, `Audio`, `Carry`) with quick-add quantity steppers and a detail modal.
- **Multi-Item Bundle Pricing**: Automatically applies a configurable percentage discount (default: **10% off 3+ units**) in the shopping bag.
- **Atomic Multi-Item Checkout**: Supports `Cash on Delivery`, `Card on Delivery`, and `Direct Invoice`, saving shipping details for repeat orders.
- **Customer Order Tracking**: View itemized receipts, track fulfillment stages (`pending` → `processing` → `shipped` → `delivered`), and cancel pending orders.

### Admin Panel
- **Operations Dashboard**: Live gross revenue, order volume, active SKUs, low-stock alerts, and category inventory breakdown.
- **Products & Inventory CRUD**: Create, edit, and delete products, toggle storefront visibility, adjust stock counts inline, and configure bundle discount rules.
- **Order Fulfillment**: Inspect line items, update fulfillment status, deduct inventory on processing, and attach courier tracking notes.
- **Laravel 13 Extension Exporter**: Browse package files, copy individual PHP/Blade files, or download `online-store-laravel-13-extension.zip`.

---

## Part 1: Running the Live Web App

### Prerequisites
- Node.js `20+`
- A Firebase project configured in `firebase-applet-config.json`

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server on port 3000
npm run dev

# 3. Build for production
npm run build
```

Deploy Firestore security rules using the Firebase CLI or AI Studio deployment flow:

```bash
firebase deploy --only firestore:rules
```

---

## Part 2: Installing the Laravel 13 Extension (Tutorial)

### Prerequisites
- PHP `8.3` or `8.4`
- Laravel `13.x`
- Composer `2.x`

### Step 1: Download the Extension ZIP
1. Open the **Online Store** web app.
2. Click **Download Laravel 13 Extension (.zip)** in the footer (or open **Admin → Laravel 13 Extension → Download Extension (.zip)**).
3. Extract `online-store-laravel-13-extension.zip` to obtain the `online-store-laravel-commerce/` folder.

---

### Option A: Install Locally from the Downloaded ZIP

1. Copy the extracted folder into your Laravel 13 application:

```bash
mkdir -p packages/online-store
mv ~/Downloads/online-store-laravel-commerce packages/online-store/laravel-commerce
```

2. Register the local path repository in your Laravel project's root `composer.json`:

```json
{
  "repositories": [
    {
      "type": "path",
      "url": "packages/online-store/laravel-commerce"
    }
  ]
}
```

3. Require the extension via Composer, run the Artisan installer, and migrate your database:

```bash
composer require online-store/laravel-commerce:@dev
php artisan online-store:install
php artisan migrate
```

Laravel 13 automatically discovers `OnlineStore\Commerce\OnlineStoreServiceProvider` via `composer.json`.

---

### Option B: Publish to GitHub & Packagist

> **Note:** Composer and Packagist require `composer.json` at the root of the extension repository. `package.json` is also included for optional Vite/Tailwind frontend asset compilation.

1. Create a new GitHub repository (for example, `your-org/online-store-laravel-commerce`) and push the extracted `online-store-laravel-commerce/` contents:

```bash
cd online-store-laravel-commerce
git init
git add .
git commit -m "Initial release of Online Store Laravel 13 extension"
git branch -M main
git remote add origin https://github.com/your-org/online-store-laravel-commerce.git
git push -u origin main
git tag v1.0.0
git push origin v1.0.0
```

2. Submit the GitHub repository URL on [packagist.org/packages/submit](https://packagist.org/packages/submit).
3. Once indexed on Packagist, install it into any Laravel 13 project with:

```bash
composer require online-store/laravel-commerce
php artisan online-store:install
php artisan migrate
```

---

## Part 3: Using the User & Admin Panels

After running `php artisan migrate`, the extension registers the following routes automatically:

| Panel | Route | Purpose |
| :--- | :--- | :--- |
| **User Storefront** | `/shop` | Browse catalog, filter by category, search SKUs |
| **User Checkout** | `POST /shop/checkout` | Atomic multi-item order creation with stock locking |
| **User Orders** | `/shop/my-orders` | View order receipts, status, and cancel pending orders |
| **Admin Dashboard** | `/admin/store` | Revenue KPIs, order counts, and low-stock alerts |
| **Admin Products** | `/admin/store/products` | Create, update, and remove catalog products |
| **Admin Orders** | `/admin/store/orders` | Update fulfillment status and dispatch notes |

### Securing the Admin Panel in Laravel 13

Edit the published `config/online-store.php` file to attach your authorization gate or role middleware:

```php
'admin_middleware' => ['web', 'auth', 'verified', 'can:admin-access'],
```

Define the `admin-access` gate in your Laravel app's `App\Providers\AppServiceProvider`:

```php
use Illuminate\Support\Facades\Gate;

Gate::define('admin-access', function ($user) {
    return (bool) $user->is_admin;
});
```

---

## Package Structure

```text
online-store-laravel-commerce/
├── composer.json
├── package.json
├── README.md
├── config/
│   └── online-store.php
├── database/
│   └── migrations/
│       └── 2026_01_01_000001_create_online_store_tables.php
├── resources/
│   └── views/
│       ├── layouts/app.blade.php
│       ├── user/catalog.blade.php
│       ├── user/orders.blade.php
│       └── admin/dashboard.blade.php
├── routes/
│   └── web.php
└── src/
    ├── OnlineStoreServiceProvider.php
    ├── Console/
    │   └── InstallCommand.php
    ├── Models/
    │   ├── Product.php
    │   ├── Order.php
    │   └── OrderItem.php
    └── Http/
        └── Controllers/
            ├── User/
            │   ├── CatalogController.php
            │   ├── CheckoutController.php
            │   └── OrderController.php
            └── Admin/
                ├── DashboardController.php
                ├── ProductController.php
                └── OrderController.php
```

---

## Configuration Reference

Published via `php artisan vendor:publish --tag=online-store-config`:

| Key | Default | Description |
| :--- | :--- | :--- |
| `store_name` | `'Online Store'` | Storefront and Admin header title |
| `route_prefix` | `'shop'` | Base URL path for the User Panel |
| `admin_prefix` | `'admin/store'` | Base URL path for the Admin Panel |
| `admin_middleware` | `['web', 'auth']` | Middleware stack protecting Admin routes |
| `bundle_min_items` | `3` | Minimum units required to trigger bundle savings |
| `bundle_discount_percent` | `10` | Percentage discount applied to qualifying orders |

---

## License

MIT License.
