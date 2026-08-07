import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useTrips } from '../../context/TripsContext';

export default function AITripIntroScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { aiPlan } = useTrips();

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Icon name="close" size={26} color={textColor} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon name="sparkles" size={36} color="#D9A32A" />
        </View>
        <Text style={styles.brand}>EthioXplore AI</Text>
        <Text style={[styles.title, { color: textColor }]}>
          Plan your Perfect{'\n'}Ethiopian adventure
        </Text>
        <Text style={[styles.sub, { color: subText }]}>
          Our AI creates a personalized itinerary just for you in seconds
        </Text>

        <View style={styles.features}>
          {[
            { icon: 'map-outline', title: 'Personalized Itinerary', sub: 'Tailored to your interests' },
            { icon: 'compass-outline', title: 'Local Experiences', sub: 'Discover hidden gems' },
            { icon: 'bulb-outline', title: 'Smart Recommendation', sub: 'Best routes, timing tips' },
          ].map((f) => (
            <View key={f.title} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Icon name={f.icon as any} size={20} color="#0A3D2B" />
              </View>
              <View>
                <Text style={[styles.featureTitle, { color: textColor }]}>{f.title}</Text>
                <Text style={[styles.featureSub, { color: subText }]}>{f.sub}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('TripPreferences')}
        >
          <Text style={styles.primaryBtnText}>Create New AI Plan</Text>
        </TouchableOpacity>
        {aiPlan && (
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate('AITripResult')}
          >
            <Text style={styles.secondaryBtnText}>View My AI Plan</Text>
          </TouchableOpacity>
        )}

        {/* The original step-by-step planner, kept reachable alongside the quick flow. */}
        <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('Welcome')}>
          <Text style={styles.linkText}>Use the guided planner instead</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  linkBtn: { alignItems: 'center', paddingVertical: 14 },
  linkText: { color: '#D9A32A', fontSize: 14, fontWeight: '600' },
  closeBtn: { position: 'absolute', top: 50, right: 20, zIndex: 10 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 100, alignItems: 'center' },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  brand: { color: '#D9A32A', fontSize: 14, fontWeight: '700', marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', lineHeight: 36 },
  sub: { fontSize: 14, textAlign: 'center', marginTop: 12, lineHeight: 20 },
  features: { width: '100%', marginTop: 36, gap: 16 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTitle: { fontSize: 15, fontWeight: '700' },
  featureSub: { fontSize: 12, marginTop: 2 },
  footer: { padding: 24, gap: 12 },
  primaryBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#0A3D2B', fontSize: 16, fontWeight: '700' },
});