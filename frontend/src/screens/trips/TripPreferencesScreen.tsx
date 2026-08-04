import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';

const destinations = ['Addis Ababa', 'Lalibela', 'Axum', 'Bahir Dar', 'Gondar'];
const travelWith = ['Solo', 'Couple', 'Family'];
const interests = ['Culture', 'Adventure', 'Photography', 'History', 'Nature', 'Food'];

export default function TripPreferencesScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const [selectedDest, setSelectedDest] = useState<string[]>(['Addis Ababa', 'Lalibela']);
  const [dateRange, setDateRange] = useState('May 15 – May 21, 2026');
  const [who, setWho] = useState('Couple');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Culture', 'History']);

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';
  const chipBg = isDark ? '#1A2F25' : '#F5F5F5';

  const toggleDest = (d: string) => {
    setSelectedDest((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const toggleInterest = (i: string) => {
    setSelectedInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Trip Preferences</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text style={[styles.label, { color: textColor }]}>Where are you going?</Text>
        <View style={styles.chipRow}>
          {destinations.map((d) => (
            <TouchableOpacity
              key={d}
              style={[
                styles.chip,
                { backgroundColor: chipBg },
                selectedDest.includes(d) && styles.chipActive,
              ]}
              onPress={() => toggleDest(d)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: textColor },
                  selectedDest.includes(d) && styles.chipTextActive,
                ]}
              >
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: textColor }]}>When are you traveling?</Text>
        <TextInput
          style={[styles.input, { color: textColor, borderColor: isDark ? '#333' : '#E0E0E0' }]}
          value={dateRange}
          onChangeText={setDateRange}
          placeholder="Select dates"
          placeholderTextColor="#999"
        />

        <Text style={[styles.label, { color: textColor }]}>Who is traveling?</Text>
        <View style={styles.chipRow}>
          {travelWith.map((w) => (
            <TouchableOpacity
              key={w}
              style={[
                styles.chip,
                { backgroundColor: chipBg },
                who === w && styles.chipActive,
              ]}
              onPress={() => setWho(w)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: textColor },
                  who === w && styles.chipTextActive,
                ]}
              >
                {w}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: textColor }]}>What are your interests?</Text>
        <View style={styles.chipRow}>
          {interests.map((i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.chip,
                { backgroundColor: chipBg },
                selectedInterests.includes(i) && styles.chipActive,
              ]}
              onPress={() => toggleInterest(i)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: textColor },
                  selectedInterests.includes(i) && styles.chipTextActive,
                ]}
              >
                {i}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: bg }]}>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() =>
            navigation.navigate('AIGenerating', {
              destinations: selectedDest,
              dateRange,
              who,
              interests: selectedInterests,
            })
          }
        >
          <Text style={styles.createBtnText}>Create New AI Plan</Text>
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
  label: { fontSize: 16, fontWeight: '700', marginBottom: 12, marginTop: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  chipActive: { backgroundColor: '#0A3D2B' },
  chipText: { fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 20,
  },
  footer: { padding: 20 },
  createBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  createBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});