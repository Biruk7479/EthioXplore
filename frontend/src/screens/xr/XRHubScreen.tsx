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
  Linking,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { Photos } from '../../constants/photos';

const filters = ['All', '3D MODELS', 'VR TOURS', 'AR SITES', 'NATURE', 'HERITAGES'];

const xrItems = [
  {
    // Ships with the app and opens in the built-in Three.js viewer rather than a browser.
    id: '0',
    title: 'Heritage Model (in-app viewer)',
    views: 'Bundled',
    rating: 'Three.js',
    image: 'https://images.unsplash.com/photo-1567878570818-77bb7d1e3d78?q=80&w=600&auto=format&fit=crop',
    url: '',
    local: true,
  },
  {
    id: '1',
    title: 'LALIBELA Churches',
    views: '2.8K Views',
    rating: '4.9 Rating',
    image: Photos.lalibela,
    url: 'https://sketchfab.com/3d-models/lalibela-rock-hewn-churches-ethiopia',
  },
  {
    id: '2',
    title: 'National Museum of Ethiopia',
    views: '1.5K Views',
    rating: '4.6 Rating',
    image: Photos.museum,
    url: 'https://sketchfab.com',
  },
  {
    id: '3',
    title: 'Sof Omar Caves',
    views: '980 Views',
    rating: '4.5 Rating',
    image: Photos.sofOmar,
    url: 'https://sketchfab.com',
  },
  {
    id: '4',
    title: 'Monolithic Church of St. George',
    views: '3.1K Views',
    rating: '4.9 Rating',
    image: Photos.church,
    url: 'https://sketchfab.com',
  },
];

export default function XRHubScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const openInBrowser = (url: string) => {
    Linking.openURL(url).catch(() => {
      // fallback
      Linking.openURL('https://sketchfab.com');
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.logoRow}>
          <Text style={styles.logoText}>EthioXplore</Text>
          <Text style={styles.logoSub}>EXPLORE ETHIOPIA. EXPERIENCE MORE</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.pageTitle}>3D/XR Hub</Text>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Icon name="search" size={18} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for category..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity style={styles.searchBtn}>
          <Icon name="search" size={20} color="#0A3D2B" />
        </TouchableOpacity>
      </View>

      {/* Filters. Fixed to its own height so the grid below doesn't render on top of it. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
        style={styles.filtersScroll}
      >
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, activeFilter === f && styles.filterActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Grid */}
      <ScrollView contentContainerStyle={styles.grid}>
        {xrItems.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: cardBg }]}>
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>360°</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={[styles.cardMeta, { color: subText }]}>
                {item.views} · {item.rating}
              </Text>
              <Text style={[styles.cardMeta, { color: subText }]}>Full 3D Model</Text>
              <TouchableOpacity
                style={styles.exploreBtn}
                onPress={() =>
                  (item as { local?: boolean }).local
                    ? navigation.navigate('ThreeDViewer', { title: item.title })
                    : openInBrowser(item.url)
                }
              >
                <Text style={styles.exploreText}>
                  {(item as { local?: boolean }).local ? 'VIEW IN 3D' : 'EXPLORE 3D'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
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
    backgroundColor: '#0A3D2B',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  logoRow: { alignItems: 'center' },
  logoText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  logoSub: { color: 'rgba(255,255,255,0.7)', fontSize: 8, letterSpacing: 0.5 },
  pageTitle: {
    color: '#0A3D2B',
    fontSize: 22,
    fontWeight: '800',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  searchBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#D9A32A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersScroll: { flexGrow: 0, flexShrink: 0 },
  filters: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
    marginRight: 8,
  },
  filterActive: { backgroundColor: '#0A3D2B' },
  filterText: { fontSize: 12, fontWeight: '600', color: '#555' },
  filterTextActive: { color: '#fff' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 30,
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
  },
  cardImage: { width: '100%', height: 110 },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  cardBody: { padding: 10 },
  cardTitle: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  cardMeta: { fontSize: 11, marginBottom: 2 },
  exploreBtn: {
    backgroundColor: '#D9A32A',
    borderRadius: 20,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  exploreText: { color: '#000', fontWeight: '800', fontSize: 12 },
});