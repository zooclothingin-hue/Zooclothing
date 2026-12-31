# ZOO Clothing project notes

The original request is for one linked storefront and admin workspace. Keep the customer entry at index.html and the staff entry at admin.html. Preserve the ZOO logo, black, white and olive palette, simple client-facing language, responsive layouts and medium, consistently sized product photos. Use local image pickers for uploads.

## Decisions from the conversation

- The store should require login for checkout. Guest checkout and the Recently viewed section were removed from the requirements.
- Product discovery includes smart search, filters, variants, colour and size wishlists, multiple photos, quick view, comparison, product links and sharing, material and care, and Complete the Look.
- Use product-specific size charts for T-shirts, shirts, bottoms and other categories. Keep measurements editable in admin and available near ordering. The size guide uses the React, TypeScript, shadcn and Tailwind component.
- Keep the homepage category carousel with automatic movement and scroll animations, the editable new collection rail, lookbook and shop-by-fit gallery. Staff should be able to manage photos and linked products without editing code.
- Other requested workflows include direct purchase, delivery PIN checks, address book, order and shipment tracking, exchanges, reviews, stock monitoring, offers, coupons, combos, scheduled releases, orders, customers and sales reports.
- Staff should be able to remove an entry from Saved photos. Keep brand accent colour and old restore controls out of the editor.

## Last deployment

The store and admin are hosted privately. They use separate Firebase Authentication sessions with one shared Firebase Realtime Database, zoo-clothing. Email and Google login controls are in the site. Cloudinary signed product uploads use the server route /api/photos. Image metadata is saved to Realtime Database. Product uploads require an administrator. EmailJS billing needs its own server setup.

Cloudinary accepted the credentials in a connection test. A signed-out read succeeded at an empty test location meant to be private. The store therefore pauses data syncing and shows a sample collection until the expected access rules pass. Sample checkout is blocked. Google authorization, the live rules and functions, admin account access and real uploads still require verification. Firebase emulator tests covered account separation, photo records, publication, customer checkout, order updates and retry-safe stock. These were local tests.

## Next steps when the owner resumes setup

1. Rotate the Cloudinary credential disclosed in the original chat and update the secure hosting settings.
2. Review and publish the restrictive Realtime Database rules and follow Firebase-setup/START-HERE.txt. Review billing before deploying functions.
3. Confirm Email/Password and Google are enabled. Add zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site to Firebase Authentication authorized domains.
4. Confirm the intended admin user ID before assigning the admin claim. Test a real admin upload and confirm its product appears in the customer site.
5. Test the customer journey with a separate account and controlled test data. Confirm the real products, delivery areas and business details before any public launch.

These notes summarize prior work. The complete chat can be moved using ChatGPT's Move to project action.
