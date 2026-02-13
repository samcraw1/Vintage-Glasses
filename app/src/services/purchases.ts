/**
 * Purchases service for RevenueCat subscription management.
 *
 * Phase 1 (MVP): Mock implementation for testing the paywall flow.
 * Phase 2: Real RevenueCat integration.
 */

import { useAuthStore } from '../stores/useAuthStore';
import { FREE_DAILY_LIMIT } from '../utils/constants';

export interface SubscriptionInfo {
  isActive: boolean;
  expiresAt: string | null;
  productId: string | null;
}

/**
 * Check if the user can process more images (free tier limit).
 */
export function canProcessImage(): boolean {
  const { user } = useAuthStore.getState();
  if (!user) return false;
  if (user.isPro) return true;

  const today = new Date().toISOString().split('T')[0];
  if (user.lastProcessDate !== today) return true;

  return user.dailyProcessCount < FREE_DAILY_LIMIT;
}

/**
 * Get remaining free processes for today.
 */
export function getRemainingFreeProcesses(): number {
  const { user } = useAuthStore.getState();
  if (!user) return 0;
  if (user.isPro) return Infinity;

  const today = new Date().toISOString().split('T')[0];
  if (user.lastProcessDate !== today) return FREE_DAILY_LIMIT;

  return Math.max(0, FREE_DAILY_LIMIT - user.dailyProcessCount);
}

/**
 * Get current subscription info.
 */
export async function getSubscriptionInfo(): Promise<SubscriptionInfo> {
  const { user } = useAuthStore.getState();

  // Phase 1: Return based on local user state
  return {
    isActive: user?.isPro ?? false,
    expiresAt: null,
    productId: user?.isPro ? 'grainpov_pro_monthly' : null,
  };
}

/**
 * Initiate a purchase flow.
 * Phase 1: Mock - immediately grants pro access.
 */
export async function purchaseSubscription(): Promise<boolean> {
  // In Phase 2, this will use RevenueCat SDK
  // For MVP, this is a mock that simulates a successful purchase
  const { user, setUser } = useAuthStore.getState();
  if (!user) return false;

  // Simulate purchase delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  setUser({ ...user, isPro: true });
  return true;
}

/**
 * Restore previous purchases.
 */
export async function restorePurchases(): Promise<boolean> {
  // Phase 2: Use RevenueCat to restore purchases
  // For MVP, return false (no purchases to restore)
  return false;
}
