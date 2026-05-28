import { StyleSheet } from 'react-native'
import type { Theme } from '@/lib/theme'
import { fontSize, spacing, radius } from '@/constants/tokens'

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    container: {
      paddingHorizontal: spacing[4],
      paddingTop: spacing[4],
      paddingBottom: 40,
    },
    avatarSection: {
      alignItems: 'center',
      marginBottom: spacing[8],
    },
    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
    },
    avatarOverlay: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarPlaceholder: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: theme.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitial: {
      fontSize: 32,
      color: theme.primary,
      fontWeight: '700',
    },
    name: {
      fontSize: fontSize.h3,
      fontWeight: '700',
      color: theme.text,
      marginTop: spacing[3],
    },
    email: {
      fontSize: fontSize.body,
      color: theme.textSecondary,
      marginTop: spacing[1],
    },
    roleBadge: {
      backgroundColor: theme.primary + '15',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: radius.full,
      marginTop: spacing[2],
    },
    roleText: {
      fontSize: fontSize.caption,
      color: theme.primary,
      fontWeight: '600',
    },
    form: {
      marginTop: spacing[8],
      gap: spacing[4],
    },
    field: {
      gap: spacing[1],
    },
    label: {
      fontSize: fontSize.bodySm,
      fontWeight: '600',
      color: theme.text,
    },
    input: {
      backgroundColor: theme.bgCard,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing[3],
      paddingVertical: spacing[3],
      fontSize: fontSize.body,
      color: theme.text,
    },
    inputMultiline: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    languageRow: {
      flexDirection: 'row',
      gap: spacing[2],
    },
    langOption: {
      flex: 1,
      paddingVertical: spacing[3],
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
    },
    langOptionActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    langText: {
      fontSize: fontSize.body,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    langTextActive: {
      color: '#FFFFFF',
    },
    saveButton: {
      backgroundColor: theme.primary,
      borderRadius: radius.md,
      paddingVertical: spacing[4],
      alignItems: 'center',
      marginTop: spacing[6],
    },
    saveButtonDisabled: {
      opacity: 0.5,
    },
    saveText: {
      color: '#FFFFFF',
      fontSize: fontSize.bodyLg,
      fontWeight: '700',
    },
    logoutButton: {
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: spacing[4],
      alignItems: 'center',
      marginTop: spacing[3],
    },
    logoutText: {
      color: theme.error,
      fontSize: fontSize.bodyLg,
      fontWeight: '600',
    },
  })
