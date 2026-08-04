import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useEvents } from '../../context/EventsContext';

export default function OrganizerDashboardScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { organizedEvents: events, getEventBookings } = useEvents();

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const totalBookings = events.reduce((sum, e) => sum + e.booked, 0);
  const totalRevenue = events.reduce((sum, e) => sum + e.booked * e.price, 0);

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Organizer Dashboard</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddEvent')}>
          <Icon name="add-circle" size={28} color="#0A3D2B" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: cardBg }]}>
          <Text style={styles.statValue}>{events.length}</Text>
          <Text style={[styles.statLabel, { color: subText }]}>Events</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: cardBg }]}>
          <Text style={styles.statValue}>{totalBookings}</Text>
          <Text style={[styles.statLabel, { color: subText }]}>Bookings</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: cardBg }]}>
          <Text style={styles.statValue}>
            {(totalRevenue / 1000).toFixed(1)}k
          </Text>
          <Text style={[styles.statLabel, { color: subText }]}>Revenue</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: textColor }]}>Your Events</Text>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}>
        {events.map((event) => {
          const eventBookings = getEventBookings(event.id);
          return (
            <View key={event.id} style={[styles.card, { backgroundColor: cardBg }]}>
              <Text style={[styles.eventTitle, { color: textColor }]}>{event.title}</Text>
              <Text style={[styles.meta, { color: subText }]}>
                {event.date} · {event.location}
              </Text>
              <View style={styles.progressRow}>
                <View style={styles.progressBg}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(100, (event.booked / event.capacity) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.progressText, { color: subText }]}>
                  {event.booked}/{event.capacity}
                </Text>
              </View>
              <Text style={[styles.bookingCount, { color: textColor }]}>
                {eventBookings.length} booking record(s) · ETB{' '}
                {(event.booked * event.price).toLocaleString()}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate('AddEvent')}
      >
        <Icon name="add" size={22} color="#fff" />
        <Text style={styles.addBtnText}>Add New Event</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  statValue: { fontSize: 20, fontWeight: '800', color: '#0A3D2B' },
  statLabel: { fontSize: 12, marginTop: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  eventTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  meta: { fontSize: 12, marginBottom: 10 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  progressBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8E8E8',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0A3D2B',
    borderRadius: 4,
  },
  progressText: { fontSize: 12, minWidth: 40 },
  bookingCount: { fontSize: 13, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0A3D2B',
    margin: 16,
    paddingVertical: 16,
    borderRadius: 30,
  },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});