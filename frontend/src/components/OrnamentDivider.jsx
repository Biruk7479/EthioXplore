/**
 * EthioXplore — OrnamentDivider
 * Matches the Ethiopian cross/knot gold decorative divider visible in all auth screens.
 * Uses inline SVG rendered via react-native-svg.
 *
 * Install: npx expo install react-native-svg
 *
 * Props:
 *   dark   bool  — dark mode (gold becomes more saturated)
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Line, Path, Circle, G } from 'react-native-svg';

export default function OrnamentDivider({ dark = false }) {
  const lineColor  = dark ? '#8B6914' : '#C8960C';
  const knotColor  = dark ? '#B8860B' : '#D4A017';
  const lineOpacity = dark ? 0.6 : 0.5;

  return (
    <View style={styles.wrap}>
      <Svg width="260" height="36" viewBox="0 0 260 36">
        {/* Left line */}
        <Line
          x1="0" y1="18" x2="95" y2="18"
          stroke={lineColor}
          strokeWidth="1.2"
          opacity={lineOpacity}
        />
        {/* Right line */}
        <Line
          x1="165" y1="18" x2="260" y2="18"
          stroke={lineColor}
          strokeWidth="1.2"
          opacity={lineOpacity}
        />

        {/* Ethiopian cross / knot ornament in the center */}
        <G transform="translate(130,18)">
          {/* Outer diamond points */}
          <Path
            d="M0,-14 L6,-6 L14,0 L6,6 L0,14 L-6,6 L-14,0 L-6,-6 Z"
            fill="none"
            stroke={knotColor}
            strokeWidth="1.8"
            opacity="0.9"
          />
          {/* Inner cross */}
          <Path
            d="M0,-8 L3,-3 L8,0 L3,3 L0,8 L-3,3 L-8,0 L-3,-3 Z"
            fill={knotColor}
            opacity="0.85"
          />
          {/* Center dot */}
          <Circle cx="0" cy="0" r="2.5" fill={dark ? '#FFD700' : '#D4A017'} />

          {/* Decorative corner dots */}
          <Circle cx="0"   cy="-14" r="1.5" fill={knotColor} opacity="0.7" />
          <Circle cx="0"   cy="14"  r="1.5" fill={knotColor} opacity="0.7" />
          <Circle cx="-14" cy="0"   r="1.5" fill={knotColor} opacity="0.7" />
          <Circle cx="14"  cy="0"   r="1.5" fill={knotColor} opacity="0.7" />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginVertical: 12,
  },
});