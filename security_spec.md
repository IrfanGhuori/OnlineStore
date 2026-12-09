# Security Specification & Payload-First TDD

## Data Invariants
1. **Catalog Integrity**: Products in `/products/{productId}` are publicly readable, but only verified Administrators (`isAdmin()`) can create, edit, or delete products. All price, stock, and string length constraints are enforced in rules.
2. **Order Ownership & PII Isolation**: Orders in `/orders/{orderId}` contain customer PII (name, email, phone, address). Only the owning customer (`resource.data.userId == request.auth.uid`) or an Administrator can `get` or `list` orders.
3. **Multi-Item Line Atomicity**: Line items in `/orders/{orderId}/items/{itemId}` require the parent order to exist (or be created atomically in the same batch via `getAfter`), verify the referenced product exists in `/products/{productId}`, and enforce ownership matching the parent order.
4. **Tiered Order Updates & Terminal State Locking**: Customers can only cancel their own order while `status == 'pending'` (transitioning strictly to `'cancelled'`). Terminal states (`delivered`, `cancelled`) are locked against customer modification. Administrators can transition order status and update fulfillment notes.
5. **Privilege Escalation & PII Prevention**: User documents at `/users/{userId}` strictly forbid self-assigning `'admin'` (`role == 'customer'` only). Private PII lives in `/users/{userId}/private/profile`, readable/writable exclusively by the owner or an admin.

## The Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Create**: Anonymous request to `create /products/p1` -> Denied.
2. **Customer Price Tampering**: Non-admin authenticated user attempts `update /products/p1` changing `priceCents` to `1` -> Denied.
3. **Self-Assigned Admin Role**: Customer attempts `create /users/{uid}` with `role: 'admin'` -> Denied.
4. **Admin Collection Spoofing**: Non-admin attempts `create /admins/{uid}` to grant self admin access -> Denied.
5. **Order Identity Spoofing**: User A attempts `create /orders/ord1` with `userId: 'userB'` -> Denied.
6. **Non-Pending Order Injection**: User A attempts `create /orders/ord1` with `status: 'delivered'` -> Denied.
7. **Shadow Field Injection on Order**: User A attempts `create /orders/ord1` including extra field `isPaid: true` -> Denied by `hasOnly`.
8. **Cross-User Order Read / Scrape**: User A attempts `get /orders/ordB` or `list /orders` without `userId == userA` filter -> Denied.
9. **Customer Modifying Order Total**: User A attempts `update /orders/ord1` changing `totalCents` -> Denied by `affectedKeys().hasOnly(['status', 'updatedAt'])`.
10. **Terminal State Bypass**: User A attempts `update /orders/ord1` to cancel an order whose existing `status == 'shipped'` or `'delivered'` -> Denied.
11. **Orphaned Order Item Injection**: User A attempts `create /orders/fakeOrder/items/i1` where parent order does not exist -> Denied by `getAfter`.
12. **PII Cross-Read**: User A attempts `get /users/userB/private/profile` -> Denied.
