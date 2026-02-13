import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProcessedPhoto, StyleId } from '../utils/constants';

interface GalleryState {
  photos: ProcessedPhoto[];
  selectedFilter: StyleId | 'all';
  isLoading: boolean;

  addPhoto: (photo: ProcessedPhoto) => void;
  addPhotos: (photos: ProcessedPhoto[]) => void;
  removePhoto: (id: string) => void;
  removePhotos: (ids: string[]) => void;
  markAsSaved: (id: string) => void;
  setFilter: (filter: StyleId | 'all') => void;
  getFilteredPhotos: () => ProcessedPhoto[];
  loadPersistedGallery: () => Promise<void>;
}

const STORAGE_KEY = 'grainpov_gallery';

export const useGalleryStore = create<GalleryState>((set, get) => ({
  photos: [],
  selectedFilter: 'all',
  isLoading: true,

  addPhoto: (photo) => {
    const photos = [photo, ...get().photos];
    set({ photos });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  },

  addPhotos: (newPhotos) => {
    const photos = [...newPhotos, ...get().photos];
    set({ photos });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  },

  removePhoto: (id) => {
    const photos = get().photos.filter((p) => p.id !== id);
    set({ photos });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  },

  removePhotos: (ids) => {
    const idSet = new Set(ids);
    const photos = get().photos.filter((p) => !idSet.has(p.id));
    set({ photos });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  },

  markAsSaved: (id) => {
    const photos = get().photos.map((p) =>
      p.id === id ? { ...p, isSaved: true } : p
    );
    set({ photos });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  },

  setFilter: (selectedFilter) => set({ selectedFilter }),

  getFilteredPhotos: () => {
    const { photos, selectedFilter } = get();
    if (selectedFilter === 'all') return photos;
    return photos.filter((p) => p.styleId === selectedFilter);
  },

  loadPersistedGallery: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        set({ photos: JSON.parse(data), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
