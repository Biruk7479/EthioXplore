# Deploying EthioXplore

Two halves: the API goes on a server, then the mobile app is built with that server's address
baked in. Do them in that order — the app cannot be built correctly until the API has a URL.

---

## Part 1 — The API

### What the API needs

| Requirement | Why |
| --- | --- |
| Node 20 (or the Docker image here) | The build targets Node 18+ |
| A persistent disk | Users, trips, hotels, bookings and events are JSON files under `/data`. On a platform with an ephemeral filesystem every redeploy wipes them. |
| One instance only | The file store and the lock that prevents double-booking live in the process. Two instances means two datasets. |
| HTTPS | Android blocks plain HTTP by default, so the app cannot talk to an `http://` API without an extra opt-in. |

### Option A — Render (blueprint included)

1. Push this branch to GitHub.
2. Render dashboard → **New → Blueprint** → pick the repo. It reads [`backend/render.yaml`](backend/render.yaml):
   Docker service, health check on `/api/v1/health`, a 1 GB disk mounted at `/data`, one instance.
3. Fill the secrets it asks for: `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`,
   `DEMO_HOTEL_ADMIN_EMAIL`, `DEMO_HOTEL_ADMIN_PASSWORD`. `AUTH_JWT_SECRET` is generated for you.
4. Deploy. You get `https://<name>.onrender.com`.

```bash
curl https://<name>.onrender.com/api/v1/health     # {"status":"ok",...}
curl https://<name>.onrender.com/api/v1/hotels     # the seeded demo hotels
```

> Render's free tier sleeps after inactivity — the first request after a nap takes ~30s. For a
> live demo, use the paid Starter plan or hit the URL a minute before you present.

### Option B — Fly.io

```bash
cd backend
fly launch --dockerfile Dockerfile --no-deploy
fly volumes create ethioxplore_data --size 1
# in fly.toml:  [mounts]  source = "ethioxplore_data"  destination = "/data"
fly secrets set AUTH_JWT_SECRET=$(openssl rand -hex 32) \
  SUPER_ADMIN_EMAIL=you@example.com SUPER_ADMIN_PASSWORD='StrongPass123' \
  DEMO_HOTEL_ADMIN_EMAIL=hotels@example.com DEMO_HOTEL_ADMIN_PASSWORD='HotelAdmin123'
fly deploy
```

### Option C — Any VPS with Docker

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

### Option D — Just for a demo today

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
