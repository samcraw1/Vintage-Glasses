import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SUBSCRIPTION } from '../utils/constants';
import { GrainOverlay } from '../components/GrainOverlay';
import { purchaseSubscription, restorePurchases } from '../services/purchases';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type PaywallScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

export function PaywallScreen({ navigation }: PaywallScreenProps) {
  const insets = useSafeAreaInsets();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const handlePurchase = useCallback(async () => {
    setIsPurchasing(true);
    try {
      const success = await purchaseSubscription();
      if (success) {
        Alert.alert('Welcome to Pro!', 'You now have unlimited access to GrainPOV.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Error', 'Purchase could not be completed. Please try again.');
      }
    } catch {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  }, [navigation]);

  const handleRestore = useCallback(async () => {
    setIsRestoring(true);
    try {
      const success = await restorePurchases();
      if (success) {
        Alert.alert('Restored!', 'Your Pro subscription has been restored.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('No Purchases Found', 'No previous purchases were found for this account.');
      }
    } catch {
      Alert.alert('Error', 'Could not restore purchases. Please try again.');
    } finally {
      setIsRestoring(false);
    }
  }, [navigation]);

  return (
    <GrainOverlay intensity="light">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Close Button */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          {/* Hero */}
          <View style={styles.heroSection}>
            <Text style={styles.heroEmoji}>🎞</Text>
            <Text style={styles.heroTitle}>GrainPOV Pro</Text>
            <Text style={styles.heroSubtitle}>Unlimited vintage magic</Text>
          </View>

          {/* Features */}
          <View style={styles.featuresSection}>
            {SUBSCRIPTION.features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Text style={styles.featureCheck}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Price */}
          <View style={styles.priceSection}>
            <Text style={styles.priceText}>{SUBSCRIPTION.price}</Text>
            <Text style={styles.priceSubtext}>Cancel anytime</Text>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={styles.purchaseButton}
            onPress={handlePurchase}
            activeOpacity={0.8}
            disabled={isPurchasing}
          >
            {isPurchasing ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <Text style={styles.purchaseButtonText}>Subscribe Now</Text>
            )}
          </TouchableOpacity>

          {/* Restore */}
          <TouchableOpacity
            style={styles.restoreButton}
            onPress={handleRestore}
            disabled={isRestoring}
          >
            <Text style={styles.restoreText}>
              {isRestoring ? 'Restoring...' : 'Restore Purchases'}
            </Text>
          </TouchableOpacity>

          {/* Legal */}
          <Text style={styles.legalText}>
            Payment will be charged to your Apple ID account at confirmation of purchase.
            Subscription automatically renews unless it is canceled at least 24 hours
            before the end of the current period.
          </Text>
        </View>
      </View>
    </GrainOverlay>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: SPACING.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: COLORS.text,
    fontSize: 18,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  heroSubtitle: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: '500',
  },
  featuresSection: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  featureCheck: {
    color: COLORS.accent,
    fontSize: 18,
    fontWeight: '700',
    marginRight: SPACING.md,
    width: 24,
  },
  featureText: {
    color: COLORS.text,
    fontSize: 16,
    flex: 1,
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  priceText: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
  },
  priceSubtext: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  purchaseButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md + 2,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  purchaseButtonText: {
    color: COLORS.background,
    fontSize: 18,
    fontWeight: '700',
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.lg,
  },
  restoreText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  legalText: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
});
