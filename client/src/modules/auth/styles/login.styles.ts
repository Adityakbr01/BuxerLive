import { StyleSheet, Dimensions } from "react-native";
import { Theme } from "@/lib/theme";

const { width, height } = Dimensions.get("window");

export const createStyles = (theme: Theme) => {
  const isDark = theme.mode === "dark";

  return StyleSheet.create({
    // ─── Shell ──────────────────────────────────────────
    container: {
      flex: 1,
      backgroundColor: theme.bg,
      position: "relative",
      overflow: "hidden",
    },

    // ─── Decorative bg geometry ─────────────────────────
    bgCircleTop: {
      position: "absolute",
      width: width * 1.1,
      height: width * 1.1,
      borderRadius: (width * 1.1) / 2,
      backgroundColor: theme.primary,
      opacity: isDark ? 0.06 : 0.05,
      top: -width * 0.65,
      right: -width * 0.2,
    },
    bgCircleBottom: {
      position: "absolute",
      width: width * 0.75,
      height: width * 0.75,
      borderRadius: (width * 0.75) / 2,
      backgroundColor: theme.primary,
      opacity: isDark ? 0.04 : 0.03,
      bottom: -width * 0.3,
      left: -width * 0.2,
    },
    /** A thin diagonal stripe for editorial flair */
    bgStripe: {
      position: "absolute",
      width: 3,
      height: height * 0.55,
      backgroundColor: theme.primary,
      opacity: isDark ? 0.12 : 0.08,
      top: height * 0.05,
      left: width * 0.07,
      transform: [{ rotate: "12deg" }],
    },

    // ─── Layout content ─────────────────────────────────
    content: {
      flex: 1,
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 28,
      paddingTop: height * 0.08,
      paddingBottom: height * 0.05,
      zIndex: 1,
    },

    // ─── Header / Brand ─────────────────────────────────
    headerContainer: {
      alignItems: "center",
      gap: 14,
    },
    // Wordmark: "BUXAR" plain + "LIVE" pill
    wordmarkRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 4,
    },
    wordmarkBuxar: {
      fontSize: 30,
      fontWeight: "900",
      letterSpacing: 4,
    },
    wordmarkAccent: {
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    wordmarkLive: {
      fontSize: 14,
      fontWeight: "900",
      color: "#FFFFFF",
      letterSpacing: 3,
    },

    // Tagline pill
    taglinePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      borderWidth: 1,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 5,
    },
    taglineDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    taglineText: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1.5,
    },

    // ─── Welcome copy ────────────────────────────────────
    welcomeContainer: {
      alignItems: "center",
      width: "100%",
      paddingHorizontal: 8,
    },
    welcomeHeading: {
      fontSize: 34,
      fontWeight: "900",
      textAlign: "center",
      letterSpacing: -0.5,
      marginBottom: 12,
    },
    welcomeSub: {
      fontSize: 15,
      textAlign: "center",
      lineHeight: 24,
      fontWeight: "400",
      opacity: 0.75,
    },

    // ─── CTA block ───────────────────────────────────────
    ctaContainer: {
      width: "100%",
      gap: 16,
      alignItems: "center",
    },
    /** Decorative divider above button */
    ctaLabel: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      width: "100%",
    },
    ctaLine: {
      flex: 1,
      height: 1.5,
      borderRadius: 2,
      opacity: 0.3,
    },
    ctaLabelText: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 2,
      textTransform: "uppercase",
    },
    orText: {
      fontSize: 11,
      fontWeight: "500",
      letterSpacing: 0.3,
      opacity: 0.55,
    },

    // ─── Footer ──────────────────────────────────────────
    footer: {
      alignItems: "center",
      gap: 6,
      width: "100%",
    },
    securityRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    lockIcon: {
      fontSize: 13,
    },
    securityText: {
      fontSize: 12,
      fontWeight: "600",
    },
    termsText: {
      fontSize: 10.5,
      textAlign: "center",
      lineHeight: 16,
      opacity: 0.6,
    },
  });
};
