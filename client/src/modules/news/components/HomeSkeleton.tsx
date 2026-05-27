import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/lib/theme';
import { spacing, radius } from '@/constants/tokens';

export default function HomeSkeleton() {
  const theme = useTheme();
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    // Loop opacity pulse animation for shimmering effect
    opacity.value = withRepeat(
      withTiming(0.9, {
        duration: 900,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
      }),
      -1, // Loop infinitely
      true // Reverse direction (pulse)
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <View style={styles.container}>
      {[1, 2, 3].map((key) => (
        <View
          key={key}
          style={[
            styles.card,
            { backgroundColor: theme.bgCard, borderColor: theme.border },
          ]}
        >
          {/* Shimmer Image */}
          <Animated.View
            style={[
              styles.imagePlaceholder,
              { backgroundColor: theme.bgSurface },
              pulseStyle,
            ]}
          />

          {/* Shimmer Body */}
          <View style={styles.body}>
            {/* Meta Row */}
            <View style={styles.metaRow}>
              <Animated.View
                style={[
                  styles.metaBadge,
                  { backgroundColor: theme.bgSurface },
                  pulseStyle,
                ]}
              />
              <Animated.View
                style={[
                  styles.metaText,
                  { backgroundColor: theme.bgSurface },
                  pulseStyle,
                ]}
              />
            </View>

            {/* Title Lines */}
            <Animated.View
              style={[
                styles.titleLine1,
                { backgroundColor: theme.bgSurface },
                pulseStyle,
              ]}
            />
            <Animated.View
              style={[
                styles.titleLine2,
                { backgroundColor: theme.bgSurface },
                pulseStyle,
              ]}
            />

            {/* Stats Footer */}
            <View style={styles.footerRow}>
              <Animated.View
                style={[
                  styles.statsBlock,
                  { backgroundColor: theme.bgSurface },
                  pulseStyle,
                ]}
              />
              <Animated.View
                style={[
                  styles.coinBlock,
                  { backgroundColor: theme.bgSurface },
                  pulseStyle,
                ]}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  card: {
    borderRadius: radius.lg,
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    overflow: 'hidden',
    borderWidth: 1,
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  body: {
    padding: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  metaBadge: {
    width: 60,
    height: 16,
    borderRadius: radius.sm,
  },
  metaText: {
    width: 80,
    height: 14,
    borderRadius: radius.sm,
  },
  titleLine1: {
    height: 18,
    borderRadius: radius.sm,
    marginBottom: spacing[2],
    width: '95%',
  },
  titleLine2: {
    height: 18,
    borderRadius: radius.sm,
    marginBottom: spacing[4],
    width: '70%',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing[2],
  },
  statsBlock: {
    width: 130,
    height: 14,
    borderRadius: radius.sm,
  },
  coinBlock: {
    width: 75,
    height: 22,
    borderRadius: radius.full,
  },
});
