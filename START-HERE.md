# ZOO Clothing · Wear Your Vibe

Use this package to continue work on the existing ZOO Clothing store in the ChatGPT Project named zooclothing. It is a snapshot of version 21.

- [Private storefront](https://zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site/index.html)
- [Admin workspace](https://zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site/admin.html)
- [Customer login](https://zoo-clothing-wear-your-vibe.feyrhea131072.chatgpt.site/index.html#account)
- [Firebase Console](https://console.firebase.google.com/project/zoo-clothing/overview)

## Continue work

Keep the existing private site and check its latest version before making changes. The source at export was commit 853fd14073f0b91d20a02fa83a867a58947aa5d5. The site identity is in source/.openai/hosting.json. Importing this archive does not alter hosting, permissions or database records. The original conversation belongs in ChatGPT's chat history. PROJECT-NOTES.md gives the development context.

## Contents

- source/web/index.html and source/web/admin.html open the customer and staff apps. Run the app from a server.
- source/web/assets contains the ZOO logo, product and campaign images and fonts.
- source/components, source/styles and source/lib contain the reusable UI.
- source/functions, source/worker and source/database.rules.json contain server logic and Firebase access rules.
- source/tests contains app, integration and emulator checks.
- Firebase-setup/START-HERE.txt explains how the project owner can activate the backend. The Firebase-setup folder is a separate, deployable build of the backend in source.

## Run locally

Use Node.js 22 or later. Open a terminal inside source and run the following commands.

    npm ci
    npm test
    npm run dev

Visit http://localhost:4173/index.html and http://localhost:4173/admin.html. The site uses Firebase's public web configuration. Sign-ins can reach the real Firebase project. The local preview has no Cloudinary secrets. Use the emulator instructions in source/README.md for isolated tests.

## Security

Only public Firebase web configuration is bundled. Server credentials, private customer data, authentication sessions, Firebase database contents, local drafts, Git history and dependency folders are excluded. Keep the original chat private until the Cloudinary credential shared in it has been replaced and revoked. Never paste a fresh secret in a chat or a source file.
