import React from 'react';
import { View, StyleSheet } from 'react-native';

interface GrainOverlayProps {
  intensity?: 'light' | 'medium' | 'heavy';
  children?: React.ReactNode;
}

/**
 * Decorative grain texture overlay for the app background.
 * Uses a semi-transparent pattern to create a subtle film grain effect.
 *
 * Phase 2: Replace with actual grain texture image overlay.
 */
export function GrainOverlay({ intensity = 'light', children }: GrainOverlayProps) {
  const opacityMap = {
    light: 0.03,
    medium: 0.06,
    heavy: 0.1,
  };

  return (
    <View style={styles.container}>
      {children}
      <View
        style={[
          styles.overlay,
          { opacity: opacityMap[intensity] },
        ]}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
  },
});
