/**
 * EthioXplore — PrimaryButton component
 * Matches Figma: fully rounded pill, dark-green in light mode,
 * bright green (#2ECC71) in dark mode, bold white label.
 *
 * Props:
 *   label     string
 *   onPress   fn
 *   dark      bool    — dark mode colour scheme
 *   loading   bool
 *   disabled  bool
 *   style     object
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Colors, Fonts } from '../constants/tokens';

export default function PrimaryButton({
  label,
  onPress,
  dark = false,
  loading = false,
  disabled = false,
  style = undefined,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        styles.btn,
        dark ? styles.btnDark : styles.btnLight,
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color="#fff" />
        : <Text style={styles.label}>{label}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 60,
    borderRadius: 30,       // pill shape
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  btnLight: {
    backgroundColor: Colors.forest,   // #0B3D2E dark green
  },
  btnDark: {
    backgroundColor: '#2ECC71',       // bright green for dark mode
  },
  btnDisabled: {
    opacity: 0.5,
  },
  label: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 18,
    color: '#ffffff',
    letterSpacing: 0.3,
  },
});
