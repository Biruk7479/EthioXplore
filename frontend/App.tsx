import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from './src/hooks/useTheme';
import { CommunityProvider } from './src/context/CommunityContext';
import { EventsProvider } from './src/context/EventsContext';
import { TripsProvider } from './src/context/TripsContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  // The 3D viewer's pan and pinch gestures need this root wrapper.
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <CommunityProvider>
          <EventsProvider>
            <TripsProvider>
              <AppNavigator />
            </TripsProvider>
          </EventsProvider>
        </CommunityProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
