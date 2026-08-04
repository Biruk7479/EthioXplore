import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useEvents } from '../../context/EventsContext';
import { apiErrorMessage } from '../../services/api';

export default function EventBookingScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { events, bookEvent } = useEvents();
  const event = events.find((e) => e.id === route?.params?.eventId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tickets, setTickets] = useState(1);
  const [booking, setBooking] = useState(false);

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';
  const inputBg = isDark ? '#1A2F25' : '#F5F5F5';

  if (!event) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={{ color: textColor, textAlign: 'center', marginTop: 100 }}>
          Event not found
        </Text>
      </View>
    );
  }

  const maxTickets = Math.min(10, event.capacity - event.booked);
  const total = event.price * tickets;

  const handleBook = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Missing info', 'Please enter your name and email.');
      return;
    }
    if (tickets < 1 || tickets > maxTickets) {
      Alert.alert('Invalid tickets', `You can book 1–${maxTickets} tickets.`);
      return;
    }

    setBooking(true);
    try {
      await bookEvent({
        eventId: event.id,
        tickets,
        name: name.trim(),
        email: email.trim(),
      });

      Alert.alert(
        'Booking Confirmed!',
        `You booked ${tickets} ticket(s) for ${event.title}.\nTotal: ETB ${total.toLocaleString()}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('EventsList'),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Could not book', apiErrorMessage(err));
    } finally {
      setBooking(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Book Tickets</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={[styles.summary, { backgroundColor: cardBg }]}>
          <Text style={[styles.eventTitle, { color: textColor }]}>{event.title}</Text>
          <Text style={[styles.meta, { color: subText }]}>
            {event.date} · {event.time}
          </Text>
          <Text style={[styles.meta, { color: subText }]}>{event.location}</Text>
          <Text style={styles.unitPrice}>ETB {event.price.toLocaleString()} / ticket</Text>
        </View>

        <Text style={[styles.label, { color: textColor }]}>Full Name</Text>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
          placeholder="Your name"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { color: textColor }]}>Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
          placeholder="you@email.com"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={[styles.label, { color: textColor }]}>Number of tickets</Text>
        <View style={styles.ticketRow}>
          <TouchableOpacity
            style={styles.counterBtn}
            onPress={() => setTickets((t) => Math.max(1, t - 1))}
          >
            <Icon name="remove" size={20} color="#0A3D2B" />
          </TouchableOpacity>
          <Text style={[styles.ticketCount, { color: textColor }]}>{tickets}</Text>
          <TouchableOpacity
            style={styles.counterBtn}
            onPress={() => setTickets((t) => Math.min(maxTickets, t + 1))}
          >
            <Icon name="add" size={20} color="#0A3D2B" />
          </TouchableOpacity>
        </View>

        <View style={[styles.totalBox, { backgroundColor: cardBg }]}>
          <Text style={[styles.totalLabel, { color: subText }]}>Total</Text>
          <Text style={styles.totalValue}>ETB {total.toLocaleString()}</Text>
        </View>

        <TouchableOpacity style={styles.confirmBtn} onPress={handleBook} disabled={booking}>
          {booking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmText}>Confirm Booking</Text>
          )}
        </TouchableOpacity>

        <Text style={[styles.note, { color: subText }]}>
          After booking you can pay via Payment Methods in the app.
        </Text>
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
  summary: { borderRadius: 16, padding: 16, marginBottom: 24 },
  eventTitle: { fontSize: 17, fontWeight: '700', marginBottom: 6 },
  meta: { fontSize: 13, marginBottom: 2 },
  unitPrice: { marginTop: 10, fontSize: 15, fontWeight: '700', color: '#0A3D2B' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 24,
  },
  counterBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ticketCount: { fontSize: 20, fontWeight: '700', minWidth: 30, textAlign: 'center' },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
  },
  totalLabel: { fontSize: 15 },
  totalValue: { fontSize: 20, fontWeight: '800', color: '#0A3D2B' },
  confirmBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  note: { fontSize: 12, textAlign: 'center' },
});