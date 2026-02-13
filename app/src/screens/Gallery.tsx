import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, STYLES } from '../utils/constants';
import type { ProcessedPhoto, StyleId } from '../utils/constants';
import { PhotoGrid } from '../components/PhotoGrid';
import { GrainOverlay } from '../components/GrainOverlay';
import { useGalleryStore } from '../stores/useGalleryStore';
import { saveToCameraRoll, shareImage, deleteFromLocalStorage } from '../services/storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const photos = useGalleryStore((s) => s.photos);
  const selectedFilter = useGalleryStore((s) => s.selectedFilter);
  const setFilter = useGalleryStore((s) => s.setFilter);
  const getFilteredPhotos = useGalleryStore((s) => s.getFilteredPhotos);
  const removePhoto = useGalleryStore((s) => s.removePhoto);
  const removePhotos = useGalleryStore((s) => s.removePhotos);

  const [selectedPhoto, setSelectedPhoto] = useState<ProcessedPhoto | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredPhotos = getFilteredPhotos();

  const handlePhotoPress = useCallback(
    (photo: ProcessedPhoto) => {
      if (isSelecting) {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          if (next.has(photo.id)) {
            next.delete(photo.id);
          } else {
            next.add(photo.id);
          }
          return next;
        });
      } else {
        setSelectedPhoto(photo);
      }
    },
    [isSelecting]
  );

  const handleLongPress = useCallback((photo: ProcessedPhoto) => {
    setIsSelecting(true);
    setSelectedIds(new Set([photo.id]));
  }, []);

  const handleCancelSelection = useCallback(() => {
    setIsSelecting(false);
    setSelectedIds(new Set());
  }, []);

  const handleBulkDelete = useCallback(() => {
    Alert.alert(
      'Delete Photos',
      `Delete ${selectedIds.size} selected photo${selectedIds.size > 1 ? 's' : ''}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            removePhotos(Array.from(selectedIds));
            setIsSelecting(false);
            setSelectedIds(new Set());
          },
        },
      ]
    );
  }, [selectedIds, removePhotos]);

  const handleBulkSave = useCallback(async () => {
    const photosToSave = filteredPhotos.filter((p) => selectedIds.has(p.id));
    let savedCount = 0;

    for (const photo of photosToSave) {
      const success = await saveToCameraRoll(photo.processedUri);
      if (success) savedCount++;
    }

    Alert.alert('Saved', `${savedCount} photo${savedCount > 1 ? 's' : ''} saved to camera roll.`);
    setIsSelecting(false);
    setSelectedIds(new Set());
  }, [selectedIds, filteredPhotos]);

  const handleSave = useCallback(async (photo: ProcessedPhoto) => {
    const success = await saveToCameraRoll(photo.processedUri);
    if (success) {
      Alert.alert('Saved', 'Photo saved to camera roll.');
    } else {
      Alert.alert('Error', 'Could not save photo.');
    }
  }, []);

  const handleShare = useCallback(async (photo: ProcessedPhoto) => {
    await shareImage(photo.processedUri);
  }, []);

  const handleDelete = useCallback(
    (photo: ProcessedPhoto) => {
      Alert.alert('Delete Photo', 'Are you sure you want to delete this photo?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteFromLocalStorage(photo.processedUri);
            removePhoto(photo.id);
            setSelectedPhoto(null);
          },
        },
      ]);
    },
    [removePhoto]
  );

  const filters: { id: StyleId | 'all'; label: string }[] = [
    { id: 'all', label: 'All' },
    ...STYLES.map((s) => ({ id: s.id, label: s.name })),
  ];

  return (
    <GrainOverlay intensity="light">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Gallery</Text>
          {isSelecting ? (
            <View style={styles.selectionActions}>
              <TouchableOpacity onPress={handleBulkSave} style={styles.headerAction}>
                <Text style={styles.headerActionText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleBulkDelete} style={styles.headerAction}>
                <Text style={[styles.headerActionText, { color: COLORS.error }]}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCancelSelection} style={styles.headerAction}>
                <Text style={styles.headerActionText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.photoCount}>
              {filteredPhotos.length} photo{filteredPhotos.length !== 1 ? 's' : ''}
            </Text>
          )}
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterChip,
                selectedFilter === filter.id && styles.filterChipActive,
              ]}
              onPress={() => setFilter(filter.id)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter.id && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Photo Grid */}
        <PhotoGrid
          photos={filteredPhotos}
          onPhotoPress={handlePhotoPress}
          onPhotoLongPress={handleLongPress}
          selectedIds={isSelecting ? selectedIds : undefined}
          emptyMessage="No photos yet"
        />

        {/* Full Screen Photo Modal */}
        <Modal
          visible={!!selectedPhoto}
          animationType="fade"
          transparent
          onRequestClose={() => setSelectedPhoto(null)}
        >
          {selectedPhoto && (
            <View style={styles.modalContainer}>
              <TouchableOpacity
                style={[styles.modalClose, { top: insets.top + SPACING.md }]}
                onPress={() => setSelectedPhoto(null)}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>

              <Image
                source={{ uri: selectedPhoto.processedUri }}
                style={styles.modalImage}
                resizeMode="contain"
              />

              <View style={[styles.modalActions, { paddingBottom: insets.bottom + SPACING.lg }]}>
                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => handleSave(selectedPhoto)}
                >
                  <Text style={styles.modalActionIcon}>💾</Text>
                  <Text style={styles.modalActionLabel}>Save</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => handleShare(selectedPhoto)}
                >
                  <Text style={styles.modalActionIcon}>📤</Text>
                  <Text style={styles.modalActionLabel}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => handleDelete(selectedPhoto)}
                >
                  <Text style={styles.modalActionIcon}>🗑</Text>
                  <Text style={styles.modalActionLabel}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Modal>
      </View>
    </GrainOverlay>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
  },
  photoCount: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  selectionActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  headerAction: {
    padding: SPACING.xs,
  },
  headerActionText: {
    color: COLORS.accent,
    fontSize: 15,
    fontWeight: '600',
  },
  filterContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.surface,
    marginRight: SPACING.sm,
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
  },
  filterChipText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: COLORS.background,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
  modalClose: {
    position: 'absolute',
    right: SPACING.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    color: COLORS.text,
    fontSize: 18,
  },
  modalImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.6,
  },
  modalActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
  },
  modalActionButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  modalActionIcon: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  modalActionLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
});
