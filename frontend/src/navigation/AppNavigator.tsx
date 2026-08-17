import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LandingScreen from '../screens/LandingScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import HelpSupportScreen from '../screens/profile/HelpSupportScreen';
import MyBookingsScreen from '../screens/profile/MyBookingsScreen';
import MyReviewsScreen from '../screens/profile/MyReviewsScreen';

// Traveller home
import BottomTabNavigator from './BottomTabNavigator';
import HomeScreen from '../screens/home/HomeScreen';
import ExploreScreen from '../screens/explore/ExploreScreen';
import DestinationDetailScreen from '../screens/explore/DestinationDetailScreen';
import XRHubScreen from '../screens/xr/XRHubScreen';
import ThreeDViewerScreen from '../screens/ThreeDViewerScreen/ThreeDViewerScreen';
import AIChatScreen from '../screens/bot/AIChatScreen';

// Community
import CommunityScreen from '../screens/community/CommunityScreen';
import PlaceReviewScreen from '../screens/community/PlaceReviewScreen';
import SavedScreen from '../screens/community/SavedScreen';
import ShareExperienceScreen from '../screens/community/ShareExperienceScreen';

// Events & tickets
import EventsListScreen from '../screens/events/EventsListScreen';
import EventDetailScreen from '../screens/events/EventDetailScreen';
import EventBookingScreen from '../screens/events/EventBookingScreen';
import AddEventScreen from '../screens/events/AddEventScreen';
import OrganizerDashboardScreen from '../screens/events/OrganizerDashboardScreen';

// Trips
import MyTripsScreen from '../screens/trips/MyTripsScreen';
import AITripIntroScreen from '../screens/trips/AITripIntroScreen';
import TripPreferencesScreen from '../screens/trips/TripPreferencesScreen';
import AIGeneratingScreen from '../screens/trips/AIGeneratingScreen';
import AITripResultScreen from '../screens/trips/AITripResultScreen';
import TripItineraryScreen from '../screens/trips/TripItineraryScreen';
import DayDetailScreen from '../screens/trips/DayDetailScreen';
import PackingListScreen from '../screens/trips/PackingListScreen';
import ExpensesScreen from '../screens/trips/ExpensesScreen';
import TripDocumentsScreen from '../screens/trips/TripDocumentsScreen';

// Hotels & booking
import HotelListScreen from '../screens/hotels/HotelListScreen';
import HotelDetailScreen from '../screens/hotels/HotelDetailScreen';
import BookingConfirmedScreen from '../screens/hotels/BookingConfirmedScreen';
import PaymentMethodsScreen from '../screens/payment/PaymentMethodsScreen';

// Hotel admin
import AdminHomeScreen from '../screens/admin/AdminHomeScreen';
import AdminHotelFormScreen from '../screens/admin/AdminHotelFormScreen';
import AdminRoomsScreen from '../screens/admin/AdminRoomsScreen';
import AdminRoomFormScreen from '../screens/admin/AdminRoomFormScreen';
import AdminBookingsScreen from '../screens/admin/AdminBookingsScreen';

// Itinerary (trip planning) flow
import WelcomeScreen from '../screens/itinerary/WelcomeScreen';
import PreferencesScreen from '../screens/itinerary/PreferencesScreen';
import LoadingScreen from '../screens/itinerary/LoadingScreen';
import TripSummaryScreen from '../screens/itinerary/TripSummaryScreen';
import ItineraryScreen from '../screens/itinerary/ItineraryScreen';
import ChatScreen from '../screens/itinerary/ChatScreen';
import MapScreen from '../screens/itinerary/MapScreen';

import { Booking, Itinerary, PlanPreferences, StaySearch } from '../services/types';
import { useSession } from '../store/session';

/**
 * Every route in the app and the params it carries. The itinerary and hotel screens are typed
 * against this, so a generated plan or a stored booking is passed forward with full type safety.
 */
export type RootStackParamList = {
  Landing: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;

  /** Traveller shell: the bottom tabs. */
  Main: undefined;
  Home: undefined;
  Explore: undefined;
  DestinationDetail: { destination?: unknown } | undefined;
  XRHub: undefined;
  /** Three.js viewer. Without a modelUri it loads the bundled heritage model. */
  ThreeDViewer: { modelUri?: string; title?: string } | undefined;
  Bot: undefined;

  Community: undefined;
  PlaceReview: { place?: unknown } | undefined;
  Saved: undefined;
  ShareExperience: undefined;

  EventsList: undefined;
  EventDetail: { eventId: string };
  EventBooking: { eventId: string };
  AddEvent: undefined;
  OrganizerDashboard: undefined;

  MyTrips: undefined;
  AITripIntro: undefined;
  TripPreferences: undefined;
  AIGenerating: {
    destinations?: string[];
    dateRange?: string;
    who?: string;
    interests?: string[];
  };
  AITripResult: undefined;
  TripItinerary: { tripId?: string; fromAI?: boolean } | undefined;
  DayDetail: { tripId?: string; dayIndex: number };
  PackingList: undefined;
  Expenses: undefined;
  TripDocuments: undefined;

  HotelList: { stay?: StaySearch; search?: string } | undefined;
  HotelDetail: { hotelId: string; hotelName?: string; stay: StaySearch };
  BookingConfirmed: { booking: Booking };
  PaymentMethods: { amount?: string; bookingData?: unknown } | undefined;

  AdminHome: undefined;
  AdminHotelForm: { hotelId?: string };
  AdminRooms: { hotelId: string };
  AdminRoomForm: { hotelId: string; roomId?: string };
  AdminBookings: { hotelId?: string };

  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  HelpSupport: undefined;
  MyBookings: undefined;
  MyReviews: undefined;

  Welcome: undefined;
  Preferences: undefined;
  Loading: { preferences: PlanPreferences };
  TripSummary: { itinerary: Itinerary };
  Itinerary: { itinerary: Itinerary };
  Chat: undefined;
  Map: { itinerary?: Itinerary } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const status = useSession((state) => state.status);
  const user = useSession((state) => state.user);
  const restore = useSession((state) => state.restore);

  // A token saved on a previous run means the app can open on the signed-in screens.
  useEffect(() => {
    restore();
  }, [restore]);

  if (status === 'restoring') {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#D9A32A" />
      </View>
    );
  }

  const initialRouteName: keyof RootStackParamList =
    status === 'signedIn' ? (user?.role === 'user' ? 'Main' : 'AdminHome') : 'Landing';

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Landing" component={LandingScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />

        {/* Auth */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

        {/* Traveller home */}
        <Stack.Screen name="Main" component={BottomTabNavigator} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Explore" component={ExploreScreen} />
        <Stack.Screen name="DestinationDetail" component={DestinationDetailScreen} />
        <Stack.Screen name="XRHub" component={XRHubScreen} />
        <Stack.Screen name="ThreeDViewer" component={ThreeDViewerScreen} />
        <Stack.Screen name="Bot" component={AIChatScreen} />

        {/* Community */}
        <Stack.Screen name="Community" component={CommunityScreen} />
        <Stack.Screen name="PlaceReview" component={PlaceReviewScreen} />
        <Stack.Screen name="Saved" component={SavedScreen} />
        <Stack.Screen name="ShareExperience" component={ShareExperienceScreen} />

        {/* Events & tickets */}
        <Stack.Screen name="EventsList" component={EventsListScreen} />
        <Stack.Screen name="EventDetail" component={EventDetailScreen} />
        <Stack.Screen name="EventBooking" component={EventBookingScreen} />
        <Stack.Screen name="AddEvent" component={AddEventScreen} />
        <Stack.Screen name="OrganizerDashboard" component={OrganizerDashboardScreen} />

        {/* Trips */}
        <Stack.Screen name="MyTrips" component={MyTripsScreen} />
        <Stack.Screen name="AITripIntro" component={AITripIntroScreen} />
        <Stack.Screen name="TripPreferences" component={TripPreferencesScreen} />
        <Stack.Screen name="AIGenerating" component={AIGeneratingScreen} />
        <Stack.Screen name="AITripResult" component={AITripResultScreen} />
        <Stack.Screen name="TripItinerary" component={TripItineraryScreen} />
        <Stack.Screen name="DayDetail" component={DayDetailScreen} />
        <Stack.Screen name="PackingList" component={PackingListScreen} />
        <Stack.Screen name="Expenses" component={ExpensesScreen} />
        <Stack.Screen name="TripDocuments" component={TripDocumentsScreen} />

        {/* Hotels & booking */}
        <Stack.Screen name="HotelList" component={HotelListScreen} />
        <Stack.Screen name="HotelDetail" component={HotelDetailScreen} />
        <Stack.Screen name="BookingConfirmed" component={BookingConfirmedScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />

        {/* Hotel admin */}
        <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
        <Stack.Screen name="AdminHotelForm" component={AdminHotelFormScreen} />
        <Stack.Screen name="AdminRooms" component={AdminRoomsScreen} />
        <Stack.Screen name="AdminRoomForm" component={AdminRoomFormScreen} />
        <Stack.Screen name="AdminBookings" component={AdminBookingsScreen} />

        {/* Trip planning */}
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Preferences" component={PreferencesScreen} />
        <Stack.Screen name="Loading" component={LoadingScreen} />
        <Stack.Screen name="TripSummary" component={TripSummaryScreen} />
        <Stack.Screen name="Itinerary" component={ItineraryScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Map" component={MapScreen} />

        {/* Profile */}
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
        <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
        <Stack.Screen name="MyReviews" component={MyReviewsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A3D2B' },
});
