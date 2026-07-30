/**
 * EthioXplore — InputField component
 * Matches Figma: grey circle icon on left, light grey pill-ish input,
 * dark mode variant with translucent green background.
 *
 * Props:
 *   placeholder   string
 *   value         string
 *   onChangeText  fn
 *   secureTextEntry bool
 *   keyboardType  string
 *   autoCapitalize string
 *   dark          bool   — use dark mode colours
 *   error         string — error message below field
 */

import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors, Radius, Fonts } from '../constants/tokens';

export default function InputField({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  dark = false,
  error,
  style = undefined,
}) {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[
        styles.row,
        dark ? styles.rowDark : styles.rowLight,
        error ? styles.rowError : null,
      ]}>
        {/* Grey circle icon placeholder — matches Figma exactly */}
        <View style={[styles.iconCircle, dark && styles.iconCircleDark]} />

        <TextInput
          style={[styles.input, dark ? styles.inputDark : styles.inputLight]}
          placeholder={placeholder}
          placeholderTextColor={dark ? Colors.darkPlaceholder : Colors.textHint}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
        />

        {/* Show/hide toggle for password */}
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setHidden(h => !h)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.eyeBtn}
          >
            <Text style={[styles.eyeIcon, dark && { color: Colors.darkPlaceholder }]}>
              {hidden ? '👁' : '🙈'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 4,
    minHeight: 58,
  },

  // Light mode input — solid light grey fill, no border
  rowLight: {
    backgroundColor: '#EDEDED',
  },

  // Dark mode input — translucent green
  rowDark: {
    backgroundColor: 'rgba(255,255,255,0.10)',
  },

  rowError: {
    borderWidth: 1.5,
    borderColor: Colors.danger,
  },

  // Grey circle (icon placeholder matching Figma)
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C8C8C8',
    marginRight: 12,
    flexShrink: 0,
  },
  iconCircleDark: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },

  input: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 15,
    paddingVertical: 12,
  },
  inputLight: {
    color: Colors.textPrimary,
  },
  inputDark: {
    color: '#ffffff',
  },

  eyeBtn: {
    paddingLeft: 8,
  },
  eyeIcon: {
    fontSize: 16,
    color: Colors.textMuted,
  },

  error: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.danger,
    marginTop: 4,
    marginLeft: 4,
  },
});
