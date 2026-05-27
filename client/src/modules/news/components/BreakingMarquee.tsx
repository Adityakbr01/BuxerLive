import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/lib/theme';
import { spacing, fontSize, radius } from '@/constants/tokens';

interface BreakingItem {
  _id: string;
  title: string;
  slug: string;
  category?: string;
}

interface BreakingMarqueeProps {
  items: BreakingItem[];
  onPressItem?: (slug: string) => void;
}

export default function BreakingMarquee({ items, onPressItem }: BreakingMarqueeProps) {
  const theme = useTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const translateX = useSharedValue(0);

  // Concatenate news titles with bullet separators
  const marqueeText = items.map((item) => item.title).join('   •   ');

  useEffect(() => {
    if (contentWidth > 0 && containerWidth > 0) {
      // Start translation from right edge of container
      translateX.value = containerWidth;
      
      // Speed spec: ~30-40px per second. Let's use 35px/s.
      const duration = ((contentWidth + containerWidth) / 35) * 1000;

      translateX.value = withRepeat(
        withTiming(-contentWidth, {
          duration: duration,
          easing: Easing.linear,
        }),
        -1, // Infinite loops
        false // Do not reverse
      );
    }

    return () => {
      cancelAnimation(translateX);
    };
  }, [contentWidth, containerWidth, items]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const handlePressIn = () => {
    cancelAnimation(translateX);
  };

  const handlePressOut = () => {
    if (contentWidth === 0) return;
    
    // Remaining distance is from current translation to -contentWidth
    const remainingDistance = translateX.value - (-contentWidth);
    const duration = (remainingDistance / 35) * 1000;

    translateX.value = withTiming(
      -contentWidth,
      {
        duration: duration,
        easing: Easing.linear,
      },
      (finished) => {
        // Once this single run finishes, resume the infinite loop
        if (finished) {
          translateX.value = containerWidth;
          translateX.value = withRepeat(
            withTiming(-contentWidth, {
              duration: ((contentWidth + containerWidth) / 35) * 1000,
              easing: Easing.linear,
            }),
            -1,
            false
          );
        }
      }
    );
  };

  if (!items || items.length === 0) return null;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.error }]}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Live Badge */}
      <View style={styles.liveBadgeContainer}>
        <View style={styles.liveDot} />
        <Text style={[styles.liveText, { color: theme.error }]}>LIVE</Text>
      </View>

      {/* Marquee Content */}
      <View style={styles.marqueeWrapper}>
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => {
            // Navigate to first breaking news by default on quick click
            if (items[0]) {
              onPressItem?.(items[0].slug);
            }
          }}
          style={styles.pressableMarquee}
        >
          <Animated.View style={[styles.animatedContainer, animatedStyle]}>
            <Text
              style={styles.marqueeText}
              onLayout={(e) => setContentWidth(e.nativeEvent.layout.width)}
              numberOfLines={1}
            >
              {marqueeText}
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    overflow: 'hidden',
  },
  liveBadgeContainer: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
    marginRight: spacing[3],
    zIndex: 5,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E53935',
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  marqueeWrapper: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pressableMarquee: {
    flex: 1,
    justifyContent: 'center',
  },
  animatedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  marqueeText: {
    color: '#FFFFFF',
    fontSize: fontSize.bodySm,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
