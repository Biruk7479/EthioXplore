# Backend - EthioXplore API

Node.js + Express server for the EthioXplore travel app.

## Tech Stack

- **Runtime:** Node.js 18.x
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **Testing:** Jest
- **Code Quality:** ESLint, Prettier

## Setup

### Install Dependencies

```bash
cd backend
npm install
```

### Environment Variables

Create `.env` file:

```
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/ethioxplore
AUTH_JWT_SECRET=replace-with-a-long-random-secret
AUTH_ACCESS_TOKEN_TTL_SECONDS=3600
AUTH_DATA_FILE=./data/users.json
TRIP_DATA_FILE=./data/trips.json
HOTEL_DATA_FILE=./data/hotels.json
BOOKING_DATA_FILE=./data/bookings.json
SUPER_ADMIN_NAME=EthioXplore Root
SUPER_ADMIN_EMAIL=superadmin@ethioxplore.local
SUPER_ADMIN_PASSWORD=ChangeMe123
SEED_DEMO_HOTELS=true
DEMO_HOTEL_ADMIN_NAME=Skylight Group
DEMO_HOTEL_ADMIN_EMAIL=hotels@ethioxplore.local
DEMO_HOTEL_ADMIN_PASSWORD=HotelAdmin123
```

`DATABASE_URL` is not used yet. Users, trips, hotels and bookings currently persist to the JSON
files above, so `backend/data/` is gitignored.

On first start, when the hotel store is empty, the server writes five demo hotels owned by the
demo hotel admin account above. Sign in with it to see the admin side with data already in it,
or set `SEED_DEMO_HOTELS=false` to start with nothing.

### Run Development Server

```bash
npm run dev
```

### Run Tests

```bash
npm test
```

### Run Linting

```bash
npm run lint
npm run format
```

## Project Structure

```
backend/
├── src/
│   ├── routes/         # API routes
│   ├── controllers/    # Request handlers
│   ├── services/       # Business logic
│   ├── models/         # Database models
│   ├── middleware/     # Express middleware
│   └── index.ts        # Entry point
├── tests/              # Test files
├── package.json
└── tsconfig.json
```

## API Endpoints

- `POST /auth/signup` - User registration
- `POST /auth/register` - Alias for user registration
- `POST /auth/login` - User login
- `GET /auth/me` - Return the currently authenticated user
- `POST /auth/staff` - Create `admin` or `super_admin` users (super-admin only)
- `GET /guides` - Get travel guides

All paths below are prefixed with `/api/v1`.

### Trip planning

| Method   | Path                                            | Auth | Purpose                                            |
| -------- | ----------------------------------------------- | ---- | -------------------------------------------------- |
| `POST`   | `/ai/plan-trip`                                 | yes  | Generate an itinerary from preferences (not saved) |
| `POST`   | `/trips/plan`                                   | yes  | Same handler, under the trips resource             |
| `GET`    | `/trips/recommendations`                        | no   | Curated trips for the discovery feed               |
| `GET`    | `/trips`                                        | yes  | Trips grouped into `active`, `saved` and `past`    |
| `POST`   | `/trips`                                        | yes  | Save a trip                                        |
| `GET`    | `/trips/:id`                                    | yes  | Read one trip                                      |
| `PUT`    | `/trips/:id`                                    | yes  | Rename, set a start date, or change status         |
| `DELETE` | `/trips/:id`                                    | yes  | Delete a trip                                      |
| `POST`   | `/trips/:id/start`                              | yes  | Enter live mode                                    |
| `POST`   | `/trips/:id/complete`                           | yes  | Finish a running trip                              |
| `GET`    | `/trips/:id/timeline`                           | yes  | Live timeline with per-activity progress           |
| `POST`   | `/trips/:id/activities/:activityId/check-in`    | yes  | Mark an activity as visited                        |

`POST /trips` accepts three shapes: `{ recommendationId }` to save a curated trip,
`{ itinerary }` to save a plan the client already holds, or the same preference fields as
`/trips/plan` to generate and save in one call.

Planning preferences: `duration` (1-30 days, required), `budget` (USD, required), `interests[]`,
`destinations[]`, `pace` (`relaxed` | `balanced` | `packed`), `travelers`, `startDate`
(`YYYY-MM-DD`).

### Hotels and rooms

| Method   | Path                            | Auth  | Purpose                                                  |
| -------- | ------------------------------- | ----- | -------------------------------------------------------- |
| `GET`    | `/hotels`                       | no    | Search published hotels that have a bookable room         |
| `GET`    | `/hotels/:id`                   | no    | One hotel with its rooms and availability                 |
| `GET`    | `/hotels/:id/rooms`             | no    | Rooms only, for the room selection screen                 |
| `GET`    | `/hotels/mine`                  | admin | Hotels the signed-in admin owns, drafts included          |
| `POST`   | `/hotels`                       | admin | Create a hotel, owned by the caller                       |
| `GET`    | `/hotels/:id/manage`            | owner | Owner's view of one hotel, including rooms that are off sale |
| `PATCH`  | `/hotels/:id`                   | owner | Edit a hotel                                              |
| `DELETE` | `/hotels/:id`                   | owner | Delete a hotel with no confirmed bookings                 |
| `POST`   | `/hotels/:id/rooms`             | owner | Add a room type                                           |
| `PATCH`  | `/hotels/:id/rooms/:roomId`     | owner | Edit a room type                                          |
| `DELETE` | `/hotels/:id/rooms/:roomId`     | owner | Delete a room type with no upcoming bookings              |
| `GET`    | `/hotels/:id/bookings`          | owner | Bookings made against that hotel                          |

Search accepts `city`, `search`, `maxPrice`, `minRating`, `sort` (`price` | `rating` | `name`)
and the stay itself: `checkIn`, `checkOut` (`YYYY-MM-DD`) and `guests`. When a stay is given,
availability is worked out for those dates and rooms that are already taken are marked
unavailable.

"owner" above means the admin that created the hotel; a `super_admin` may act on any hotel.

### Bookings

| Method | Path                    | Auth  | Purpose                                             |
| ------ | ----------------------- | ----- | --------------------------------------------------- |
| `POST` | `/bookings`             | yes   | Book a room for a date range                        |
| `GET`  | `/bookings`             | yes   | The traveller's own bookings, newest first          |
| `GET`  | `/bookings/owned`       | admin | Every booking across the hotels the admin owns      |
| `GET`  | `/bookings/:id`         | yes   | One booking, for its traveller or the hotel's owner |
| `POST` | `/bookings/:id/cancel`  | yes   | Cancel a confirmed booking and free the room        |

`POST /bookings` takes `hotelId`, `roomId`, `checkIn`, `checkOut`, `guests`, and optionally
`rooms` (default 1) and `paymentMethod`. The response carries the whole booking, including the
`EX-######` reference shown on the confirmation screen and the price for the stay.

Availability is counted per room type: a room with `quantity: 4` can hold four overlapping
bookings and rejects the fifth with `409`. The check and the write happen under one lock, so two
travellers cannot both take the last room. A checkout day is not a clash — a room freed on the
16th can be booked from the 16th.

### Catalogue

- `GET /destinations` - Destinations the planner can route to, with access and advisory data
- `GET /destinations/:id` - One destination and its points of interest
- `GET /pois` - Points of interest, filterable by `destination`, `category`, `interest`, `search`
- `GET /pois/:id` - One point of interest with its destination

## Trip planning notes

The planner is a deterministic rule-based engine behind the `ItineraryEngine` interface in
`src/services/itinerary-planner.service.ts`. The architecture document plans for a fine-tuned
model here; swapping one in means implementing that interface and passing it to `TripService`.
Nothing else has to change, because every plan is run through `sanitizeItinerary` before a
traveller or the database sees it. That validator rebuilds the itinerary from checked
primitives, drops unknown fields, and recomputes every derived total, so neither a bad model
response nor a tampered client payload can reach storage.

Planning decisions worth knowing about:

- Every route is anchored in Addis Ababa, because that is where international flights land.
- Destinations that cannot fit the stated duration are dropped with a note explaining why,
  rather than being squeezed in.
- Destinations carrying a travel advisory (Tigray, Danakil, Omo) are never chosen
  automatically. They are planned only when named, and the advisory is always attached.
- Costs are per traveller and clearly labelled as planning estimates. A plan that exceeds the
  stated budget is still returned, with the overrun and a concrete way to close it.

## Authentication Notes

- Public signup always creates a `user` role account.
- Privileged accounts are created through `POST /api/v1/auth/staff` with a super-admin bearer token.
- If `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` are set, the backend seeds that super-admin account automatically the first time auth is used.
- Passwords are hashed with Node.js `scrypt`, and access tokens are HMAC-signed bearer tokens.
- Hotels belong to the `admin` account that created them. That account, and a `super_admin`, are
  the only ones who can edit the hotel, its rooms, or read its bookings.

See API documentation in `/docs/api.md` (when available).

## CI/CD

Workflows run automatically on PR/push:

- ✅ Unit tests
- ✅ Linting & type checks
- ✅ Code coverage

## Team

- **Backend Lead:** Biruk
- **Database Setup:** Nikodimos
- **Deployment:** Sosina

## Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "feat: your message"`
3. Push: `git push origin feature/your-feature`
4. Open Pull Request for review
