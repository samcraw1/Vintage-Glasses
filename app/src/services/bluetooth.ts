/**
 * Bluetooth service for Meta Ray-Ban glasses connection.
 *
 * Phase 1 (MVP): Mock/abstraction layer that simulates glasses connection.
 * Phase 2: Real BLE connection using react-native-ble-plx.
 *
 * The abstraction layer allows swapping the mock for real glasses support
 * without changing the rest of the app.
 */

import { useConnectionStore } from '../stores/useConnectionStore';

export interface GlassesDevice {
  id: string;
  name: string;
  rssi: number;
}

export interface BluetoothService {
  startScan: () => Promise<GlassesDevice[]>;
  connect: (deviceId: string) => Promise<boolean>;
  disconnect: () => Promise<void>;
  isConnected: () => boolean;
  onPhotoReceived: (callback: (imageBase64: string) => void) => () => void;
}

// Mock implementation for Phase 1
class MockBluetoothService implements BluetoothService {
  private connected = false;
  private photoCallbacks: ((imageBase64: string) => void)[] = [];

  async startScan(): Promise<GlassesDevice[]> {
    const store = useConnectionStore.getState();
    store.setStatus('scanning');

    // Simulate scanning delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Return mock devices
    const devices: GlassesDevice[] = [
      { id: 'mock_glasses_001', name: 'Meta Ray-Ban (Demo)', rssi: -45 },
    ];

    store.setStatus('disconnected');
    return devices;
  }

  async connect(deviceId: string): Promise<boolean> {
    const store = useConnectionStore.getState();
    store.setStatus('connecting');

    // Simulate connection delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    this.connected = true;
    store.setDevice(deviceId, 'Meta Ray-Ban (Demo)');
    return true;
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    const store = useConnectionStore.getState();
    store.disconnect();
  }

  isConnected(): boolean {
    return this.connected;
  }

  onPhotoReceived(callback: (imageBase64: string) => void): () => void {
    this.photoCallbacks.push(callback);
    return () => {
      this.photoCallbacks = this.photoCallbacks.filter((cb) => cb !== callback);
    };
  }

  // For testing: simulate receiving a photo from glasses
  simulatePhotoCapture(imageBase64: string) {
    this.photoCallbacks.forEach((cb) => cb(imageBase64));
  }
}

// Export singleton instance
export const bluetoothService: BluetoothService = new MockBluetoothService();

// Type-safe access to mock-specific methods (for development/testing)
export const mockBluetooth = bluetoothService as MockBluetoothService;
