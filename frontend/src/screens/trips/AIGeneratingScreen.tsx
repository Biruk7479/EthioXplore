import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  useColorScheme,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useTrips } from '../../context/TripsContext';
import { apiErrorMessage } from '../../services/api';

export default function AIGeneratingScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { generatePlan } = useTrips();

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  useEffect(() => {
    let active = true;

    // The planner runs on the backend; the steps above are shown while that call is in flight.
    generatePlan({
      destinations: route?.params?.destinations ?? ['Addis Ababa'],
      dateRange: route?.params?.dateRange ?? '',
      who: route?.params?.who ?? 'Couple',
      interests: route?.params?.interests ?? [],
    })
      .then(() => {
        if (active) navigation.replace('AITripResult');
      })
      .catch((err) => {
        if (!active) return;
        Alert.alert('Could not build a plan', apiErrorMessage(err), [
          { text: 'Back', onPress: () => navigation.goBack() },
        ]);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon name="sparkles" size={40} color="#D9A32A" />
        </View>
        <Text style={[styles.title, { color: textColor }]}>EthioXplore AI</Text>
        <Text style={[styles.sub, { color: subText }]}>
          Our AI is analyzing the best options for you
        </Text>

        <View style={styles.steps}>
          {['Analyzing destinations', 'Finding best experiences', 'Optimizing routes', 'Building your itinerary'].map(
            (step, i) => (
              <View key={step} style={styles.stepRow}>
                <Icon name="checkmark-circle" size={20} color="#0A3D2B" />
                <Text style={[styles.stepText, { color: textColor }]}>{step}</Text>
              </View>
            )
          )}
        </View>

        <ActivityIndicator size="large" color="#0A3D2B" style={{ marginTop: 30 }} />
        <Text style={[styles.wait, { color: subText }]}>This may take up to 30 seconds</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  sub: { fontSize: 14, textAlign: 'center', marginBottom: 30 },
  steps: { width: '100%', gap: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepText: { fontSize: 15, fontWeight: '500' },
  wait: { fontSize: 12, marginTop: 16 },
});