# Qurani Adhan Push Worker

This is the server-side component for the existing Web Push UI in `index.html`.
It stores browser subscriptions in a Durable Object and checks prayer times in the
subscriber's timezone. It uses the AlAdhan timings API (method 5 by default).

## Important limits

- This delivers a system notification while the PWA is closed; it does not guarantee
  that Chrome/Android will play the complete adhan audio. The OS notification channel,
  device sound mode, battery restrictions, and browser support control notification sound.
- Android Chrome must allow notifications, and the PWA must be installed/opened at least
  once to subscribe.
- The app must be served over HTTPS.
- Do not share the VAPID private JWK or any deployment token.

## Deploy

1. Install Node.js, then from this folder run `npm install` and `npx wrangler login`.
2. Generate a VAPID pair with a Web Crypto-compatible generator. The `@negrel/webpush`
   package exports JWK-formatted keys; save the public and private JWK objects separately.
   Keep the same pair permanently after users subscribe.
3. Add these Worker secrets:
   - `VAPID_PUBLIC_JWK`: JSON text of the public JWK object.
   - `VAPID_PRIVATE_JWK`: JSON text of the private JWK object (secret).
   - `VAPID_SUBJECT`: a contact such as `mailto:admin@example.com`.
4. Deploy: `npx wrangler deploy`.
5. Copy the deployed `https://qurani-adhan-push.<your-account>.workers.dev` URL into
   `PUSH_URL` in the root `index.html`, then publish the site.
6. Open the installed PWA, enable Adhan notifications, and allow Chrome notifications.

The Worker exposes `GET /health`, `GET /vapid`, `POST /subscribe`, and
`POST /unsubscribe`. It only accepts browser subscriptions and coordinates from the
existing app UI. The allowed CORS origin is the GitHub Pages site above.

## Local commands

```sh
npm install
npx wrangler login
npx wrangler secret put VAPID_PUBLIC_JWK
npx wrangler secret put VAPID_PRIVATE_JWK
npx wrangler secret put VAPID_SUBJECT
npx wrangler deploy
```
