/**
 * Hotel admin dashboard — the landing screen for an account with the admin role.
 *
 * Lists the hotels this account owns (GET /hotels/mine) with their room counts and the bookings
 * travellers have made against them, and is the entry point for adding a hotel or its rooms.
 */

import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { listOwnerBookings } from '../../services/bookings';
import { listMyHotels } from '../../services/hotels';
import { Booking, HotelDetail } from '../../services/types';
import { useSession } from '../../store/session';
import { formatCurrency } from '../../utils/stay';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminHome'>;

export default function AdminHomeScreen({ navigation }: Props) {
  const isDark = useColorScheme() === 'dark';
  const user = useSession((state) => state.user);
  const signOut = useSession((state) => state.signOut);

  const [hotels, setHotels] = useState<HotelDetail[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const bg = isDark ? '#0B1C14' : '#F7F7F5';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  const load = useCallback(async () => {
    setError('');
    try {
      const [ownedHotels, ownedBookings] = await Promise.all([listMyHotels(), listOwnerBookings()]);
      setHotels(ownedHotels);
      setBookings(ownedBookings);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load your hotels.'));
    }
  }, []);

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

  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  const revenue = confirmed.reduce((total, booking) => total + booking.totalPrice, 0);
  const roomCount = hotels.reduce((total, hotel) => total + hotel.rooms.length, 0);

  const handleSignOut = async () => {
    await signOut();
    navigation.reset({ index: 0, routes: [{ name: 'Landing' }] });
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D9A32A" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerGreeting}>Hotel Partner</Text>
            <Text style={styles.headerName}>{user?.name ?? 'Admin'}</Text>
          </View>
          <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
            <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: cardBg }]}>
            <Text style={styles.statValue}>{hotels.length}</Text>
            <Text style={[styles.statLabel, { color: subText }]}>Hotels</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: cardBg }]}>
            <Text style={styles.statValue}>{roomCount}</Text>
            <Text style={[styles.statLabel, { color: subText }]}>Room types</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: cardBg }]}>
            <Text style={styles.statValue}>{confirmed.length}</Text>
            <Text style={[styles.statLabel, { color: subText }]}>Bookings</Text>
          </View>
        </View>

        <View style={[styles.revenueCard, { backgroundColor: cardBg }]}>
          <View>
            <Text style={[styles.statLabel, { color: subText }]}>Confirmed revenue</Text>
            <Text style={[styles.revenueValue, { color: textColor }]}>{formatCurrency(revenue)}</Text>
          </View>
          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => navigation.navigate('AdminBookings', {})}
          >
            <Text style={styles.linkBtnText}>All bookings</Text>
            <Ionicons name="chevron-forward" size={16} color="#0A3D2B" />
          </TouchableOpacity>
        </View>

        {/* Events are run by the same partner account, from their own dashboard. */}
        <View style={styles.quickLinks}>
          <TouchableOpacity
            style={[styles.quickLink, { backgroundColor: cardBg }]}
            onPress={() => navigation.navigate('OrganizerDashboard')}
          >
            <Ionicons name="megaphone-outline" size={20} color="#0A3D2B" />
            <Text style={[styles.quickLinkText, { color: textColor }]}>My events</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickLink, { backgroundColor: cardBg }]}
            onPress={() => navigation.navigate('AddEvent')}
          >
            <Ionicons name="add-circle-outline" size={20} color="#0A3D2B" />
            <Text style={[styles.quickLinkText, { color: textColor }]}>Add event</Text>
          </TouchableOpacity>
        </View>

        {/* Hotels */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>My hotels</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AdminHotelForm', {})}>
            <Text style={styles.addLink}>+ Add hotel</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#D9A32A" />
          </View>
        ) : null}

        {error ? (
          <View style={styles.centered}>
            <Text style={[styles.emptyText, { color: subText }]}>{error}</Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={onRefresh}>
              <Text style={styles.primaryBtnText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {!loading && !error && hotels.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="business-outline" size={40} color={subText} />
            <Text style={[styles.emptyText, { color: subText }]}>
              You have not added a hotel yet. Add one, then add its rooms so travellers can book.
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('AdminHotelForm', {})}
            >
              <Text style={styles.primaryBtnText}>Add your first hotel</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {hotels.map((hotel) => {
          const hotelBookings = bookings.filter(
            (booking) => booking.hotelId === hotel.id && booking.status === 'confirmed',
          );

          return (
            <TouchableOpacity
              key={hotel.id}
              style={[styles.hotelCard, { backgroundColor: cardBg }]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('AdminRooms', { hotelId: hotel.id })}
            >
              {hotel.imageUrl ? (
                <Image source={{ uri: hotel.imageUrl }} style={styles.hotelImage} />
              ) : (
                <View style={[styles.hotelImage, styles.imageFallback]}>
                  <Ionicons name="business-outline" size={24} color="#9A9A9A" />
                </View>
              )}

              <View style={styles.hotelInfo}>
                <View style={styles.hotelTitleRow}>
                  <Text style={[styles.hotelName, { color: textColor }]} numberOfLines={1}>
                    {hotel.name}
                  </Text>
                  <View
                    style={[
                      styles.pill,
                      { backgroundColor: hotel.isPublished ? '#E8F5E9' : '#FDECEA' },
                    ]}
                  >
                    <Text
                      style={[styles.pillText, { color: hotel.isPublished ? '#0A3D2B' : '#B3261E' }]}
                    >
                      {hotel.isPublished ? 'Live' : 'Draft'}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.hotelMeta, { color: subText }]} numberOfLines={1}>
                  {hotel.address}
                </Text>
                <Text style={[styles.hotelMeta, { color: subText }]}>
                  {hotel.rooms.length} room types · {hotelBookings.length} bookings
                  {hotel.pricePerNight === null
                    ? ''
                    : ` · from ${formatCurrency(hotel.pricePerNight)}`}
                </Text>

                {/* A hotel with no room on sale is not shown to travellers at all. */}
                {hotel.pricePerNight === null ? (
                  <Text style={styles.warnMeta}>
                    Not visible to travellers yet — add a room to publish it
                  </Text>
                ) : null}

                <View style={styles.hotelActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('AdminRooms', { hotelId: hotel.id })}
                  >
                    <Text style={styles.actionText}>Rooms</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('AdminHotelForm', { hotelId: hotel.id })}
                  >
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('AdminBookings', { hotelId: hotel.id })}
                  >
                    <Text style={styles.actionText}>Bookings</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={styles.previewBtn}
          onPress={() => navigation.navigate('HotelList', {})}
        >
          <Ionicons name="eye-outline" size={18} color="#0A3D2B" />
          <Text style={styles.previewText}>See what travellers see</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A3D2B',
    paddingTop: 60,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerGreeting: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
  headerName: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 2 },
  signOutBtn: { padding: 8 },

  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: -18 },
  statCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 3,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: '#D9A32A' },
  statLabel: { fontSize: 12, marginTop: 2 },

  revenueCard: {
    marginHorizontal: 20,
    marginTop: 14,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  revenueValue: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  linkBtnText: { color: '#0A3D2B', fontWeight: '700', fontSize: 13 },

  quickLinks: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: 14 },
  quickLink: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 14,
    elevation: 2,
  },
  quickLinkText: { fontSize: 14, fontWeight: '700' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 26,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  addLink: { color: '#D9A32A', fontWeight: '700', fontSize: 14 },

  centered: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  primaryBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 22,
  },
  primaryBtnText: { color: '#000', fontWeight: '700' },

  hotelCard: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  hotelImage: { width: 96, height: '100%', minHeight: 132 },
  imageFallback: { backgroundColor: '#E4E4E4', alignItems: 'center', justifyContent: 'center' },
  hotelInfo: { flex: 1, padding: 14 },
  hotelTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hotelName: { fontSize: 16, fontWeight: '700', flex: 1 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  pillText: { fontSize: 11, fontWeight: '700' },
  hotelMeta: { fontSize: 12, marginTop: 4 },
  warnMeta: { fontSize: 12, marginTop: 4, color: '#B3261E', fontWeight: '600' },
  hotelActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: {
    backgroundColor: '#F0EDE6',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  actionText: { fontSize: 12, fontWeight: '700', color: '#0A3D2B' },

  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  previewText: { color: '#0A3D2B', fontWeight: '600' },
});
