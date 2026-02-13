import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GRAINPOV_DIR = `${FileSystem.documentDirectory}grainpov/`;
const SETTINGS_KEY = 'grainpov_settings';

export interface AppSettings {
  defaultStyle: string;
  autoSave: boolean;
  imageQuality: 'fast' | 'high';
}

const DEFAULT_SETTINGS: AppSettings = {
  defaultStyle: 'disposable',
  autoSave: false,
  imageQuality: 'fast',
};

/**
 * Ensure the GrainPOV storage directory exists.
 */
async function ensureDirectory(): Promise<void> {
  const dirInfo = await FileSystem.getInfoAsync(GRAINPOV_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(GRAINPOV_DIR, { intermediates: true });
  }
}

/**
 * Save a processed image to the app's local storage.
 */
export async function saveToLocalStorage(
  sourceUri: string,
  filename: string
): Promise<string> {
  await ensureDirectory();
  const destUri = `${GRAINPOV_DIR}${filename}.jpg`;
  await FileSystem.copyAsync({ from: sourceUri, to: destUri });
  return destUri;
}

/**
 * Save an image to the device's camera roll.
 */
export async function saveToCameraRoll(imageUri: string): Promise<boolean> {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      return false;
    }
    await MediaLibrary.saveToLibraryAsync(imageUri);
    return true;
  } catch {
    return false;
  }
}

/**
 * Share an image via native share sheet.
 */
export async function shareImage(imageUri: string): Promise<void> {
  const isAvailable = await Sharing.isAvailableAsync();
  if (isAvailable) {
    await Sharing.shareAsync(imageUri, {
      mimeType: 'image/jpeg',
      dialogTitle: 'Share your GrainPOV photo',
    });
  }
}

/**
 * Delete an image from local storage.
 */
export async function deleteFromLocalStorage(imageUri: string): Promise<void> {
  const info = await FileSystem.getInfoAsync(imageUri);
  if (info.exists) {
    await FileSystem.deleteAsync(imageUri);
  }
}

/**
 * Get total storage used by GrainPOV images.
 */
export async function getStorageUsed(): Promise<number> {
  await ensureDirectory();
  const files = await FileSystem.readDirectoryAsync(GRAINPOV_DIR);
  let totalSize = 0;

  for (const file of files) {
    const info = await FileSystem.getInfoAsync(`${GRAINPOV_DIR}${file}`);
    if (info.exists && 'size' in info) {
      totalSize += info.size || 0;
    }
  }

  return totalSize;
}

/**
 * Load app settings from AsyncStorage.
 */
export async function loadSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save app settings to AsyncStorage.
 */
export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  const current = await loadSettings();
  const updated = { ...current, ...settings };
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
}
