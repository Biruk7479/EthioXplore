import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

interface Props {
  name?: string | null;
  imageUrl?: string | null;
  size?: number;
}

/** Two-letter monogram fallback so a profile without a photo still looks finished. */
function initials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return '?';
  }

  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
}

export default function Avatar({ name, imageUrl, size = 96 }: Props) {
  const dimensions = { width: size, height: size, borderRadius: size / 2 };

  if (imageUrl) {
    return <Image source={{ uri: imageUrl }} style={dimensions} />;
  }

  return (
    <View style={[styles.monogram, dimensions]}>
      <Text style={[styles.text, { fontSize: size * 0.36 }]}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  monogram: {
    backgroundColor: '#0A3D2B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: '#D9A32A', fontWeight: '800', letterSpacing: 1 },
});
