/**
 * Booking Confirmed — the receipt for a booking that the API has already stored.
 * Everything on it (reference, payment method, total paid) comes from that booking record.
 */

import React from 'react';
import {
  Image,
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
import { formatCurrency, formatDateRange, pluralize } from '../../utils/stay';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingConfirmed'>;

export default function BookingConfirmedScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { booking } = route.params;

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#F8F8F8';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.successCircle}>
          <Icon name="checkmark" size={44} color="#FFFFFF" />
        </View>

        <Text style={[styles.title, { color: textColor }]}>Booking Confirmed!</Text>
        <Text style={[styles.subtitle, { color: subText }]}>Your booking has been successful.</Text>

        <View style={[styles.hotelCard, { backgroundColor: cardBg }]}>
          {booking.roomImageUrl ? (
            <Image source={{ uri: booking.roomImageUrl }} style={styles.hotelImage} />
          ) : (
            <View style={[styles.hotelImage, styles.imageFallback]}>
              <Icon name="bed-outline" size={24} color="#9A9A9A" />
            </View>
          )}
          <View style={styles.hotelInfo}>
            <Text style={[styles.hotelName, { color: textColor }]}>{booking.hotelName}</Text>
            <Text style={[styles.hotelMeta, { color: subText }]}>
              {booking.hotelAddress}, Ethiopia
            </Text>
            <Text style={[styles.hotelMeta, { color: subText }]}>
              {formatDateRange(booking.checkIn, booking.checkOut)}
            </Text>
            <Text style={[styles.hotelMeta, { color: subText }]}>
              {pluralize(booking.nights, 'Night')} • {booking.roomName} •{' '}
              {pluralize(booking.guests, 'Guest')}
            </Text>
          </View>
        </View>

        <View style={[styles.detailsCard, { backgroundColor: cardBg }]}>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: subText }]}>Booking ID</Text>
            <Text style={[styles.detailValue, { color: textColor }]}>{booking.reference}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: subText }]}>Payment Method</Text>
            <Text style={[styles.detailValue, { color: textColor }]}>{booking.paymentMethod}</Text>
          </View>

          <View style={[styles.detailRow, { marginBottom: 0 }]}>
            <Text style={[styles.detailLabel, { color: subText }]}>Total Paid</Text>
            <Text style={[styles.detailValue, { color: textColor, fontWeight: '700' }]}>
              {formatCurrency(booking.totalPrice, booking.currency)}
            </Text>
          </View>
        </View>

        <Text style={[styles.emailText, { color: subText }]}>
          A Confirmation has been sent to{'\n'}
          <Text style={{ fontWeight: '600', color: textColor }}>{booking.guestEmail}</Text>
        </Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.replace('MyBookings')}>
          <Text style={styles.primaryBtnText}>View Booking</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryBtn, { backgroundColor: isDark ? '#1E3A2E' : '#F0F0F0' }]}
          onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })}
        >
          <Text style={[styles.secondaryBtnText, { color: textColor }]}>Back to My Trips</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  successCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#128A4C',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 15, marginBottom: 28, textAlign: 'center' },

  hotelCard: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  hotelImage: { width: 110, height: 118 },
  imageFallback: { backgroundColor: '#E4E4E4', alignItems: 'center', justifyContent: 'center' },
  hotelInfo: { flex: 1, padding: 14, justifyContent: 'center' },
  hotelName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  hotelMeta: { fontSize: 12, marginBottom: 2 },

  detailsCard: { width: '100%', borderRadius: 16, padding: 18, marginBottom: 24 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  detailLabel: { fontSize: 14 },
  detailValue: { fontSize: 14, fontWeight: '600' },

  emailText: { fontSize: 14, textAlign: 'center', marginBottom: 30, lineHeight: 22 },

  primaryBtn: {
    width: '100%',
    backgroundColor: '#0F7B4A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { width: '100%', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  secondaryBtnText: { fontSize: 16, fontWeight: '600' },
});
