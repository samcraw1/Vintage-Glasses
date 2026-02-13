// GrainPOV App Constants

export const COLORS = {
  background: '#0A0A0A',
  surface: '#141414',
  surfaceLight: '#1E1E1E',
  card: '#1A1A1A',
  accent: '#D4A574',
  accentLight: '#E8C9A0',
  accentDark: '#B8895A',
  text: '#FFFFFF',
  textSecondary: '#999999',
  textMuted: '#666666',
  border: '#2A2A2A',
  error: '#FF4444',
  success: '#44BB44',
  warning: '#FFAA00',
  overlay: 'rgba(0, 0, 0, 0.7)',
} as const;

export const FONTS = {
  regular: 'System',
  bold: 'System',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 9999,
} as const;

export const API_BASE_URL = __DEV__
  ? 'http://localhost:8000'
  : 'https://api.grainpov.com';

export const STYLES = [
  {
    id: 'disposable',
    name: 'Disposable',
    description: 'Heavy flash, green/yellow tint, datestamp, grain',
    icon: '📸',
    locked: false,
  },
  {
    id: 'polaroid',
    name: 'Polaroid',
    description: 'White border, warm desaturated tones, soft focus',
    icon: '🖼',
    locked: false,
  },
  {
    id: '35mm',
    name: '35mm Film',
    description: 'Rich saturation, natural grain, light leaks',
    icon: '🎞',
    locked: false,
  },
  {
    id: '70s_faded',
    name: '70s Faded',
    description: 'Heavy fade, orange/teal shift, sun-bleached',
    icon: '🌅',
    locked: false,
  },
  {
    id: 'bw_classic',
    name: 'B&W Classic',
    description: 'High contrast, deep blacks, heavy grain',
    icon: '⬛',
    locked: false,
  },
] as const;

export const FREE_DAILY_LIMIT = 5;

export const SUBSCRIPTION = {
  productId: 'grainpov_pro_monthly',
  price: '$3.99/month',
  features: [
    'Unlimited conversions',
    'No watermark',
    'Early access to new styles',
    'High quality processing',
  ],
} as const;

export const BLUETOOTH = {
  GLASSES_SERVICE_UUID: '0000180a-0000-1000-8000-00805f9b34fb',
  GLASSES_CHARACTERISTIC_UUID: '00002a29-0000-1000-8000-00805f9b34fb',
  SCAN_TIMEOUT: 10000,
  CONNECTION_TIMEOUT: 15000,
} as const;

export type StyleId = (typeof STYLES)[number]['id'];
export type ProcessedPhoto = {
  id: string;
  originalUri: string;
  processedUri: string;
  styleId: StyleId;
  createdAt: number;
  isSaved: boolean;
};
