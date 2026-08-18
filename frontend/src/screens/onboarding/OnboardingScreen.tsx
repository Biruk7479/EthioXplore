import React, { useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, Dimensions, FlatList, NativeSyntheticEvent, NativeScrollEvent, StyleSheet } from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    title: "Discover",
    subtitle: "Ethiopia like never before",
    description: "Plan smarter, explore deeper, and experience the real Ethiopia.",
    image: require('../../assets/images/discover.png'), 
  },
  {
    id: 2,
    title: "Plan your perfect trip",
    subtitle: "",
    description: "Get personalized itineraries, book trusted experiences, and stay organized on the go.",
    image: require('../../assets/images/plan.png'), 
  },
  {
    id: 3,
    title: "Explore with",
    subtitle: "confidence",
    description: "Real-time assistance, safety alerts, and local insights — all in one app.",
    image: require('../../assets/images/explore.png'), 
  },
];

type Slide = (typeof slides)[number];

const OnboardingScreen = ({ navigation }: any) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const swiperRef = useRef<FlatList<Slide>>(null);

  const goToSlide = (index: number) => {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    swiperRef.current?.scrollToIndex({ index: clamped, animated: true });
    setCurrentIndex(clamped);
  };

  const handleNext = () => {
    if (currentIndex === slides.length - 1) {
      navigation.navigate('Login');
    } else {
      goToSlide(currentIndex + 1);
    }
  };

  const handleSkip = () => {
    navigation.navigate('Login');
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(nextIndex);
  };

  // Each slide is exactly one screen wide, so scroll position for any index is
  // known up front — scrollToIndex needs this or it silently fails to scroll
  // before the list has measured its children (the bug behind "Next" not moving).
  const getItemLayout = (_: ArrayLike<Slide> | null | undefined, index: number) => ({
    length: width,
    offset: width * index,
    index,
  });

  return (
    <View style={styles.container}>
      {/* Skip Button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <FlatList
        ref={swiperRef}
        data={slides}
        horizontal
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => String(item.id)}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={getItemLayout}
        onScrollToIndexFailed={({ index }) => {
          // Fallback if a scroll is requested before layout is ready.
          setTimeout(() => swiperRef.current?.scrollToIndex({ index, animated: true }), 50);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Image source={item.image} style={styles.image} />
            <View style={styles.textContainer}>
              <Text style={styles.title}>{item.title}</Text>
              {item.subtitle ? <Text style={styles.subtitle}>{item.subtitle}</Text> : null}
              <Text style={styles.description}>{item.description}</Text>
            </View>
          </View>
        )}
        showsHorizontalScrollIndicator={false}
      />

      {/* Dots & Next Button */}
      <View style={styles.bottomContainer}>
        <View style={styles.dotsContainer}>
          {slides.map((_, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => goToSlide(index)}
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
              style={styles.dotTouchTarget}
            >
              <View
                style={[
                  styles.dot,
                  index === currentIndex ? styles.dotActive : styles.dotInactive,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          <Icon name="arrow-forward" size={24} color="#D9A32A" style={styles.arrowIcon} />
        </TouchableOpacity>

        {currentIndex === slides.length - 1 ? (
          <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.profileButtonText}>Go to Profile</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  skipButton: { position: 'absolute', top: 60, right: 30, zIndex: 10 },
  skipText: { color: '#666', fontSize: 16, fontWeight: '500' },

  slide: { width, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
  image: { width: '90%', height: 340, borderRadius: 20, marginBottom: 50 },

  textContainer: { paddingHorizontal: 30, alignItems: 'center' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#0A3D2B', textAlign: 'center' },
  subtitle: { fontSize: 32, fontWeight: 'bold', color: '#D9A32A', textAlign: 'center', marginTop: -8 },
  description: { fontSize: 16, color: '#555', textAlign: 'center', lineHeight: 26, marginTop: 12 },

  bottomContainer: { paddingHorizontal: 30, paddingBottom: 60, alignItems: 'center' },
  dotsContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 30 },
  dotTouchTarget: { padding: 4 },
  dot: { height: 10, borderRadius: 5 },
  dotActive: { width: 24, backgroundColor: colors.primary },
  dotInactive: { width: 10, backgroundColor: '#D8D8D8' },

  nextButton: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    minWidth: 200,
  },
  nextButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  arrowIcon: { marginLeft: 4 },
  profileButton: {
    marginTop: 16,
    backgroundColor: '#D9A32A',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 28,
  },
  profileButtonText: {
    color: '#0A3D2B',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default OnboardingScreen;
