import React from 'react';
import { KeyboardTypeOptions, StyleSheet, Text, TextInput, View } from 'react-native';

interface Props {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  helper?: string;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  isDark?: boolean;
}

/** Labelled text input used across the hotel admin forms. */
export default function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  error,
  keyboardType,
  multiline,
  autoCapitalize = 'sentences',
  isDark = false,
}: Props) {
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const subText = isDark ? '#A0A0A0' : '#666666';

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: subText }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline,
          {
            color: textColor,
            backgroundColor: isDark ? '#142A20' : '#F5F5F5',
            borderColor: error ? '#B3261E' : isDark ? '#24382D' : '#E4E4E4',
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={isDark ? '#6C7F74' : '#9A9A9A'}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && helper ? <Text style={[styles.helper, { color: subText }]}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 13, marginBottom: 6, fontWeight: '600' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  multiline: { height: 96, textAlignVertical: 'top' },
  error: { color: '#B3261E', fontSize: 12, marginTop: 4 },
  helper: { fontSize: 12, marginTop: 4 },
});
