import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import Colors from '../../constants/ItineraryColors';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { PlannedActivity } from '../../services/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Itinerary'>;

const TimelineItem = ({ activity, isLast = false }: { activity: PlannedActivity, isLast?: boolean }) => (
  <View style={styles.timelineItem}>
    <View style={styles.timelineGraphic}>
      <View style={styles.timelineDot} />
      {!isLast && <View style={styles.timelineLine} />}
    </View>
    <View style={styles.timelineContent}>
      <Text style={styles.timelineTime}>{activity.time}</Text>
      <Text style={styles.timelineTitle}>{activity.title}</Text>
      <Text style={styles.timelineSubtitle}>{activity.description}</Text>
      <Text style={styles.timelineMeta}>
        {activity.location} • {activity.durationMinutes} min • ${activity.estimatedCost}
      </Text>
    </View>
  </View>
);

export default function ItineraryScreen({ navigation, route }: Props) {
  const { itinerary } = route.params;
  const [activeDay, setActiveDay] = useState(itinerary.days[0]?.day ?? 1);
  const selectedDay = itinerary.days.find((day) => day.day === activeDay) ?? itinerary.days[0];
  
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
            <Text style={styles.title}>Day {selectedDay.day}</Text>
            <Text style={styles.subtitle}>
              {selectedDay.date ? `${selectedDay.date} • ` : ''}{selectedDay.city}
            </Text>
          </View>
        </View>

        {/* Day Tabs */}
        <ScrollView
          horizontal
          style={styles.dayTabsScroll}
          contentContainerStyle={styles.dayTabs}
          showsHorizontalScrollIndicator={false}
        >
          {itinerary.days.map(day => (
            <TouchableOpacity 
              key={day.day} 
              style={[styles.dayTab, activeDay === day.day && styles.dayTabActive]}
              onPress={() => setActiveDay(day.day)}
            >
              <Text style={[styles.dayTabText, activeDay === day.day && styles.dayTabTextActive]}>
                Day {day.day}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Timeline */}
        <View style={styles.timelineContainer}>
          {selectedDay.transferNote ? (
            <View style={styles.transferCard}>
              <Text style={styles.transferTitle}>Transfer</Text>
              <Text style={styles.transferText}>{selectedDay.transferNote}</Text>
            </View>
          ) : null}
          {selectedDay.activities.map((activity, index) => (
            <TimelineItem
              key={activity.id}
              activity={activity}
              isLast={index === selectedDay.activities.length - 1}
            />
          ))}
        </View>

        <View style={styles.daySummaryCard}>
          <Text style={styles.daySummaryTitle}>{selectedDay.summary}</Text>
          <Text style={styles.daySummaryText}>
            Estimated activity cost: ${selectedDay.estimatedCost}
          </Text>
        </View>

      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.ctaButton}
          onPress={() => navigation.navigate('Map', { itinerary })}
        >
          <Text style={styles.ctaButtonText}>View On Map</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    marginBottom: 20,
    alignItems: 'center',
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 24,
    top: 10,
    zIndex: 10,
  },
  backButtonText: {
    fontSize: 24,
    color: '#B8860B',
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textMain,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMain,
  },
  dayTabsScroll: {
    marginBottom: 30,
  },
  dayTabs: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 10,
  },
  dayTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  dayTabActive: {
    backgroundColor: '#0D8241', // Darker green
  },
  dayTabText: {
    fontSize: 14,
    color: Colors.textMain,
  },
  dayTabTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  timelineContainer: {
    paddingHorizontal: 24,
    marginBottom: 30,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 0,
    minHeight: 120, // To give space for the line
  },
  timelineGraphic: {
    alignItems: 'center',
    width: 30,
    marginRight: 15,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F3D250', // Yellow dot
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#1E7C3A', // Green line
    marginTop: -8, // tuck under dot
    marginBottom: -8,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: '#1E2C22',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    justifyContent: 'center',
  },
  timelineTime: {
    color: '#F3D250',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  timelineTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  timelineSubtitle: {
    color: '#AAAAAA',
    fontSize: 13,
    lineHeight: 19,
  },
  timelineMeta: {
    color: '#F7F5EF',
    fontSize: 12,
    marginTop: 10,
  },
  transferCard: {
    backgroundColor: '#F7F5EF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: 16,
    marginBottom: 20,
  },
  transferTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textMain,
    marginBottom: 6,
  },
  transferText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  daySummaryCard: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  daySummaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textMain,
    marginBottom: 4,
  },
  daySummaryText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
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
});
