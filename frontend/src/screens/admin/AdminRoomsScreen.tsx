/**
 * Rooms of one hotel, as its owner sees them: price, how many of each type exist, and whether
 * the room is on sale. This is where the details travellers browse are entered.
 */

import React, { useCallback, useState } from 'react';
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { deleteRoom, getMyHotel } from '../../services/hotels';
import { HotelDetail } from '../../services/types';
import { formatCurrency, pluralize } from '../../utils/stay';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminRooms'>;

export default function AdminRoomsScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { hotelId } = route.params;

  const [hotel, setHotel] = useState<HotelDetail | null>(null);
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
      setHotel(await getMyHotel(hotelId));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load this hotel.'));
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

  const confirmDelete = (roomId: string, roomName: string) => {
    Alert.alert('Delete room?', `${roomName} will no longer be bookable.`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteRoom(hotelId, roomId);
            await load();
          } catch (err) {
            Alert.alert('Could not delete', apiErrorMessage(err));
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: textColor }]} numberOfLines={1}>
            {hotel?.name ?? 'Rooms'}
          </Text>
          <Text style={[styles.headerSubtitle, { color: subText }]}>
            {hotel ? `${hotel.address} · ${pluralize(hotel.rooms.length, 'room type')}` : 'Loading…'}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('AdminHotelForm', { hotelId })}>
          <Ionicons name="create-outline" size={22} color={textColor} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#D9A32A" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D9A32A" />
          }
        >
          {error ? (
            <View style={styles.centered}>
              <Text style={[styles.emptyText, { color: subText }]}>{error}</Text>
            </View>
          ) : null}

          {hotel && hotel.rooms.length === 0 ? (
            <View style={styles.centered}>
              <Ionicons name="bed-outline" size={40} color={subText} />
              <Text style={[styles.emptyText, { color: subText }]}>
                No rooms yet. Add one so this hotel shows up for travellers.
              </Text>
            </View>
          ) : null}

          {hotel?.rooms.map((room) => (
            <View key={room.id} style={[styles.card, { backgroundColor: cardBg }]}>
              <View style={styles.cardRow}>
                {room.imageUrl ? (
                  <Image source={{ uri: room.imageUrl }} style={styles.roomImage} />
                ) : (
                  <View style={[styles.roomImage, styles.imageFallback]}>
                    <Ionicons name="bed-outline" size={22} color="#9A9A9A" />
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.roomName, { color: textColor }]} numberOfLines={1}>
                      {room.name}
                    </Text>
                    <View
                      style={[
                        styles.pill,
                        { backgroundColor: room.isActive ? '#E8F5E9' : '#FDECEA' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          { color: room.isActive ? '#0A3D2B' : '#B3261E' },
                        ]}
                      >
                        {room.isActive ? 'On sale' : 'Off sale'}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.meta, { color: subText }]}>
                    {room.bedType} · up to {pluralize(room.maxGuests, 'guest')}
                  </Text>
                  <Text style={[styles.meta, { color: subText }]}>
                    {pluralize(room.quantity, 'room')} in this category
                  </Text>
                  <Text style={[styles.price, { color: textColor }]}>
                    {formatCurrency(room.pricePerNight, room.currency)}
                    <Text style={[styles.perNight, { color: subText }]}>/night</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => navigation.navigate('AdminRoomForm', { hotelId, roomId: room.id })}
                >
                  <Ionicons name="create-outline" size={16} color="#0A3D2B" />
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => confirmDelete(room.id, room.name)}
                >
                  <Ionicons name="trash-outline" size={16} color="#B3261E" />
                  <Text style={[styles.actionText, { color: '#B3261E' }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AdminRoomForm', { hotelId })}
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.fabText}>Add room</Text>
      </TouchableOpacity>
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
    gap: 12,
  },
  backBtn: { marginRight: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSubtitle: { fontSize: 12, marginTop: 2 },

  centered: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 30 },

  card: { borderRadius: 16, padding: 14, marginBottom: 14, elevation: 2 },
  cardRow: { flexDirection: 'row', gap: 12 },
  roomImage: { width: 78, height: 78, borderRadius: 12 },
  imageFallback: { backgroundColor: '#E4E4E4', alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  roomName: { fontSize: 16, fontWeight: '700', flex: 1 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  pillText: { fontSize: 11, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 3 },
  price: { fontSize: 15, fontWeight: '700', marginTop: 6 },
  perNight: { fontSize: 12, fontWeight: '400' },

  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.15)',
    paddingTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0EDE6',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  actionText: { fontSize: 12, fontWeight: '700', color: '#0A3D2B' },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0A3D2B',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 28,
    elevation: 4,
  },
  fabText: { color: '#FFFFFF', fontWeight: '700' },
});
