# Sinulated Gallery — Operator Guide


## What you need

- Node.js 22+ (or Docker)
- A Firebase project with Authentication and Firestore enabled
- A Cloudflare R2 bucket (private is recommended)
- Optional: a Discord application, if you want Discord login / role sync

## 1. Configure secrets

Copy `.env.example` (or `.env.barebones.example`) to `.env` in this folder and fill in **your** values. Do not reuse someone else’s Firebase project or API keys.

Minimum to boot and sign in:

| Variable | Where to get it |
| -------- | --------------- |
| `FIREBASE_PROJECT_ID` | Firebase Console → Project settings |
| `FIRESTORE_DATABASE_ID` | `(default)` for a standard project, or your named database ID |
| `VITE_FIREBASE_API_KEY` | Firebase Console → Project settings → Your apps → Web app |
| `VITE_FIREBASE_PROJECT_ID` | Same as `FIREBASE_PROJECT_ID` |
| `VITE_FIREBASE_APP_ID` | Web app appId |
| `VITE_FIREBASE_AUTH_DOMAIN` | `YOUR_PROJECT_ID.firebaseapp.com` |
| `VITE_FIREBASE_DATABASE_ID` | Same as `FIRESTORE_DATABASE_ID` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `YOUR_PROJECT_ID.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Project settings → Cloud Messaging |
| `SITE_URL` | `https://yourdomain.com` |

`VITE_FIREBASE_*` values are the **public** web SDK config. They are injected at runtime (not baked into this build), so you can point this package at your project without recompiling.

You can also paste the same web config later in **Admin → System Settings → Firebase Web Config**.

Runtime secrets (R2, Discord, `SESSION_SECRET`) can be set in `.env` now, or entered in the Admin Control Panel after the first sign-in. Production still needs all four `R2_*` keys before `/api/ready` returns 200.

Generate `SESSION_SECRET` as 32+ random characters if you set it in `.env`.

## 2. Firebase project setup

1. Create a Firebase project (or use an existing one).
2. Enable **Authentication** (Email/Password and/or Google; Discord is optional via OpenID Connect).
3. Create a **Firestore** database. Standard projects use `(default)`.
4. Add your domain (and `localhost` for local runs) under **Authentication → Settings → Authorized domains**.
5. Deploy the included security rules:

   ```bash
   firebase deploy --only firestore:rules
   ```

6. Create these Firestore indexes in the Firebase Console:

   - `users`: `discordId` Ascending (Collection)
   - `comments`: `artworkId` Ascending, `createdAt` Descending (Collection)

7. If you run on Cloud Run / GCP, grant the runtime service account `Cloud Datastore User` and Firebase Auth Admin (or `Firebase Admin`).

The first signed-in user becomes administrator automatically when `settings/global` does not yet exist.

## 3. Run locally

```bash
npm ci --omit=dev
# NODE_ENV=production is set in .env.example
npm start
```

Open `http://localhost:3000`, sign in, then open **Admin → System Settings** to finish Discord / R2 / branding.

## 4. Run with Docker

```bash
docker build -t sinulated-gallery .
docker run --env-file .env -p 3000:3000 --label sinulated.gallery=1 --label sinulated.site=https://yourdomain.com sinulated-gallery
```

Set `SITE_URL` to the same public address. Later container updates, including Node.js and native dependency releases, run on the machine that hosts the site:

```bash
# Windows PowerShell
irm https://yourdomain.com/update | iex

# Mac and Linux
curl -fsSL https://yourdomain.com/update | sh
```

The script is served by that site and only replaces the container or Cloud Run service for that address.

Pass the same environment variables in Cloud Run, Docker Compose, or your host’s secret manager. Do not bake secrets into the image.

If you front the container with Firebase Hosting, edit `firebase.json` and set `hosting.rewrites[0].run.serviceId` and `region` to **your** Cloud Run service.

## 5. Cloudflare R2 layout

Keep the bucket private. The app proxies images after access checks.

Required object prefix:

`galleries/{Gallery_Type}/{Album_Name}/{Sub_Album_Name}/{Rating}/{FileName}`

- `Gallery_Type`: `Photo_Realistic` or `Animated`
- `Rating`: `SFW`, `NSFW`, `PREMIUM` or `SPICY` (plus any extras you add in settings)

After R2 credentials are saved, run **Admin → Sync Library**.

## 6. Discord (optional)

- Discord OAuth redirect: `https://yourdomain.com/auth/discord/callback`
- Firebase Auth handler: `https://YOUR_FIREBASE_PROJECT_ID.firebaseapp.com/__/auth/handler`
- Firebase OIDC provider ID: `oidc.discord`


## License

This software is proprietary. See `LICENSE`.
