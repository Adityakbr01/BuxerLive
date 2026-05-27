import { View, Text } from "react-native";
import SafeScreen from "@/components/common/SafeScreen";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useTheme } from "@/lib/theme";
import { createStyles } from "../styles/login.styles";

export default function LoginScreen() {
  const theme = useTheme();
  const { text, textSecondary, primary } = theme;
  const styles = createStyles(theme);

  return (
    <SafeScreen style={styles.container}>
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />
      <View style={styles.bgStripe} />

      <View style={styles.content}>
        <View style={styles.headerContainer}>
          <View style={styles.wordmarkRow}>
            <Text style={[styles.wordmarkBuxar, { color: text }]}>BUXAR</Text>
            <View style={[styles.wordmarkAccent, { backgroundColor: primary }]}>
              <Text style={styles.wordmarkLive}>LIVE</Text>
            </View>
          </View>

          <View style={[styles.taglinePill, { borderColor: primary + "40" }]}>
            <View style={[styles.taglineDot, { backgroundColor: primary }]} />
            <Text style={[styles.taglineText, { color: primary }]}>
              बक्सर की धड़कन
            </Text>
          </View>
        </View>

        <View style={styles.welcomeContainer}>
          <Text style={[styles.welcomeHeading, { color: text }]}>
            नमस्ते! 🙏
          </Text>
          <Text style={[styles.welcomeSub, { color: textSecondary }]}>
            बक्सर की ताज़ा खबरें और अपडेट पाने के{"\n"}लिए अपना अकाउंट बनाएं
          </Text>
        </View>

        <View style={styles.ctaContainer}>
          <View style={styles.ctaLabel}>
            <View style={[styles.ctaLine, { backgroundColor: primary }]} />
            <Text style={[styles.ctaLabelText, { color: textSecondary }]}>
              जारी रखें
            </Text>
            <View style={[styles.ctaLine, { backgroundColor: primary }]} />
          </View>

          <GoogleSignInButton />

          <Text style={[styles.orText, { color: textSecondary }]}>
            और भी विकल्प जल्द आ रहे हैं…
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.securityRow}>
            <Text style={styles.lockIcon}>🔒</Text>
            <Text style={[styles.securityText, { color: textSecondary }]}>
              आपकी जानकारी 100% सुरक्षित है
            </Text>
          </View>
          <Text style={[styles.termsText, { color: textSecondary }]}>
            Login करने पर आप हमारी{" "}
            <Text style={{ color: primary }}>Terms & Privacy Policy</Text> से
            सहमत होते हैं
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
}
