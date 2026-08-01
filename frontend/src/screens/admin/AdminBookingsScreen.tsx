/**
 * Bookings travellers have made — for one hotel when opened from that hotel, otherwise across
 * every hotel the signed-in admin owns.
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { cancelBooking, listHotelBookings, listOwnerBookings } from '../../services/bookings';
import { Booking } from '../../services/types';
import { formatCurrency, formatDateRange, pluralize } from '../../utils/stay';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminBookings'>;

type Filter = 'all' | 'confirmed' | 'cancelled';

const STATUS_COLORS: Record<Booking['status'], { bg: string; text: string; label: string }> = {
  confirmed: { bg: '#E8F5E9', text: '#0A3D2B', label: 'Confirmed' },
  completed: { bg: '#E7EEF7', text: '#1A3D5C', label: 'Completed' },
  cancelled: { bg: '#FDECEA', text: '#B3261E', label: 'Cancelled' },
};

export default function AdminBookingsScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';
  const hotelId = route.params?.hotelId;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  const load = useCallback(async () => {
    setError('');
    try {
      setBookings(hotelId ? await listHotelBookings(hotelId) : await listOwnerBookings());
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load bookings.'));
    }
  }, [hotelId]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      load().finally(() => {
        if (active) setLoading(false);
      });
      return () => {
        active = false;
      };
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const visible = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter((booking) => booking.status === filter)),
    [bookings, filter],
  );

  const revenue = bookings
    .filter((booking) => booking.status === 'confirmed')
    .reduce((total, booking) => total + booking.totalPrice, 0);

  const confirmCancel = (booking: Booking) => {
    Alert.alert(
      'Cancel this booking?',
      `${booking.guestName} · ${booking.roomName} · ${formatDateRange(
        booking.checkIn,
        booking.checkOut,
      )}`,
      [
        { text: 'Keep it', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: async () => {
            try {
              const updated = await cancelBooking(booking.id);
              setBookings((current) =>
                current.map((item) => (item.id === updated.id ? updated : item)),
              );
            } catch (err) {
              Alert.alert('Could not cancel', apiErrorMessage(err));
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text style={[styles.headerTitle, { color: textColor }]}>
            {hotelId ? 'Hotel bookings' : 'All bookings'}
          </Text>
          <Text style={[styles.headerSubtitle, { color: subText }]}>
            {pluralize(bookings.length, 'booking')} · {formatCurrency(revenue)} confirmed
          </Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'confirmed', 'cancelled'] as Filter[]).map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.filterChip,
              { backgroundColor: isDark ? '#1E3A2E' : '#F5F5F5' },
              filter === option && styles.filterChipActive,
            ]}
            onPress={() => setFilter(option)}
          >
            <Text
              style={[styles.filterText, { color: filter === option ? '#FFFFFF' : textColor }]}
            >
              {option === 'all' ? 'All' : option === 'confirmed' ? 'Confirmed' : 'Cancelled'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#D9A32A" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D9A32A" />
          }
        >
          {error ? (
            <View style={styles.centered}>
              <Text style={[styles.emptyText, { color: subText }]}>{error}</Text>
            </View>
          ) : null}

          {!error && visible.length === 0 ? (
            <View style={styles.centered}>
              <Ionicons name="receipt-outline" size={40} color={subText} />
              <Text style={[styles.emptyText, { color: subText }]}>
                No bookings to show yet.
              </Text>
            </View>
          ) : null}

          {visible.map((booking) => {
            const status = STATUS_COLORS[booking.status];

            return (
              <View key={booking.id} style={[styles.card, { backgroundColor: cardBg }]}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.guestName, { color: textColor }]}>{booking.guestName}</Text>
                    <Text style={[styles.meta, { color: subText }]}>{booking.guestEmail}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
                  </View>
                </View>

                <Text style={[styles.meta, { color: subText, marginTop: 8 }]}>
                  {booking.hotelName} · {booking.roomName}
                </Text>
                <Text style={[styles.meta, { color: subText }]}>
                  {formatDateRange(booking.checkIn, booking.checkOut)} ·{' '}
                  {pluralize(booking.nights, 'night')} · {pluralize(booking.guests, 'guest')}
                </Text>
                <Text style={[styles.meta, { color: subText }]}>Ref {booking.reference}</Text>

                <View style={styles.cardBottom}>
                  <Text style={[styles.total, { color: textColor }]}>
                    {formatCurrency(booking.totalPrice, booking.currency)}
                  </Text>
                  {booking.status === 'confirmed' ? (
                    <TouchableOpacity onPress={() => confirmCancel(booking)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSubtitle: { fontSize: 12, marginTop: 2 },

  filterRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  filterChipActive: { backgroundColor: '#0A3D2B' },
  filterText: { fontSize: 13, fontWeight: '600' },

  centered: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },

  card: { borderRadius: 16, padding: 16, marginBottom: 14, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  guestName: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  total: { fontSize: 16, fontWeight: '800' },
  cancelText: { color: '#B3261E', fontWeight: '600', fontSize: 13 },
});
