# EthioXplore - Frontend (React Native + Expo)

A beautiful tourism app for discovering Ethiopia.

## Tech Stack
- **Expo** (Managed Workflow)
- **React Native**
- **TypeScript**
- **React Navigation**
- **Zustand** (State Management)
- **Tailwind-like styling**

---

## Folder Structure

```
frontend/
├── src/
│   ├── assets/
│   ├── components/
│   ├── screens/
│   ├── navigation/
│   ├── hooks/
│   ├── constants/
│   └── ...
├── App.tsx
├── app.json
└── package.json

```


---

## How to Run the Project

### 1. Install Dependencies

```bash
cd frontend
npm install
```
### 2. Start the Development Server

```bash 
npx expo start
```

### 3. Run on Device / Emulator

Android: Press a in the terminal
iOS (Mac only): Press i
Web Browser: Press w

### Available Scripts

```
npx expo start              # Start development server
npx expo start --clear      # Start with cache cleared
npx expo run:android        # Build and run on Android
npx expo run:ios            # Build and run on iOS (Mac)
```
### Key Features Implemented

Beautiful Onboarding with Swipe
Dark / Light Mode
Profile Screen
Edit Profile Screen
Settings Screen with toggles

### How to Add New Screens

1. Create file in src/screens/
2. Add to src/navigation/AppNavigator.tsx
3. Import and use <Stack.Screen name="ScreenName" component={YourScreen} />

-----

### Assets
Put your images in src/assets/images/
Example usage:
```tsx
<Image source={require('../../assets/images/your-image.png')} />
```

Made with ❤️ for Ethiopian Tourism
Happy Coding!
