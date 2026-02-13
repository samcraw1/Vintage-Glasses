import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, STYLES } from '../utils/constants';
import { GrainOverlay } from '../components/GrainOverlay';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { useAuthStore } from '../stores/useAuthStore';
import { useConnectionStore } from '../stores/useConnectionStore';
import { bluetoothService } from '../services/bluetooth';
import { loadSettings, saveSettings, type AppSettings } from '../services/storage';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const connectionStatus = useConnectionStore((s) => s.status);
  const [settings, setSettings] = useState<AppSettings>({
    defaultStyle: 'disposable',
    autoSave: false,
    imageQuality: 'fast',
  });

  useEffect(() => {
    loadSettings().then(setSettings);
  }, []);

  const updateSetting = useCallback(
    async (key: keyof AppSettings, value: any) => {
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      await saveSettings({ [key]: value });
    },
    [settings]
  );

  const handleConnectGlasses = useCallback(async () => {
    if (connectionStatus === 'connected') {
      await bluetoothService.disconnect();
    } else {
      const devices = await bluetoothService.startScan();
      if (devices.length > 0) {
        await bluetoothService.connect(devices[0].id);
      } else {
        Alert.alert('No Devices', 'No Meta Ray-Ban glasses found nearby.');
      }
    }
  }, [connectionStatus]);

  const handleSubscription = useCallback(() => {
    if (user?.isPro) {
      Alert.alert('GrainPOV Pro', 'You have an active Pro subscription.');
    } else {
      navigation.navigate('Paywall');
    }
  }, [user, navigation]);

  const selectedStyle = STYLES.find((s) => s.id === settings.defaultStyle);

  return (
    <GrainOverlay intensity="light">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={{ paddingBottom: insets.bottom + SPACING.xxl }}
          showsVerticalScrollIndicator={false}
        >
          {/* Glasses Connection */}
          <Text style={styles.sectionTitle}>GLASSES</Text>
          <View style={styles.section}>
            <TouchableOpacity style={styles.row} onPress={handleConnectGlasses}>
              <View>
                <Text style={styles.rowTitle}>Meta Ray-Ban Connection</Text>
                <ConnectionStatus />
              </View>
              <Text style={styles.rowAction}>
                {connectionStatus === 'connected' ? 'Disconnect' : 'Connect'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Subscription */}
          <Text style={styles.sectionTitle}>SUBSCRIPTION</Text>
          <View style={styles.section}>
            <TouchableOpacity style={styles.row} onPress={handleSubscription}>
              <View>
                <Text style={styles.rowTitle}>Plan</Text>
                <Text style={styles.rowSubtitle}>
                  {user?.isPro ? 'GrainPOV Pro' : 'Free'}
                </Text>
              </View>
              {!user?.isPro && (
                <View style={styles.upgradeBadge}>
                  <Text style={styles.upgradeBadgeText}>Upgrade</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Preferences */}
          <Text style={styles.sectionTitle}>PREFERENCES</Text>
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => {
                const currentIndex = STYLES.findIndex((s) => s.id === settings.defaultStyle);
                const nextIndex = (currentIndex + 1) % STYLES.length;
                updateSetting('defaultStyle', STYLES[nextIndex].id);
              }}
            >
              <View>
                <Text style={styles.rowTitle}>Default Style</Text>
                <Text style={styles.rowSubtitle}>{selectedStyle?.name || 'Disposable'}</Text>
              </View>
              <Text style={styles.rowChevron}>›</Text>
            </TouchableOpacity>

            <View style={styles.separator} />

            <View style={styles.row}>
              <View>
                <Text style={styles.rowTitle}>Auto-save to Camera Roll</Text>
                <Text style={styles.rowSubtitle}>
                  Automatically save processed photos
                </Text>
              </View>
              <Switch
                value={settings.autoSave}
                onValueChange={(v) => updateSetting('autoSave', v)}
                trackColor={{ false: COLORS.surfaceLight, true: COLORS.accent }}
                thumbColor={COLORS.text}
              />
            </View>

            <View style={styles.separator} />

            <TouchableOpacity
              style={styles.row}
              onPress={() =>
                updateSetting(
                  'imageQuality',
                  settings.imageQuality === 'fast' ? 'high' : 'fast'
                )
              }
            >
              <View>
                <Text style={styles.rowTitle}>Image Quality</Text>
                <Text style={styles.rowSubtitle}>
                  {settings.imageQuality === 'fast'
                    ? 'Fast processing'
                    : 'High quality'}
                </Text>
              </View>
              <Text style={styles.rowChevron}>›</Text>
            </TouchableOpacity>
          </View>

          {/* About */}
          <Text style={styles.sectionTitle}>ABOUT</Text>
          <View style={styles.section}>
            <View style={styles.row}>
              <Text style={styles.rowTitle}>Version</Text>
              <Text style={styles.rowSubtitle}>1.0.0</Text>
            </View>
            <View style={styles.separator} />
            <TouchableOpacity style={styles.row}>
              <Text style={styles.rowTitle}>Support</Text>
              <Text style={styles.rowChevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.separator} />
            <TouchableOpacity style={styles.row}>
              <Text style={styles.rowTitle}>Privacy Policy</Text>
              <Text style={styles.rowChevron}>›</Text>
            </TouchableOpacity>
          </View>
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
  backButton: {
    padding: SPACING.xs,
    minWidth: 60,
  },
  backText: {
    color: COLORS.text,
    fontSize: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  section: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    minHeight: 52,
  },
  rowTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '500',
  },
  rowSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  rowAction: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  rowChevron: {
    color: COLORS.textMuted,
    fontSize: 20,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.border,
    marginLeft: SPACING.md,
  },
  upgradeBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.round,
  },
  upgradeBadgeText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '700',
  },
});
