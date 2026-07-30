import React, { useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, Dimensions, FlatList, NativeSyntheticEvent, NativeScrollEvent, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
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

  const handleNext = () => {
    if (currentIndex === slides.length - 1) {
      navigation.navigate('Login');
    } else {
      swiperRef.current?.scrollToIndex({ index: currentIndex + 1 });
    }
  };

  const handleSkip = () => {
    navigation.navigate('Login');
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(nextIndex);
  };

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
            <View
              key={index}
              style={[styles.dot, { backgroundColor: index === currentIndex ? colors.primary : '#ccc' }]}
            />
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
  dot: { width: 10, height: 10, borderRadius: 5, marginHorizontal: 6 },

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
