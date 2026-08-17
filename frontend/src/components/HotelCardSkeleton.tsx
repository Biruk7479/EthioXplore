import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

/** Placeholder hotel cards, so the results screen has shape while the API answers. */
export default function HotelCardSkeleton({ isDark = false }: { isDark?: boolean }) {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.9, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );

    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const block = isDark ? '#1E3A2E' : '#ECECEC';
  const card = isDark ? '#142A20' : '#FFFFFF';

  return (
    <Animated.View style={[styles.card, { backgroundColor: card, opacity: pulse }]}>
      <View style={[styles.image, { backgroundColor: block }]} />
      <View style={styles.body}>
        <View style={[styles.line, { backgroundColor: block, width: '60%' }]} />
        <View style={[styles.line, { backgroundColor: block, width: '40%', height: 10 }]} />
        <View style={styles.row}>
          <View style={[styles.line, { backgroundColor: block, width: 90, height: 14 }]} />
          <View style={[styles.pill, { backgroundColor: block }]} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 160 },
  body: { padding: 16, gap: 10 },
  line: { height: 14, borderRadius: 7 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  pill: { width: 110, height: 36, borderRadius: 20 },
});
