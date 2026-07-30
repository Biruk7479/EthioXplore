/**
 * EthioXplore — WaveBottom
 * The sandy/earthy wave shapes at the bottom of auth screens.
 * Light mode: warm beige/tan waves.
 * Dark mode: dark green waves.
 *
 * Install: npx expo install react-native-svg
 */

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width } = Dimensions.get('window');

export default function WaveBottom({ dark = false }) {
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Svg
        width={width}
        height={90}
        viewBox={`0 0 ${width} 90`}
        preserveAspectRatio="none"
      >
        {/* Back wave (lighter / more transparent) */}
        <Path
          d={`M0,50 Q${width * 0.25},20 ${width * 0.5},45 Q${width * 0.75},70 ${width},30 L${width},90 L0,90 Z`}
          fill={dark ? 'rgba(255,255,255,0.04)' : '#D4C4A8'}
          opacity="0.6"
        />
        {/* Front wave (darker) */}
        <Path
          d={`M0,60 Q${width * 0.3},30 ${width * 0.55},58 Q${width * 0.8},80 ${width},50 L${width},90 L0,90 Z`}
          fill={dark ? 'rgba(255,255,255,0.06)' : '#C8B49A'}
          opacity="0.8"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});