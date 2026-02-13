import React, { useCallback } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../utils/constants';
import type { ProcessedPhoto } from '../utils/constants';

const SCREEN_WIDTH = Dimensions.get('window').width;
const NUM_COLUMNS = 3;
const GRID_SPACING = 2;
const ITEM_SIZE = (SCREEN_WIDTH - GRID_SPACING * (NUM_COLUMNS + 1)) / NUM_COLUMNS;

interface PhotoGridProps {
  photos: ProcessedPhoto[];
  onPhotoPress: (photo: ProcessedPhoto) => void;
  onPhotoLongPress?: (photo: ProcessedPhoto) => void;
  selectedIds?: Set<string>;
  emptyMessage?: string;
}

export function PhotoGrid({
  photos,
  onPhotoPress,
  onPhotoLongPress,
  selectedIds,
  emptyMessage = 'No photos yet',
}: PhotoGridProps) {
  const renderItem = useCallback(
    ({ item }: { item: ProcessedPhoto }) => {
      const isSelected = selectedIds?.has(item.id);

      return (
        <TouchableOpacity
          style={[styles.item, isSelected && styles.itemSelected]}
          onPress={() => onPhotoPress(item)}
          onLongPress={() => onPhotoLongPress?.(item)}
          activeOpacity={0.7}
        >
          <Image
            source={{ uri: item.processedUri }}
            style={styles.image}
            resizeMode="cover"
          />
          {isSelected && (
            <View style={styles.selectionOverlay}>
              <View style={styles.checkmark}>
                <Text style={styles.checkmarkText}>✓</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>
      );
    },
    [onPhotoPress, onPhotoLongPress, selectedIds]
  );

  if (photos.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
        <Text style={styles.emptySubtext}>
          Capture a photo to get started
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={photos}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={NUM_COLUMNS}
      contentContainerStyle={styles.grid}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  grid: {
    padding: GRID_SPACING,
  },
  item: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    margin: GRID_SPACING / 2,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
  },
  itemSelected: {
    opacity: 0.8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  selectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(212, 165, 116, 0.3)',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    padding: SPACING.xs,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl * 2,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtext: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: SPACING.sm,
  },
});
