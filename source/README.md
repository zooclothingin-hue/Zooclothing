# ZOO Clothing — Wear Your Vibe

A clothing-commerce adaptation of the trainer's Aaradhana Master Plan. One storefront, customer portal and admin workspace use a shared data model; no Aaradhana branding or business records are reused.

## Run the store

Use Node.js 22 for the Firebase backend. Run `npm ci` and `npm run dev`, then open `http://localhost:4173/index.html#account` or `http://localhost:4173/admin.html`. This preview uses the configured Firebase project. The preview server reads `CLOUDINARY_NAME`, `CLOUDINARY_KEY`, and `CLOUDINARY_SECRET` from its process environment and passes only those settings to the upload Worker. Set them securely in the launching environment; never put secrets in browser files or chat. No credentials are supplied by this repository. Use the emulator tests for isolated writes.

The customer and owner sessions use separate Firebase Auth instances. Customers can use email/password or Google. In `admin.html`, username `admin` maps to the verified Firebase owner `zooclothingin@gmail.com`. Google login requires that same verified account. Both methods require the Firebase `admin` claim. The public config lives in `web/config.js`. The example catalogue is for browsing and never becomes live stock. Its bag and wishlist stay separate from real ones.

For the local sample store, set the environment variable `ZOO_PREVIEW_PASSWORD` in a trusted shell and run `node scripts/demo-owner.mjs` once. This saves a local verifier in the ignored `.env.demo-owner` file. It never changes the live Firebase password. The preview username is `admin`. Use localhost or 127.0.0.1.

For an isolated browser walkthrough, run `npm run build`, then `node scripts/preview.mjs --port 4175 --demo`. Open `http://127.0.0.1:4175/index.html` or `/admin.html`. This local-only flag disables the Firebase configuration response; demo changes stay in this browser and no orders or invoice emails are sent. It does not change the production configuration.

`npm test` builds the browser SDK and Worker, then runs UI, shopping, session and upload checks. After `npm ci --prefix functions`, use the Firebase CLI with a compatible JDK to run the local integration tests.

```sh
firebase emulators:exec --project demo-zoo-shop --only auth,database "node tests/emulator.mjs"
```

## Firebase project setup

1. In Authentication, enable Email/Password and Google, choose a Google support email and add `zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site` to Authorized domains. Add any other host you control only when needed.
2. Review the existing Realtime Database rules and keep a backup before changing them. These rules are for the ZOO store. Merge any existing application rules first. Sign in with the Firebase CLI as a project manager. Run `firebase deploy --only database --project zoo-clothing`. The shop checks that an anonymous read of an empty private test path is denied and the empty `zooRules/v1` path is public before starting database access. Refresh after deployment. These checks help catch setup errors. Firebase rules enforce access.
3. Install the function dependencies. Review billing and quotas for Cloud Functions and Secret Manager. To deploy only core store operations without activating email or image reviews, run the following.

```sh
npm ci --prefix functions
firebase deploy --project zoo-clothing --only functions:saveProduct,functions:placeOrder,functions:updateOrder,functions:publishContent,functions:removeMedia,functions:setZones,functions:business,functions:editAddress
```

4. Sign in once with the store owner's Google account on the customer site. Follow the owner setup in [Firebase activation](../Firebase-setup/START-HERE.txt) to set a Firebase password and grant the verified owner claim using the local setup script. Redeploy all admin callables, the database rules and the photo Worker together with the UI. An older backend will not enforce the new restrictions.

5. Sign out and back in at `/admin.html`. Add real products and delivery PIN areas and publish the shop. Validate sign-in, uploads, checkout and order tracking before sharing with customers.

### Cloudinary

The hosted Worker signs product uploads at `/api/photos` using encrypted environment values `CLOUDINARY_NAME`, `CLOUDINARY_KEY` and `CLOUDINARY_SECRET`. It verifies the Firebase ID token and admin claim and restricts images to JPG, PNG, GIF or WebP up to 8 MB. Firebase records the image URL, public ID and caption. Removing a library record leaves the underlying image available to existing pages and order records.

For customer review images or a separate static host using the older Firebase upload path, configure Cloudinary separately in Firebase Secret Manager. Supply values only at the CLI prompts, then deploy those functions. Ordinary admin uploads on the hosted store use the Worker.

```sh
firebase functions:secrets:set CLOUDINARY_NAME --project zoo-clothing
firebase functions:secrets:set CLOUDINARY_KEY --project zoo-clothing
firebase functions:secrets:set CLOUDINARY_SECRET --project zoo-clothing
firebase deploy --only functions:submitReview --project zoo-clothing
```

### EmailJS

Create a service and approved order-bill template, set its recipient to `{{to_email}}`, and enable server/API access as required for the account. Template parameters used by the backend: `to_email`, `to_name`, `order_id`, `date`, `order_items`, `total`, `payment_status`. Put genuine business details and confirmed billing terms in the template. Configure secrets:
```
firebase functions:secrets:set EMAILJS_SERVICE_ID
firebase functions:secrets:set EMAILJS_TEMPLATE_ID
firebase functions:secrets:set EMAILJS_PUBLIC_KEY
firebase functions:secrets:set EMAILJS_PRIVATE_KEY
```
Redeploy functions after setting or rotating secrets. Administrator clicks Email bill and confirms recipient action; status records Sending / Sent / Failed. A network timeout can leave delivery status uncertain; check provider history before retrying to avoid duplicate mail.

## Data model

```
shopping/{uid}/bag              account-specific bag
shopping/{uid}/wishlist         saved colour and size
addresses/{uid}                 private delivery addresses
store/
  published                     current validated CMS revision
  revisions/{revisionId}        published history
  products/{sku}                private admin catalogue (incl drafts)
  catalog/{sku}                 published catalogue mirror
  orders/{orderId}               admin-scoped order and status history
  customerOrders/{uid}/{id}      customer-scoped order mirror
  requests/{uid}/{requestId}     retry-safe order mapping (server only)
  media/{assetId}               admin media index
  audit/{eventId}               admin audit history
```

## Acceptance checklist before public launch

- [x] Local preview: store renders with supplied logo and generated sample imagery.
- [x] Local preview: selected size flows into cart and subtotal.
- [x] Local preview: sample customer checkout creates one order, visible in admin.
- [x] Local preview: admin updates fulfilment and data persists.
- [x] Local preview: CMS draft preview and publishing updates storefront.
- [ ] Test live Firebase email/password registration, sign-in, admin claim, rejected unauthorized calls, and each customer's scoped reads in staging.
- [ ] Test actual Cloudinary upload, allowed formats, file limit, signed delivery and invalid unauthorized upload.
- [ ] Test EmailJS delivery to a controlled test address. Verify accounting/billing, legal business details, taxes, shipping, return policy, and customer consent before real use.
- [ ] Confirm real catalog items, SKU variants, imagery permissions, prices, inventory, contact information and brand content.
- [ ] Add production-grade rate/abuse controls (Firebase App Check, email verification, quotas), backups/restore drills, monitoring, payment reconciliation, stock concurrency and integration tests in staging.
- [ ] Broader accessibility, mobile-device, SEO and real-world performance testing. Static hash routes are functional but not individual indexable product pages; use appropriate server-rendering or static generation for full SEO.
- [ ] Confirm online payment provider if needed. Currently checkout creates an offline payment request; there is no online gateway, shipping calculation or tax engine.

## Dedicated user and admin applications (current version)

- **Customer:** `web/index.html` loads `app.js` and has the public shop, product details, wishlist, bag, account, checkout, order history, and bill viewing.
- **Admin:** `web/admin.html` directly loads `admin.js` and `admin.css`. It is no longer a redirect to the customer's SPA. The old `/#admin` and `/admin/` links lead to this dedicated page.
- **Shared:** `data.js`, `config.js`, `content-model.mjs`, `ui.js`, and `styles.css` maintain one brand, content model and data source. The Firebase apps use distinct names for customer and admin authentication and the same project/database/functions. In demo mode separate session keys allow independent admin/customer sessions while sharing local records across same-origin tabs.
- **CMS:** brand logo/name/tagline and SEO; configurable navigation; announcement, campaign hero and ticker; category cards and featured products; editorial; shop and wishlist headings; checkout instructions; contact info, footer and policy copy; accent color, homepage visibility/order. Draft edits autosave locally and display inside the real customer page in an embedded desktop/phone preview. Publish is version-checked. Revision restore creates a new published version. Cloudinary media library images can be selected in both catalogue and CMS editors.
- **Operations:** products with draft/published/archived states, per-size inventory and low stock, customer order history, tracking carrier/reference, offline payment recording, printable order bills, EmailJS invoice action, reports and CSV export.
- **Verification:** `node tests/connected-apps.mjs` covers the demo data flow, independent sessions, order idempotency, price changes, stock reservation/release, status/tracking, CMS publication, version conflicts, and access restrictions. Browser preview verified separate admin login, CMS phone preview and publishing, catalogue price synchronization, order creation and customer tracking updates. Live integrations, comprehensive accessibility, production tax/shipping/payment rules and multi-user Firebase tests remain launch tasks.

## Product size guides

In Products, edit an item, set stock and sizes, then expand Size guide. Choose inches or centimetres before entering numbers. The unit selector labels the numbers without converting them. Enter positive values or ascending ranges, for example 38.5-40. Clear the guide and save to hide it. The demo clothing measurements are examples only. Replace them with verified measurements before selling. For Firebase, deploy the updated saveProduct function together with the front end.

### Development

Run `npm ci`, `npm run build` and `npm test` from the project root. The server build is `dist/server/index.js`. Run `npm run build:ui` after size guide changes. It copies the shared validator from `functions/measurements.mjs`, checks TypeScript and bundles the React component and Tailwind styles. The app loads React on demand. No separate provider, stock photo or runtime CDN is needed.

The shadcn configuration maps `@/components/ui` to the root `components/ui` directory. Keep the table and ecommerce11 there so the imports and CLI agree. The helper is in `lib/utils.ts`. Tailwind input is `styles/size-guide.css` and compiled styles are in `web/size-guide.css`. Global resets are disabled to preserve the existing shop. The supplied demo uses the same data exported from the component in `demo.tsx`.

For a separate fresh React project, run `npm create vite@latest my-shop -- --template react-ts`, then `cd my-shop` and `npm install`. To reproduce this Tailwind 3 setup, run `npm install -D typescript tailwindcss@3 postcss autoprefixer`, then `npx tailwindcss init -p`. Configure the @ alias to the project root in TypeScript and Vite and add Tailwind directives to your CSS. Run `npx shadcn@latest init`, set the UI alias to `@/components/ui`, run `npx shadcn@latest add table` and `npm install lucide-react`. These initialization steps are already covered by the configuration and local table in this repository.

### Category measurements and checkout

Choose Bottoms for trousers or pants. This adds even waist sizes 26 through 44 alongside letter sizes. Each product guide displays only populated columns for its category. Shirts include a collar field. Hoodies and tees use chest, shoulder, sleeve and length. Bottoms use waist, hips, thigh, inseam and length. Accessories use circumference, width and length. Saving after a category change drops measurements outside that category.

The supplied Depot button in `components/ui/depot-order-button.tsx` is mounted at the final checkout submit step. The van runs after order acceptance. Reduced motion skips the animation. Without the React bundle the native form can still submit. Deploy both Firebase functions `saveProduct` and `placeOrder` for numbered waist sizes.

### Shopping and delivery

Products → + Colour links a new product code to the same design. Set the name, colour, fit, front photo, optional extra views, sizes and visibility for each colour. Orders, reviews and stock use that exact code. Sample black and olive tees include generated photos for demonstration.

Under Settings, configure PIN prefixes and arrival ranges in calendar days. The longest prefix wins. Unmatched areas cannot check out. The demo uses sample estimates. Replace these with courier coverage before launch. For live use, use Firebase email and password authentication, disable anonymous sign-in, deploy the updated rules and functions including business, placeOrder, setZones and submitReview, then save your delivery areas. The two copies of shopping.mjs must stay identical. Review uploads use the existing Cloudinary secrets. Live reviews require a delivered order. Customers must sign in to place an order. The wishlist and stock alerts stay in the browser. Stock alerts appear within the shop on a stock change or the next visit.

## Store management

Use Products → Bulk upload for up to 250 CSV or XLSX rows. Download the CSV template for column names. The first sheet is used. New products stay in drafts until reviewed and photographed. Duplicate creates a draft with its own code and zero stock.

Use Promotions to schedule sales in India Standard Time. Coupon codes are public. The highest eligible sale applies per product. A qualifying combo discount then applies to the whole bag, followed by one coupon. The free shipping threshold uses the discounted subtotal. Shipping starts at zero. Change fees and stock warnings in Settings. The build copies the pricing and validation code from functions/commerce.mjs into dist.

Reports group paid revenue by order date in India. Best sellers count units ordered, including unpaid orders. Both exclude cancellations and refunds. Approving a request updates its status in the customer account. Arrange shipping, collection and refunds separately.

## Fit, drops, combos and exchanges

- Edit each product’s fit and size guide under Products. Find my size compares the measurements entered in the browser with complete rows for those fields. It converts cm and inches, prefers a match inside the listed ranges, and identifies a close alternative when every gap is within 10% of the entered measurement. Measurements are discarded when the dialog closes.
- In Products, set a release date and time in India Standard Time for each colour. Publish the product to display the countdown. The order service checks the release time before accepting an order. Clear the date to remove the limited edition label.
- Under Promotions, choose 2–10 distinct styles and a discount of 1–99%, then enable the combo. Different colours and sizes of the same style count once. The builder uses the shopping bag. Discounts recalculate after each change.
- After delivery, shoppers can request a different size for the full quantity of a line in Orders. An admin approves the request in Returns to reserve replacement stock. After inspecting the original items, mark them received and choose whether to restock them. Previous approvals without a stock reservation still need manual handling.
- Use centred photos with a 4:5 aspect ratio. Cards crop photos to a shared portrait frame without changing the uploaded file.

### Shop by fit

Open `admin.html#shop-by-fit` to edit each of the five cuts for T-shirts and shirts. Use a centred square JPG, PNG or WebP, up to 8 MB. Adjust both photo labels with the position sliders. Leave a label blank to hide it. Select a starting fit for each tab, hide or reorder styles, then choose **Publish fits**. This publishes just this section and its visibility. Change its position under **Website editor → Page layout**.

The storefront section is at `index.html#shop-by-fit`. Product matching uses the product category and original fit, even if the displayed title is renamed. A specific published product can be selected from matching items. If that product leaves the selection, the button opens matching products. If there are none, it offers the category or the full collection.

The ten bundled photos are generated illustrations. Replace them with actual fit photographs before relying on the guide for production. Demo uploads and publications use the same browser's storage. For a connected deployment publish the updated Firebase Functions including `functions/content-model.mjs` alongside the storefront, and configure Firebase and Cloudinary as described above. Keep both content-model files in sync.

## Product discovery and checkout

Use `index.html#shop` to search published products and compare up to three colours or styles. Each product has a stable `#product/<product code>` link. Copy link and WhatsApp share the selected colour. The recipient must have access to the store. Demo products added to one browser are local to that browser.

In **Products → Edit**, enter fabric composition, GSM and washing instructions. The preview includes illustrative values for its sample products. Verify all values before launch. Choose up to three products in **Complete the Look** or leave the selection blank for automatic matches. Only published, released items with stock appear.

Buy Now uses a separate selection and coupon in the current tab. It requires a customer login and uses the usual stock, price, delivery and offline payment checks. A successful direct order leaves the bag intact.

Customers can store up to 12 delivery addresses in **My account → Address book**. The default is selected at checkout. Selecting **Use a new address** allows a one-off delivery or saving it by label. Addresses in the demo are stored locally and are for invented details only.

In **Orders → Track order → Payment & delivery details**, paste the courier's HTTPS shipment link. Customers open the carrier’s page from **My orders → Track order → Track with courier**. The manual shop timeline is separate. No carrier events are simulated.

### Before enabling real accounts

Deploy the updated Firebase Functions including `editAddress`, `saveProduct`, `updateOrder` and `placeOrder`, and deploy `database.rules.json`. Enable email and password authentication and set up the Firebase password reset email template and approved domains. Configure the Firebase web project in `web/config.js`. The address book is stored at `addresses/{uid}`, readable only by its signed-in customer and writable through the authenticated function. Demo accounts have no password and send no reset email.

Run `npm test` to check the data and rendering logic for both apps. Keep `web/customer-tools.mjs` and `functions/customer-tools.mjs` identical when updating the shared validation.
