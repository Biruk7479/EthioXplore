/**
 * EthioXplore — SocialButtons
 * Three square rounded buttons: Google, Facebook, Instagram — brand-coloured
 * logo icons so each button is clearly identifiable (previously Apple rendered
 * with no glyph at all and looked broken).
 * Light mode: white background with shadow
 * Dark mode: translucent green background
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius } from '../constants/tokens';

const SOCIALS = [
  { id: 'google', icon: 'logo-google', color: '#EA4335' },
  { id: 'facebook', icon: 'logo-facebook', color: '#1877F2' },
  { id: 'instagram', icon: 'logo-instagram', color: '#E1306C' },
];

export default function SocialButtons({ dark = false, onPress = undefined }) {
  return (
    <View style={styles.row}>
      {SOCIALS.map(({ id, icon, color }) => (
        <TouchableOpacity
          key={id}
          style={[styles.btn, dark ? styles.btnDark : styles.btnLight]}
          onPress={() => onPress?.(id)}
          activeOpacity={0.8}
        >
          {/* Brand colour stays constant across themes so each logo stays recognisable. */}
          <Ionicons name={icon} size={28} color={color} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 8,
  },
  btn: {
    width: 70,
    height: 70,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLight: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  btnDark: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
});
