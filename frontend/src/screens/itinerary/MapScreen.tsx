import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, StatusBar, ImageBackground } from 'react-native';
import type { DimensionValue } from 'react-native';
import Colors from '../../constants/ItineraryColors';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Map'>;

const PIN_POSITIONS: Array<{ top: DimensionValue; left: DimensionValue }> = [
  { top: '55%', left: '42%' },
  { top: '35%', left: '50%' },
  { top: '28%', left: '44%' },
  { top: '38%', left: '37%' },
  { top: '48%', left: '58%' },
  { top: '65%', left: '47%' },
];

export default function MapScreen({ navigation, route }: Props) {
  const itinerary = route.params?.itinerary;
  const destinations = itinerary?.destinations ?? ['Addis Ababa'];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ImageBackground 
        source={require('../../assets/ethiopia_map.gif')} 
        style={styles.mapBackground}
        resizeMode="cover"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        {destinations.map((destination, index) => (
          <View
            key={`${destination}-${index}`}
            style={[styles.pin, PIN_POSITIONS[index % PIN_POSITIONS.length]]}
          >
            <View style={styles.pinDot} />
            <Text style={styles.pinText}>{destination}</Text>
          </View>
        ))}

        <View style={styles.bottomCard}>
          <Text style={styles.cardTitle}>Your Route Overview</Text>
          <Text style={styles.cardSubtitle}>
            {destinations.length} Destinations • {itinerary?.duration ?? 1} Days
          </Text>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mapBackground: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    flexDirection: 'row',
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  pin: {
    position: 'absolute',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pinDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  pinText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  bottomCard: {
    position: 'absolute',
    bottom: 40,
    left: 24,
    right: 24,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textMain,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
