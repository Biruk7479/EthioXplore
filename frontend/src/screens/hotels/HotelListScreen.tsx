/**
 * Select Hotel — the traveller's hotel search results.
 *
 * Hotels, prices and availability all come from the API (GET /hotels); Filter, Sort and the trip
 * detail sheet re-run that request rather than reordering a local array, so what is on screen is
 * always what can actually be booked for those dates.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  RefreshControl,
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

import HotelCardSkeleton from '../../components/HotelCardSkeleton';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { listHotels } from '../../services/hotels';
import { Hotel, HotelSearchParams, StaySearch } from '../../services/types';
import {
  addDays,
  defaultStay,
  formatCurrency,
  formatStayLabel,
  nightsBetween,
  today,
} from '../../utils/stay';

type Props = NativeStackScreenProps<RootStackParamList, 'HotelList'>;

// '' is the "everywhere" option, so the list opens with every published hotel.
const CITIES = ['', 'Addis Ababa', 'Lalibela', 'Bahir Dar', 'Axum', 'Gondar'];

const PRICE_FILTERS = [
  { label: 'Under ETB 5,000', value: 5000 },
  { label: 'Under ETB 7,000', value: 7000 },
  { label: 'Under ETB 10,000', value: 10000 },
];

export default function HotelListScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';

  const [stay, setStay] = useState<StaySearch>(route.params?.stay ?? defaultStay());
  const [draftStay, setDraftStay] = useState<StaySearch>(stay);
  const [sort, setSort] = useState<HotelSearchParams['sort']>();
  const [maxPrice, setMaxPrice] = useState<number>();
  const [search, setSearch] = useState(route.params?.search ?? '');

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showTrip, setShowTrip] = useState(false);

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';
  const modalBg = isDark ? '#1A2F25' : '#FFFFFF';

  const load = useCallback(async () => {
    setError('');
    try {
      setHotels(await listHotels({ ...stay, sort, maxPrice, search }));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load hotels.'));
      setHotels([]);
    }
  }, [stay, sort, maxPrice, search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    load().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const openTripSheet = () => {
    setDraftStay(stay);
    setShowTrip(true);
  };

  const nights = nightsBetween(draftStay.checkIn, draftStay.checkOut);

  const shiftCheckIn = (days: number) => {
    const checkIn = addDays(draftStay.checkIn, days);
    // Never let the search slide into the past, and always keep at least one night.
    if (checkIn < today()) return;
    setDraftStay({
      ...draftStay,
      checkIn,
      checkOut: checkIn < draftStay.checkOut ? draftStay.checkOut : addDays(checkIn, 1),
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header. Opened as a tab there is nothing to go back to, so fall back to Home. */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'))}
          style={styles.backBtn}
        >
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: textColor }]}>Select Hotel</Text>
          <TouchableOpacity onPress={openTripSheet}>
            <Text style={[styles.headerSubtitle, { color: subText }]}>{formatStayLabel(stay)}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {search ? (
        <View style={styles.searchRow}>
          <View style={styles.searchChip}>
            <Icon name="search" size={14} color="#0A3D2B" />
            <Text style={styles.searchChipText}>{search}</Text>
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
              <Icon name="close" size={14} color="#0A3D2B" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Filter / Sort / Dates */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterBtn, { backgroundColor: isDark ? '#1E3A2E' : '#F5F5F5' }]}
          onPress={() => setShowFilter(true)}
        >
          <Icon name="options-outline" size={16} color={textColor} style={{ marginRight: 6 }} />
          <Text style={[styles.filterText, { color: textColor }]}>
            {maxPrice ? `< ${formatCurrency(maxPrice)}` : 'Filter'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterBtn, { backgroundColor: isDark ? '#1E3A2E' : '#F5F5F5' }]}
          onPress={() => setShowSort(true)}
        >
          <Icon name="swap-vertical-outline" size={16} color={textColor} style={{ marginRight: 6 }} />
          <Text style={[styles.filterText, { color: textColor }]}>
            {sort === 'price' ? 'Price' : sort === 'rating' ? 'Rating' : 'Sort'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterBtn, { backgroundColor: isDark ? '#1E3A2E' : '#F5F5F5' }]}
          onPress={openTripSheet}
        >
          <Icon name="calendar-outline" size={16} color={textColor} style={{ marginRight: 6 }} />
          <Text style={[styles.filterText, { color: textColor }]}>Dates</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {[0, 1, 2].map((key) => (
            <HotelCardSkeleton key={key} isDark={isDark} />
          ))}
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D9A32A" />
          }
        >
          {error ? (
            <View style={styles.centered}>
              <Text style={[styles.emptyText, { color: subText }]}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {!error && hotels.length === 0 ? (
            <View style={styles.centered}>
              <Icon name="bed-outline" size={40} color={subText} />
              <Text style={[styles.emptyText, { color: subText }]}>
                No hotels published{stay.city ? ` in ${stay.city}` : ''} yet.
              </Text>
            </View>
          ) : null}

          {hotels.map((hotel) => (
            <View key={hotel.id} style={[styles.card, { backgroundColor: cardBg }]}>
              {hotel.imageUrl ? (
                <Image source={{ uri: hotel.imageUrl }} style={styles.hotelImage} />
              ) : (
                <View style={[styles.hotelImage, styles.imageFallback]}>
                  <Icon name="business-outline" size={28} color="#9A9A9A" />
                </View>
              )}

              <View style={styles.cardContent}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.hotelName, { color: textColor }]}>{hotel.name}</Text>
                    <Text style={[styles.location, { color: subText }]}>
                      {hotel.address}
                      {stay.city ? '' : ` · ${hotel.city}`}
                    </Text>
                  </View>
                  {hotel.rating > 0 ? (
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingText}>{hotel.rating.toFixed(1)}</Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.amenities}>
                  {hotel.amenities.slice(0, 3).map((item) => (
                    <View key={item} style={styles.amenityItem}>
                      <Icon name="checkmark-circle" size={14} color="#4CAF50" />
                      <Text style={[styles.amenityText, { color: subText }]}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.cardBottom}>
                  {hotel.pricePerNight === null ? (
                    <Text style={[styles.price, { color: subText }]}>No rooms on sale</Text>
                  ) : (
                    <View>
                      <Text style={[styles.price, { color: textColor }]}>
                        {formatCurrency(hotel.pricePerNight, hotel.currency)}
                        <Text style={[styles.perNight, { color: subText }]}>/night</Text>
                      </Text>
                      {hotel.hasAvailability ? null : (
                        <Text style={styles.soldOutNote}>Full for these dates</Text>
                      )}
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.selectBtn}
                    onPress={() =>
                      navigation.navigate('HotelDetail', {
                        hotelId: hotel.id,
                        hotelName: hotel.name,
                        stay,
                      })
                    }
                  >
                    <Text style={styles.selectBtnText}>Select Room</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── Sort ── */}
      <Modal
        visible={showSort}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSort(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowSort(false)}>
          <View style={[styles.modalBox, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Sort By</Text>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => {
                setSort('price');
                setShowSort(false);
              }}
            >
              <Text style={[styles.modalOptionText, { color: textColor }]}>Price: Low to High</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => {
                setSort('rating');
                setShowSort(false);
              }}
            >
              <Text style={[styles.modalOptionText, { color: textColor }]}>Rating: High to Low</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalOption, { marginTop: 10 }]}
              onPress={() => {
                setSort(undefined);
                setShowSort(false);
              }}
            >
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* ── Price filter ── */}
      <Modal
        visible={showFilter}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilter(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFilter(false)}>
          <View style={[styles.modalBox, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Filter by Price</Text>

            {PRICE_FILTERS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={styles.modalOption}
                onPress={() => {
                  setMaxPrice(option.value);
                  setShowFilter(false);
                }}
              >
                <Text style={[styles.modalOptionText, { color: textColor }]}>{option.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.modalOption, { marginTop: 10 }]}
              onPress={() => {
                setMaxPrice(undefined);
                setShowFilter(false);
              }}
            >
              <Text style={styles.resetText}>Show All</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* ── Trip details: city, dates, guests ── */}
      <Modal
        visible={showTrip}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTrip(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.tripModalBox, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Trip Details</Text>

            <Text style={[styles.label, { color: subText }]}>Location</Text>
            <View style={styles.chipRow}>
              {CITIES.map((city) => (
                <TouchableOpacity
                  key={city || 'all'}
                  style={[
                    styles.chip,
                    { backgroundColor: isDark ? '#24382D' : '#E8E8E8' },
                    draftStay.city === city && styles.chipActive,
                  ]}
                  onPress={() => setDraftStay({ ...draftStay, city })}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: draftStay.city === city ? '#FFFFFF' : textColor },
                    ]}
                  >
                    {city || 'All cities'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: subText }]}>Check-in</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity style={styles.counterBtn} onPress={() => shiftCheckIn(-1)}>
                <Icon name="remove" size={20} color="#fff" />
              </TouchableOpacity>
              <Text style={[styles.counterValue, { color: textColor }]}>{draftStay.checkIn}</Text>
              <TouchableOpacity style={styles.counterBtn} onPress={() => shiftCheckIn(1)}>
                <Icon name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: subText }]}>Nights</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() =>
                  setDraftStay({
                    ...draftStay,
                    checkOut: addDays(draftStay.checkIn, Math.max(1, nights - 1)),
                  })
                }
              >
                <Icon name="remove" size={20} color="#fff" />
              </TouchableOpacity>
              <Text style={[styles.counterValue, { color: textColor }]}>{nights}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() =>
                  setDraftStay({
                    ...draftStay,
                    checkOut: addDays(draftStay.checkIn, Math.min(30, nights + 1)),
                  })
                }
              >
                <Icon name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: subText }]}>Guests</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() =>
                  setDraftStay({ ...draftStay, guests: Math.max(1, draftStay.guests - 1) })
                }
              >
                <Icon name="remove" size={20} color="#fff" />
              </TouchableOpacity>
              <Text style={[styles.counterValue, { color: textColor }]}>{draftStay.guests}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() =>
                  setDraftStay({ ...draftStay, guests: Math.min(12, draftStay.guests + 1) })
                }
              >
                <Icon name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() => {
                setStay(draftStay);
                setShowTrip(false);
              }}
            >
              <Text style={styles.applyBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  headerTitle: { fontSize: 22, fontWeight: '700' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },

  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 10,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterText: { fontSize: 14, fontWeight: '500' },
  searchRow: { paddingHorizontal: 20, marginBottom: 10 },
  searchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  searchChipText: { color: '#0A3D2B', fontWeight: '600', fontSize: 13 },

  centered: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  retryBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: { color: '#000', fontWeight: '700' },

  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
  },
  hotelImage: { width: '100%', height: 160 },
  imageFallback: { backgroundColor: '#E4E4E4', alignItems: 'center', justifyContent: 'center' },
  cardContent: { padding: 16 },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  hotelName: { fontSize: 17, fontWeight: '700' },
  location: { fontSize: 13, marginTop: 2 },
  ratingBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    height: 26,
    justifyContent: 'center',
  },
  ratingText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  amenityItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  amenityText: { fontSize: 12 },

  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: { fontSize: 16, fontWeight: '700' },
  perNight: { fontSize: 13, fontWeight: '400' },
  soldOutNote: { fontSize: 11, color: '#B3261E', fontWeight: '600', marginTop: 2 },
  selectBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  selectBtnText: { color: '#000', fontWeight: '700', fontSize: 14 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalBox: { width: '100%', borderRadius: 16, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  modalOption: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.15)',
  },
  modalOptionText: { fontSize: 16 },
  resetText: { color: '#D9A32A', fontWeight: '600' },

  tripModalBox: { width: '100%', borderRadius: 20, padding: 24, marginTop: 'auto' },
  label: { fontSize: 14, marginTop: 16, marginBottom: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  chipActive: { backgroundColor: '#0A3D2B' },
  chipText: { fontSize: 14, fontWeight: '500' },

  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  counterBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0A3D2B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterValue: { fontSize: 16, fontWeight: '700', minWidth: 110, textAlign: 'center' },
  applyBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 28,
  },
  applyBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
