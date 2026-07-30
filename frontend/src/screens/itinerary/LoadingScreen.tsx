import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, SafeAreaView, StatusBar, TouchableOpacity, ScrollView } from 'react-native';
import Colors from '../../constants/ItineraryColors';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { planTrip } from '../../services/trips';

type Props = NativeStackScreenProps<RootStackParamList, 'Loading'>;

const LoadingItem = ({ text, status }: { text: string, status: 'checked' | 'pending' }) => (
  <View style={styles.loadingItem}>
    <Text style={styles.loadingText}>{text}</Text>
    <View style={[
      styles.iconCircle, 
      status === 'checked' ? styles.iconChecked : styles.iconPending
    ]}>
      {status === 'checked' && <Text style={styles.checkMark}>✓</Text>}
    </View>
  </View>
);

const LargeStar = () => (
  <View style={styles.starCircle}>
    <View style={styles.starCore}>
      <View style={[styles.starPart, styles.starHorizontal]} />
      <View style={[styles.starPart, styles.starVertical]} />
    </View>
  </View>
);

export default function LoadingScreen({ navigation, route }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timer1 = setTimeout(() => setCurrentStep(1), 1000);
    const timer2 = setTimeout(() => setCurrentStep(2), 2000);
    const timer3 = setTimeout(() => setCurrentStep(3), 3000);
    const timer4 = setTimeout(() => setCurrentStep(4), 4000);

    const generatePlan = async () => {
      setError('');

      try {
        const itinerary = await planTrip(route.params.preferences);
        if (!cancelled) {
          setCurrentStep(4);
          navigation.replace('TripSummary', { itinerary });
        }
      } catch (err) {
        if (!cancelled) {
          setError(apiErrorMessage(err, 'Could not generate a plan right now.'));
        }
      }
    };

    generatePlan();
    
    return () => {
      cancelled = true;
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [navigation, route.params.preferences, retryKey]);

  const retry = () => {
    setCurrentStep(0);
    setRetryKey((key) => key + 1);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <View style={styles.logoRow}>
              {/* Small logo placeholder */}
              <Text style={styles.logoTitle}>EthioXplore AI</Text>
            </View>
          </View>

          <ScrollView 
            style={styles.content} 
            contentContainerStyle={{ flexGrow: 1, alignItems: 'center', paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.animationContainer}>
              {error ? <Text style={styles.errorMark}>!</Text> : <LargeStar />}
            </View>

            <Text style={styles.subtitle}>
              {error ? error : 'Our AI is analyzing the best options for you'}
            </Text>

            <View style={styles.listContainer}>
              <LoadingItem text="Analyzing destinations" status={currentStep >= 1 ? "checked" : "pending"} />
              <LoadingItem text="Finding best experiences" status={currentStep >= 2 ? "checked" : "pending"} />
              <LoadingItem text="Optimizing routes" status={currentStep >= 3 ? "checked" : "pending"} />
              <LoadingItem text="Building your itinerary" status={currentStep >= 4 ? "checked" : "pending"} />
            </View>

            {error ? (
              <View style={styles.errorActions}>
                <TouchableOpacity style={styles.retryButton} onPress={retry}>
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.goBack()}>
                  <Text style={styles.secondaryButtonText}>Edit Preferences</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ActivityIndicator color={Colors.primary} style={styles.spinner} />
            )}
          </ScrollView>
        </View>
        
        <View style={styles.footer}>
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>This may take up to 30 seconds</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 10,
    marginBottom: 40,
  },
  backButtonText: {
    fontSize: 24,
    color: '#B8860B', // Dark yellow/gold arrow
    marginRight: 20,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textMain,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
  },
  animationContainer: {
    marginVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  starCore: {
    position: 'relative',
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  starPart: {
    position: 'absolute',
    backgroundColor: Colors.primary,
  },
  starHorizontal: {
    width: 80,
    height: 20,
    borderRadius: 10,
  },
  starVertical: {
    width: 20,
    height: 80,
    borderRadius: 10,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 40,
    textAlign: 'center',
  },
  listContainer: {
    width: '100%',
  },
  loadingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textMain,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconChecked: {
    backgroundColor: Colors.primary,
  },
  iconPending: {
    backgroundColor: '#E0E0E0',
  },
  checkMark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  infoBox: {
    backgroundColor: Colors.lightGray,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  spinner: {
    marginTop: 20,
  },
  errorMark: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FDECEC',
    color: '#B42318',
    fontSize: 48,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 96,
  },
  errorActions: {
    width: '100%',
    marginTop: 24,
    gap: 12,
  },
  retryButton: {
    backgroundColor: '#1E7C3A',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  secondaryButtonText: {
    color: Colors.textMain,
    fontSize: 16,
    fontWeight: '700',
  },
});
