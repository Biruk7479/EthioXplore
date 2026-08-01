/**
 * Add or edit a hotel. Creating posts to /hotels, which makes the signed-in admin its owner;
 * editing patches the hotel they already own.
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import FormField from '../../components/FormField';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiErrorMessage } from '../../services/api';
import { createHotel, deleteHotel, getMyHotel, updateHotel } from '../../services/hotels';
import { HotelInput } from '../../services/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminHotelForm'>;

const splitAmenities = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export default function AdminHotelFormScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';
  const hotelId = route.params?.hotelId;
  const isEdit = Boolean(hotelId);

  const [name, setName] = useState('');
  const [city, setCity] = useState('Addis Ababa');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState('');
  const [amenities, setAmenities] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  useEffect(() => {
    if (!hotelId) return;

    let active = true;
    getMyHotel(hotelId)
      .then((hotel) => {
        if (!active) return;
        setName(hotel.name);
        setCity(hotel.city);
        setAddress(hotel.address);
        setDescription(hotel.description);
        setRating(hotel.rating ? String(hotel.rating) : '');
        setAmenities(hotel.amenities.join(', '));
        setImageUrl(hotel.imageUrl ?? '');
        setIsPublished(hotel.isPublished);
      })
      .catch((err) => active && setError(apiErrorMessage(err, 'Could not load this hotel.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [hotelId]);

  const save = async () => {
    setError('');

    if (name.trim().length < 2 || city.trim().length < 2 || address.trim().length < 2) {
      setError('Name, city and address are all required.');
      return;
    }

    const payload: HotelInput = {
      name: name.trim(),
      city: city.trim(),
      address: address.trim(),
      description: description.trim(),
      rating: rating.trim() ? Number(rating) : 0,
      amenities: splitAmenities(amenities),
      imageUrl: imageUrl.trim() || null,
      isPublished,
    };

    setSaving(true);
    try {
      if (hotelId) {
        await updateHotel(hotelId, payload);
        navigation.goBack();
      } else {
        const created = await createHotel(payload);
        // A hotel with no rooms cannot be booked, so go straight to adding them.
        navigation.replace('AdminRooms', { hotelId: created.id });
      }
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save this hotel.'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (!hotelId) return;

    Alert.alert('Delete hotel?', 'This removes the hotel and all of its rooms.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteHotel(hotelId);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Could not delete', apiErrorMessage(err));
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>
          {isEdit ? 'Edit hotel' : 'Add hotel'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#D9A32A" />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
            keyboardShouldPersistTaps="handled"
          >
            {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

            <FormField
              label="Hotel name"
              value={name}
              onChangeText={setName}
              placeholder="Skylight Hotel"
              isDark={isDark}
            />
            <FormField
              label="City"
              value={city}
              onChangeText={setCity}
              placeholder="Addis Ababa"
              isDark={isDark}
            />
            <FormField
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="Bole Road, Addis Ababa"
              isDark={isDark}
            />
            <FormField
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="What makes this hotel worth a stay?"
              multiline
              isDark={isDark}
            />
            <FormField
              label="Rating"
              value={rating}
              onChangeText={setRating}
              placeholder="4.5"
              keyboardType="decimal-pad"
              helper="0 to 5. Shown on the green badge in search results."
              isDark={isDark}
            />
            <FormField
              label="Amenities"
              value={amenities}
              onChangeText={setAmenities}
              placeholder="Free Wi-Fi, Breakfast, Airport Shuttle"
              helper="Separate with commas. The first three appear on the hotel card."
              isDark={isDark}
            />
            <FormField
              label="Photo URL"
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="https://…"
              autoCapitalize="none"
              isDark={isDark}
            />

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchLabel, { color: textColor }]}>Published</Text>
                <Text style={[styles.switchHelper, { color: subText }]}>
                  Travellers only see published hotels that have at least one room.
                </Text>
              </View>
              <Switch
                value={isPublished}
                onValueChange={setIsPublished}
                trackColor={{ true: '#0A3D2B', false: '#C9C9C9' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveText}>
                  {isEdit ? 'Save changes' : 'Create hotel & add rooms'}
                </Text>
              )}
            </TouchableOpacity>

            {isEdit ? (
              <TouchableOpacity style={styles.deleteBtn} onPress={confirmDelete}>
                <Text style={styles.deleteText}>Delete hotel</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
  headerTitle: { fontSize: 18, fontWeight: '700' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorBanner: {
    backgroundColor: '#FDECEA',
    color: '#B3261E',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 13,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  switchLabel: { fontSize: 15, fontWeight: '600' },
  switchHelper: { fontSize: 12, marginTop: 2 },
  saveBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  deleteBtn: { alignItems: 'center', paddingVertical: 16 },
  deleteText: { color: '#B3261E', fontWeight: '600' },
});
