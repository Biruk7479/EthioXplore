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
SUPER_ADMIN_NAME=EthioXplore Root
SUPER_ADMIN_EMAIL=superadmin@ethioxplore.local
SUPER_ADMIN_PASSWORD=ChangeMe123
```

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
- `GET /pois` - Get points of interest
- `GET /guides` - Get travel guides
- `POST /bookings` - Create booking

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
