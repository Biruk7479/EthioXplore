import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image } from 'react-native';
import { colors } from '../constants/colors';

const LandingScreen = ({ navigation }: any) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // progress bar timer that navigates when complete
    Animated.timing(progress, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: false,
    }).start(() => {
      navigation.replace('Onboarding');
    });

    return () => {
      progress.stopAnimation();
    };
  }, [navigation, progress]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/images/logoNoBackground.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        
      </View>

      <Text style={styles.title}>
        <Text style={styles.titlePrimary}>Ethio</Text>
        <Text style={styles.titleHighlight}>Xplore</Text>
      </Text>
      <Text style={styles.subtitle}>Explore Ethiopia.{"\n"}Experience More.</Text>
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <Animated.View
            style={[
              styles.progressBar,
              { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoBox: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  logoText: {
    color: colors.primary,
    fontSize: 64,
    fontWeight: '900',
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: 24,
  },
  logoContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  planeOrbit: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  title: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  titlePrimary: {
    color: '#fff',
  },
  titleHighlight: {
    color: '#E3A91D',
  },
  subtitle: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  progressContainer: {
    width: '80%',
    alignItems: 'center',
    marginTop: 10,
  },
  progressBackground: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#E3A91D',
  },
});

export default LandingScreen;
