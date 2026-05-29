# Frontend - EthioXplore Mobile App

React Native cross-platform mobile app (iOS/Android) with 3D viewer.

## Tech Stack

- **Framework:** React Native
- **3D Graphics:** Three.js
- **Language:** TypeScript
- **Testing:** Jest
- **Code Quality:** ESLint, Prettier
- **Platforms:** iOS, Android

## Setup

### Install Dependencies
```bash
cd frontend
npm install
```

### Install CocoaPods (iOS only)
```bash
cd ios
pod install
cd ..
```

### Environment Variables
Create `.env` file:
```
REACT_APP_API_URL=http://localhost:3000
REACT_APP_ENV=development
```

### Run on Development

**Android:**
```bash
npm run android
```

**iOS:**
```bash
npm run ios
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
frontend/
├── src/
│   ├── screens/       # App screens
│   ├── components/    # Reusable components
│   ├── navigation/    # Navigation setup
│   ├── services/      # API calls
│   ├── hooks/         # Custom React hooks
│   ├── context/       # Context providers
│   ├── utils/         # Utility functions
│   └── App.tsx        # Entry point
├── assets/
│   ├── images/
│   ├── fonts/
│   └── models/        # GLB 3D models
├── tests/             # Test files
├── package.json
└── tsconfig.json
```

## Key Features

- 🗺️ Interactive map viewer
- 🎨 3D point of interest viewer (Three.js)
- 📱 Cross-platform (iOS/Android)
- 🔐 User authentication
- 📍 Location-based recommendations
- 🎫 Booking system

## Build & Deploy

### Android APK
```bash
npm run build:android
```

### iOS IPA
```bash
npm run build:ios
```

Built apps can be distributed via:
- Google Play Store (Android)
- Apple App Store (iOS)

## CI/CD

Workflows run automatically on PR/push:
- ✅ Unit tests
- ✅ Linting & type checks
- ✅ Mobile app builds

## Team

- **Frontend Lead:** Hayat
- **3D Integration:** Kena
- **UI/UX:** Design team

## Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "feat: your message"`
3. Push: `git push origin feature/your-feature`
4. Open Pull Request for review

## Troubleshooting

**Build fails on iOS?**
```bash
rm -rf ios/Pods
cd ios && pod install && cd ..
```

**Android emulator issues?**
```bash
npm run android -- --reset-cache
```

**Type errors?**
```bash
npm run typecheck
```
