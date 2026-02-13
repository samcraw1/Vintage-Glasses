import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useConnectionStore, type ConnectionStatus as Status } from '../stores/useConnectionStore';
import { COLORS, SPACING, BORDER_RADIUS } from '../utils/constants';

interface ConnectionStatusProps {
  onPress?: () => void;
}

const STATUS_CONFIG: Record<Status, { color: string; label: string; pulse: boolean }> = {
  disconnected: { color: COLORS.textMuted, label: 'Glasses disconnected', pulse: false },
  scanning: { color: COLORS.warning, label: 'Scanning...', pulse: true },
  connecting: { color: COLORS.warning, label: 'Connecting...', pulse: true },
  connected: { color: COLORS.success, label: 'Glasses connected', pulse: false },
  error: { color: COLORS.error, label: 'Connection error', pulse: false },
};

export function ConnectionStatus({ onPress }: ConnectionStatusProps) {
  const status = useConnectionStore((s) => s.status);
  const deviceName = useConnectionStore((s) => s.deviceName);
  const config = STATUS_CONFIG[status];

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.dot, { backgroundColor: config.color }]} />
      <Text style={styles.label} numberOfLines={1}>
        {status === 'connected' && deviceName ? deviceName : config.label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    alignSelf: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
});
