/**
 * Add or edit one room type of a hotel. `Rooms in this category` is what availability is counted
 * against, so a hotel with four identical deluxe rooms enters 4 here and can take four bookings
 * for the same night.
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { createRoom, getMyHotel, updateRoom } from '../../services/hotels';
import { RoomInput } from '../../services/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminRoomForm'>;

const splitAmenities = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export default function AdminRoomFormScreen({ navigation, route }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { hotelId, roomId } = route.params;
  const isEdit = Boolean(roomId);

  const [name, setName] = useState('');
  const [bedType, setBedType] = useState('1 Queen Bed');
  const [maxGuests, setMaxGuests] = useState('2');
  const [pricePerNight, setPricePerNight] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [description, setDescription] = useState('');
  const [amenities, setAmenities] = useState('Free WiFi, Breakfast');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bg = isDark ? '#0B1C14' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  useEffect(() => {
    if (!roomId) return;

    let active = true;
    getMyHotel(hotelId)
      .then((hotel) => {
        const room = hotel.rooms.find((item) => item.id === roomId);
        if (!active) return;
        if (!room) {
          setError('That room no longer exists.');
          return;
        }

        setName(room.name);
        setBedType(room.bedType);
        setMaxGuests(String(room.maxGuests));
        setPricePerNight(String(room.pricePerNight));
        setQuantity(String(room.quantity));
        setDescription(room.description);
        setAmenities(room.amenities.join(', '));
        setImageUrl(room.imageUrl ?? '');
        setIsActive(room.isActive);
      })
      .catch((err) => active && setError(apiErrorMessage(err, 'Could not load this room.')))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [hotelId, roomId]);

  const save = async () => {
    setError('');

    const price = Number(pricePerNight);
    const guests = Number(maxGuests);
    const count = Number(quantity);

    if (name.trim().length < 2 || bedType.trim().length < 2) {
      setError('Room name and bed type are required.');
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError('Enter a nightly price greater than zero.');
      return;
    }

    if (!Number.isInteger(guests) || guests < 1) {
      setError('Maximum guests must be a whole number of at least 1.');
      return;
    }

    if (!Number.isInteger(count) || count < 1) {
      setError('Enter how many rooms of this type the hotel has.');
      return;
    }

    const payload: RoomInput = {
      name: name.trim(),
      bedType: bedType.trim(),
      maxGuests: guests,
      pricePerNight: price,
      quantity: count,
      description: description.trim(),
      amenities: splitAmenities(amenities),
      imageUrl: imageUrl.trim() || null,
      isActive,
    };

    setSaving(true);
    try {
      if (roomId) {
        await updateRoom(hotelId, roomId, payload);
      } else {
        await createRoom(hotelId, payload);
      }
      navigation.goBack();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save this room.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>
          {isEdit ? 'Edit room' : 'Add room'}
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
              label="Room name"
              value={name}
              onChangeText={setName}
              placeholder="Standard Room"
              isDark={isDark}
            />
            <FormField
              label="Bed type"
              value={bedType}
              onChangeText={setBedType}
              placeholder="1 Queen Bed"
              isDark={isDark}
            />
            <FormField
              label="Maximum guests"
              value={maxGuests}
              onChangeText={setMaxGuests}
              placeholder="2"
              keyboardType="number-pad"
              isDark={isDark}
            />
            <FormField
              label="Price per night (ETB)"
              value={pricePerNight}
              onChangeText={setPricePerNight}
              placeholder="6430"
              keyboardType="decimal-pad"
              isDark={isDark}
            />
            <FormField
              label="Rooms in this category"
              value={quantity}
              onChangeText={setQuantity}
              placeholder="4"
              keyboardType="number-pad"
              helper="How many identical rooms you have. Bookings are counted against this."
              isDark={isDark}
            />
            <FormField
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="City view, work desk, private bathroom"
              multiline
              isDark={isDark}
            />
            <FormField
              label="Amenities"
              value={amenities}
              onChangeText={setAmenities}
              placeholder="Free WiFi, Breakfast"
              helper="Separate with commas. Shown under the room name."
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
                <Text style={[styles.switchLabel, { color: textColor }]}>On sale</Text>
                <Text style={[styles.switchHelper, { color: subText }]}>
                  Turn off to hide the room without deleting it or its bookings.
                </Text>
              </View>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ true: '#0A3D2B', false: '#C9C9C9' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveText}>{isEdit ? 'Save changes' : 'Add room'}</Text>
              )}
            </TouchableOpacity>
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
});
