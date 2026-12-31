# ZOO security review status

This is a source review, not a Decepticon or Strix scan. The requested Decepticon tool could not run on this computer because Docker Compose is not installed. Strix Cloud was connected to `zooclothingin-hue/Zooclothing` on `main`, but its launch screen requires 120 credits and the account has 5. No active testing of the production sites was performed.

## Confirmed findings

1. **Critical — live Realtime Database rules previously allowed public reads and writes.** The owner console showed root `.read: true` and `.write: true` on 2026-12-31. The secure rules in `source/database.rules.json` are only a local file until published to the `zoo-clothing` project. The shop deliberately pauses syncing while this condition persists. Publish the reviewed rules and verify an unauthenticated private read is denied before accepting customer data.
2. **High — GitHub Pages cannot serve the `/api/photos` upload endpoint.** The public config now selects the existing admin-only Firebase signed-upload functions on the GitHub Pages hostname and keeps the Worker route on the hosted Worker. Deploy and configure `signUpload` and `registerMedia` with Cloudinary secrets before using uploads on Pages. Do not put Cloudinary signing credentials in client files.
3. **Medium — public review records exposed order IDs as database keys.** `submitReview` now writes a random public review ID and keeps the order/product duplicate claim under a private database path. The standalone Firebase function bundle was rebuilt. Deploying the updated function and rules is required for live protection. Existing public records, if any, require a separate migration.
4. **Medium — the Firebase browser API key is published and was flagged by GitHub.** Firebase web keys are browser-visible by design. Restrict this key to the site's authorized browser origins and the required Firebase APIs in Google Cloud, and enforce access with Firebase Auth and Database Rules. Restrictions have not been verified in the owner console.
5. **Low — referral and popup isolation.** Customer/admin pages now request no referral information, the Worker sends privacy headers, and invoice print windows clear their opener. GitHub Pages does not apply Worker headers; its HTML privacy tags still apply.

## Remaining checks

- Confirm Firebase Auth authorized domains for each live hostname.
- Verify customer/admin access with separate real accounts after secure rules and functions are deployed.
- Verify Cloudinary uploads and invoice delivery on a host with the required backend and secrets.
- Run an authorized, scoped Decepticon engagement after Docker Compose and the required model credentials are available. Review its findings before applying fixes.
- Run the configured Strix code review if the owner adds the required credits or receives an eligible free scan. The local source review here is not a substitute for Strix findings.
