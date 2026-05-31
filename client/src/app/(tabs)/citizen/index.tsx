import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { spacing, fontSize, radius } from "@/constants/tokens";

const CARDS = [
  {
    route: "/citizen/submit",
    icon: "camera" as const,
    color: "#208AEF",
    title: "Khabar Bhejo",
    subtitle: "Submit news tips, photos and videos to our newsroom",
    bgOpacity: "18",
  },
  {
    route: "/citizen/reports",
    icon: "megaphone" as const,
    color: "#FF9800",
    title: "Community Reports",
    subtitle: "Report local issues, track resolution, and discuss with community",
    bgOpacity: "18",
  },
  {
    route: "/citizen/reports/my-reports",
    icon: "list" as const,
    color: "#4CAF50",
    title: "My Reports",
    subtitle: "View your reports and followed issues",
    bgOpacity: "18",
  },
];

export default function CitizenHubScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing[12] }}>
        <View style={[styles.headerSection, { backgroundColor: theme.primary }]}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Citizen Hub</Text>
            <Text style={styles.headerSubtitle}>Contribute to your community</Text>
          </View>
          <View style={styles.headerDecor}>
            <Ionicons name="people" size={72} color="rgba(255,255,255,0.15)" />
          </View>
        </View>

        <View style={styles.statsRow}>
          {[
            { icon: "document-text", label: "Report", desc: "an issue" },
            { icon: "checkmark-circle", label: "Track", desc: "resolution" },
            { icon: "chatbubbles", label: "Discuss", desc: "with community" },
          ].map((s, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <View style={[styles.statIconWrap, { backgroundColor: theme.primary + "15" }]}>
                <Ionicons name={s.icon as any} size={20} color={theme.primary} />
              </View>
              <Text style={[styles.statLabel, { color: theme.text }]}>{s.label}</Text>
              <Text style={[styles.statDesc, { color: theme.textSecondary }]}>{s.desc}</Text>
            </View>
          ))}
        </View>

        <View style={styles.cardsSection}>
          {CARDS.map((card, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
              onPress={() => router.push(card.route as any)}
              activeOpacity={0.7}
            >
              <View style={styles.cardLeft}>
                <View style={[styles.cardIconWrap, { backgroundColor: card.color + "18" }]}>
                  <Ionicons name={card.icon} size={28} color={card.color} />
                </View>
              </View>
              <View style={styles.cardBody}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{card.title}</Text>
                <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>{card.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[8],
    paddingBottom: spacing[8],
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  headerContent: { flex: 1 },
  headerTitle: { fontSize: 28, fontWeight: "800", color: "#fff" },
  headerSubtitle: { fontSize: fontSize.body, color: "rgba(255,255,255,0.8)", marginTop: 4 },
  headerDecor: { position: "absolute", right: -8, bottom: -12 },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: spacing[4],
    marginTop: -spacing[5],
    gap: spacing[2],
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[1],
  },
  statLabel: { fontSize: fontSize.bodySm, fontWeight: "700" },
  statDesc: { fontSize: fontSize.tiny, marginTop: 1 },
  cardsSection: { paddingHorizontal: spacing[4], marginTop: spacing[5], gap: spacing[3] },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardLeft: { marginRight: spacing[3] },
  cardIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: fontSize.bodyLg, fontWeight: "700" },
  cardSubtitle: { fontSize: fontSize.caption, marginTop: 2, lineHeight: 16 },
});
