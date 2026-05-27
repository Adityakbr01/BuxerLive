import { StyleSheet } from 'react-native'
import type { Theme } from '@/lib/theme'
import { fontSize, spacing, radius } from '@/constants/tokens'

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    image: {
      width: '100%',
      height: 260,
    },
    imagePlaceholder: {
      width: '100%',
      height: 260,
      backgroundColor: theme.bgSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      padding: spacing[4],
    },
    category: {
      fontSize: fontSize.caption,
      color: theme.primary,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    title: {
      fontSize: fontSize.h3,
      fontWeight: '700',
      color: theme.text,
      marginTop: spacing[2],
      lineHeight: 28,
    },
    titleHindi: {
      fontSize: fontSize.body,
      color: theme.textSecondary,
      marginTop: spacing[1],
    },
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[3],
      marginTop: spacing[3],
      flexWrap: 'wrap',
    },
    metaText: {
      fontSize: fontSize.caption,
      color: theme.neutral500,
    },
    actionRow: {
      flexDirection: 'row',
      gap: spacing[2],
      marginTop: spacing[4],
      paddingVertical: spacing[3],
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[1],
      paddingHorizontal: spacing[3],
      paddingVertical: spacing[2],
      borderRadius: radius.md,
      backgroundColor: theme.bgSurface,
    },
    actionText: {
      fontSize: fontSize.bodySm,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    actionTextActive: {
      color: theme.primary,
    },
    aiSummaryCard: {
      backgroundColor: theme.primaryLight,
      borderRadius: radius.lg,
      padding: spacing[4],
      marginTop: spacing[4],
    },
    aiSummaryLabel: {
      fontSize: fontSize.caption,
      color: theme.primary,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: spacing[2],
    },
    aiSummaryText: {
      fontSize: fontSize.body,
      color: theme.text,
      lineHeight: 22,
    },
    body: {
      marginTop: spacing[4],
    },
    bodyText: {
      fontSize: fontSize.body,
      color: theme.text,
      lineHeight: 24,
      marginBottom: spacing[3],
    },
    bodyTextHindi: {
      fontSize: fontSize.body,
      color: theme.textSecondary,
      lineHeight: 24,
      marginBottom: spacing[3],
    },
    divider: {
      height: 1,
      backgroundColor: theme.border,
      marginVertical: spacing[4],
    },
    relatedTitle: {
      fontSize: fontSize.h4,
      fontWeight: '700',
      color: theme.text,
      marginBottom: spacing[3],
      paddingHorizontal: spacing[4],
    },
    relatedCard: {
      backgroundColor: theme.bgCard,
      borderRadius: radius.md,
      marginHorizontal: spacing[4],
      marginBottom: spacing[3],
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
    },
    relatedImage: {
      width: '100%',
      height: 140,
    },
    relatedBody: {
      padding: spacing[3],
    },
    relatedCategory: {
      fontSize: 10,
      color: theme.primary,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    relatedCardTitle: {
      fontSize: fontSize.body,
      fontWeight: '600',
      color: theme.text,
      marginTop: spacing[1],
    },
    backButton: {
      position: 'absolute',
      top: 50,
      left: spacing[4],
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0,0,0,0.4)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
    },
  })
