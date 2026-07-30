import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView, StatusBar, ImageBackground } from 'react-native';
import Colors from '../../constants/ItineraryColors';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'TripSummary'>;

const StatItem = ({ label, value }: { label: string, value: string }) => (
  <View style={styles.statItem}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const HighlightItem = ({ title, subtitle }: { title: string, subtitle: string }) => (
  <View style={styles.highlightItem}>
    <View style={styles.highlightIcon} />
    <View style={styles.highlightTextContainer}>
      <Text style={styles.highlightTitle}>{title}</Text>
      <Text style={styles.highlightSubtitle}>{subtitle}</Text>
    </View>
  </View>
);

const formatUsd = (value: number): string => `$${Math.round(value).toLocaleString()}`;

const formatDateRange = (dates: Array<string | null>): string => {
  const validDates = dates.filter((date): date is string => Boolean(date));
  if (validDates.length === 0) return 'Generated from your preferences';
  if (validDates.length === 1) return `Generated for ${validDates[0]}`;
  return `Generated for ${validDates[0]} - ${validDates[validDates.length - 1]}`;
};

export default function TripSummaryScreen({ navigation, route }: Props) {
  const { itinerary } = route.params;
  const activityCount = itinerary.days.reduce((total, day) => total + day.activities.length, 0);
  const highlights = itinerary.days
    .flatMap((day) => day.activities.map((activity) => ({ activity, day })))
    .slice(0, 3);
  const categories = Array.from(
    new Set(
      itinerary.days.flatMap((day) =>
        day.activities.map((activity) => activity.category).filter(Boolean)
      )
    )
  ).slice(0, 4);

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
            <Text style={styles.title}>Your AI Trip Plan</Text>
            <Text style={styles.subtitle}>
              {formatDateRange(itinerary.days.map((day) => day.date))}
            </Text>
          </View>
        </View>

        {/* Hero Image Card */}
        <View style={styles.heroCardContainer}>
          <ImageBackground 
            source={require('../../assets/trip_bg.jpg')} 
            style={styles.heroCard}
            imageStyle={{ borderRadius: 8 }}
          >
            <View style={styles.heroOverlay}>
              <Text style={styles.heroTitle}>{itinerary.tripTitle}</Text>
              <Text style={styles.heroSubtitle}>
                {categories.length > 0 ? categories.join(' • ') : itinerary.destinations.join(' • ')}
              </Text>
            </View>
          </ImageBackground>
        </View>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <StatItem label="Destinations" value={`${itinerary.destinations.length} Cities`} />
          <StatItem label="Experiences" value={`${activityCount} Activities`} />
          <StatItem label="Est. Cost" value={formatUsd(itinerary.estimatedCost)} />
        </View>

        {/* Trip Highlights */}
        <View style={styles.highlightsContainer}>
          <Text style={styles.sectionTitle}>Trip Highlights</Text>
          <View style={styles.highlightsListBox}>
            {highlights.map(({ activity, day }) => (
              <HighlightItem
                key={activity.id}
                title={activity.title}
                subtitle={`Day ${day.day} in ${day.city} • ${activity.location}`}
              />
            ))}
          </View>
        </View>

        {itinerary.planningNotes.length > 0 ? (
          <View style={styles.notesContainer}>
            <Text style={styles.sectionTitle}>Planning Notes</Text>
            <View style={styles.notesBox}>
              {itinerary.planningNotes.slice(0, 3).map((note) => (
                <Text key={note} style={styles.noteText}>{note}</Text>
              ))}
            </View>
          </View>
        ) : null}

      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.ctaButton}
          onPress={() => navigation.navigate('Itinerary', { itinerary })}
        >
          <Text style={styles.ctaButtonText}>View Full Itinerary</Text>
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
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textMain,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  heroCardContainer: {
    paddingHorizontal: 16,
    marginBottom: 0,
  },
  heroCard: {
    width: '100%',
    height: 220,
    borderWidth: 2,
    borderColor: '#00BFFF', // Cyan border
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 16,
  },
  heroTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  heroSubtitle: {
    color: '#DDDDDD',
    fontSize: 14,
  },
  statsContainer: {
    backgroundColor: '#1E2C22', // Dark greenish background
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 24,
    marginBottom: 24,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    marginHorizontal: 16,
    marginTop: -2, // To connect with the image
  },
  statItem: {
    alignItems: 'flex-start',
  },
  statLabel: {
    color: '#E8B923', // Yellow text
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  highlightsContainer: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: Colors.textMain,
  },
  highlightsListBox: {
    backgroundColor: '#1E2C22',
    borderRadius: 16,
    padding: 20,
    paddingBottom: 4,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  highlightIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    marginRight: 16,
  },
  highlightTextContainer: {
    flex: 1,
  },
  highlightTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  highlightSubtitle: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  notesContainer: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  notesBox: {
    backgroundColor: '#F7F5EF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 10,
  },
  noteText: {
    color: Colors.textMain,
    fontSize: 13,
    lineHeight: 19,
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
