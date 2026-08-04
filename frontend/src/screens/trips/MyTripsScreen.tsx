import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useTrips } from '../../context/TripsContext';

const menuItems = [
  { title: 'Trip Itinerary', sub: 'View your day-by-day plan', icon: 'map-outline', screen: 'TripItinerary' },
  { title: 'Bookings', sub: 'Hotels, tours, activities', icon: 'ticket-outline', screen: 'MyBookings' },
  { title: 'Trip Documents', sub: 'Tickets, vouchers, e-visas', icon: 'document-text-outline', screen: 'TripDocuments' },
  { title: 'Packing Lists', sub: 'What to pack for your trip', icon: 'checkbox-outline', screen: 'PackingList' },
  { title: 'Expenses', sub: 'Track your spending', icon: 'wallet-outline', screen: 'Expenses' },
];

export default function MyTripsScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { trips } = useTrips();
  const [tab, setTab] = useState<'upcoming' | 'past' | 'saved'>('upcoming');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const filtered = trips.filter((t) => t.status === tab);
  const mainTrip = filtered[0] || trips[0];

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#0A3D2B' : '#0A3D2B' }]}>
        <View style={styles.logoRow}>
          <Text style={styles.logoText}>EthioXplore</Text>
        </View>
        <Text style={styles.pageTitle}>My Trips</Text>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['upcoming', 'past', 'saved'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Trip Card */}
        {mainTrip ? (
          <View style={[styles.tripCard, { backgroundColor: cardBg }]}>
            <Image source={{ uri: mainTrip.image }} style={styles.tripImage} />
            <View style={styles.tripBody}>
              <Text style={[styles.tripTitle, { color: textColor }]}>{mainTrip.title}</Text>
              <Text style={[styles.tripSub, { color: subText }]}>{mainTrip.subtitle}</Text>
              <View style={styles.tripMeta}>
                <View style={styles.daysBadge}>
                  <Text style={styles.daysText}>{mainTrip.days} Days</Text>
                </View>
                <Text style={[styles.dateRange, { color: subText }]}>{mainTrip.dateRange}</Text>
              </View>
            </View>
          </View>
        ) : (
          <Text style={[styles.empty, { color: subText }]}>No {tab} trips yet</Text>
        )}

        {/* Menu */}
        <View style={styles.menu}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={[styles.menuItem, { backgroundColor: cardBg }]}
              onPress={() => {
                if (item.screen === 'TripItinerary' && mainTrip) {
                  navigation.navigate('TripItinerary', { tripId: mainTrip.id });
                } else if (item.screen) {
                  navigation.navigate(item.screen);
                }
              }}
            >
              <View style={styles.menuLeft}>
                <View style={styles.menuIcon}>
                  <Icon name={item.icon as any} size={22} color="#0A3D2B" />
                </View>
                <View>
                  <Text style={[styles.menuTitle, { color: textColor }]}>{item.title}</Text>
                  <Text style={[styles.menuSub, { color: subText }]}>{item.sub}</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Plan with AI */}
        <TouchableOpacity
          style={styles.aiBtn}
          onPress={() => navigation.navigate('AITripIntro')}
        >
          <Icon name="sparkles" size={20} color="#fff" />
          <Text style={styles.aiBtnText}>Plan A Trip With AI</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  logoRow: { marginBottom: 8 },
  logoText: { color: '#D9A32A', fontSize: 14, fontWeight: '700' },
  pageTitle: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 16 },
  tabs: { flexDirection: 'row', gap: 10 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  tabActive: { backgroundColor: '#D9A32A' },
  tabText: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: '#000' },
  tripCard: {
    margin: 16,
    borderRadius: 18,
    overflow: 'hidden',
  },
  tripImage: { width: '100%', height: 160 },
  tripBody: { padding: 14 },
  tripTitle: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  tripSub: { fontSize: 13, marginBottom: 10 },
  tripMeta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  daysBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  daysText: { color: '#0A3D2B', fontSize: 12, fontWeight: '700' },
  dateRange: { fontSize: 12 },
  empty: { textAlign: 'center', marginTop: 30, fontSize: 14 },
  menu: { paddingHorizontal: 16, gap: 10 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: { fontSize: 15, fontWeight: '700' },
  menuSub: { fontSize: 12, marginTop: 2 },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#0A3D2B',
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 30,
  },
  aiBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});