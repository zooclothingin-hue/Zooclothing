# Service setup status

Checked 2026-12-31. These results distinguish live observations from local tests.

## Completed locally

- Installed the locked frontend dependencies; `npm test` passes, including the build and simulated Firebase/Cloudinary integration checks.
- Fixed `source/scripts/preview.mjs` to forward only the three Cloudinary process environment settings to the Worker. Previously it always passed an empty environment.
- External requests work outside the execution sandbox. The earlier DNS errors were not evidence of a service outage.

## Live findings

- Existing Sites deployment is active and private. All three Cloudinary environment entries are stored as secrets. Their values and validity have not been verified.
- Firebase Email/Password and Google providers are enabled. The console reports no users yet.
- Realtime Database currently has root `.read: true` and `.write: true`. The anonymous private-path probe returns HTTP 200. The application's privacy gate therefore correctly blocks syncing.
- Firebase is on Spark. The `saveProduct`, `placeOrder`, `submitReview`, and `sendInvoice` endpoints in asia-south1 return HTTP 404.
- EmailJS has an existing Gmail service. Its template, API credentials and delivery remain unverified.

## Remaining activation

1. Publish the project's `source/database.rules.json` after reviewing the current rules. The observed existing rules are `{ "rules": { ".read": true, ".write": true } }`. The console showed an empty database. Keep the old rules as a record, not as a safe rollback configuration.
2. The owner must decide whether to enable Firebase Blaze billing for the existing Cloud Functions architecture.
3. Authenticate deployment tooling to the `zoo-clothing` project, then deploy the core functions listed in `Firebase-setup/START-HERE.txt`.
4. Confirm the site's hostname is an authorized Firebase Auth domain. Register the intended owner's account and explicitly confirm its UID before assigning the admin claim with the supplied local script.
5. Rotate any previously disclosed Cloudinary credential through the provider, update the hosted secrets, and test an authenticated admin upload plus the resulting database record. Customer review uploads also need the Cloudinary secrets in Firebase Secret Manager and `submitReview` deployed.
6. Configure the approved EmailJS invoice template and four Firebase secrets, deploy `sendInvoice`, and obtain authorization for a test email to a controlled recipient.

Online payment processing has no gateway implementation. Choosing a provider/account and integrating verified server-side payment confirmation is separate work; it is not enabled by setting an API key. WhatsApp sharing and manual courier tracking do not require API credentials.
