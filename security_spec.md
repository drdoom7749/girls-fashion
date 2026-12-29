# GLAMORA Security Specification (Phase 0 TDD)

## 1. Data Invariants
- Only verified admins (`drdoom7749@gmail.com` with `email_verified == true` or UID in `/admins/{uid}`) may create, update, or delete `/products`, `/coupons`, `/banners`, or read `/newsletter`, all `/orders`, or all `/users`.
- User profiles (`/users/{userId}`) and subcollections (`addresses`, `cart`, `wishlist`) are strictly isolated to the owning authenticated user (`request.auth.uid == userId`) or admin.
- Users cannot escalate their own `role` field beyond `'customer'`.
- Orders cannot be created with `paymentStatus: 'paid_verified'` or `status: 'delivered'` by a customer. Initial customer orders must have `status == 'placed'` and `paymentStatus in ['pending_cod', 'awaiting_gateway']`.
- Terminal order states (`delivered`, `cancelled`) are locked against further customer updates (admin override permitted).
- All writes enforce `createdAt == request.time` / `updatedAt == request.time`, strict `hasAll` + `hasOnly` key allowlists, numeric bounds, array size limits, and `isValidId()` on single-document path IDs.

## 2. Dirty Dozen Attack Payloads
1. **Admin Spoof via Unverified Email**: `request.auth.token = { email: 'drdoom7749@gmail.com', email_verified: false }` attempting `DELETE /products/p1` -> DENIED.
2. **Self-Role Escalation**: Customer creating `/users/u1` with `{ role: 'admin', ... }` -> DENIED.
3. **Fake Paid Order**: Customer creating `/orders/o1` with `{ paymentStatus: 'paid_verified', status: 'placed' }` -> DENIED.
4. **Shadow Field Injection**: Updating `/users/u1` with `{ displayName: 'A', isAdmin: true }` -> DENIED.
5. **Cross-User PII Read**: User `u2` reading `/users/u1` or `/users/u1/addresses/a1` -> DENIED.
6. **Cross-User Order Scrape**: User `u2` running `LIST /orders` without `where('userId', '==', 'u2')` -> DENIED.
7. **Status Shortcut**: Customer updating `/orders/o1` from `placed` directly to `delivered` -> DENIED.
8. **Post-Terminal Mutation**: Customer cancelling an already `delivered` order -> DENIED.
9. **ID Poisoning**: Creating `/products/` with a 500-char ID or invalid characters -> DENIED.
10. **Client Timestamp Forgery**: Creating `/reviews/r1` with `createdAt: '2020-01-01'` -> DENIED.
11. **Array Denial-of-Wallet**: Updating `/users/u1` with 200 items in `recentlyViewed` -> DENIED.
12. **Public Newsletter Read**: Non-admin user reading `/newsletter/sub1` -> DENIED.
