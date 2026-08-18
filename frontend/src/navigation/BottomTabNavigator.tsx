import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/home/HomeScreen';
import HotelListScreen from '../screens/hotels/HotelListScreen';
import MyTripsScreen from '../screens/trips/MyTripsScreen';
import AIChatScreen from '../screens/bot/AIChatScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { useTheme } from '../hooks/useTheme';

const Tab = createBottomTabNavigator();

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  HotelList: 'bed',
  MyTrips: 'airplane',
  Bot: 'chatbubble-ellipses',
  Profile: 'person',
};

/** The traveller shell. Hotel admins land on AdminHome instead and never see these tabs. */
export default function BottomTabNavigator() {
  const { isDark } = useTheme();

  const barBg = isDark ? '#12241C' : '#FFFFFF';
  const inactiveColor = isDark ? '#7C8B84' : '#999999';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#D9A32A',
        tabBarInactiveTintColor: inactiveColor,
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopWidth: 0,
          elevation: 10,
          backgroundColor: barBg,
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name] ?? 'ellipse'} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      {/* Named after the stack route so `navigate('HotelList')` from Home switches to this tab. */}
      <Tab.Screen name="HotelList" component={HotelListScreen} options={{ title: 'Hotels' }} />
      <Tab.Screen name="MyTrips" component={MyTripsScreen} options={{ title: 'My Trips' }} />
      <Tab.Screen name="Bot" component={AIChatScreen} options={{ title: 'Assistant' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
