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
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useTrips } from '../../context/TripsContext';
import { apiErrorMessage } from '../../services/api';

export default function AITripResultScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { aiPlan, saveAIPlan } = useTrips();
  const [selectedDay, setSelectedDay] = useState(0);
  const [saving, setSaving] = useState(false);

  // Generated plans only live in memory until they are saved, which is what puts them in My Trips.
  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveAIPlan();
      Alert.alert('Saved', 'This plan is now in My Trips.');
      if (saved) {
        navigation.navigate('TripItinerary', { tripId: saved.id });
      }
    } catch (err) {
      Alert.alert('Could not save', apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  if (!aiPlan) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={{ color: textColor, textAlign: 'center', marginTop: 100 }}>
          No AI plan yet. Create one first.
        </Text>
      </View>
    );
  }

  const day = aiPlan.itinerary[selectedDay];
  const cityCount = new Set(aiPlan.itinerary.map((entry) => entry.location).filter(Boolean)).size;
  const activityCount = aiPlan.itinerary.reduce((total, entry) => total + entry.activities.length, 0);

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'MyTrips' })}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Your AI Trip Plan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Image source={{ uri: aiPlan.image }} style={styles.hero} />
        <View style={styles.body}>
          <Text style={[styles.title, { color: textColor }]}>{aiPlan.title}</Text>
          <Text style={[styles.sub, { color: subText }]}>{aiPlan.subtitle}</Text>

          <View style={styles.statsRow}>
            <View style={[styles.stat, { backgroundColor: cardBg }]}>
              <Text style={styles.statValue}>{cityCount}</Text>
              <Text style={[styles.statLabel, { color: subText }]}>Cities</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: cardBg }]}>
              <Text style={styles.statValue}>{activityCount}</Text>
              <Text style={[styles.statLabel, { color: subText }]}>Activities</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: cardBg }]}>
              <Text style={styles.statValue}>
                {(aiPlan.totalCost || 0).toLocaleString()}
              </Text>
              <Text style={[styles.statLabel, { color: subText }]}>ETB Est.</Text>
            </View>
          </View>

          <Text style={[styles.section, { color: textColor }]}>Trip Highlights</Text>
          {['Explore Lalibela Rock Churches', 'Experience Local Coffee Culture'].map((h) => (
            <View key={h} style={styles.highlightRow}>
              <Icon name="checkmark-circle" size={18} color="#0A3D2B" />
              <Text style={[styles.highlightText, { color: textColor }]}>{h}</Text>
            </View>
          ))}

          {/* Day tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dayTabs}
          >
            {aiPlan.itinerary.map((d, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.dayTab, selectedDay === i && styles.dayTabActive]}
                onPress={() => setSelectedDay(i)}
              >
                <Text
                  style={[
                    styles.dayTabText,
                    selectedDay === i && styles.dayTabTextActive,
                  ]}
                >
                  {d.date}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.dayLabel, { color: subText }]}>{day?.label}</Text>

          {day?.activities.map((act) => (
            <View key={act.id} style={[styles.actCard, { backgroundColor: cardBg }]}>
              <Text style={[styles.actTitle, { color: textColor }]}>{act.title}</Text>
              {act.subtitle ? (
                <Text style={[styles.actSub, { color: subText }]}>{act.subtitle}</Text>
              ) : null}
            </View>
          ))}

          {aiPlan.isSaved ? null : (
            <TouchableOpacity style={styles.fullBtn} onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.fullBtnText}>Save to My Trips</Text>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.fullBtn, aiPlan.isSaved ? null : styles.secondaryBtn]}
            onPress={() =>
              navigation.navigate('TripItinerary', {
                tripId: aiPlan.id,
                fromAI: true,
              })
            }
          >
            <Text style={[styles.fullBtnText, aiPlan.isSaved ? null : styles.secondaryBtnText]}>
              View Full Itinerary
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  hero: { width: '100%', height: 180 },
  body: { padding: 20 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  sub: { fontSize: 13, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  stat: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '800', color: '#0A3D2B' },
  statLabel: { fontSize: 11, marginTop: 2 },
  section: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  highlightText: { fontSize: 14 },
  dayTabs: { marginTop: 20, marginBottom: 12, gap: 8 },
  dayTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
    marginRight: 8,
  },
  dayTabActive: { backgroundColor: '#0A3D2B' },
  dayTabText: { fontSize: 13, fontWeight: '600', color: '#555' },
  dayTabTextActive: { color: '#fff' },
  dayLabel: { fontSize: 13, marginBottom: 12 },
  actCard: { borderRadius: 12, padding: 14, marginBottom: 10 },
  actTitle: { fontSize: 15, fontWeight: '700' },
  actSub: { fontSize: 12, marginTop: 4 },
  fullBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 16,
  },
  secondaryBtn: { backgroundColor: '#E8E4DA' },
  secondaryBtnText: { color: '#0A3D2B' },
  fullBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});