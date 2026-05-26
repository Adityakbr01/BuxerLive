import { View, Text, Pressable } from "react-native";
import SafeScreen from "@/components/SafeScreen";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useTheme } from "@/lib/theme";
import { createStyles } from "../styles/login.styles";

export default function LoginScreen() {
  const theme = useTheme();
  const { text, textSecondary, primary, border, bgSurface } = theme;
  const styles = createStyles(theme);

  return (
    <SafeScreen style={styles.container}>
      {/* Subtle background ambient glows */}

      <View style={styles.content}>
        {/* Logo and Brand Header */}
        <View style={styles.headerContainer}>
          <View style={styles.brandContainer}>
            <Text style={[styles.appNameText, { color: text }]}>
              Buxar<Text style={{ color: primary }}>Live</Text>
            </Text>
          </View>
          <Text style={[styles.tagline, { color: textSecondary }]}>
            Buxar ki Dhadkan
          </Text>
        </View>

        {/* Welcome Section */}
        <View style={styles.welcomeContainer}>
          <Text style={[styles.welcomeText, { color: text }]}>Namaste!</Text>
          <Text style={[styles.subWelcomeText, { color: textSecondary }]}>
            Buxar ki taaza khabarein aur updates ke liye login karein
          </Text>
        </View>

        {/* Auth Buttons Action Area */}
        <View style={styles.actionContainer}>
          {/* Google Sign In */}
          <View style={styles.buttonWrapper}>
            <GoogleSignInButton />
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: border }]} />
            <Text style={[styles.dividerText, { color: textSecondary }]}>
              ya
            </Text>
            <View style={[styles.dividerLine, { backgroundColor: border }]} />
          </View>

          {/* Phone Login (Disabled for now, cleanly styled) */}
          <Pressable
            disabled
            style={({ pressed }) => [
              styles.phoneBtn,
              {
                backgroundColor: bgSurface,
                borderColor: border,
                opacity: pressed ? 0.35 : 0.5,
              },
            ]}
          >
            <Text style={styles.phoneIcon}>📱</Text>
            <Text style={[styles.phoneText, { color: textSecondary }]}>
              Phone se Login
            </Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.privacy, { color: textSecondary }]}>
            🔒 Aapki jaankari 100% surakshit hai
          </Text>
          <Text style={[styles.terms, { color: textSecondary, opacity: 0.6 }]}>
            By logging in, you agree to our Terms & Privacy Policy
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
}
