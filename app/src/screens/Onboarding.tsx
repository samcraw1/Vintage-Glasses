import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  type ViewToken,
} from 'react-native';
import { useAuthStore } from '../stores/useAuthStore';
import { COLORS, SPACING, BORDER_RADIUS, STYLES } from '../utils/constants';
import { GrainOverlay } from '../components/GrainOverlay';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  description: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    title: 'Turn your world\ninto film',
    subtitle: 'GrainPOV',
    emoji: '🎞',
    description:
      'Transform everyday moments captured through your smart glasses into stunning vintage photographs.',
  },
  {
    id: '2',
    title: 'Connect your\nglasses',
    subtitle: 'Seamless capture',
    emoji: '🕶',
    description:
      'Pair your Meta Ray-Ban glasses via Bluetooth. Tap to capture, and your photo instantly transfers to the app.',
  },
  {
    id: '3',
    title: 'Choose your\nstyle',
    subtitle: '5 iconic looks',
    emoji: '✨',
    description:
      'From Disposable to Polaroid, 35mm Film to 70s Faded — pick your signature vintage aesthetic.',
  },
];

export function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const setOnboardingComplete = useAuthStore((s) => s.setOnboardingComplete);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      setOnboardingComplete();
    }
  };

  const handleSkip = () => {
    setOnboardingComplete();
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
    <View style={styles.slide}>
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>

      <Text style={styles.subtitle}>{item.subtitle}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>

      {index === 2 && (
        <View style={styles.stylesPreview}>
          {STYLES.map((style) => (
            <View key={style.id} style={styles.styleChip}>
              <Text style={styles.styleChipIcon}>{style.icon}</Text>
              <Text style={styles.styleChipLabel}>{style.name}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const isLastSlide = currentIndex === SLIDES.length - 1;

  return (
    <GrainOverlay intensity="light">
      <View style={styles.container}>
        <View style={styles.header}>
          {!isLastSlide && (
            <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          ref={flatListRef}
          data={SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          bounces={false}
        />

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {SLIDES.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentIndex && styles.dotActive,
                ]}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.nextButtonText}>
              {isLastSlide ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxl + SPACING.md,
  },
  skipButton: {
    padding: SPACING.sm,
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  slide: {
    width: SCREEN_WIDTH,
    paddingHorizontal: SPACING.xl,
    justifyContent: 'center',
    paddingBottom: SPACING.xxl * 2,
  },
  emojiContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  emoji: {
    fontSize: 36,
  },
  subtitle: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: SPACING.sm,
  },
  title: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 44,
    marginBottom: SPACING.md,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
  stylesPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  styleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
  },
  styleChipIcon: {
    fontSize: 16,
    marginRight: SPACING.xs,
  },
  styleChipLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceLight,
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: COLORS.accent,
    width: 24,
  },
  nextButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  nextButtonText: {
    color: COLORS.background,
    fontSize: 17,
    fontWeight: '700',
  },
});
