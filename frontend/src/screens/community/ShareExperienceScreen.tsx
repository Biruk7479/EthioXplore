import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  StatusBar,
  useColorScheme,
  ScrollView,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useCommunity } from '../../context/CommunityContext';

const LOCATIONS = [
  'Lalibela, Ethiopia',
  'Addis Ababa, Ethiopia',
  'Axum, Ethiopia',
  'Bahir Dar, Ethiopia',
  'Gondar, Ethiopia',
  'Simien Mountains',
];

const PEOPLE = ['sara_m', 'daniel_k', 'mimi_t', 'john_doe', 'liya_a'];

export default function ShareExperienceScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { addPost } = useCommunity();

  const [rating, setRating] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState('Lalibela, Ethiopia');
  const [taggedPeople, setTaggedPeople] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666';
  const modalBg = isDark ? '#1A2F25' : '#FFFFFF';

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uris = result.assets.map((a) => a.uri);
      setImages((prev) => [...prev, ...uris]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleTag = (person: string) => {
    setTaggedPeople((prev) =>
      prev.includes(person) ? prev.filter((p) => p !== person) : [...prev, person]
    );
  };

  const handlePost = () => {
    if (!caption.trim() && images.length === 0) {
      Alert.alert('Empty post', 'Please write something or add a photo.');
      return;
    }

    const newPost = {
      id: Date.now().toString(),
      user: 'you',
      location,
      avatar: 'https://picsum.photos/id/64/100/100',
      image: images[0] || 'https://picsum.photos/id/1015/600/500',
      images,
      caption: caption.trim(),
      likes: 0,
      liked: false,
      saved: false,
      comments: [],
      rating,
    };

    addPost(newPost);
    Alert.alert('Posted!', 'Your experience is now live in the community.');
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Share Your experience</Text>
        <TouchableOpacity style={styles.postBtn} onPress={handlePost}>
          <Text style={styles.postBtnText}>Post</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.userRow}>
          <Image source={{ uri: 'https://picsum.photos/id/64/100/100' }} style={styles.avatar} />
          <View>
            <Text style={[styles.username, { color: textColor }]}>you</Text>
            <Text style={[styles.userLocation, { color: subText }]}>{location}</Text>
          </View>
        </View>

        <TextInput
          style={[styles.input, { color: textColor }]}
          placeholder="What was the highlight of your trip?"
          placeholderTextColor="#999"
          multiline
          value={caption}
          onChangeText={setCaption}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {images.map((uri, index) => (
            <View key={index} style={styles.photoBox}>
              <Image source={{ uri }} style={styles.photo} />
              <TouchableOpacity style={styles.removePhoto} onPress={() => removeImage(index)}>
                <Icon name="close" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.addPhotosBtn} onPress={pickImages}>
          <Icon name="image-outline" size={20} color={subText} />
          <Text style={[styles.addPhotosText, { color: subText }]}>Add photos</Text>
        </TouchableOpacity>

        {/* Location */}
        <TouchableOpacity style={styles.optionRow} onPress={() => setShowLocationModal(true)}>
          <Icon name="location-outline" size={22} color={textColor} />
          <Text style={[styles.optionText, { color: textColor }]}>Add Location</Text>
          <Text style={[styles.optionValue, { color: subText }]}>{location}</Text>
          <Icon name="chevron-forward" size={18} color={subText} />
        </TouchableOpacity>

        {/* Tag People */}
        <TouchableOpacity style={styles.optionRow} onPress={() => setShowTagModal(true)}>
          <Icon name="person-outline" size={22} color={textColor} />
          <Text style={[styles.optionText, { color: textColor }]}>Tag People</Text>
          <Text style={[styles.optionValue, { color: subText }]}>
            {taggedPeople.length > 0 ? taggedPeople.join(', ') : 'Add friends'}
          </Text>
          <Icon name="chevron-forward" size={18} color={subText} />
        </TouchableOpacity>

        <Text style={[styles.rateLabel, { color: textColor }]}>Rate Your Experience</Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Icon
                name={star <= rating ? 'star' : 'star-outline'}
                size={32}
                color="#D9A32A"
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Location Modal */}
      <Modal visible={showLocationModal} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowLocationModal(false)}>
          <View style={[styles.modalBox, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Choose Location</Text>
            {LOCATIONS.map((loc) => (
              <TouchableOpacity
                key={loc}
                style={styles.modalOption}
                onPress={() => {
                  setLocation(loc);
                  setShowLocationModal(false);
                }}
              >
                <Text style={{ color: textColor, fontSize: 16 }}>{loc}</Text>
                {location === loc && <Icon name="checkmark" size={20} color="#0A3D2B" />}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Tag People Modal */}
      <Modal visible={showTagModal} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setShowTagModal(false)}>
          <View style={[styles.modalBox, { backgroundColor: modalBg }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Tag People</Text>
            {PEOPLE.map((person) => (
              <TouchableOpacity
                key={person}
                style={styles.modalOption}
                onPress={() => toggleTag(person)}
              >
                <Text style={{ color: textColor, fontSize: 16 }}>{person}</Text>
                {taggedPeople.includes(person) && (
                  <Icon name="checkmark" size={20} color="#0A3D2B" />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.modalOption, { marginTop: 10 }]}
              onPress={() => setShowTagModal(false)}
            >
              <Text style={{ color: '#D9A32A', fontWeight: '700' }}>Done</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 16, fontWeight: '700' },
  postBtn: {
    backgroundColor: '#0A3D2B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postBtnText: { color: '#fff', fontWeight: '700' },
  userRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  username: { fontSize: 15, fontWeight: '700' },
  userLocation: { fontSize: 13 },
  input: { fontSize: 15, minHeight: 100, textAlignVertical: 'top', marginBottom: 20 },
  photoBox: { position: 'relative', marginRight: 10 },
  photo: { width: 90, height: 90, borderRadius: 12 },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotosBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 },
  addPhotosText: { fontSize: 14 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    gap: 12,
  },
  optionText: { flex: 1, fontSize: 15 },
  optionValue: { fontSize: 13 },
  rateLabel: { fontSize: 15, fontWeight: '600', marginTop: 20, marginBottom: 12 },
  starsRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '60%',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
});