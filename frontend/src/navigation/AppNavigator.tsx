import React from 'react';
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

// Itinerary (trip planning) flow
import WelcomeScreen from '../screens/itinerary/WelcomeScreen';
import PreferencesScreen from '../screens/itinerary/PreferencesScreen';
import LoadingScreen from '../screens/itinerary/LoadingScreen';
import TripSummaryScreen from '../screens/itinerary/TripSummaryScreen';
import ItineraryScreen from '../screens/itinerary/ItineraryScreen';
import ChatScreen from '../screens/itinerary/ChatScreen';
import MapScreen from '../screens/itinerary/MapScreen';

import { Itinerary, PlanPreferences } from '../services/types';

/**
 * Every route in the app and the params it carries. The itinerary screens are typed against
 * this, so the plan generated on the Loading screen is passed forward with full type safety.
 */
export type RootStackParamList = {
  Landing: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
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
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Landing" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Landing" component={LandingScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />

        {/* Auth */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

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
      </Stack.Navigator>
    </NavigationContainer>
  );
}
