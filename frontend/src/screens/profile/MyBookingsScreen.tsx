/**
 * My Bookings — every stay the signed-in traveller has booked, newest first, with cancellation.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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

import { apiErrorMessage } from '../../services/api';
import { cancelBooking, listMyBookings } from '../../services/bookings';
import { Booking } from '../../services/types';
import { formatCurrency, formatDateRange, pluralize } from '../../utils/stay';

const STATUS_COLORS: Record<Booking['status'], { bg: string; text: string; label: string }> = {
  confirmed: { bg: '#E8F5E9', text: '#0A3D2B', label: 'Confirmed' },
  completed: { bg: '#E7EEF7', text: '#1A3D5C', label: 'Completed' },
  cancelled: { bg: '#FDECEA', text: '#B3261E', label: 'Cancelled' },
};

export default function MyBookingsScreen({ navigation }: any) {
  const isDark = useColorScheme() === 'dark';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  const load = useCallback(async () => {
    setError('');
    try {
      setBookings(await listMyBookings());
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load your bookings.'));
    }
  }, []);

  // Re-read on focus so a booking made moments ago is already here.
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

  useEffect(() => {
    navigation.setOptions?.({ title: 'My Bookings' });
  }, [navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const confirmCancel = (booking: Booking) => {
    Alert.alert(
      'Cancel booking?',
      `${booking.hotelName} · ${formatDateRange(booking.checkIn, booking.checkOut)}`,
      [
        { text: 'Keep it', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: async () => {
            setCancellingId(booking.id);
            try {
              const updated = await cancelBooking(booking.id);
              setBookings((current) =>
                current.map((item) => (item.id === updated.id ? updated : item)),
              );
            } catch (err) {
              Alert.alert('Could not cancel', apiErrorMessage(err));
            } finally {
              setCancellingId(null);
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
        <Text style={[styles.headerTitle, { color: textColor }]}>My Bookings</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#D9A32A" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D9A32A" />
          }
        >
          {error ? (
            <View style={styles.centered}>
              <Text style={[styles.emptyText, { color: subText }]}>{error}</Text>
              <TouchableOpacity style={styles.primaryBtn} onPress={onRefresh}>
                <Text style={styles.primaryBtnText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {!error && bookings.length === 0 ? (
            <View style={styles.centered}>
              <Ionicons name="bed-outline" size={40} color={subText} />
              <Text style={[styles.emptyText, { color: subText }]}>
                You have no bookings yet.
              </Text>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => navigation.navigate('HotelList')}
              >
                <Text style={styles.primaryBtnText}>Find a hotel</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {bookings.map((booking) => {
            const status = STATUS_COLORS[booking.status];

            return (
              <View key={booking.id} style={[styles.card, { backgroundColor: cardBg }]}>
                {booking.roomImageUrl ? (
                  <Image source={{ uri: booking.roomImageUrl }} style={styles.image} />
                ) : (
                  <View style={[styles.image, styles.imageFallback]}>
                    <Ionicons name="business-outline" size={26} color="#9A9A9A" />
                  </View>
                )}

                <View style={styles.info}>
                  <Text style={[styles.hotelName, { color: textColor }]}>{booking.hotelName}</Text>
                  <Text style={[styles.meta, { color: subText }]}>
                    {formatDateRange(booking.checkIn, booking.checkOut)}
                  </Text>
                  <Text style={[styles.meta, { color: subText }]}>
                    {booking.roomName} • {pluralize(booking.nights, 'night')} •{' '}
                    {pluralize(booking.guests, 'guest')}
                  </Text>
                  <Text style={[styles.reference, { color: subText }]}>
                    Booking ID {booking.reference}
                  </Text>

                  <View style={styles.bottomRow}>
                    <Text style={[styles.price, { color: textColor }]}>
                      {formatCurrency(booking.totalPrice, booking.currency)}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                      <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
                    </View>
                  </View>

                  {booking.status === 'confirmed' ? (
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => confirmCancel(booking)}
                      disabled={cancellingId === booking.id}
                    >
                      {cancellingId === booking.id ? (
                        <ActivityIndicator size="small" color="#B3261E" />
                      ) : (
                        <Text style={styles.cancelText}>Cancel booking</Text>
                      )}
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
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  centered: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  primaryBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  primaryBtnText: { color: '#000', fontWeight: '700' },

  card: { borderRadius: 16, overflow: 'hidden', marginBottom: 16, elevation: 2 },
  image: { width: '100%', height: 140 },
  imageFallback: { backgroundColor: '#E4E4E4', alignItems: 'center', justifyContent: 'center' },
  info: { padding: 14 },
  hotelName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  meta: { fontSize: 13, marginBottom: 2 },
  reference: { fontSize: 12, marginTop: 4 },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  price: { fontSize: 15, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '600' },
  cancelBtn: { marginTop: 12, alignSelf: 'flex-start' },
  cancelText: { color: '#B3261E', fontSize: 13, fontWeight: '600' },
});
