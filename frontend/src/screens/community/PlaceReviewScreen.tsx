import React from 'react';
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
import { Post } from '../../context/CommunityContext';

export default function PlaceReviewScreen({ navigation, route }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const post: Post = route.params?.post;

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  if (!post) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Text style={{ color: textColor, textAlign: 'center', marginTop: 100 }}>
          Post not found
        </Text>
      </View>
    );
  }

  const rating = post.rating || 4.5;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView>
        <Image source={{ uri: post.image }} style={styles.heroImage} />

        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={[styles.title, { color: textColor }]}>{post.location}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={[styles.bigRating, { color: textColor }]}>{rating.toFixed(1)}</Text>
            <View>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Icon
                    key={i}
                    name={i <= Math.round(rating) ? 'star' : 'star-outline'}
                    size={18}
                    color="#D9A32A"
                  />
                ))}
              </View>
              <Text style={[styles.reviewCount, { color: subText }]}>
                {post.comments.length + 12} Reviews
              </Text>
            </View>
          </View>

          <View style={styles.userRow}>
            <Image source={{ uri: post.avatar }} style={styles.avatar} />
            <View>
              <Text style={[styles.username, { color: textColor }]}>{post.user}</Text>
              <Text style={[styles.userLocation, { color: subText }]}>{post.location}</Text>
            </View>
          </View>

          {post.caption && (
            <Text style={[styles.caption, { color: textColor }]}>{post.caption}</Text>
          )}

          <View style={styles.statsRow}>
            <Icon name="heart" size={18} color="#E53935" />
            <Text style={[styles.statsText, { color: textColor }]}>{post.likes} likes</Text>
            <Icon name="chatbubble" size={16} color={subText} style={{ marginLeft: 16 }} />
            <Text style={[styles.statsText, { color: textColor }]}>
              {post.comments.length} comments
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroImage: { width: '100%', height: 320 },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  bigRating: { fontSize: 36, fontWeight: '800' },
  stars: { flexDirection: 'row', gap: 2 },
  reviewCount: { fontSize: 13, marginTop: 2 },
  userRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  username: { fontSize: 15, fontWeight: '700' },
  userLocation: { fontSize: 13 },
  caption: { fontSize: 15, lineHeight: 22, marginBottom: 16 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statsText: { fontSize: 14 },
});