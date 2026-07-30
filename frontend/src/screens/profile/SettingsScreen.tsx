import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';

const SettingsScreen = ({ navigation }: any) => {
  const { isDark, toggleTheme } = useTheme();

  const [notifications, setNotifications] = useState(true);
  const [autoLoad, setAutoLoad] = useState(true);
  const [offlineMaps, setOfflineMaps] = useState(false);

  const bgColor = isDark ? colors.darkBackground : colors.background;
  const cardColor = isDark ? colors.darkCard : colors.card;
  const textColor = isDark ? colors.darkText : colors.text;

  return (
    <ScrollView style={[styles.container, { backgroundColor: bgColor }]}> 
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: 60 }]}> 
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* MY ACCOUNT */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>MY ACCOUNT</Text>
        <View style={[styles.card, { backgroundColor: cardColor }]}> 
          <TouchableOpacity 
            style={[styles.settingItem, { borderBottomColor: isDark ? '#333' : '#eee' }]}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="person-circle" size={28} color={isDark ? '#aaa' : '#555'} />
              <View>
                <Text style={[styles.settingTitle, { color: textColor }]}>Elli A.</Text>
                <Text style={[styles.settingSubtitle, { color: isDark ? '#aaa' : '#666' }]}>elli@example.com</Text>
              </View>
            </View>
            <Text style={{ color: colors.accent, fontWeight: '600' }}>Edit</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* APP & NOTIFICATIONS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>APP & NOTIFICATIONS</Text>
        <View style={[styles.card, { backgroundColor: cardColor }]}> 
          <View style={[styles.settingItem, { borderBottomColor: isDark ? '#333' : '#eee' }]}> 
            <View style={styles.settingLeft}>
              <Ionicons name="notifications-outline" size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.settingTitle, { color: textColor }]}>Trip Reminders</Text>
            </View>
            <Switch value={notifications} onValueChange={setNotifications} />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: isDark ? '#333' : '#eee' }]}> 
            <View style={styles.settingLeft}>
              <Ionicons name="cloud-download-outline" size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.settingTitle, { color: textColor }]}>Auto-Load XR Previews</Text>
            </View>
            <Switch value={autoLoad} onValueChange={setAutoLoad} />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: isDark ? '#333' : '#eee' }]}> 
            <View style={styles.settingLeft}>
              <Ionicons name="moon-outline" size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.settingTitle, { color: textColor }]}>Dark Mode</Text>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>

          <View style={[styles.settingItem, { borderBottomColor: isDark ? '#333' : '#eee' }]}> 
            <View style={styles.settingLeft}>
              <Ionicons name="map-outline" size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.settingTitle, { color: textColor }]}>Offline Maps</Text>
            </View>
            <Switch value={offlineMaps} onValueChange={setOfflineMaps} />
          </View>
        </View>
      </View>

      {/* PAYMENTS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>PAYMENTS & BOOKINGS</Text>
        <View style={[styles.card, { backgroundColor: cardColor }]}> 
          <TouchableOpacity style={[styles.settingItem, { borderBottomColor: isDark ? '#333' : '#eee' }]}> 
            <View style={styles.settingLeft}>
              <Ionicons name="card-outline" size={26} color={isDark ? '#aaa' : '#555'} />
              <Text style={[styles.settingTitle, { color: textColor }]}>Payment Methods</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#999" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={[styles.dangerButton, { backgroundColor: cardColor }]}> 
        <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
        <Text style={styles.dangerText}>Sign Out</Text>
      </TouchableOpacity>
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
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },

  section: { marginTop: 25, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 12, color: '#888' },

  card: { borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  settingItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 18, 
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  settingTitle: { fontSize: 16, fontWeight: '600' },
  settingSubtitle: { fontSize: 14, marginTop: 3 },

  dangerButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 12, 
    margin: 25, 
    padding: 18, 
    borderRadius: 16 
  },
  dangerText: { color: '#FF3B30', fontSize: 17, fontWeight: '600' },
});

export default SettingsScreen;
