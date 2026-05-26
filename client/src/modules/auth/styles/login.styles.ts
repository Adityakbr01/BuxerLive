import { StyleSheet, Dimensions } from 'react-native'
import { Theme } from '@/lib/theme'

const { width, height } = Dimensions.get('window')

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      position: 'relative',
    },
    // Subtle ambient background light leaks
    bgGlowTop: {
      position: 'absolute',
      width: width * 0.9,
      height: width * 0.9,
      borderRadius: (width * 0.9) / 2,
      backgroundColor: theme.primary,
      opacity: theme.mode === 'dark' ? 0.04 : 0.02,
      top: -width * 0.45,
      right: -width * 0.3,
    },
    bgGlowBottom: {
      position: 'absolute',
      width: width * 0.7,
      height: width * 0.7,
      borderRadius: (width * 0.7) / 2,
      backgroundColor: theme.primary,
      opacity: theme.mode === 'dark' ? 0.03 : 0.01,
      bottom: -width * 0.35,
      left: -width * 0.25,
    },
    content: {
      flex: 1,
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 32,
      paddingTop: height * 0.09,
      paddingBottom: height * 0.05,
      zIndex: 1,
    },
    headerContainer: {
      alignItems: 'center',
      marginTop: height * 0.01,
    },
    // Sleek squircle logo without heavy border rings
    logoWrap: {
      width: 68,
      height: 68,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 3,
    },
    logoText: {
      fontSize: 32,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    brandContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 16,
    },
    appNameText: {
      fontSize: 26,
      fontWeight: '800',
      letterSpacing: -0.5,
    },
    tagline: {
      fontSize: 10,
      fontWeight: '600',
      marginTop: 4,
      letterSpacing: 3,
      textTransform: 'uppercase',
    },
    // Welcome Header
    welcomeContainer: {
      alignItems: 'center',
      width: '100%',
      marginTop: height * 0.06,
      marginBottom: height * 0.02,
    },
    welcomeText: {
      fontSize: 24,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 8,
      letterSpacing: -0.3,
    },
    subWelcomeText: {
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20,
      paddingHorizontal: 8,
    },
    // Action Container
    actionContainer: {
      width: '100%',
      marginBottom: 'auto',
      marginTop: 16,
    },
    buttonWrapper: {
      width: '100%',
    },
    // Minimal divider
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      marginVertical: 20,
    },
    dividerLine: {
      flex: 1,
      height: 1,
    },
    dividerText: {
      marginHorizontal: 16,
      fontSize: 11,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1.5,
    },
    // Phone Login Button (Minimal Outline layout)
    phoneBtn: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 14,
      borderWidth: 1,
    },
    phoneIcon: {
      fontSize: 16,
    },
    phoneText: {
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: 0.1,
    },
    // Minimal Footer
    footer: {
      alignItems: 'center',
      width: '100%',
      marginTop: 32,
    },
    privacy: {
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
      marginBottom: 6,
    },
    terms: {
      fontSize: 10,
      textAlign: 'center',
      lineHeight: 14,
    },
  })
}
