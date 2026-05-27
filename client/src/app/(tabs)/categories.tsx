import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { fontSize, spacing, radius } from "@/constants/tokens";
import { CATEGORIES } from "@/modules/news/utils/types";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - spacing[4] * 3) / 2;

// Custom Hinglish and Emoji mappings for categories
const CATEGORY_META: Record<string, { labelHindi: string; emoji: string; colors: [string, string] }> = {
  local: { labelHindi: "स्थानीय", emoji: "📍", colors: ["#208AEF", "#1554A0"] },
  crime: { labelHindi: "अपराध", emoji: "⚖️", colors: ["#E53935", "#8E1C19"] },
  politics: { labelHindi: "राजनीति", emoji: "🗳️", colors: ["#FF9800", "#C55A11"] },
  education: { labelHindi: "शिक्षा", emoji: "📚", colors: ["#4CAF50", "#2E7D32"] },
  sports: { labelHindi: "खेल", emoji: "🏆", colors: ["#00BCD4", "#00838F"] },
  health: { labelHindi: "स्वास्थ्य", emoji: "🏥", colors: ["#EC407A", "#AD1457"] },
  employment: { labelHindi: "रोजगार", emoji: "💼", colors: ["#7E57C2", "#4527A0"] },
  weather: { labelHindi: "मौसम", emoji: "☁️", colors: ["#26C6DA", "#006064"] },
  accident: { labelHindi: "हादसा", emoji: "⚠️", colors: ["#FF5722", "#BF360C"] },
  development: { labelHindi: "विकास", emoji: "🏗️", colors: ["#8D6E63", "#4E342E"] },
  religion: { labelHindi: "धर्म", emoji: "🛕", colors: ["#FFD54F", "#F57F17"] },
  entertainment: { labelHindi: "मनोरंजन", emoji: "🎬", colors: ["#AB47BC", "#6A1B9A"] },
};

export default function CategoriesTab() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Categories (श्रेणियां)</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Apni pasandida category chunein aur Buxar ki taaza khabrein padhein.
        </Text>

        <View style={styles.grid}>
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat.key] || {
              labelHindi: cat.label,
              emoji: "📰",
              colors: [theme.primary, theme.primary + "CC"] as [string, string],
            };

            return (
              <TouchableOpacity
                key={cat.key}
                activeOpacity={0.85}
                onPress={() => router.push(`/news/category/${cat.key}` as any)}
              >
                <LinearGradient
                  colors={meta.colors}
                  style={styles.card}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.cardEmoji}>{meta.emoji}</Text>
                  <View style={styles.textContainer}>
                    <Text style={styles.cardTitleHindi}>{meta.labelHindi}</Text>
                    <Text style={styles.cardTitle}>{cat.label}</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: 40,
  },
  subtitle: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
    marginBottom: spacing[4],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: spacing[4],
  },
  card: {
    width: CARD_WIDTH,
    height: 120,
    borderRadius: radius.lg,
    padding: spacing[3],
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  cardEmoji: {
    fontSize: 28,
  },
  textContainer: {
    marginTop: "auto",
  },
  cardTitleHindi: {
    color: "#FFFFFF",
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  cardTitle: {
    color: "#FFFFFFCC",
    fontSize: fontSize.caption,
    fontWeight: "500",
    textTransform: "uppercase",
    marginTop: 1,
  },
});
