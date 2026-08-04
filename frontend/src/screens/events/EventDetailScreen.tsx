import React from 'react';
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
import { useEvents } from '../../context/EventsContext';

export default function EventDetailScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { events } = useEvents();
  const event = events.find((e) => e.id === route?.params?.eventId);

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  if (!event) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={{ color: textColor, textAlign: 'center', marginTop: 100 }}>
          Event not found
        </Text>
      </View>
    );
  }

  const spotsLeft = event.capacity - event.booked;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: event.image }} style={styles.hero} />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{event.category}</Text>
          </View>
          <Text style={[styles.title, { color: textColor }]}>{event.title}</Text>

          <View style={[styles.infoCard, { backgroundColor: cardBg }]}>
            <View style={styles.infoRow}>
              <Icon name="calendar-outline" size={18} color="#0A3D2B" />
              <Text style={[styles.infoText, { color: textColor }]}>
                {event.date} · {event.time}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="location-outline" size={18} color="#0A3D2B" />
              <Text style={[styles.infoText, { color: textColor }]}>{event.location}</Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="person-outline" size={18} color="#0A3D2B" />
              <Text style={[styles.infoText, { color: textColor }]}>
                Organized by {event.organizer}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="people-outline" size={18} color="#0A3D2B" />
              <Text style={[styles.infoText, { color: textColor }]}>
                {spotsLeft} of {event.capacity} spots left
              </Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: textColor }]}>About</Text>
          <Text style={[styles.description, { color: subText }]}>{event.description}</Text>

          <Text style={[styles.sectionTitle, { color: textColor }]}>Price</Text>
          <Text style={styles.price}>ETB {event.price.toLocaleString()} / ticket</Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: bg }]}>
        <TouchableOpacity
          style={[styles.bookBtn, spotsLeft === 0 && { opacity: 0.5 }]}
          disabled={spotsLeft === 0}
          onPress={() =>
            navigation.navigate('EventBooking', { eventId: event.id })
          }
        >
          <Text style={styles.bookBtnText}>
            {spotsLeft === 0 ? 'Sold Out' : 'Book Tickets'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { width: '100%', height: 260 },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: 20 },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  tagText: { color: '#0A3D2B', fontWeight: '600', fontSize: 12 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  infoCard: { borderRadius: 16, padding: 16, marginBottom: 20 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  infoText: { fontSize: 14, flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  price: { fontSize: 22, fontWeight: '800', color: '#0A3D2B', marginBottom: 20 },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  bookBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  bookBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});