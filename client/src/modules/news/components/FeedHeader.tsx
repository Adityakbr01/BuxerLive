import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/theme';
import { spacing, fontSize, radius } from '@/constants/tokens';

interface FeedHeaderProps {
  notificationCount?: number;
  onSearchPress?: () => void;
  onNotificationsPress?: () => void;
}

export default function FeedHeader({
  notificationCount = 3,
  onSearchPress,
  onNotificationsPress,
}: FeedHeaderProps) {
  const theme = useTheme();

  return (
    <View style={[styles.headerContainer, { backgroundColor: theme.bgCard, borderBottomColor: theme.border }]}>
      {/* Brand logo/text */}
      <View style={styles.brandContainer}>
        <Text style={[styles.brandText, { color: theme.text }]}>
          Buxar<Text style={{ color: theme.primary }}>Live</Text>
        </Text>
        <View style={[styles.liveDot, { backgroundColor: theme.error }]} />
      </View>

      {/* Action buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.iconButton, { backgroundColor: theme.bgSurface }]}
          onPress={onSearchPress}
          accessibilityLabel="Search news"
          accessibilityRole="button"
        >
          <Ionicons name="search-outline" size={20} color={theme.text} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.iconButton, { backgroundColor: theme.bgSurface }]}
          onPress={onNotificationsPress}
          accessibilityLabel="Notifications"
          accessibilityRole="button"
        >
          <Ionicons name="notifications-outline" size={20} color={theme.text} />
          {notificationCount > 0 && (
            <View style={[styles.badge, { backgroundColor: theme.error }]}>
              <Text style={styles.badgeText}>
                {notificationCount > 9 ? '9+' : notificationCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 10,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: spacing[1],
    marginTop: -8,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
  },
});
