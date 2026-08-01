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
Hotel search, room selection and booking against the API
Hotel admin screens for owners to publish hotels and rooms

---

## Talking to the backend

The API base URL comes from `src/services/config.ts`. It defaults to the backend on the same
machine (`http://localhost:3000/api/v1`, or `10.0.2.2` on an Android emulator). On a real device,
point it at your computer's LAN IP:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api/v1 npx expo start
```

Start the backend first (`cd backend && npm run dev`); it seeds demo hotels on first run.

## Signing in

`src/store/session.ts` holds the signed-in account and restores it from the saved token on start.
Where an account lands after sign-in depends on its role:

| Role                   | Lands on                | What they get                                              |
| ---------------------- | ----------------------- | ---------------------------------------------------------- |
| `user`                 | `Main` (bottom tabs)    | Home, Hotels, My Trips, Assistant, Profile                  |
| `admin` / `super_admin`| `AdminHome`             | Their hotels, rooms, and the bookings travellers have made  |

Travellers browse hotels without signing in; they are sent to Login only when they confirm a
booking.

## Hotel booking flow

`HotelList` (search results) → `HotelDetail` (rooms for those dates) → confirm dialog →
`POST /bookings` → `BookingConfirmed` (real reference, payment method and total) →
`MyBookings`, where a stay can also be cancelled.

## Hotel admin flow

`AdminHome` (owned hotels and revenue) → `AdminHotelForm` (add or edit a hotel) →
`AdminRooms` (its room types) → `AdminRoomForm` (price, bed type, guests, how many rooms of that
type exist) — that room count is what availability is counted against. `AdminBookings` lists the
bookings for one hotel or all of them.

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
