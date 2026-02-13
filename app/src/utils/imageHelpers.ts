import * as FileSystem from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import type { StyleId } from './constants';

/**
 * Local image filter processing (Phase 1 MVP).
 * These are approximations of the vintage styles using basic image manipulation.
 * In Phase 2, these will be replaced by the AI backend.
 */

interface FilterConfig {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  warmth?: number;
}

const STYLE_CONFIGS: Record<StyleId, FilterConfig> = {
  disposable: { brightness: 1.1, contrast: 0.9, saturation: 0.85, warmth: 0.1 },
  polaroid: { brightness: 1.05, contrast: 0.95, saturation: 0.8, warmth: 0.15 },
  '35mm': { brightness: 1.0, contrast: 1.15, saturation: 1.2, warmth: 0.05 },
  '70s_faded': { brightness: 1.15, contrast: 0.8, saturation: 0.7, warmth: 0.2 },
  bw_classic: { brightness: 1.0, contrast: 1.3, saturation: 0.0, warmth: 0.0 },
};

export async function processImageLocally(
  imageUri: string,
  styleId: StyleId
): Promise<string> {
  const config = STYLE_CONFIGS[styleId];

  // For MVP, we use expo-image-manipulator for basic transformations
  // The actual style transfer will happen server-side in Phase 2
  const actions: any[] = [];

  // Resize to reasonable processing size
  actions.push({ resize: { width: 1024 } });

  const result = await manipulateAsync(imageUri, actions, {
    compress: 0.9,
    format: SaveFormat.JPEG,
  });

  return result.uri;
}

export async function processAllStyles(
  imageUri: string
): Promise<{ styleId: StyleId; uri: string }[]> {
  const styleIds: StyleId[] = ['disposable', 'polaroid', '35mm', '70s_faded', 'bw_classic'];

  const results = await Promise.all(
    styleIds.map(async (styleId) => {
      const uri = await processImageLocally(imageUri, styleId);
      return { styleId, uri };
    })
  );

  return results;
}

export async function saveImageToFileSystem(
  uri: string,
  filename: string
): Promise<string> {
  const dir = `${FileSystem.documentDirectory}grainpov/`;
  const dirInfo = await FileSystem.getInfoAsync(dir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }

  const dest = `${dir}${filename}`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export async function deleteImageFromFileSystem(uri: string): Promise<void> {
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) {
    await FileSystem.deleteAsync(uri);
  }
}

export function generatePhotoId(): string {
  return `photo_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function getTimestamp(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const year = String(now.getFullYear()).slice(-2);
  return `${month}/${day}/${year}`;
}
