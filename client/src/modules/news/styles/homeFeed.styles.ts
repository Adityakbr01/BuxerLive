import { StyleSheet } from 'react-native'
import type { Theme } from '@/lib/theme'
import { fontSize, spacing, radius } from '@/constants/tokens'

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    breakingBanner: {
      marginBottom: spacing[4],
    },
    breakingScroll: {
      paddingHorizontal: spacing[4],
    },
    breakingCard: {
      backgroundColor: theme.error,
      borderRadius: radius.md,
      padding: spacing[3],
      marginRight: spacing[3],
      width: 280,
    },
    breakingLabel: {
      color: '#FFFFFF',
      fontSize: fontSize.tiny,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    breakingTitle: {
      color: '#FFFFFF',
      fontSize: fontSize.body,
      fontWeight: '600',
      marginTop: spacing[1],
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing[4],
      marginBottom: spacing[3],
    },
    sectionTitle: {
      fontSize: fontSize.h4,
      fontWeight: '700',
      color: theme.text,
    },
    sectionLink: {
      fontSize: fontSize.bodySm,
      color: theme.primary,
      fontWeight: '600',
    },
    trendingScroll: {
      paddingLeft: spacing[4],
      marginBottom: spacing[6],
    },
    trendingChip: {
      backgroundColor: theme.bgCard,
      borderRadius: radius.full,
      paddingHorizontal: spacing[4],
      paddingVertical: spacing[2],
      marginRight: spacing[2],
      borderWidth: 1,
      borderColor: theme.border,
    },
    trendingText: {
      fontSize: fontSize.bodySm,
      color: theme.textSecondary,
      fontWeight: '500',
    },
    categoryScroll: {
      paddingHorizontal: spacing[4],
      marginBottom: spacing[4],
    },
    categoryChip: {
      paddingHorizontal: spacing[4],
      paddingVertical: spacing[2],
      borderRadius: radius.full,
      marginRight: spacing[2],
      backgroundColor: theme.bgSurface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    categoryChipActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    categoryText: {
      fontSize: fontSize.bodySm,
      color: theme.textSecondary,
      fontWeight: '500',
    },
    categoryTextActive: {
      color: '#FFFFFF',
    },
    newsList: {
      paddingHorizontal: spacing[4],
      paddingBottom: 20,
    },
    newsCard: {
      backgroundColor: theme.bgCard,
      borderRadius: radius.lg,
      marginHorizontal: spacing[4],
      marginBottom: spacing[4],
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
    },
    newsImage: {
      width: '100%',
      height: 200,
    },
    newsImagePlaceholder: {
      width: '100%',
      height: 200,
      backgroundColor: theme.bgSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    newsBody: {
      padding: spacing[3],
    },
    newsCategory: {
      fontSize: fontSize.caption,
      color: theme.primary,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: spacing[1],
    },
    newsTitle: {
      fontSize: fontSize.bodyLg,
      fontWeight: '700',
      color: theme.text,
      lineHeight: 22,
    },
    newsSummary: {
      fontSize: fontSize.bodySm,
      color: theme.textSecondary,
      marginTop: spacing[1],
      lineHeight: 18,
    },
    newsMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[3],
      marginTop: spacing[2],
    },
    newsMetaText: {
      fontSize: fontSize.caption,
      color: theme.neutral500,
    },
    breakingTag: {
      backgroundColor: theme.error,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    breakingTagText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '700',
    },
    sponsoredTag: {
      backgroundColor: theme.warning + '20',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    sponsoredTagText: {
      color: theme.warning,
      fontSize: 10,
      fontWeight: '700',
    },
  })
