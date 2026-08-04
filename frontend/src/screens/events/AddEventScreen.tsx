import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';
import { useEvents } from '../../context/EventsContext';
import { apiErrorMessage } from '../../services/api';

const categories = ['Culture', 'Adventure', 'Music', 'Nature', 'Heritage'];

export default function AddEventScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { addEvent } = useEvents();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [price, setPrice] = useState('');
  const [capacity, setCapacity] = useState('');
  const [category, setCategory] = useState('Culture');
  const [description, setDescription] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [image, setImage] = useState('');
  const [saving, setSaving] = useState(false);

  const bg = isDark ? '#0B1C14' : '#F7F4EF';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const inputBg = isDark ? '#1A2F25' : '#F5F5F5';

  const handleSubmit = async () => {
    if (!title.trim() || !location.trim() || !date.trim() || !price || !capacity) {
      Alert.alert('Missing fields', 'Please fill title, location, date, price and capacity.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      Alert.alert('Check the date', 'Use the YYYY-MM-DD format, for example 2026-01-19.');
      return;
    }

    setSaving(true);
    try {
      await addEvent({
        title: title.trim(),
        location: location.trim(),
        date: date.trim(),
        time: time.trim() || '10:00 AM',
        price: Number(price) || 0,
        capacity: Number(capacity) || 50,
        category,
        description: description.trim() || 'No description provided.',
        organizer: organizer.trim(),
        image: image.trim() || undefined,
      });

      Alert.alert('Event added!', 'Your event is now live in the list.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Could not add the event', apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Add Event</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {[
          { label: 'Event Title', value: title, set: setTitle, placeholder: 'e.g. Timkat Festival' },
          { label: 'Location', value: location, set: setLocation, placeholder: 'City, Region' },
          { label: 'Date', value: date, set: setDate, placeholder: '2026-01-19' },
          { label: 'Time', value: time, set: setTime, placeholder: 'e.g. 08:00 AM' },
          { label: 'Price (ETB)', value: price, set: setPrice, placeholder: '500', keyboard: 'numeric' },
          { label: 'Capacity', value: capacity, set: setCapacity, placeholder: '100', keyboard: 'numeric' },
          { label: 'Organizer name', value: organizer, set: setOrganizer, placeholder: 'Your organization' },
          { label: 'Photo URL', value: image, set: setImage, placeholder: 'https://…' },
        ].map((field) => (
          <View key={field.label}>
            <Text style={[styles.label, { color: textColor }]}>{field.label}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
              placeholder={field.placeholder}
              placeholderTextColor="#999"
              value={field.value}
              onChangeText={field.set}
              keyboardType={(field as any).keyboard || 'default'}
            />
          </View>
        ))}

        <Text style={[styles.label, { color: textColor }]}>Category</Text>
        <View style={styles.catRow}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.catChip, category === c && styles.catActive]}
              onPress={() => setCategory(c)}
            >
              <Text style={[styles.catText, category === c && styles.catTextActive]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: textColor }]}>Description</Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            { backgroundColor: inputBg, color: textColor },
          ]}
          placeholder="Describe the event..."
          placeholderTextColor="#999"
          multiline
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>Publish Event</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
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
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
  },
  catActive: { backgroundColor: '#0A3D2B' },
  catText: { fontSize: 13, fontWeight: '600', color: '#555' },
  catTextActive: { color: '#fff' },
  submitBtn: {
    backgroundColor: '#0A3D2B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 8,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});