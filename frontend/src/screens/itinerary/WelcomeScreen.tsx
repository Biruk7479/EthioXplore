import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, StatusBar, ScrollView, ImageBackground } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Welcome'>;
};

const FeatureItem = ({ title, subtitle }: { title: string, subtitle: string }) => (
  <View style={styles.featureItem}>
    <View style={styles.iconContainer}>
      <View style={styles.iconDot} />
    </View>
    <View style={styles.featureTextContainer}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureSubtitle}>{subtitle}</Text>
    </View>
  </View>
);

const LogoStar = () => (
  <View style={styles.logoStarContainer}>
    <View style={[styles.starPart, styles.starPartSmall]} />
    <View style={[styles.starPart, styles.starPartLarge]} />
  </View>
);

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <ImageBackground 
      source={{ uri: 'https://images.unsplash.com/photo-1518331599385-f55a16d0046e?q=80&w=600&auto=format&fit=crop' }} 
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header - Close Button. As a tab there is nothing to go back to, so fall back Home. */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() =>
            navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home')
          }
        >
          <Text style={styles.closeButtonText}>X</Text>
        </TouchableOpacity>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroText}>
            Plan your Perfect{'\n'}
            <Text style={styles.heroTextGreen}>Ethiopian adventure</Text>
          </Text>
          <Text style={styles.heroSubtext}>
            Our Ai Create a personalized itinerary{'\n'}
            just for you in seconds
          </Text>
        </View>

        {/* Features List */}
        <View style={styles.featuresList}>
          <FeatureItem 
            title="Personalized Itinerary" 
            subtitle="Tailored to your preferences" 
          />
          <FeatureItem 
            title="Local Experiences" 
            subtitle="Discover hidden gems" 
          />
          <FeatureItem 
            title="Smart Recommendation" 
            subtitle="Best places, times tips" 
          />
        </View>

        {/* Spacer to push buttons to the bottom */}
        <View style={styles.spacer} />

        {/* Call to Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={[styles.button, styles.buttonPrimary]}
            onPress={() => navigation.navigate('Preferences')}
          >
            <Text style={styles.buttonPrimaryText}>Create New AI Plan</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => navigation.navigate('Preferences')}
          >
            <Text style={styles.buttonSecondaryText}>Refine Preferences</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  closeButton: {
    marginBottom: 20,
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  logoStarContainer: {
    width: 50,
    height: 50,
    marginRight: 10,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  starPart: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  starPartLarge: {
    width: 30,
    height: 30,
    backgroundColor: '#1E4620', // Dark green star
    bottom: 5,
    left: 5,
  },
  starPartSmall: {
    width: 15,
    height: 15,
    backgroundColor: '#E8B923', // Yellow star
    top: 5,
    right: 5,
  },
  logoTextContainer: {
    justifyContent: 'center',
  },
  logoTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.5,
  },
  logoSubtitle: {
    fontSize: 12,
    color: '#666666',
    marginTop: -2,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heroText: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    color: '#000000',
    lineHeight: 36,
  },
  heroTextGreen: {
    color: '#1E4620', // Matching the dark green from the logo
  },
  heroSubtext: {
    fontSize: 14,
    textAlign: 'center',
    color: '#333333',
    marginTop: 15,
    lineHeight: 20,
  },
  featuresList: {
    marginTop: 10,
    alignItems: 'center',
    width: '100%',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    width: '90%',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F5E9', // Light green background
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#16A34A', // Vibrant green dot
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  featureSubtitle: {
    fontSize: 13,
    color: '#888888',
  },
  spacer: {
    flex: 1,
  },
  actionSection: {
    width: '100%',
  },
  button: {
    width: '100%',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonPrimary: {
    backgroundColor: '#1E7C3A', // Primary green button
  },
  buttonPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonSecondary: {
    backgroundColor: '#D9D9D9', // Light gray button
  },
  buttonSecondaryText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  }
});
