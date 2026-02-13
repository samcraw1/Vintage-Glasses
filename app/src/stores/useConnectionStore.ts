import { create } from 'zustand';

export type ConnectionStatus = 'disconnected' | 'scanning' | 'connecting' | 'connected' | 'error';

interface ConnectionState {
  status: ConnectionStatus;
  deviceId: string | null;
  deviceName: string | null;
  errorMessage: string | null;
  lastPhotoUri: string | null;

  setStatus: (status: ConnectionStatus) => void;
  setDevice: (id: string | null, name: string | null) => void;
  setError: (message: string | null) => void;
  setLastPhotoUri: (uri: string | null) => void;
  disconnect: () => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  status: 'disconnected',
  deviceId: null,
  deviceName: null,
  errorMessage: null,
  lastPhotoUri: null,

  setStatus: (status) => set({ status, errorMessage: null }),

  setDevice: (deviceId, deviceName) =>
    set({ deviceId, deviceName, status: 'connected', errorMessage: null }),

  setError: (errorMessage) =>
    set({ errorMessage, status: 'error' }),

  setLastPhotoUri: (lastPhotoUri) => set({ lastPhotoUri }),

  disconnect: () =>
    set({
      status: 'disconnected',
      deviceId: null,
      deviceName: null,
      errorMessage: null,
    }),
}));
