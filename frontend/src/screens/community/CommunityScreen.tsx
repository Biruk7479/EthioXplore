import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  StatusBar,
  useColorScheme,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useCommunity } from '../../context/CommunityContext';

export default function CommunityScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const {
    posts,
    toggleLike,
    toggleSave,
    updatePost,
    following,
    toggleFollow,
    isFollowing,
  } = useCommunity();

  const [activeTab, setActiveTab] = useState<'For you' | 'Following' | 'Latest'>('For you');
  const [search, setSearch] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const cardBg = isDark ? '#142A20' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';

  // Filter posts by tab + search
  const filteredPosts = useMemo(() => {
    let result = [...posts];

    if (activeTab === 'Following') {
      result = result.filter((p) => following.includes(p.user));
    } else if (activeTab === 'Latest') {
      result = result.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.user.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (p.caption || '').toLowerCase().includes(q)
      );
    }

    return result;
  }, [posts, activeTab, search, following]);

  const activePost = posts.find((p) => p.id === activePostId);

  const openComments = (postId: string) => {
    setActivePostId(postId);
    setShowComments(true);
    setReplyTo(null);
    setNewComment('');
  };

  const toggleCommentLike = (commentId: string) => {
    if (!activePost) return;
    const updatedComments = activePost.comments.map((c) =>
      c.id === commentId
        ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 }
        : c
    );
    updatePost(activePost.id, { comments: updatedComments });
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !activePost) return;

    let updatedComments = [...activePost.comments];

    if (replyTo) {
      updatedComments = updatedComments.map((c) =>
        c.id === replyTo
          ? {
              ...c,
              replies: [
                ...c.replies,
                { id: Date.now().toString(), user: 'you', text: newComment.trim() },
              ],
            }
          : c
      );
    } else {
      updatedComments.push({
        id: Date.now().toString(),
        user: 'you',
        text: newComment.trim(),
        likes: 0,
        liked: false,
        replies: [],
      });
    }

    updatePost(activePost.id, { comments: updatedComments });
    setNewComment('');
    setReplyTo(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Image
            source={require('../../assets/images/logoNoBackground.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={[styles.logoText, { color: textColor }]}>EthioXplore</Text>
        </View>
        <TouchableOpacity>
          <Icon name="notifications-outline" size={24} color={textColor} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['For you', 'Following', 'Latest'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && { backgroundColor: '#0A3D2B' },
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? '#FFFFFF' : subText },
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={[styles.searchBox, { backgroundColor: isDark ? '#1A2F25' : '#F5F5F5' }]}>
        <Icon name="search" size={18} color="#999" />
        <TextInput
          placeholder="Search users, places..."
          placeholderTextColor="#999"
          style={[styles.searchInput, { color: textColor }]}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="close-circle" size={18} color="#999" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => navigation.navigate('Saved')}>
          <Icon name="bookmark-outline" size={20} color={textColor} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredPosts.length === 0 ? (
          <Text style={{ color: subText, textAlign: 'center', marginTop: 40 }}>
            {activeTab === 'Following'
              ? 'You are not following anyone yet'
              : 'No posts found'}
          </Text>
        ) : (
          filteredPosts.map((post) => (
            <View key={post.id} style={[styles.postCard, { backgroundColor: cardBg }]}>
              {/* User Header */}
              <View style={styles.postHeader}>
                <Image source={{ uri: post.avatar }} style={styles.avatar} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.username, { color: textColor }]}>{post.user}</Text>
                  <Text style={[styles.userLocation, { color: subText }]}>{post.location}</Text>
                </View>

                {post.user !== 'you' && (
                  <TouchableOpacity
                    style={[
                      styles.followBtn,
                      isFollowing(post.user) && { backgroundColor: '#0A3D2B' },
                    ]}
                    onPress={() => toggleFollow(post.user)}
                  >
                    <Text
                      style={{
                        color: isFollowing(post.user) ? '#fff' : '#0A3D2B',
                        fontSize: 12,
                        fontWeight: '600',
                      }}
                    >
                      {isFollowing(post.user) ? 'Following' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Image */}
              <TouchableOpacity
                onPress={() => navigation.navigate('PlaceReview', { post })}
                activeOpacity={0.9}
              >
                <Image source={{ uri: post.image }} style={styles.postImage} />
              </TouchableOpacity>

              {/* Caption */}
              {post.caption ? (
                <Text style={[styles.caption, { color: textColor }]} numberOfLines={2}>
                  {post.caption}
                </Text>
              ) : null}

              {/* Actions */}
              <View style={styles.actions}>
                <View style={styles.leftActions}>
                  {/* Like */}
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => toggleLike(post.id)}
                  >
                    <Icon
                      name={post.liked ? 'heart' : 'heart-outline'}
                      size={24}
                      color={post.liked ? '#E53935' : textColor}
                    />
                    <Text style={[styles.actionCount, { color: textColor }]}>
                      {post.likes}
                    </Text>
                  </TouchableOpacity>

                  {/* Comment */}
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => openComments(post.id)}
                  >
                    <Icon name="chatbubble-outline" size={22} color={textColor} />
                    <Text style={[styles.actionCount, { color: textColor }]}>
                      {post.comments.length}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={{ flexDirection: 'row', gap: 16 }}>
                  {/* Save / Bookmark */}
                  <TouchableOpacity onPress={() => toggleSave(post.id)}>
                    <Icon
                      name={post.saved ? 'bookmark' : 'bookmark-outline'}
                      size={22}
                      color={post.saved ? '#D9A32A' : textColor}
                    />
                  </TouchableOpacity>

                  {/* Share */}
                  <TouchableOpacity>
                    <Icon name="paper-plane-outline" size={22} color={textColor} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Floating Create Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('ShareExperience')}
      >
        <Icon name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Comments Modal */}
      <Modal visible={showComments} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.commentsSheet, { backgroundColor: bg }]}
          >
            <View style={styles.commentsHeader}>
              <Text style={[styles.commentsTitle, { color: textColor }]}>Comments</Text>
              <TouchableOpacity onPress={() => setShowComments(false)}>
                <Icon name="close" size={24} color={textColor} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
              {activePost?.comments.map((comment) => (
                <View key={comment.id} style={styles.commentItem}>
                  <Text style={[styles.commentUser, { color: textColor }]}>
                    {comment.user}
                  </Text>
                  <Text style={[styles.commentText, { color: subText }]}>
                    {comment.text}
                  </Text>
                  <View style={styles.commentActions}>
                    <TouchableOpacity onPress={() => toggleCommentLike(comment.id)}>
                      <Icon
                        name={comment.liked ? 'heart' : 'heart-outline'}
                        size={16}
                        color={comment.liked ? '#E53935' : subText}
                      />
                    </TouchableOpacity>
                    <Text style={{ color: subText, fontSize: 12 }}>{comment.likes}</Text>
                    <TouchableOpacity onPress={() => setReplyTo(comment.id)}>
                      <Text style={{ color: '#D9A32A', fontSize: 12, marginLeft: 12 }}>
                        Reply
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {comment.replies.map((reply) => (
                    <View key={reply.id} style={styles.replyItem}>
                      <Text style={[styles.commentUser, { color: textColor }]}>
                        {reply.user}
                      </Text>
                      <Text style={[styles.commentText, { color: subText }]}>
                        {reply.text}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>

            <View
              style={[
                styles.commentInputRow,
                { borderTopColor: isDark ? '#1A2F25' : '#EEE' },
              ]}
            >
              {replyTo && (
                <Text style={{ color: '#D9A32A', fontSize: 12, marginBottom: 6 }}>
                  Replying...
                </Text>
              )}
              <View style={styles.inputRow}>
                <TextInput
                  style={[
                    styles.commentInput,
                    {
                      color: textColor,
                      backgroundColor: isDark ? '#1A2F25' : '#F5F5F5',
                    },
                  ]}
                  placeholder={replyTo ? 'Write a reply...' : 'Add a comment...'}
                  placeholderTextColor="#999"
                  value={newComment}
                  onChangeText={setNewComment}
                />
                <TouchableOpacity style={styles.sendCommentBtn} onPress={handleAddComment}>
                  <Icon name="send" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 36, height: 36, marginRight: 8 },
  logoText: { fontSize: 18, fontWeight: '800' },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 10,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
  },
  tabText: { fontSize: 14, fontWeight: '600' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    marginBottom: 16,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15 },
  postCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  username: { fontSize: 14, fontWeight: '700' },
  userLocation: { fontSize: 12 },
  followBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#0A3D2B',
  },
  postImage: { width: '100%', height: 280 },
  caption: { paddingHorizontal: 12, paddingTop: 8, fontSize: 14 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  leftActions: { flexDirection: 'row', gap: 16 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionCount: { fontSize: 14 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0A3D2B',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  commentsSheet: {
    height: '75%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  commentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  commentsTitle: { fontSize: 16, fontWeight: '700' },
  commentItem: { marginBottom: 16 },
  commentUser: { fontWeight: '700', fontSize: 13, marginBottom: 2 },
  commentText: { fontSize: 14, lineHeight: 20 },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  replyItem: {
    marginLeft: 20,
    marginTop: 10,
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: '#D9A32A',
  },
  commentInputRow: { padding: 12, borderTopWidth: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  commentInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendCommentBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0A3D2B',
    justifyContent: 'center',
    alignItems: 'center',
  },
});