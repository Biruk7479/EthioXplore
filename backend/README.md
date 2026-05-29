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
- `POST /auth/login` - User login
- `GET /pois` - Get points of interest
- `GET /guides` - Get travel guides
- `POST /bookings` - Create booking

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
