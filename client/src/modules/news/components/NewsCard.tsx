import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/theme';
import type { NewsItem } from '../utils/types';
import { spacing, fontSize, radius, colors } from '@/constants/tokens';

interface NewsCardProps {
  item: NewsItem;
}

// Helpers for formatted stats & relative times
const formatStatsNumber = (num: number): string => {
  if (!num) return '0';
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
};

const formatRelativeTime = (isoString?: string): string => {
  if (!isoString) return '';
  const now = Date.now();
  const past = new Date(isoString).getTime();
  const diffMs = now - past;

  if (diffMs < 0) return 'Just now'; // Handle minor clock drift

  const mins = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (mins < 60) {
    return `${mins} min${mins !== 1 ? 's' : ''} ago`;
  } else if (hours < 24) {
    return `${hours} hr${hours !== 1 ? 's' : ''} ago`;
  } else {
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  }
};

export default function NewsCard({ item }: NewsCardProps) {
  const theme = useTheme();
  const router = useRouter();

  const timeAgo = formatRelativeTime(item.publishedAt);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${item.titleHindi || item.title}. Category ${item.category}. ${timeAgo}.`}
      style={({ pressed }) => [
        styles.cardContainer,
        {
          backgroundColor: theme.bgCard,
          borderColor: theme.border,
        },
        pressed && {
          opacity: 0.9,
          transform: [{ scale: 0.98 }],
        },
      ]}
      android_ripple={{ color: 'rgba(32,138,239,0.15)', borderless: false }}
      onPress={() => router.push(`/news/${item.slug}` as any)}
    >
      {/* 16:9 Image */}
      {item.featuredImage?.url ? (
        <Image source={{ uri: item.featuredImage.url }} style={styles.image} />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: theme.bgSurface }]}>
          <Text style={{ fontSize: 32 }}>📰</Text>
        </View>
      )}

      {/* Tags / Badges */}
      <View style={styles.badgeOverlayContainer}>
        {item.isBreaking && (
          <View style={[styles.badge, { backgroundColor: theme.error }]}>
            <Text style={styles.badgeText}>BREAKING</Text>
          </View>
        )}
        {item.isSponsored && (
          <View style={[styles.badge, { backgroundColor: theme.warning }]}>
            <Text style={styles.badgeText}>SPONSORED</Text>
          </View>
        )}
        {item.isLiveBlog && (
          <View style={[styles.badge, { backgroundColor: theme.primary }]}>
            <Text style={styles.badgeText}>🔴 LIVE</Text>
          </View>
        )}
      </View>

      {/* Content Area */}
      <View style={styles.body}>
        {/* Category & Time Row */}
        <View style={styles.metaRow}>
          <Text style={[styles.categoryText, { color: theme.primary }]}>
            {item.category.toUpperCase()}
          </Text>
          <Text style={[styles.metaDivider, { color: theme.neutral500 }]}>•</Text>
          <Text style={[styles.timeAgoText, { color: theme.neutral700 }]}>
            {timeAgo}
          </Text>
          {item.isVerified && (
            <Ionicons
              name="checkmark-circle"
              size={14}
              color={theme.primary}
              style={{ marginLeft: spacing[1] }}
            />
          )}
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {item.titleHindi || item.title}
        </Text>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statsLeft}>
            {/* Views */}
            <View style={styles.statItem}>
              <Ionicons name="eye-outline" size={14} color={theme.neutral500} />
              <Text style={[styles.statText, { color: theme.neutral500 }]}>
                {formatStatsNumber(item.views)}
              </Text>
            </View>

            {/* Likes */}
            <View style={styles.statItem}>
              <Ionicons name="heart-outline" size={14} color={theme.neutral500} />
              <Text style={[styles.statText, { color: theme.neutral500 }]}>
                {formatStatsNumber(item.likes)}
              </Text>
            </View>

            {/* Comments */}
            <View style={styles.statItem}>
              <Ionicons name="chatbubble-outline" size={13} color={theme.neutral500} />
              <Text style={[styles.statText, { color: theme.neutral500 }]}>
                {formatStatsNumber(item.comments)}
              </Text>
            </View>
          </View>

          {/* Coin Pill */}
          {item.coinsOnRead > 0 && (
            <View style={[styles.coinPill, { backgroundColor: colors.coinGold + '20', borderColor: colors.coinGold }]}>
              <Text style={[styles.coinText, { color: colors.coinText }]}>🪙 +{item.coinsOnRead}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 16 / 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOverlayContainer: {
    position: 'absolute',
    top: spacing[2],
    left: spacing[2],
    flexDirection: 'row',
    gap: spacing[1],
  },
  badge: {
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: radius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
    elevation: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  body: {
    padding: spacing[3],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  metaDivider: {
    marginHorizontal: 6,
    fontSize: 10,
  },
  timeAgoText: {
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    fontSize: fontSize.bodyLg,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing[2],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  statsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 11,
    fontWeight: '600',
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3.5,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: '#FFA500',
  },
  coinText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
