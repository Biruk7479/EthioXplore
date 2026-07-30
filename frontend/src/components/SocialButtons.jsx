/**
 * EthioXplore — SocialButtons
 * Three square rounded buttons: Google (G), Apple (  ), Facebook (f)
 * Light mode: white background with shadow
 * Dark mode: translucent green background
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Radius, Fonts } from '../constants/tokens';

const SOCIALS = [
  { id: 'google',   label: 'G',  labelColor: '#000'     },
  { id: 'apple',    label: '',  labelColor: '#000'     },
  { id: 'facebook', label: 'f',  labelColor: '#1877F2'  },
];

export default function SocialButtons({ dark = false, onPress = undefined }) {
  return (
    <View style={styles.row}>
      {SOCIALS.map(({ id, label, labelColor }) => (
        <TouchableOpacity
          key={id}
          style={[styles.btn, dark ? styles.btnDark : styles.btnLight]}
          onPress={() => onPress?.(id)}
          activeOpacity={0.8}
        >
          <Text style={[
            styles.label,
            { color: dark ? '#fff' : labelColor },
          ]}>
            {label}
          </Text>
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
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLight: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  btnDark: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  label: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 22,
  },
});
