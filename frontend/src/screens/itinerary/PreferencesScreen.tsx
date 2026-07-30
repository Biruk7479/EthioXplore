import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View, SafeAreaView, TextInput, TouchableOpacity, ScrollView, StatusBar, Modal, TouchableWithoutFeedback } from 'react-native';
import Colors from '../../constants/ItineraryColors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { PlanPreferences, TripPace } from '../../services/types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Preferences'>;
};

const Tag = ({ label, selected = false, onPress }: { label: string, selected?: boolean, onPress?: () => void }) => (
  <TouchableOpacity 
    style={[styles.tag, selected && styles.tagSelected]} 
    onPress={onPress}
  >
    <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{label}</Text>
  </TouchableOpacity>
);

const RadioButton = ({ label, selected = false, onPress }: { label: string, selected?: boolean, onPress?: () => void }) => (
  <TouchableOpacity 
    style={[styles.radioButton, selected && styles.radioButtonSelected]} 
    onPress={onPress}
  >
    <Text style={[styles.radioText, selected && styles.radioTextSelected]}>{label}</Text>
  </TouchableOpacity>
);

const DESTINATION_OPTIONS = [
  { label: 'Addis Ababa', value: 'addis-ababa' },
  { label: 'Lalibela', value: 'lalibela' },
  { label: 'Gondar', value: 'gondar' },
  { label: 'Bahir Dar', value: 'bahir-dar' },
  { label: 'Harar', value: 'harar' },
  { label: 'Simien Mountains', value: 'simien-mountains' },
];

const INTEREST_OPTIONS = [
  { label: 'Culture', value: 'culture' },
  { label: 'Adventure', value: 'adventure' },
  { label: 'Photography', value: 'photography' },
  { label: 'History', value: 'history' },
  { label: 'Food', value: 'food' },
  { label: 'Nature', value: 'nature' },
];

const DATE_OPTIONS = [
  { dates: 'Sep 1 - Sep 6, 2026', duration: 6, startDate: '2026-09-01' },
  { dates: 'Oct 10 - Oct 16, 2026', duration: 7, startDate: '2026-10-10' },
  { dates: 'Dec 20 - Jan 3, 2027', duration: 15, startDate: '2026-12-20' },
  { dates: 'Jan 12 - Jan 18, 2027', duration: 7, startDate: '2027-01-12' },
];

const travelersForGroup = (group: string): number => {
  if (group === 'Solo') return 1;
  if (group === 'Family') return 4;
  return 2;
};

export default function PreferencesScreen({ navigation }: Props) {
  const [who, setWho] = useState('Couple');
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['culture', 'history']);
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>(['addis-ababa', 'lalibela']);
  const [budget, setBudget] = useState('1200');
  const [pace, setPace] = useState<TripPace>('balanced');

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };
  
  const toggleDestination = (dest: string) => {
    setSelectedDestinations(prev => 
      prev.includes(dest) 
        ? prev.filter(d => d !== dest)
        : [...prev, dest]
    );
  };

  const handleCreatePlan = () => {
    const parsedBudget = Number(budget);

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      Alert.alert('Budget needed', 'Enter a trip budget greater than zero.');
      return;
    }

    const preferences: PlanPreferences = {
      duration: selectedDate.duration,
      budget: parsedBudget,
      interests: selectedInterests.length > 0 ? selectedInterests : ['culture'],
      destinations: selectedDestinations,
      pace,
      travelers: travelersForGroup(who),
      startDate: selectedDate.startDate,
    };

    navigation.navigate('Loading', { preferences });
  };
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Trip Preferences</Text>
            <Text style={styles.subtitle}>Tell us about your trip</Text>
          </View>
        </View>

        {/* Where are you going? */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Where are you going?</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Search destinations" 
            placeholderTextColor={Colors.textSecondary}
          />
          <View style={styles.tagsContainer}>
            {DESTINATION_OPTIONS.map((destination) => (
              <Tag
                key={destination.value}
                label={destination.label}
                selected={selectedDestinations.includes(destination.value)}
                onPress={() => toggleDestination(destination.value)}
              />
            ))}
          </View>
        </View>

        {/* When are you traveling? */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When are you traveling?</Text>
          <TouchableOpacity 
            style={styles.dateInputContainer}
            onPress={() => setDateModalVisible(true)}
          >
            <Text style={styles.dateText}>{selectedDate.dates}</Text>
            <Text style={styles.durationText}>{selectedDate.duration} Days</Text>
          </TouchableOpacity>
        </View>

        {/* Who is traveling? */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Who is traveling?</Text>
          <View style={styles.radioContainer}>
            <RadioButton label="Solo" selected={who === 'Solo'} onPress={() => setWho('Solo')} />
            <RadioButton label="Couple" selected={who === 'Couple'} onPress={() => setWho('Couple')} />
            <RadioButton label="Family" selected={who === 'Family'} onPress={() => setWho('Family')} />
          </View>
        </View>

        {/* What are your interests? */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What are your interests?</Text>
          <View style={styles.tagsContainer}>
            {INTEREST_OPTIONS.map((interest) => (
              <Tag
                key={interest.value}
                label={interest.label}
                selected={selectedInterests.includes(interest.value)}
                onPress={() => toggleInterest(interest.value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget and pace</Text>
          <TextInput
            style={styles.input}
            value={budget}
            onChangeText={setBudget}
            keyboardType="numeric"
            placeholder="Budget in USD"
            placeholderTextColor={Colors.textSecondary}
          />
          <View style={styles.radioContainer}>
            <RadioButton label="Relaxed" selected={pace === 'relaxed'} onPress={() => setPace('relaxed')} />
            <RadioButton label="Balanced" selected={pace === 'balanced'} onPress={() => setPace('balanced')} />
            <RadioButton label="Packed" selected={pace === 'packed'} onPress={() => setPace('packed')} />
          </View>
        </View>

      </ScrollView>
      
      {/* Footer CTA */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.ctaButton}
          onPress={handleCreatePlan}
        >
          <Text style={styles.ctaButtonText}>Create New AI Plan</Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker Modal */}
      <Modal
        visible={dateModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setDateModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDateModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Select Travel Dates</Text>
                
                {DATE_OPTIONS.map((item, index) => (
                  <TouchableOpacity 
                    key={index}
                    style={styles.modalOption}
                    onPress={() => {
                      setSelectedDate(item);
                      setDateModalVisible(false);
                    }}
                  >
                    <Text style={styles.modalOptionDates}>{item.dates}</Text>
                    <Text style={styles.modalOptionDuration}>{item.duration} Days</Text>
                  </TouchableOpacity>
                ))}
                
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 5,
    zIndex: 10,
  },
  backButtonText: {
    fontSize: 24,
    color: '#B8860B', // Dark yellow/gold arrow
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textMain,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textMain,
    marginBottom: 16,
  },
  input: {
    height: 56,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.textMain,
    marginBottom: 16,
  },
  dateInputContainer: {
    height: 56,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 16,
    color: Colors.textMain,
  },
  durationText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.lightGray,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  tagSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: Colors.primary,
  },
  tagText: {
    fontSize: 14,
    color: Colors.textMain,
  },
  tagTextSelected: {
    color: Colors.primary,
    fontWeight: '500',
  },
  radioContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  radioButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  radioButtonSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#E8F5E9',
  },
  radioText: {
    fontSize: 16,
    color: Colors.textMain,
  },
  radioTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 32, // for safe area
    backgroundColor: Colors.background,
  },
  ctaButton: {
    backgroundColor: '#1E7C3A',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textMain,
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  modalOptionDates: {
    fontSize: 16,
    color: Colors.textMain,
  },
  modalOptionDuration: {
    fontSize: 14,
    color: Colors.textSecondary,
  }
});
