import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING } from '../utils/constants';
import type { StyleId } from '../utils/constants';
import { STYLES } from '../utils/constants';

interface StylePreviewProps {
  styleId: StyleId;
  imageUri?: string;
  isSelected?: boolean;
  isProcessing?: boolean;
  onPress?: () => void;
  size?: 'small' | 'large';
}

export function StylePreview({
  styleId,
  imageUri,
  isSelected = false,
  isProcessing = false,
  onPress,
  size = 'small',
}: StylePreviewProps) {
  const style = STYLES.find((s) => s.id === styleId);
  if (!style) return null;

  const isSmall = size === 'small';
  const imageSize = isSmall ? 80 : 200;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.selected,
        { width: imageSize },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.imageContainer,
          { width: imageSize, height: imageSize },
          isSelected && styles.imageSelected,
        ]}
      >
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={[styles.image, { width: imageSize, height: imageSize }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.placeholder, { width: imageSize, height: imageSize }]}>
            <Text style={styles.placeholderIcon}>{style.icon}</Text>
          </View>
        )}

        {isProcessing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator color={COLORS.accent} size="small" />
          </View>
        )}
      </View>

      <Text
        style={[styles.label, isSelected && styles.labelSelected]}
        numberOfLines={1}
      >
        {style.name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  selected: {},
  imageContainer: {
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  imageSelected: {
    borderColor: COLORS.accent,
  },
  image: {
    borderRadius: BORDER_RADIUS.sm - 2,
  },
  placeholder: {
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm - 2,
  },
  placeholderIcon: {
    fontSize: 28,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm - 2,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  labelSelected: {
    color: COLORS.accent,
    fontWeight: '600',
  },
});
