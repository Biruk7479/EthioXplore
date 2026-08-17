/**
 * Edit Profile — the signed-in account's own details, saved through PATCH /auth/me.
 * Email and role are shown but not editable: they are fixed server-side.
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Avatar from '../../components/Avatar';
import { colors } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';
import { apiErrorMessage } from '../../services/api';
import { useSession } from '../../store/session';

const EditProfileScreen = ({ navigation }: any) => {
  const { isDark } = useTheme();
  const user = useSession((state) => state.user);
  const updateProfile = useSession((state) => state.updateProfile);

  const [fullName, setFullName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const bgColor = isDark ? colors.darkBackground : colors.background;
  const cardColor = isDark ? colors.darkCard : colors.card;
  const textColor = isDark ? colors.darkText : colors.text;
  const inputBg = isDark ? '#2A4A3E' : '#F5F5F5';

  const save = async () => {
    if (fullName.trim().length < 2) {
      setError('Your name needs at least two characters.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await updateProfile({
        name: fullName.trim(),
        bio: bio.trim(),
        location: location.trim(),
        phone: phone.trim(),
        avatarUrl: avatarUrl.trim() || null,
      });

      setSaved(true);
      setTimeout(() => navigation.goBack(), 400);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save your profile.'));
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { label: 'Full Name', value: fullName, set: setFullName, placeholder: 'Your name' },
    { label: 'Bio', value: bio, set: setBio, placeholder: 'Exploring Ethiopia and beyond' },
    { label: 'Location', value: location, set: setLocation, placeholder: 'Addis Ababa, Ethiopia' },
    { label: 'Phone', value: phone, set: setPhone, placeholder: '+251…' },
    { label: 'Photo URL', value: avatarUrl, set: setAvatarUrl, placeholder: 'https://…' },
  ];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={[styles.container, { backgroundColor: bgColor }]}>
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={save} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveText}>{saved ? 'Saved' : 'Save'}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.avatarContainer}>
          <Avatar name={fullName} imageUrl={avatarUrl || null} size={110} />
          <Text style={[styles.email, { color: textColor }]}>{user?.email}</Text>
          <View style={styles.rolePill}>
            <Text style={styles.roleText}>
              {user?.role === 'user' ? 'Traveller' : 'Partner account'}
            </Text>
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.form}>
          {fields.map((field) => (
            <View key={field.label} style={[styles.inputGroup, { backgroundColor: cardColor }]}>
              <Text style={[styles.label, { color: textColor }]}>{field.label}</Text>
              <TextInput
                style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
                value={field.value}
                onChangeText={field.set}
                placeholder={field.placeholder}
                placeholderTextColor={isDark ? '#7B8F84' : '#9A9A9A'}
                autoCapitalize={field.label === 'Photo URL' ? 'none' : 'sentences'}
              />
            </View>
          ))}

          <TouchableOpacity style={styles.saveButton} onPress={save} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 22,
  },
  backButton: { padding: 5 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  avatarContainer: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  email: { fontSize: 14, marginTop: 4 },
  rolePill: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: { color: '#0A3D2B', fontSize: 12, fontWeight: '700' },

  error: {
    marginHorizontal: 20,
    backgroundColor: '#FDECEA',
    color: '#B3261E',
    padding: 12,
    borderRadius: 12,
    fontSize: 13,
  },

  form: { padding: 15, paddingBottom: 40 },
  inputGroup: { padding: 14, marginVertical: 6, borderRadius: 14 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  input: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15 },
  saveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default EditProfileScreen;
