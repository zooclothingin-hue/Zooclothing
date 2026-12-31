# Customer and admin code review

## Fixes

- Checkout now validates the complete bag before reserving inventory. Empty bags, invalid quantities, missing or nonnumeric stock, unavailable variants, and products that have not launched are rejected. Duplicate rows are checked against their combined stock requirement.
- Browser demo checkout and Firebase order creation use the same inventory implementation. The build keeps the browser copy synchronized.
- Product revisions advance monotonically when reserving stock, saving products, and cancelling orders. Rapid operations can no longer leave the revision unchanged and allow stale product edits to pass the existing revision check.
- Failed Firebase subscriptions clear their cached records before rendering the error. This avoids displaying stale orders, media, or product records after access is revoked.
- Saved bags and wishlists are sanitized before use, including legacy wishlist entries. Malformed local storage no longer causes wishlist initialization to call `.map` on a non-array.
- Photo uploads reject empty files and unsupported formats before attempting upload, matching the server's JPG/PNG/GIF/WebP restrictions.
- Rebuilt the standalone Firebase setup bundle so both deployment paths contain the fixes.
- Order forms submit their loaded revision; concurrent edits are rejected instead of silently overwriting another admin's changes.
- Added responsive phone/tablet layouts, larger touch controls, 16px mobile form text, safe-area spacing, reduced motion, visible keyboard focus, scrollable table labels, and modal focus restoration/background isolation.
- Fixed a reproduced 768px storefront header overflow by using compact navigation through 1100px.

## Review and verification scope

Reviewed customer sign-in/session separation, saved shopping lists, checkout, price checks, order retries, inventory, customer order rendering, admin product edits, cancellation/restocking, media uploads and subscription errors. Existing automated tests also exercise CMS publication, delivery areas, promotions, returns, galleries, addresses, and direct purchase.

Added regression coverage for invalid/empty bags, aggregate stock demand, rejected reservation atomicity, missing stock, scheduled products, product revisions, stale saves and unsupported/empty uploads. Ran the complete npm test command and TypeScript checking. These are local checks; simulated upload tests do not establish live Cloudinary connectivity.

## Browser and emulator verification

- Browser demo: created and published a product in admin, bought it through customer checkout, confirmed the order in admin, and verified the customer saw Confirmed. No real purchase, shipment, or email occurred.
- Admin overview/product editor and website editor inspected on mobile; website editor checked at 320, 375, 768, 1024 and 1440px. Product dialog background isolation and focus return verified.
- Customer orders checked after the tablet fix at 320, 768, 844 (landscape), 1024 and 1440px, with no page horizontal overflow. Compact tablet navigation opens correctly. No browser console errors in the final walkthrough.
- Firebase Auth/Realtime Database emulator tests passed: customer isolation, admin-only operations, order lifecycle, duplicate request safety, and concurrent orders competing for the final unit. Exactly one order succeeds. Simultaneous order and product edits using the same revision reject the stale writer.
- Final npm test passed and the standalone Firebase bundle was rebuilt. This is sampled browser coverage, not certification of every device or assistive technology.

## Outstanding verification and deployment

- Live authenticated customer/admin transactions remain unverified. The Firebase rules, missing deployed functions, billing decision and admin setup described in CONNECTION-STATUS.md still need completion.
- No production deployment was performed during this code review.
- This review fixes identified defects; it is not a guarantee that every possible bug has been found. Real login, Cloudinary uploads, invoice delivery, payment integration and production permission checks remain necessary before launch.
