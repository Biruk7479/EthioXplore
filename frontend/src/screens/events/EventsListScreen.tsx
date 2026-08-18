import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  StatusBar,
  useColorScheme,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useEvents } from '../../context/EventsContext';

const categories = ['All', 'Culture', 'Adventure', 'Music', 'Nature'];

export default function EventsListScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { events } = useEvents();

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const filtered = useMemo(() => {
    return events.filter((e) => {
      const matchCat =
        activeCategory === 'All' || e.category === activeCategory;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [events, activeCategory, search]);

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.navigate('OrganizerDashboard')}
          >
            <Icon name="grid-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Events</Text>
        <Text style={styles.headerSub}>Discover what’s happening in Ethiopia</Text>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Icon name="search" size={18} color="#888" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search events..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>
      </View>

      {/* Categories. Fixed to its own height so the list below doesn't render on top of it. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
        style={styles.categoriesScroll}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text
              style={[
                styles.catText,
                activeCategory === cat && styles.catTextActive,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}>
        {filtered.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, { backgroundColor: cardBg }]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.cardBody}>
              <View style={styles.tagRow}>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{item.category}</Text>
                </View>
                <Text style={[styles.spots, { color: subText }]}>
                  {item.capacity - item.booked} spots left
                </Text>
              </View>
              <Text style={[styles.cardTitle, { color: textColor }]}>{item.title}</Text>
              <View style={styles.metaRow}>
                <Icon name="location-outline" size={14} color={subText} />
                <Text style={[styles.meta, { color: subText }]}>{item.location}</Text>
              </View>
              <View style={styles.metaRow}>
                <Icon name="calendar-outline" size={14} color={subText} />
                <Text style={[styles.meta, { color: subText }]}>
                  {item.date} · {item.time}
                </Text>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.price}>ETB {item.price.toLocaleString()}</Text>
                <View style={styles.bookBtn}>
                  <Text style={styles.bookBtnText}>View</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: '#0A3D2B',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4, marginBottom: 14 },
  searchRow: { flexDirection: 'row' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  categoriesScroll: { flexGrow: 0, flexShrink: 0 },
  categories: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
    marginRight: 8,
  },
  catChipActive: { backgroundColor: '#0A3D2B' },
  catText: { fontSize: 13, fontWeight: '600', color: '#555' },
  catTextActive: { color: '#fff' },
  card: { borderRadius: 18, overflow: 'hidden', marginBottom: 16 },
  cardImage: { width: '100%', height: 150 },
  cardBody: { padding: 14 },
  tagRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagText: { color: '#0A3D2B', fontSize: 11, fontWeight: '600' },
  spots: { fontSize: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  meta: { fontSize: 13 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  price: { fontSize: 16, fontWeight: '800', color: '#0A3D2B' },
  bookBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bookBtnText: { color: '#000', fontWeight: '700', fontSize: 13 },
});