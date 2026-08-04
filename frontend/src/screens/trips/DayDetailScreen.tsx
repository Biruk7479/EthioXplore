import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useTrips } from '../../context/TripsContext';

export default function DayDetailScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { trips, aiPlan, markActivityDone } = useTrips();

  const tripId = route?.params?.tripId;
  const dayIndex = route?.params?.dayIndex ?? 0;
  // A generated plan is not in `trips` until it is saved, so fall back to it by id.
  const trip =
    trips.find((t) => t.id === tripId) || (aiPlan?.id === tripId ? aiPlan : trips[0]);
  const day = trip?.itinerary[dayIndex];

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  if (!trip || !day) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={{ color: textColor, textAlign: 'center', marginTop: 100 }}>Day not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerDate, { color: textColor }]}>{day.date}, 2026</Text>
          <Text style={[styles.headerLabel, { color: subText }]}>{day.label}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text style={[styles.section, { color: textColor }]}>What to Expect</Text>
        <Text style={[styles.body, { color: subText }]}>
          {day.whatToExpect || 'Details coming soon.'}
        </Text>

        <Text style={[styles.section, { color: textColor }]}>To Do</Text>
        {(day.toDo || []).map((item, i) => (
          <View key={i} style={styles.todoRow}>
            <Icon name="checkbox-outline" size={18} color="#0A3D2B" />
            <Text style={[styles.body, { color: subText, flex: 1 }]}>{item}</Text>
          </View>
        ))}

        <Text style={[styles.section, { color: textColor }]}>Useful Info</Text>
        <Text style={[styles.body, { color: subText }]}>
          {day.usefulInfo || '—'}
        </Text>

        <Text style={[styles.section, { color: textColor }]}>Location</Text>
        <Text style={[styles.body, { color: subText }]}>{day.location || '—'}</Text>

        {day.nextItem && (
          <View style={[styles.nextCard, { backgroundColor: cardBg }]}>
            <Text style={[styles.nextLabel, { color: subText }]}>Next</Text>
            <Text style={[styles.nextTitle, { color: textColor }]}>
              {day.nextItem.title}
            </Text>
            <Text style={styles.nextTime}>{day.nextItem.time}</Text>
          </View>
        )}

        {/* Activities checklist */}
        <Text style={[styles.section, { color: textColor }]}>Activities</Text>
        {day.activities.map((act) => (
          <TouchableOpacity
            key={act.id}
            style={[styles.actRow, { backgroundColor: cardBg }]}
            onPress={() => markActivityDone(trip.id, dayIndex, act.id)}
          >
            <Icon
              name={act.done ? 'checkmark-circle' : 'ellipse-outline'}
              size={22}
              color={act.done ? '#0A3D2B' : '#999'}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actTitle, { color: textColor }]}>
                {act.time} · {act.title}
              </Text>
              {act.subtitle ? (
                <Text style={[styles.actSub, { color: subText }]}>{act.subtitle}</Text>
              ) : null}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: bg }]}>
        <TouchableOpacity
          style={styles.completeBtn}
          onPress={() =>
            Alert.alert('Marked complete', 'This day has been marked as completed.')
          }
        >
          <Text style={styles.completeBtnText}>Mark as completed</Text>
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
  headerDate: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  headerLabel: { fontSize: 12, textAlign: 'center' },
  section: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 21 },
  todoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  nextCard: {
    marginTop: 20,
    borderRadius: 14,
    padding: 16,
  },
  nextLabel: { fontSize: 12, marginBottom: 4 },
  nextTitle: { fontSize: 16, fontWeight: '700' },
  nextTime: { fontSize: 14, fontWeight: '700', color: '#D9A32A', marginTop: 4 },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  actTitle: { fontSize: 14, fontWeight: '600' },
  actSub: { fontSize: 12, marginTop: 2 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  completeBtn: {
    backgroundColor: '#D9A32A',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  completeBtnText: { color: '#000', fontSize: 16, fontWeight: '700' },
});