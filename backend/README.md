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
SUPER_ADMIN_NAME=EthioXplore Root
SUPER_ADMIN_EMAIL=superadmin@ethioxplore.local
SUPER_ADMIN_PASSWORD=ChangeMe123
```

`DATABASE_URL` is not used yet. Users and trips currently persist to the JSON files above, so
`backend/data/` is gitignored.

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
- `POST /bookings` - Create booking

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
