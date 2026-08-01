/**
 * Room selection for one hotel.
 *
 * Rooms come from GET /hotels/:id/rooms for the traveller's dates, so a room that is already
 * taken shows as unavailable instead of failing at the end. "Select" opens the confirm dialog;
 * "Yes" creates the booking (POST /bookings) and moves on to the confirmation screen.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { createBooking } from '../../services/bookings';
import { getHotel } from '../../services/hotels';
import { HotelDetail, Room } from '../../services/types';
import { useSession } from '../../store/session';
import { formatCurrency, formatShortDate, nightsBetween, pluralize } from '../../utils/stay';

type Props = NativeStackScreenProps<RootStackParamList, 'HotelDetail'>;

const PAYMENT_METHOD = 'Chapa (****5678)';

export default function HotelDetailScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { hotelId, hotelName, stay } = route.params;
  const user = useSession((state) => state.user);

  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  const nights = nightsBetween(stay.checkIn, stay.checkOut);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      setHotel(await getHotel(hotelId, stay));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load this hotel.'));
    } finally {
      setLoading(false);
    }
  }, [hotelId, stay]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmBooking = async () => {
    if (!selectedRoom) return;

    // Browsing is open, booking is not: send guests to sign in first, then straight back here.
    if (!user) {
      setSelectedRoom(null);
      navigation.navigate('Login');
      return;
    }

    setBooking(true);
    setBookingError('');

    try {
      const created = await createBooking({
        hotelId,
        roomId: selectedRoom.id,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        guests: stay.guests,
        paymentMethod: PAYMENT_METHOD,
      });

      setSelectedRoom(null);
      navigation.navigate('BookingConfirmed', { booking: created });
    } catch (err) {
      setBookingError(apiErrorMessage(err, 'Could not complete the booking.'));
      // Dates may have just sold out under us — refresh what is left.
      load();
    } finally {
      setBooking(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: textColor }]}>
            {hotel?.name ?? hotelName ?? 'Hotel'}
          </Text>
          <Text style={[styles.headerSubtitle, { color: subText }]}>
            {formatShortDate(stay.checkIn)} – {formatShortDate(stay.checkOut)} •{' '}
            {pluralize(nights, 'Night')} • {pluralize(stay.guests, 'Guest')}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#D9A32A" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={[styles.emptyText, { color: subText }]}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
          {bookingError ? (
            <View style={styles.errorBanner}>
              <Icon name="alert-circle-outline" size={18} color="#B3261E" />
              <Text style={styles.errorBannerText}>{bookingError}</Text>
            </View>
          ) : null}

          {hotel && hotel.rooms.length === 0 ? (
            <View style={styles.centered}>
              <Icon name="bed-outline" size={40} color={subText} />
              <Text style={[styles.emptyText, { color: subText }]}>
                This hotel has not published any rooms yet.
              </Text>
            </View>
          ) : null}

          {hotel?.rooms.map((room) => (
            <View key={room.id} style={[styles.card, { backgroundColor: cardBg }]}>
              {room.imageUrl ? (
                <Image source={{ uri: room.imageUrl }} style={styles.roomImage} />
              ) : (
                <View style={[styles.roomImage, styles.imageFallback]}>
                  <Icon name="bed-outline" size={26} color="#9A9A9A" />
                </View>
              )}

              <View style={styles.cardContent}>
                <Text style={[styles.roomName, { color: textColor }]}>{room.name}</Text>
                <Text style={[styles.roomBeds, { color: subText }]}>
                  {room.bedType} • {pluralize(room.maxGuests, 'Guest')}
                </Text>
                <Text style={[styles.roomAmenities, { color: subText }]}>
                  {room.amenities.join(' • ') || room.description}
                </Text>

                <View style={styles.cardBottom}>
                  <View>
                    <Text style={[styles.price, { color: textColor }]}>
                      {formatCurrency(room.pricePerNight, room.currency)}
                    </Text>
                    <Text style={[styles.totalHint, { color: subText }]}>
                      {formatCurrency(room.pricePerNight * nights, room.currency)} total ·{' '}
                      {pluralize(nights, 'night')}
                    </Text>
                  </View>

                  {room.isAvailable ? (
                    <TouchableOpacity style={styles.selectBtn} onPress={() => setSelectedRoom(room)}>
                      <Text style={styles.selectBtnText}>Select</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={[styles.selectBtn, styles.selectBtnDisabled]}>
                      <Text style={styles.soldOutText}>
                        {room.maxGuests < stay.guests ? 'Too small' : 'Sold out'}
                      </Text>
                    </View>
                  )}
                </View>

                {room.isAvailable && room.roomsAvailable <= 3 ? (
                  <Text style={styles.lowStock}>
                    Only {pluralize(room.roomsAvailable, 'room')} left for these dates
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── Confirm dialog ── */}
      <Modal
        visible={selectedRoom !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRoom(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => !booking && setSelectedRoom(null)}>
          <Pressable style={[styles.modalBox, { backgroundColor: isDark ? '#1A2F25' : '#FFFFFF' }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>You sure want to Book?</Text>

            {selectedRoom ? (
              <Text style={[styles.modalDetail, { color: subText }]}>
                {selectedRoom.name} · {pluralize(nights, 'night')} ·{' '}
                {formatCurrency(selectedRoom.pricePerNight * nights, selectedRoom.currency)}
              </Text>
            ) : null}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.yesBtn} onPress={confirmBooking} disabled={booking}>
                {booking ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.yesText}>Yes</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.noBtn, { backgroundColor: isDark ? '#2A4035' : '#E0E0E0' }]}
                onPress={() => setSelectedRoom(null)}
                disabled={booking}
              >
                <Text style={[styles.noText, { color: textColor }]}>No</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
    paddingBottom: 16,
  },
  backBtn: { marginRight: 16 },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },

  centered: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  retryBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: { color: '#000', fontWeight: '700' },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDECEA',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
  },
  errorBannerText: { color: '#B3261E', flex: 1, fontSize: 13 },

  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  roomImage: { width: '100%', height: 140 },
  imageFallback: { backgroundColor: '#E4E4E4', alignItems: 'center', justifyContent: 'center' },
  cardContent: { padding: 16 },
  roomName: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  roomBeds: { fontSize: 13, marginBottom: 2 },
  roomAmenities: { fontSize: 13, marginBottom: 12 },

  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: { fontSize: 16, fontWeight: '700' },
  totalHint: { fontSize: 12, marginTop: 2 },
  selectBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  selectBtnDisabled: { backgroundColor: '#CFCFCF' },
  selectBtnText: { color: '#000', fontWeight: '700', fontSize: 14 },
  soldOutText: { color: '#555', fontWeight: '700', fontSize: 14 },
  lowStock: { marginTop: 10, fontSize: 12, color: '#D9A32A', fontWeight: '600' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  modalBox: { width: '100%', borderRadius: 16, padding: 28, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  modalDetail: { fontSize: 14, marginBottom: 24, textAlign: 'center' },
  modalButtons: { flexDirection: 'row', gap: 16 },
  yesBtn: {
    backgroundColor: '#0A3D2B',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
  },
  yesText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  noBtn: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
  },
  noText: { fontWeight: '600', fontSize: 15 },
});
