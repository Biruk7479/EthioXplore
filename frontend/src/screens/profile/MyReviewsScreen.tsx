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
import { Ionicons } from '@expo/vector-icons';

const reviews = [
  {
    id: '1',
    place: 'Lalibela Churches',
    rating: 5,
    date: 'Nov 06, 2022',
    text: 'Absolutely breathtaking. One of the most spiritual places I have ever visited.',
  },
  {
    id: '2',
    place: 'Skylight Hotel',
    rating: 4,
    date: 'May 16, 2025',
    text: 'Great location and friendly staff. Breakfast was excellent.',
  },
];

export default function MyReviewsScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>My Reviews</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {reviews.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: cardBg }]}>
            <View style={styles.topRow}>
              <Text style={[styles.place, { color: textColor }]}>{item.place}</Text>
              <Text style={[styles.date, { color: subText }]}>{item.date}</Text>
            </View>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= item.rating ? 'star' : 'star-outline'}
                  size={16}
                  color="#D9A32A"
                />
              ))}
            </View>
            <Text style={[styles.text, { color: subText }]}>{item.text}</Text>
          </View>
        ))}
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
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  place: { fontSize: 16, fontWeight: '700' },
  date: { fontSize: 12 },
  stars: { flexDirection: 'row', gap: 2, marginBottom: 10 },
  text: { fontSize: 14, lineHeight: 20 },
});