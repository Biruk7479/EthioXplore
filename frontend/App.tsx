import React from 'react';
import { ThemeProvider } from './src/hooks/useTheme';
import { CommunityProvider } from './src/context/CommunityContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ThemeProvider>
      <CommunityProvider>
        <AppNavigator />
      </CommunityProvider>
    </ThemeProvider>
  );
}
