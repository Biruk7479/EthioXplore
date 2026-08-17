import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  Linking,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { Photos } from '../../constants/photos';

const tabs = ['Overview', 'Experience', 'Reviews', 'Map'];

export default function DestinationDetailScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const destination = route?.params?.destination;

  const [activeTab, setActiveTab] = useState('Overview');

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const open3D = () => {
    // Opens in browser (you can change the URL later)
    Linking.openURL('https://sketchfab.com/3d-models/lalibela-rock-hewn-churches-ethiopia-8c0c0c0c0c0c0c0c0c0c0c0c');
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Image */}
        <Image
          source={{ uri: destination?.image || Photos.lalibela }}
          style={styles.hero}
        />

        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={[styles.title, { color: textColor }]}>
            {destination?.name || 'Rock-Hewn Churches of Lalibela'}
          </Text>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: textColor }]}>11</Text>
              <Text style={[styles.statLabel, { color: subText }]}>CHURCHES</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: textColor }]}>4.9</Text>
              <Text style={[styles.statLabel, { color: subText }]}>REVIEWS</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: textColor }]}>2,630m</Text>
              <Text style={[styles.statLabel, { color: subText }]}>ALTITUDE</Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            {tabs.map((tab) => (
              <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)}>
                <Text
                  style={[
                    styles.tabText,
                    { color: activeTab === tab ? '#0A3D2B' : subText },
                    activeTab === tab && { fontWeight: '700' },
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* About */}
          <Text style={[styles.about, { color: subText }]}>
            Carved into volcanic rock in the 12th century, Lalibela's churches are one of Africa's
            greatest architectural feats — still active places of pilgrimage where monks chant at dawn.
          </Text>

          {/* 3D / XR Button */}
          <TouchableOpacity style={styles.xrBtn} onPress={open3D}>
            <Icon name="cube-outline" size={20} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.xrTitle}>Explore in 3D / XR</Text>
              <Text style={styles.xrSub}>Walk Bete Giyorgis before you arrive</Text>
            </View>
            <View style={styles.previewBadge}>
              <Text style={styles.previewText}>Preview →</Text>
            </View>
          </TouchableOpacity>

          {/* Highlights */}
          <Text style={[styles.sectionTitle, { color: textColor }]}>HIGHLIGHTS</Text>
          {[
            { icon: 'business-outline', title: 'Bete Giyorgis (St. George)', sub: 'Most famous — carved 15m deep into solid rock' },
            { icon: 'calendar-outline', title: 'Timkat Festival', sub: 'Epiphany (January 19) — book months ahead' },
            { icon: 'walk-outline', title: 'Guided Rock Circuit', sub: '3–4 hrs, certified local guide strongly recommended' },
          ].map((item, i) => (
            <View key={i} style={[styles.highlight, { backgroundColor: cardBg }]}>
              <Icon name={item.icon as any} size={22} color="#0A3D2B" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.highlightTitle, { color: textColor }]}>{item.title}</Text>
                <Text style={[styles.highlightSub, { color: subText }]}>{item.sub}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.footer, { backgroundColor: bg }]}>
        <TouchableOpacity style={styles.planBtn}>
          <Icon name="map-outline" size={20} color="#fff" />
          <Text style={styles.planText}>Plan My Lalibela Trip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { width: '100%', height: 280 },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2 },
  tabs: { flexDirection: 'row', gap: 20, marginBottom: 16 },
  tabText: { fontSize: 14 },
  about: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  xrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A3D2B',
    borderRadius: 16,
    padding: 14,
    gap: 12,
    marginBottom: 24,
  },
  xrTitle: { color: '#fff', fontWeight: '700', fontSize: 14 },
  xrSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  previewBadge: {
    backgroundColor: '#D9A32A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  previewText: { color: '#000', fontWeight: '700', fontSize: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 12, letterSpacing: 1 },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  highlightTitle: { fontSize: 14, fontWeight: '700' },
  highlightSub: { fontSize: 12, marginTop: 2 },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  planBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
  },
  planText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});