import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';   // Better for Expo
import { colors } from '../../constants/colors';
import { useTheme } from '../../hooks/useTheme';

const EditProfileScreen = ({ navigation }: any) => {
  const { isDark } = useTheme();

  const [fullName, setFullName] = useState('Melaku Alemu');
  const [username, setUsername] = useState('melaku_alemu');
  const [bio, setBio] = useState('Exploring Ethiopia and beyond');
  const [location, setLocation] = useState('Addis Ababa, Ethiopia');
  const [email, setEmail] = useState('MelakuAlemu@gmail.com');
  const [phone, setPhone] = useState('+25175625350');

  const bgColor = isDark ? colors.darkBackground : colors.background;
  const cardColor = isDark ? colors.darkCard : colors.card;
  const textColor = isDark ? colors.darkText : colors.text;
  const inputBg = isDark ? '#2A4A3E' : '#F5F5F5';

  return (
    <ScrollView style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: 50 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <Image source={{ uri: 'https://picsum.photos/id/64/150/150' }} style={styles.avatar} />
        <TouchableOpacity style={styles.changePhoto}>
          <Ionicons name="camera" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Form */}
      <View style={styles.form}>
        <View style={[styles.inputGroup, { backgroundColor: cardColor }]}>
          <Text style={[styles.label, { color: textColor }]}>Full Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
            value={fullName}
            onChangeText={setFullName}
          />
        </View>

        <View style={[styles.inputGroup, { backgroundColor: cardColor }]}>
          <Text style={[styles.label, { color: textColor }]}>Username</Text>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
            value={username}
            onChangeText={setUsername}
          />
        </View>

        <View style={[styles.inputGroup, { backgroundColor: cardColor }]}>
          <Text style={[styles.label, { color: textColor }]}>Bio</Text>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: textColor, height: 90 }]}
            value={bio}
            onChangeText={setBio}
            multiline
          />
        </View>

        <View style={[styles.inputGroup, { backgroundColor: cardColor }]}>
          <Text style={[styles.label, { color: textColor }]}>Location</Text>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <View style={[styles.inputGroup, { backgroundColor: cardColor }]}>
          <Text style={[styles.label, { color: textColor }]}>Email</Text>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
        </View>

        <View style={[styles.inputGroup, { backgroundColor: cardColor }]}>
          <Text style={[styles.label, { color: textColor }]}>Phone</Text>
          <TextInput
            style={[styles.input, { backgroundColor: inputBg, color: textColor }]}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>
      </View>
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
  backButton: { padding: 5 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  saveText: { color: '#fff', fontSize: 17, fontWeight: '600' },

  avatarContainer: { alignItems: 'center', marginVertical: 30, position: 'relative' },
  avatar: { width: 130, height: 130, borderRadius: 65 },
  changePhoto: {
    position: 'absolute',
    bottom: 5,
    right: '35%',
    backgroundColor: colors.primary,
    padding: 10,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#fff',
  },

  form: { paddingHorizontal: 20, paddingBottom: 40 },
  inputGroup: { marginBottom: 18, padding: 18, borderRadius: 14 },
  label: { fontSize: 15, marginBottom: 8, fontWeight: '500' },
  input: { 
    borderRadius: 10, 
    padding: 16, 
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
});

export default EditProfileScreen;