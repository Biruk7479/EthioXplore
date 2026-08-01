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
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useCommunity } from '../../context/CommunityContext';

export default function SavedScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { savedPosts, likedPosts, toggleSave, toggleLike } = useCommunity();

  const [activeTab, setActiveTab] = useState<'Places' | 'Events' | 'Liked'>('Places');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  const renderPostCard = (item: any, showHeart = false) => (
    <View key={item.id} style={[styles.card, { backgroundColor: cardBg }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('PlaceReview', { post: item })}
      >
        <Image source={{ uri: item.image }} style={styles.cardImage} />
        <View style={styles.cardOverlay}>
          <Text style={styles.cardTitle}>{item.location}</Text>
          {item.caption ? (
            <Text style={styles.cardCaption} numberOfLines={1}>
              {item.caption}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {/* Heart / Bookmark buttons */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionCircle}
          onPress={() => toggleLike(item.id)}
        >
          <Icon
            name={item.liked ? 'heart' : 'heart-outline'}
            size={20}
            color={item.liked ? '#E53935' : '#333'}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCircle}
          onPress={() => toggleSave(item.id)}
        >
          <Icon
            name={item.saved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={item.saved ? '#D9A32A' : '#333'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Saved</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['Places', 'Events', 'Liked'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab
                ? { backgroundColor: '#0A3D2B' }
                : { backgroundColor: isDark ? '#1E3A2E' : '#E8E8E8' },
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? '#FFFFFF' : textColor },
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {/* PLACES = Saved posts */}
        {activeTab === 'Places' && (
          savedPosts.length === 0 ? (
            <Text style={[styles.emptyText, { color: subText }]}>
              No saved places yet.{'\n'}Tap the bookmark icon on a post to save it.
            </Text>
          ) : (
            savedPosts.map((item) => renderPostCard(item))
          )
        )}

        {/* EVENTS (placeholder) */}
        {activeTab === 'Events' && (
          <Text style={[styles.emptyText, { color: subText }]}>
            No saved events yet
          </Text>
        )}

        {/* LIKED */}
        {activeTab === 'Liked' && (
          likedPosts.length === 0 ? (
            <Text style={[styles.emptyText, { color: subText }]}>
              No liked posts yet.{'\n'}Tap the heart icon on a post to like it.
            </Text>
          ) : (
            likedPosts.map((item) => renderPostCard(item, true))
          )
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 10,
  },
  tab: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: 180,
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cardCaption: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 2,
  },
  cardActions: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  actionCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 60,
    fontSize: 15,
    lineHeight: 22,
  },
});