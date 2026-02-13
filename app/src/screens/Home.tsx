import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS } from '../utils/constants';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { PhotoGrid } from '../components/PhotoGrid';
import { GrainOverlay } from '../components/GrainOverlay';
import { useGalleryStore } from '../stores/useGalleryStore';
import { useAuthStore } from '../stores/useAuthStore';
import { canProcessImage, getRemainingFreeProcesses } from '../services/purchases';
import type { ProcessedPhoto } from '../utils/constants';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

export function HomeScreen({ navigation }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const photos = useGalleryStore((s) => s.photos);
  const user = useAuthStore((s) => s.user);
  const recentPhotos = photos.slice(0, 9);
  const remaining = getRemainingFreeProcesses();

  const handleCapture = useCallback(async () => {
    if (!canProcessImage()) {
      navigation.navigate('Paywall');
      return;
    }

    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission',
          'GrainPOV needs camera access to capture photos.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.9,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets[0]) {
        navigation.navigate('StyleSelection', {
          imageUri: result.assets[0].uri,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    }
  }, [navigation]);

  const handlePickImage = useCallback(async () => {
    if (!canProcessImage()) {
      navigation.navigate('Paywall');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.9,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets[0]) {
        navigation.navigate('StyleSelection', {
          imageUri: result.assets[0].uri,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open photo library. Please try again.');
    }
  }, [navigation]);

  const handlePhotoPress = useCallback(
    (photo: ProcessedPhoto) => {
      navigation.navigate('Gallery');
    },
    [navigation]
  );

  return (
    <GrainOverlay intensity="light">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>GrainPOV</Text>
          </View>
          <View style={styles.headerRight}>
            {user?.isPro && (
              <View style={styles.proBadge}>
                <Text style={styles.proBadgeText}>PRO</Text>
              </View>
            )}
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={styles.settingsButton}
            >
              <Text style={styles.settingsIcon}>⚙</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Connection Status */}
        <ConnectionStatus
          onPress={() => navigation.navigate('Settings')}
        />

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Capture Area */}
          <View style={styles.captureSection}>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleCapture}
              activeOpacity={0.8}
            >
              <View style={styles.captureButtonInner}>
                <View style={styles.captureButtonCore} />
              </View>
            </TouchableOpacity>

            <Text style={styles.captureHint}>Tap to capture</Text>

            <TouchableOpacity
              style={styles.libraryButton}
              onPress={handlePickImage}
              activeOpacity={0.7}
            >
              <Text style={styles.libraryButtonText}>Choose from library</Text>
            </TouchableOpacity>

            {!user?.isPro && (
              <Text style={styles.remainingText}>
                {remaining} free conversion{remaining !== 1 ? 's' : ''} remaining today
              </Text>
            )}
          </View>

          {/* Recent Captures */}
          {recentPhotos.length > 0 && (
            <View style={styles.recentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Gallery')}>
                  <Text style={styles.seeAllText}>See all</Text>
                </TouchableOpacity>
              </View>
              <PhotoGrid
                photos={recentPhotos}
                onPhotoPress={handlePhotoPress}
              />
            </View>
          )}
        </ScrollView>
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
  logo: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  proBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  proBadgeText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: '800',
  },
  settingsButton: {
    padding: SPACING.xs,
  },
  settingsIcon: {
    fontSize: 22,
    color: COLORS.textSecondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: SPACING.xxl,
  },
  captureSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  captureButton: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 4,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  captureButtonInner: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    borderColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonCore: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: COLORS.accent,
  },
  captureHint: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: SPACING.md,
  },
  libraryButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  libraryButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  remainingText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  recentSection: {
    paddingTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '500',
  },
});
