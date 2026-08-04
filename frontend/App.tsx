import React from 'react';
import { ThemeProvider } from './src/hooks/useTheme';
import { CommunityProvider } from './src/context/CommunityContext';
import { EventsProvider } from './src/context/EventsContext';
import { TripsProvider } from './src/context/TripsContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ThemeProvider>
      <CommunityProvider>
        <EventsProvider>
          <TripsProvider>
            <AppNavigator />
          </TripsProvider>
        </EventsProvider>
      </CommunityProvider>
    </ThemeProvider>
  );
}
