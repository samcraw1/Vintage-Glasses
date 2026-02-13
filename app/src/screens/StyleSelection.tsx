import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, STYLES } from '../utils/constants';
import type { StyleId, ProcessedPhoto } from '../utils/constants';
import { StylePreview } from '../components/StylePreview';
import { ProcessingAnimation } from '../components/ProcessingAnimation';
import { processImageLocally, processAllStyles, generatePhotoId } from '../utils/imageHelpers';
import { saveToLocalStorage, saveToCameraRoll } from '../services/storage';
import { useGalleryStore } from '../stores/useGalleryStore';
import { useAuthStore } from '../stores/useAuthStore';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type StyleSelectionProps = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<{ StyleSelection: { imageUri: string } }, 'StyleSelection'>;
};

export function StyleSelectionScreen({ navigation, route }: StyleSelectionProps) {
  const { imageUri } = route.params;
  const insets = useSafeAreaInsets();

  const [selectedStyle, setSelectedStyle] = useState<StyleId>('disposable');
  const [processedImages, setProcessedImages] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [isProcessingAll, setIsProcessingAll] = useState(false);

  const addPhotos = useGalleryStore((s) => s.addPhotos);
  const addPhoto = useGalleryStore((s) => s.addPhoto);
  const incrementDailyCount = useAuthStore((s) => s.incrementDailyCount);

  // Process the selected style
  const processStyle = useCallback(
    async (styleId: StyleId) => {
      if (processedImages[styleId]) return;

      setIsProcessing(true);
      try {
        const uri = await processImageLocally(imageUri, styleId);
        const savedUri = await saveToLocalStorage(uri, `${generatePhotoId()}_${styleId}`);
        setProcessedImages((prev) => ({ ...prev, [styleId]: savedUri }));
      } catch (error) {
        Alert.alert('Error', 'Failed to process image. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    },
    [imageUri, processedImages]
  );

  // Process on style selection
  useEffect(() => {
    processStyle(selectedStyle);
  }, [selectedStyle, processStyle]);

  const handleApply = useCallback(async () => {
    const processedUri = processedImages[selectedStyle];
    if (!processedUri) return;

    const photo: ProcessedPhoto = {
      id: generatePhotoId(),
      originalUri: imageUri,
      processedUri,
      styleId: selectedStyle,
      createdAt: Date.now(),
      isSaved: false,
    };

    addPhoto(photo);
    incrementDailyCount();

    Alert.alert('Saved!', 'Photo added to your gallery.', [
      { text: 'View Gallery', onPress: () => navigation.navigate('GalleryTab') },
      { text: 'Done', onPress: () => navigation.goBack() },
    ]);
  }, [processedImages, selectedStyle, imageUri, addPhoto, incrementDailyCount, navigation]);

  const handleSaveAll = useCallback(async () => {
    setIsProcessingAll(true);

    try {
      const results = await processAllStyles(imageUri);
      const photos: ProcessedPhoto[] = [];

      for (const result of results) {
        const savedUri = await saveToLocalStorage(
          result.uri,
          `${generatePhotoId()}_${result.styleId}`
        );

        photos.push({
          id: generatePhotoId(),
          originalUri: imageUri,
          processedUri: savedUri,
          styleId: result.styleId,
          createdAt: Date.now(),
          isSaved: false,
        });

        setProcessedImages((prev) => ({ ...prev, [result.styleId]: savedUri }));
      }

      addPhotos(photos);
      incrementDailyCount();

      Alert.alert('All Styles Saved!', `${photos.length} styled photos added to your gallery.`, [
        { text: 'View Gallery', onPress: () => navigation.navigate('GalleryTab') },
        { text: 'Done', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to process some styles. Please try again.');
    } finally {
      setIsProcessingAll(false);
    }
  }, [imageUri, addPhotos, incrementDailyCount, navigation]);

  const handleSaveToCameraRoll = useCallback(async () => {
    const processedUri = processedImages[selectedStyle];
    if (!processedUri) return;

    const success = await saveToCameraRoll(processedUri);
    if (success) {
      Alert.alert('Saved', 'Photo saved to camera roll.');
    } else {
      Alert.alert('Error', 'Could not save to camera roll. Please check permissions.');
    }
  }, [processedImages, selectedStyle]);

  const displayUri = processedImages[selectedStyle] || imageUri;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Style</Text>
        <TouchableOpacity onPress={handleSaveToCameraRoll} style={styles.saveButton}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      {/* Preview Image */}
      <View style={styles.previewContainer}>
        <Image
          source={{ uri: displayUri }}
          style={styles.previewImage}
          resizeMode="contain"
        />
        <ProcessingAnimation
          isProcessing={isProcessing || isProcessingAll}
          message={isProcessingAll ? 'Processing all styles...' : 'Applying style...'}
        />
      </View>

      {/* Style Selector */}
      <View style={styles.styleSelector}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.styleList}
        >
          {STYLES.map((style) => (
            <StylePreview
              key={style.id}
              styleId={style.id}
              imageUri={processedImages[style.id]}
              isSelected={selectedStyle === style.id}
              isProcessing={isProcessing && selectedStyle === style.id}
              onPress={() => setSelectedStyle(style.id)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Actions */}
      <View style={[styles.actions, { paddingBottom: insets.bottom + SPACING.md }]}>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={handleApply}
          activeOpacity={0.8}
          disabled={isProcessing || isProcessingAll}
        >
          <Text style={styles.applyButtonText}>Apply</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveAllButton}
          onPress={handleSaveAll}
          activeOpacity={0.8}
          disabled={isProcessing || isProcessingAll}
        >
          <Text style={styles.saveAllButtonText}>Save All 5</Text>
        </TouchableOpacity>
      </View>
    </View>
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
  backButton: {
    padding: SPACING.xs,
    minWidth: 60,
  },
  backText: {
    color: COLORS.text,
    fontSize: 16,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  saveButton: {
    padding: SPACING.xs,
    minWidth: 60,
    alignItems: 'flex-end',
  },
  saveText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  styleSelector: {
    paddingVertical: SPACING.lg,
  },
  styleList: {
    paddingHorizontal: SPACING.md,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  applyButton: {
    flex: 1,
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  applyButtonText: {
    color: COLORS.background,
    fontSize: 17,
    fontWeight: '700',
  },
  saveAllButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  saveAllButtonText: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '600',
  },
});
