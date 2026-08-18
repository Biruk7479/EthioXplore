import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  StatusBar,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { Photos } from '../../constants/photos';
import { colors } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

const featuredSlides = [
  {
    title: 'Ethiopia Discovery',
    subtitle: 'Addis Ababa, Lalibela, Axum & more',
    image: Photos.lalibela,
  },
  {
    title: 'Simien Mountains',
    subtitle: 'UNESCO World Heritage Site',
    image: Photos.simien,
  },
  {
    title: 'Lalibela Rock Churches',
    subtitle: 'Ancient Wonder of Ethiopia',
    image: Photos.church,
  },
];

const quickActions = [
  { title: 'AI Planner', icon: 'sparkles-outline', screen: 'AITripIntro' },
  { title: '3D/XR', icon: 'cube-outline', screen: 'XRHub' },
  { title: 'Events', icon: 'calendar-outline', screen: 'EventsList' },
  { title: 'Hotels', icon: 'bed-outline', screen: 'HotelList' },
] as const;

const destinations = [
  { name: 'Axum', image: Photos.axum },
  { name: 'Simien', image: Photos.highlands },
  { name: 'Bale', image: Photos.bale },
];

const HomeScreen = ({ navigation }: any) => {
  const { isDark } = useTheme();
  const carouselRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [search, setSearch] = useState('');

  const bg = isDark ? colors.darkBackground : colors.background;
  const cardBg = isDark ? colors.darkCard : colors.card;
  const textColor = isDark ? colors.darkText : colors.text;
  const subText = isDark ? '#9A9A9A' : '#888888';
  const searchBg = isDark ? colors.darkCard : '#F5F5F5';
  const iconColor = isDark ? '#E8E8E8' : '#0A3D2B';

  // Advance the featured carousel on a timer; dragging it updates currentIndex, so the timer
  // always continues from wherever the traveller left it.
  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (currentIndex + 1) % featuredSlides.length;
      carouselRef.current?.scrollTo({ x: nextIndex * CARD_WIDTH, animated: true });
      setCurrentIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex]);

  const onCarouselScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentIndex(Math.round(event.nativeEvent.contentOffset.x / CARD_WIDTH));
  };

  const handleQuickAction = (screen: string | null) => {
    if (screen) {
      navigation.navigate(screen);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={bg} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Image
              source={require('../../assets/images/logoNoBackground.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <View>
              <Text style={[styles.logoText, { color: isDark ? '#fff' : colors.primary }]}>EthioXplore</Text>
              <Text style={[styles.tagline, { color: subText }]}>Explore Ethiopia. Experience More.</Text>
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: searchBg }]}>
          <Icon name="search" size={20} color={subText} style={{ marginRight: 10 }} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Search hotels by name or place…"
            placeholderTextColor={subText}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            onSubmitEditing={() => navigation.navigate('HotelList', { search: search.trim() })}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
              <Icon name="close-circle" size={18} color={subText} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Featured Carousel */}
        <View style={styles.featuredContainer}>
          <ScrollView
            ref={carouselRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onCarouselScroll}
            decelerationRate="fast"
            snapToInterval={CARD_WIDTH}
          >
            {featuredSlides.map((item) => (
              <View key={item.title} style={styles.featuredCard}>
                <Image source={{ uri: item.image }} style={styles.featuredImage} />
                <View style={styles.overlay} />
                <View style={styles.featuredContent}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.featuredTitle}>{item.title}</Text>
                    <Text style={styles.featuredSubtitle}>{item.subtitle}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.exploreBtn}
                    onPress={() => navigation.navigate('Explore')}
                  >
                    <Text style={styles.exploreText}>Explore</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.pagination}>
            {featuredSlides.map((item, index) => (
              <View
                key={item.title}
                style={[styles.dot, index === currentIndex && styles.dotActive]}
              />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Quick Actions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
                <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.quickGrid}>
            {quickActions.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickItem}
                onPress={() => handleQuickAction(item.screen)}
              >
                <View style={[styles.quickIconBox, { backgroundColor: cardBg }]}>
                  <Icon name={item.icon} size={26} color={iconColor} />
                </View>
                <Text style={[styles.quickLabel, { color: textColor }]}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Popular Destinations */}
        <View style={[styles.section, { marginBottom: 30 }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Popular Destinations</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 20 }}
          >
            {destinations.map((item, index) => (
              <TouchableOpacity
                  key={index}
                  style={styles.destCard}
                onPress={() => navigation.navigate('Explore')}
              >
            <Image source={{ uri: item.image }} style={styles.destImage} />
            <Text style={[styles.destName, { color: textColor }]}>{item.name}</Text>
            </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    width: 48,
    height: 48,
    marginRight: 12,
    borderRadius: 12,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0A3D2B',
  },
  tagline: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 20,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  featuredContainer: {
    height: 240,
    marginBottom: 24,
  },
  featuredCard: {
    width: width - 40,
    marginHorizontal: 20,
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  featuredContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 18,
  },
  featuredTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  featuredSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 4,
  },
  exploreBtn: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 12,
  },
  exploreText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 14,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: -22,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  dotActive: {
    backgroundColor: '#D9A32A',
    width: 18,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  viewAll: {
    fontSize: 14,
    color: '#D9A32A',
    fontWeight: '600',
  },
  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickItem: {
    alignItems: 'center',
    width: '23%',
  },
  quickIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickLabel: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  destCard: {
    width: 140,
    marginRight: 14,
  },
  destImage: {
    width: 140,
    height: 100,
    borderRadius: 16,
  },
  destName: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
  },
});

export default HomeScreen;