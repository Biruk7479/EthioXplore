# Deploying EthioXplore

Two halves: the API goes on a server, then the mobile app is built with that server's address
baked in. Do them in that order — the app cannot be built correctly until the API has a URL.

---

## Part 1 — The API

### What the API needs

| Requirement | Why |
| --- | --- |
| Node 20 (or the Docker image here) | The build targets Node 18+ |
| A persistent disk (only if you want data to survive restarts) | Users, trips, hotels, bookings and events are JSON files under `/data`. Without a disk, every restart/redeploy wipes them — see the free-tier note below. |
| One instance only | The file store and the lock that prevents double-booking live in the process. Two instances means two datasets. |
| HTTPS | Android blocks plain HTTP by default, so the app cannot talk to an `http://` API without an extra opt-in. |

### Which free option to pick

| | Render Free | Fly.io Free allowance | Render Starter |
| --- | --- | --- | --- |
| Cost | $0, no card | $0 within the free allowance, **card required for verification** | ~$7/month |
| Data survives a restart? | **No** — resets every time the service sleeps and wakes, or redeploys | **Yes** — real persistent volume | **Yes** — persistent disk |
| Sleeps when idle? | Yes, after ~15 min (then ~30–60s cold start on the next request) | No | No |
| Demo hotels/events reappear after a reset? | Yes, automatically (seeding reruns whenever the store is empty) | N/A — nothing resets | N/A |
| Good for | A shareable demo link where losing test signups doesn't matter | A backend real users can actually use | Same as Fly, if you'd rather stay on Render |

Both configs are already in the repo — [`backend/render.yaml`](backend/render.yaml) and
[`fly.toml`](fly.toml) at the repo root — so either is a few commands away.

### Option A — Render, free (no card, data resets on restart)

1. Push this branch to GitHub.
2. Render dashboard → **New → Blueprint** → pick the repo. It reads `backend/render.yaml`:
   Docker service on the Free plan, health check on `/api/v1/health`, one instance, **no disk**.
3. Fill the secrets it asks for: `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`,
   `DEMO_HOTEL_ADMIN_EMAIL`, `DEMO_HOTEL_ADMIN_PASSWORD`. `AUTH_JWT_SECRET` is generated for you.
4. Deploy. You get `https://<name>.onrender.com`.

```bash
curl https://<name>.onrender.com/api/v1/health     # {"status":"ok",...}
curl https://<name>.onrender.com/api/v1/hotels     # the seeded demo hotels
```

Render tried to charge you here before because `render.yaml` used to request a paid disk —
Render will not attach a persistent disk to a Free service under any circumstances, paid or not,
without prompting for a card. It's fixed now: the Free plan has no disk block at all, so no
payment method is needed. The tradeoff is real, though — **any account, hotel, or booking a
visitor creates is gone the next time the service sleeps and wakes** (idle ~15 min triggers
this) or you redeploy. The demo hotels/events always come back because seeding reruns whenever
the store is empty; nothing else does. If you outgrow that, uncomment the `disk:` block in
`render.yaml` and switch `plan: free` to `plan: starter` — that's option C below in disguise.

### Option B — Fly.io, free allowance (real persistence, card required)

Fly's free monthly allowance includes a small persistent volume, so unlike Render's free plan,
real data actually survives. Fly does require a card on file to verify you're not a bot; an app
this size should stay within the free allowance and not be charged.

```bash
fly auth login              # one-time, free account
cd backend
fly launch --dockerfile Dockerfile --no-deploy --copy-config --name ethioxplore-api
fly volumes create ethioxplore_data --size 1 --app ethioxplore-api
fly secrets set --app ethioxplore-api \
  AUTH_JWT_SECRET=$(openssl rand -hex 32) \
  SUPER_ADMIN_EMAIL=you@example.com SUPER_ADMIN_PASSWORD='StrongPass123' \
  DEMO_HOTEL_ADMIN_EMAIL=hotels@example.com DEMO_HOTEL_ADMIN_PASSWORD='HotelAdmin123'
fly deploy --app ethioxplore-api
```

`fly launch --copy-config` picks up the `fly.toml` already in this repo (build target, the
`/data` mount, the health check) instead of generating a new one — say no if it asks to
overwrite it. Full details and every setting are commented in `fly.toml` itself.

```bash
curl https://ethioxplore-api.fly.dev/api/v1/health
```

### Option C — Render Starter, or any Docker host, with real persistence ($ required)

Same `render.yaml`, minus the free-plan tradeoff: uncomment the `disk:` block near the top and
change `plan: free` to `plan: starter` (~$7/month), then deploy as in Option A. No sleep, no
cold starts, no data loss on restart.

### Option D — Any VPS with Docker

```bash
docker build -t ethioxplore-api ./backend
docker run -d --name ethioxplore-api --restart unless-stopped \
  -p 3000:3000 -v /srv/ethioxplore:/data \
  -e NODE_ENV=production \
  -e AUTH_JWT_SECRET=$(openssl rand -hex 32) \
  -e SUPER_ADMIN_EMAIL=you@example.com -e SUPER_ADMIN_PASSWORD='StrongPass123' \
  ethioxplore-api
```

Put Caddy in front for automatic TLS:

```
api.yourdomain.com {
  reverse_proxy localhost:3000
}
```

### Option E — Just for a demo today

Run it locally and tunnel it:

```bash
cd backend && npm run dev
ngrok http 3000        # → https://xxxx.ngrok-free.app
```

Use `https://xxxx.ngrok-free.app/api/v1` as the API URL. No hosting decisions needed.

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `AUTH_JWT_SECRET` | **yes in production** | The server refuses to start without it. Use 32+ random bytes. |
| `NODE_ENV` | yes | `production` |
| `PORT` | no | Injected by the platform; defaults to 3000. |
| `AUTH_DATA_FILE`, `TRIP_DATA_FILE`, `HOTEL_DATA_FILE`, `BOOKING_DATA_FILE`, `EVENT_DATA_FILE` | no | Default to `/data/*.json` in the Docker image. Point them at the mounted disk. |
| `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` | recommended | Seeds the super-admin on first use. Must be set together. |
| `SEED_DEMO_HOTELS` | no | `true` (default) writes 5 demo hotels and 5 events on first start. Set `false` for a clean production database. |
| `DEMO_HOTEL_ADMIN_*` | no | The account that owns the seeded demo data, so you can sign in and manage it. |

### After deploying

```bash
# create a real partner account (hotels + events) with the super admin token
TOKEN=$(curl -s -X POST https://YOUR-API/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"StrongPass123"}' | jq -r .accessToken)

curl -X POST https://YOUR-API/api/v1/auth/staff \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Skylight Group","email":"partner@example.com","password":"PartnerPass123","role":"admin"}'
```

---

## Part 2 — The Android app

### One-time setup

```bash
cd frontend
npm install
npm i -g eas-cli          # or use npx eas-cli everywhere below
eas login                 # free Expo account
eas init                  # links this project to your Expo account
```

`app.json` already carries the app identity (`EthioXplore`, package `com.ethioxplore.app`,
splash screen, icons). `eas.json` carries the build profiles.

### Point the app at your API

In [`frontend/eas.json`](frontend/eas.json), replace `REPLACE-WITH-YOUR-API-HOST` in the
`preview` and `production` profiles:

```json
"preview": {
  "distribution": "internal",
  "android": { "buildType": "apk" },
  "env": { "EXPO_PUBLIC_API_URL": "https://your-api.onrender.com/api/v1" }
}
```

**This is baked in at build time.** Change the API address and you rebuild — it is not read at
runtime.

### Build the APK

```bash
eas build -p android --profile preview
```

The build runs on Expo's servers (the free tier queues, and takes ~10–20 minutes). When it
finishes you get a download link and a QR code. Open the link on the phone, allow "install from
unknown sources" once, and it installs like any other app — icon, splash screen, no Expo Go.

Other useful builds:

```bash
eas build -p android --profile production   # .aab for the Play Store
eas build -p android --profile development  # dev client, for hot reload on a device
eas build -p ios --profile preview          # needs an Apple Developer account
```

### Building locally instead

Needs JDK 17 and the Android SDK installed:

```bash
cd frontend
npx expo prebuild -p android
cd android && ./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

### Installing on a phone

```bash
adb install -r app-release.apk        # cable
```

…or upload the APK somewhere and open the link on the phone.

### Updating the app later

Any change to native dependencies (a new Expo module, three.js, gesture handler) needs a new
build. Pure JavaScript changes can ship over the air:

```bash
eas update --branch preview --message "Copy tweaks"
```

---

## Checks before a demo

1. `curl https://YOUR-API/api/v1/health` → `{"status":"ok"}`
2. `curl https://YOUR-API/api/v1/hotels` → hotels come back
3. In the app: sign up → Hotels → pick a hotel → Select → **Yes** → confirmation with a booking
   reference → Profile → Tickets & Bookings shows the stay.
4. Sign in as the partner account → hotel dashboard shows that booking under its hotel.
5. Events → book tickets → they appear under Tickets & Bookings.
6. Home → AI Planner → create a plan → Save to My Trips → it is in My Trips.
7. Home → 3D/XR → first card → the model loads and rotates.

## Troubleshooting

| Symptom | Cause |
| --- | --- |
| Every screen says "Cannot reach the server" | `EXPO_PUBLIC_API_URL` is wrong, or the API is asleep/down. Check `/api/v1/health` in a browser. |
| Works in the browser, fails in the APK | The API is `http://`. Android blocks cleartext — deploy with HTTPS, or add `"usesCleartextTraffic": true` under `expo.android` for testing only. |
| Bookings and accounts vanish after a redeploy | No persistent disk mounted at `/data`, or the `*_DATA_FILE` variables are not pointing at it. |
| Two users can book the same last room | More than one instance is running. Scale back to one. |
| `Unable to resolve module …glb` | `metro.config.js` is missing from the build context — it registers 3D model extensions. |
| Login always fails after a redeploy | `AUTH_JWT_SECRET` changed, so old tokens are invalid. Sign in again; keep the secret stable. |

## Known limits of this build

- Payment is simulated: bookings record `Chapa (****5678)`, no gateway is called.
- No confirmation emails are sent, though the confirmation screen says so.
- Storage is JSON files, not Postgres — fine for a demo, not for scale.
