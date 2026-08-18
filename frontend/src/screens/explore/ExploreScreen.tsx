import React, { useState } from 'react';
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
import { Photos } from '../../constants/photos';

const categories = ['All', 'Heritage', 'Nature', 'Culture', 'Adventure'];

const destinations = [
  {
    id: '1',
    name: 'Rock-Hewn Churches of Lalibela',
    region: 'Amhara Region · Heritage',
    rating: 4.9,
    image: Photos.lalibela,
    tag: 'UNESCO',
  },
  {
    id: '2',
    name: 'Simien Mountains National Park',
    region: 'Gondar, Amhara · Wildlife',
    rating: 4.8,
    image: Photos.simien,
    tag: 'Nature',
  },
  {
    id: '3',
    name: 'Axum Obelisks',
    region: 'Tigray · Heritage',
    rating: 4.7,
    image: Photos.axum,
    tag: 'Heritage',
  },
  {
    id: '4',
    name: 'Lake Tana Monasteries',
    region: 'Bahir Dar · Culture',
    rating: 4.6,
    image: Photos.danakil,
    tag: 'Culture',
  },
];

export default function ExploreScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const filtered = destinations.filter((d) => {
    const matchCategory =
      activeCategory === 'All' ||
      d.tag.toLowerCase().includes(activeCategory.toLowerCase()) ||
      d.region.toLowerCase().includes(activeCategory.toLowerCase());
    const matchSearch =
      !search.trim() ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.region.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Green Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Discover Ethiopia</Text>
        <Text style={styles.headerSub}>Where will your story begin?</Text>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Icon name="search" size={18} color="#888" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations, experiences..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <Icon name="options-outline" size={20} color="#0A3D2B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories. flexGrow/flexShrink: 0 keeps this row sized to its own content —
          without it, React Native Web lets a horizontal ScrollView collapse and the
          vertical list below renders on top of it instead of underneath. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
        style={styles.categoriesScroll}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.catChip,
              activeCategory === cat && styles.catChipActive,
            ]}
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

      <Text style={[styles.sectionTitle, { color: textColor }]}>Featured Destinations</Text>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        {filtered.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, { backgroundColor: cardBg }]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('DestinationDetail', { destination: item })}
          >
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: textColor }]}>{item.name}</Text>
              <Text style={[styles.cardRegion, { color: subText }]}>{item.region}</Text>
              <View style={styles.cardFooter}>
                <View style={styles.ratingRow}>
                  <Icon name="star" size={14} color="#D9A32A" />
                  <Text style={[styles.ratingText, { color: textColor }]}>{item.rating}</Text>
                </View>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{item.tag}</Text>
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
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backBtn: { marginBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 4, marginBottom: 16 },
  searchRow: { flexDirection: 'row', gap: 10 },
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
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#D9A32A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesScroll: { flexGrow: 0, flexShrink: 0 },
  categories: { paddingHorizontal: 16, paddingVertical: 16, gap: 8 },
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 18,
    overflow: 'hidden',
  },
  cardImage: { width: '100%', height: 160 },
  cardBody: { padding: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  cardRegion: { fontSize: 13, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 13, fontWeight: '600' },
  tag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  tagText: { color: '#0A3D2B', fontSize: 11, fontWeight: '600' },
});