/**
 * Profile — the signed-in account, with the stats worked out from real bookings and links to
 * everything else in the app. Hotel admins also get a link back to their dashboard.
 */

import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import Avatar from '../../components/Avatar';
import { colors } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';
import { listMyBookings } from '../../services/bookings';
import { Booking } from '../../services/types';
import { isHotelAdmin, useSession } from '../../store/session';

type MenuItem = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  screen: string;
  params?: Record<string, unknown>;
};

const menuItems: MenuItem[] = [
  { title: 'My Trips', icon: 'map-outline', screen: 'MyTrips' },
  { title: 'Events', icon: 'calendar-outline', screen: 'EventsList' },
  { title: 'Tickets & Bookings', icon: 'ticket-outline', screen: 'MyBookings' },
  { title: 'Community', icon: 'people-outline', screen: 'Community' },
  { title: 'Saved / Favorites', icon: 'heart-outline', screen: 'Saved' },
  { title: 'Reviews', icon: 'star-outline', screen: 'MyReviews' },
  { title: 'Payment Methods', icon: 'card-outline', screen: 'PaymentMethods' },
  { title: 'Settings', icon: 'settings-outline', screen: 'Settings' },
  { title: 'Help & Support', icon: 'help-circle-outline', screen: 'HelpSupport' },
];

const ProfileScreen = ({ navigation }: any) => {
  const { isDark } = useTheme();
  const user = useSession((state) => state.user);
  const signOut = useSession((state) => state.signOut);

  const [bookings, setBookings] = useState<Booking[]>([]);

  const bgColor = isDark ? colors.darkBackground : colors.background;
  const cardColor = isDark ? colors.darkCard : colors.card;
  const textColor = isDark ? colors.darkText : colors.text;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      if (user) {
        // A signed-out visitor has nothing to count, and the request would only 401.
        listMyBookings()
          .then((result) => active && setBookings(result))
          .catch(() => undefined);
      }

      return () => {
        active = false;
      };
    }, [user]),
  );

  const live = bookings.filter((booking) => booking.status !== 'cancelled');
  const nights = live.reduce((total, booking) => total + booking.nights, 0);
  const cities = new Set(live.map((booking) => booking.hotelCity)).size;

  const handleSignOut = async () => {
    await signOut();
    navigation.reset({ index: 0, routes: [{ name: 'Landing' }] });
  };

  const items: MenuItem[] = isHotelAdmin(user)
    ? [
        { title: 'Hotel dashboard', icon: 'business-outline', screen: 'AdminHome' },
        { title: 'Organizer dashboard', icon: 'megaphone-outline', screen: 'OrganizerDashboard' },
        ...menuItems,
      ]
    : menuItems;

  return (
    <ScrollView style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.profileInfo, { backgroundColor: cardColor }]}>
        <Avatar name={user?.name} imageUrl={user?.avatarUrl} size={110} />
        <Text style={[styles.name, { color: textColor }]}>{user?.name ?? 'Guest traveller'}</Text>
        <Text style={styles.location}>{user?.email ?? 'Sign in to sync your bookings'}</Text>
        {user?.location ? <Text style={styles.location}>{user.location}</Text> : null}
        {user?.bio ? <Text style={[styles.bio, { color: textColor }]}>{user.bio}</Text> : null}

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.accent }]}>{live.length}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.accent }]}>{nights}</Text>
            <Text style={styles.statLabel}>Nights</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.accent }]}>{cities}</Text>
            <Text style={styles.statLabel}>Cities</Text>
          </View>
        </View>
      </View>

      <View style={styles.menu}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={[styles.menuItem, { backgroundColor: cardColor }]}
            onPress={() => navigation.navigate(item.screen, item.params)}
          >
            <View style={styles.menuLeft}>
              <Ionicons name={item.icon} size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.menuText, { color: textColor }]}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={isDark ? '#666' : '#999'} />
          </TouchableOpacity>
        ))}

        {user ? (
          <TouchableOpacity
            style={[styles.menuItem, { backgroundColor: cardColor }]}
            onPress={handleSignOut}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="log-out-outline" size={26} color="#B3261E" />
              <Text style={[styles.menuText, { color: '#B3261E' }]}>Sign out</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.menuItem, { backgroundColor: cardColor }]}
            onPress={() => navigation.navigate('Login')}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="log-in-outline" size={26} color={colors.primary} />
              <Text style={[styles.menuText, { color: colors.primary }]}>Sign in</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 25,
  },
  backButton: { padding: 5 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  editText: { color: '#fff', fontSize: 17, fontWeight: '600' },

  profileInfo: { alignItems: 'center', paddingVertical: 34, gap: 4 },
  bio: { fontSize: 14, marginTop: 8, textAlign: 'center', paddingHorizontal: 30, opacity: 0.85 },
  name: { fontSize: 24, fontWeight: 'bold' },
  location: { color: '#888', fontSize: 15, marginTop: 4 },
  stats: { flexDirection: 'row', marginTop: 25, gap: 50 },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 26, fontWeight: 'bold' },
  statLabel: { color: '#777', fontSize: 14, marginTop: 4 },

  menu: { padding: 15, paddingBottom: 40 },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    marginVertical: 6,
    borderRadius: 14,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuText: { fontSize: 17 },
});

export default ProfileScreen;
