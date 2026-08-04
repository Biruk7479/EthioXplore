import React, { useState } from 'react';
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
import { useTrips } from '../../context/TripsContext';

export default function TripItineraryScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { trips, aiPlan } = useTrips();
  const trip =
  route?.params?.fromAI && aiPlan
    ? aiPlan
    : trips.find((t) => t.id === route?.params?.tripId) || trips[0];
  const [selectedDay, setSelectedDay] = useState(0);

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  if (!trip) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={{ color: textColor, textAlign: 'center', marginTop: 100 }}>No trip found</Text>
      </View>
    );
  }

  const day = trip.itinerary[selectedDay];

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Trip Itinerary</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Day chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dayChips}
      >
        {trip.itinerary.map((d, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.dayChip, selectedDay === i && styles.dayChipActive]}
            onPress={() => setSelectedDay(i)}
          >
            <Text style={[styles.dayChipText, selectedDay === i && styles.dayChipTextActive]}>
              {d.date}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {day?.activities.map((act, index) => (
          <View key={act.id} style={styles.timelineRow}>
            <View style={styles.timeCol}>
              <Text style={[styles.time, { color: textColor }]}>{act.time}</Text>
              {index < day.activities.length - 1 && <View style={styles.line} />}
            </View>
            <View style={[styles.activityCard, { backgroundColor: cardBg }]}>
              <Text style={[styles.actTitle, { color: textColor }]}>{act.title}</Text>
              {act.subtitle ? (
                <Text style={[styles.actSub, { color: subText }]}>{act.subtitle}</Text>
              ) : null}
            </View>
          </View>
        ))}

        {/* Summary */}
        <View style={[styles.summary, { backgroundColor: cardBg }]}>
          <View>
            <Text style={[styles.summaryLabel, { color: subText }]}>Day cost</Text>
            <Text style={styles.summaryValue}>
              ETB {trip.totalCost?.toLocaleString() || '—'}
            </Text>
          </View>
          <View>
            <Text style={[styles.summaryLabel, { color: subText }]}>Total Travel Time</Text>
            <Text style={styles.summaryValue}>{trip.totalTime || '—'}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: bg }]}>
        <TouchableOpacity
          style={styles.detailBtn}
          onPress={() =>
            navigation.navigate('DayDetail', {
              tripId: trip.id,
              dayIndex: selectedDay,
            })
          }
        >
          <Text style={styles.detailBtnText}>View Day Details</Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  dayChips: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  dayChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
    marginRight: 8,
  },
  dayChipActive: { backgroundColor: '#0A3D2B' },
  dayChipText: { fontSize: 13, fontWeight: '600', color: '#555' },
  dayChipTextActive: { color: '#fff' },
  timelineRow: { flexDirection: 'row', marginBottom: 8 },
  timeCol: { width: 55, alignItems: 'center' },
  time: { fontSize: 13, fontWeight: '700' },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#0A3D2B',
    marginTop: 4,
    minHeight: 30,
  },
  activityCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    marginLeft: 8,
    marginBottom: 8,
  },
  actTitle: { fontSize: 15, fontWeight: '700' },
  actSub: { fontSize: 12, marginTop: 4 },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    marginTop: 16,
  },
  summaryLabel: { fontSize: 12, marginBottom: 4 },
  summaryValue: { fontSize: 16, fontWeight: '800', color: '#0A3D2B' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  detailBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  detailBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});