import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

interface LoadingOverlayProps {
  progress: number;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = React.memo(({ progress }) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <ActivityIndicator size="large" color="#00E5FF" style={styles.indicator} />
        <Text style={styles.titleText}>Loading heritage site...</Text>
        <Text style={styles.progressText}>{progress}%</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 10, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  card: {
    backgroundColor: '#1A1A1A',
    paddingVertical: 32,
    paddingHorizontal: 40,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 24,
  },
  indicator: {
    marginBottom: 20,
  },
  titleText: {
    fontSize: 16,
    fontFamily: 'System',
    fontWeight: '600',
    color: '#E0E0E0',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  progressText: {
    fontSize: 28,
    fontFamily: 'System',
    fontWeight: 'bold',
    color: '#00E5FF',
    textShadowColor: 'rgba(0, 229, 255, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});
