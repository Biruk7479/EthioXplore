import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';

const menuItems = [
  { title: 'My Trips', icon: 'map-outline', screen: null },
  { title: 'Saved / Favorites', icon: 'heart-outline', screen: null },
  { title: 'Reviews', icon: 'star-outline', screen: null },
  { title: 'Tickets & Bookings', icon: 'ticket-outline', screen: null },
  { title: 'Payment Methods', icon: 'card-outline', screen: null },
  { title: 'Settings', icon: 'settings-outline', screen: 'Settings' },
  { title: 'Help & Support', icon: 'help-circle-outline', screen: null },
] as const;

type MenuItem = (typeof menuItems)[number];

const ProfileScreen = ({ navigation }: any) => {
  const { isDark } = useTheme();

  const bgColor = isDark ? colors.darkBackground : colors.background;
  const cardColor = isDark ? colors.darkCard : colors.card;
  const textColor = isDark ? colors.darkText : colors.text;

  return (
    <ScrollView style={[styles.container, { backgroundColor: bgColor }]}> 
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: 60 }]}> 
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.profileInfo, { backgroundColor: cardColor }]}> 
        <Image 
          source={{ uri: 'https://picsum.photos/id/64/150/150' }} 
          style={styles.avatar} 
        />
        <Text style={[styles.name, { color: textColor }]}>Melaku Alemu</Text>
        <Text style={styles.location}>Addis Ababa, Ethiopia</Text>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.accent }]}>42</Text>
            <Text style={styles.statLabel}>Trips</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.accent }]}>18</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.accent }]}>126</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>
      </View>

      <View style={styles.menu}>
        {menuItems.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={[styles.menuItem, { backgroundColor: cardColor }]}
            onPress={() => item.screen && navigation.navigate(item.screen)}
          >
            <View style={styles.menuLeft}>
              <Ionicons name={item.icon} size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.menuText, { color: textColor }]}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={isDark ? '#666' : '#999'} />
          </TouchableOpacity>
        ))}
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
    paddingBottom: 25 
  },
  backButton: { padding: 5 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  editText: { color: '#fff', fontSize: 17, fontWeight: '600' },

  profileInfo: { alignItems: 'center', paddingVertical: 40 },
  avatar: { width: 110, height: 110, borderRadius: 55, marginBottom: 15 },
  name: { fontSize: 24, fontWeight: 'bold' },
  location: { color: '#888', fontSize: 16, marginTop: 4 },
  stats: { flexDirection: 'row', marginTop: 25, gap: 50 },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 26, fontWeight: 'bold' },
  statLabel: { color: '#777', fontSize: 14, marginTop: 4 },

  menu: { padding: 15 },
  menuItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 18, 
    marginVertical: 6, 
    borderRadius: 14 
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuText: { fontSize: 17 },
});

export default ProfileScreen;
