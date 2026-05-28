import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { fontSize, spacing, radius } from "@/constants/tokens";

export default function ProfileDashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  // Fetch the user profile (updates streak and badges)
  const { data: profileRes, isLoading, error: profileError } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await api.get("/user/profile");
      return res.data.data;
    },
    refetchOnWindowFocus: true,
  });

  const activeUser = profileRes || user;

  console.log("=== ProfileDashboard Debug ===");
  console.log("user from store:", JSON.stringify(user, null, 2));
  console.log("profileRes from API:", JSON.stringify(profileRes, null, 2));
  console.log("profileError:", profileError?.message || "none");
  console.log("activeUser:", JSON.stringify(activeUser, null, 2));
  console.log("activeUser?.role:", activeUser?.role);
  console.log("is admin check:", activeUser?.role === "admin" || activeUser?.role === "superadmin");

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  if (isLoading && !activeUser) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  // Calculate Level Name
  const getLevelName = (points = 0) => {
    if (points < 100) return "Naaya Paathak (नया पाठक)";
    if (points < 300) return "Niyamit Paathak (नियमित पाठक)";
    if (points < 700) return "Khabar Prem (ख़बर प्रेमी)";
    if (points < 1500) return "Khabar Guru (ख़बर गुरु)";
    if (points < 3000) return "Sthaniya Hero (स्थानीय हीरो)";
    return "Buxar ka Sitara (बक्सर का सितारा)";
  };

  const currentLevel = activeUser?.level || 1;
  const currentPoints = activeUser?.points || 0;
  const levelName = getLevelName(currentPoints);

  // Next level threshold calculation
  const getNextLevelPoints = (points = 0) => {
    if (points < 100) return 100;
    if (points < 300) return 300;
    if (points < 700) return 700;
    if (points < 1500) return 1500;
    if (points < 3000) return 3000;
    return 10000; // Cap
  };

  const nextLevelThreshold = getNextLevelPoints(currentPoints);
  const xpPercentage = Math.min(100, Math.round((currentPoints / nextLevelThreshold) * 100));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Header Gradient & Avatar */}
      <LinearGradient
        colors={theme.mode === "dark" ? [theme.bgCard, theme.bg] : [theme.primary, theme.primary + "CC"]}
        style={[styles.headerGradient, theme.mode === "dark" && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
      >
        <View style={styles.headerContent}>
          {activeUser?.avatar ? (
            <Image source={{ uri: activeUser.avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: theme.bgSurface }]}>
              <Text style={[styles.avatarInitial, { color: theme.primary }]}>
                {activeUser?.name?.charAt(0)?.toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{activeUser?.name || "User"}</Text>
            <Text style={styles.userUsername}>
              {activeUser?.username ? `@${activeUser.username}` : activeUser?.email}
            </Text>
          </View>
        </View>

        {/* Streak Counter */}
        <View style={styles.streakContainer}>
          <Text style={styles.streakText}>🔥 {activeUser?.streak?.current || 0} Din Streak</Text>
        </View>
      </LinearGradient>

      {/* 2. Level & XP Progress Card */}
      <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
        <View style={styles.levelRow}>
          <Text style={[styles.levelTitle, { color: theme.text }]}>Level {currentLevel}</Text>
          <Text style={[styles.levelSubtitle, { color: theme.primary }]}>{levelName}</Text>
        </View>
        <View style={[styles.progressBarBg, { backgroundColor: theme.bgSurface }]}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${xpPercentage}%`, backgroundColor: theme.primary },
            ]}
          />
        </View>
        <Text style={[styles.progressText, { color: theme.textSecondary }]}>
          {currentPoints} / {nextLevelThreshold} Points ({xpPercentage}%)
        </Text>
      </View>

      {/* 3. Badges Shelf (Horizontal Scroll) */}
      <View style={styles.shelfContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🏆 Badges</Text>
          <TouchableOpacity onPress={() => router.push("/refer" as any)}>
            <Text style={[styles.sectionLink, { color: theme.primary }]}>Unlock more</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.badgeScroll}
        >
          {activeUser?.badges?.length > 0 ? (
            activeUser.badges.map((badgeObj: any) => {
              const badge = badgeObj.badgeId
              if (!badge) return null
              return (
                <View key={badge._id} style={styles.badgeItem}>
                  <View
                    style={[
                      styles.badgeRing,
                      {
                        borderColor: badge.color || theme.neutral500,
                        backgroundColor: theme.bgCard,
                      },
                    ]}
                  >
                    <Text style={styles.badgeIcon}>🏅</Text>
                  </View>
                  <Text style={[styles.badgeName, { color: theme.text }]} numberOfLines={1}>
                    {badge.nameHindi || badge.name}
                  </Text>
                  <Text style={[styles.badgeRarity, { color: badge.color || theme.neutral500 }]}>
                    {badge.rarity?.toUpperCase()}
                  </Text>
                </View>
              )
            })
          ) : (
            <View style={styles.emptyBadgeContainer}>
              <Text style={[styles.emptyBadgeText, { color: theme.textSecondary }]}>
                Abhi koi badge nahi mila. Khabarein padhein aur dosto ko refer karein!
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* 4. Options List */}
      <View style={[styles.optionsContainer, { backgroundColor: theme.bgCard, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.border }]}>
        {(activeUser?.role === "admin" || activeUser?.role === "superadmin") && (
          <OptionRow
            icon="shield-checkmark"
            title="🛠️ Management Dashboard (डैशबोर्ड)"
            subtitle="Manage News, Banners, Users & Payouts"
            onPress={() => router.push("/management-dashboard" as any)}
            theme={theme}
          />
        )}
        <OptionRow
          icon="card"
          title="🪙 Wallet & Sikke"
          subtitle="Sikke balance aur UPI withdrawal"
          onPress={() => router.push("/wallet" as any)}
          theme={theme}
        />
        <OptionRow
          icon="share"
          title="👥 Refer & Earn"
          subtitle="Dosto ko refer karein aur ₹50 kamayein"
          onPress={() => router.push("/refer" as any)}
          theme={theme}
        />
        <OptionRow
          icon="camera"
          title="📸 Khabar Bhejo"
          subtitle="Citizen journalism tip submit karein"
          onPress={() => router.push("/citizen-submit" as any)}
          theme={theme}
        />
        <OptionRow
          icon="bookmark"
          title="🔖 Saved Khabarein"
          subtitle="Saved news bookmarked list"
          onPress={() => router.push("/saved-news" as any)}
          theme={theme}
        />
        <OptionRow
          icon="time"
          title="📚 Read History"
          subtitle="Aapki padhi hui khabaron ka itihaas"
          onPress={() => router.push("/read-history" as any)}
          theme={theme}
        />
        <OptionRow
          icon="document-text"
          title="👤 Edit Profile"
          subtitle="Naam, bio aur settings badlein"
          onPress={() => router.push("/edit-profile" as any)}
          theme={theme}
        />
        <OptionRow
          icon={theme.mode === "dark" ? "sunny" : "moon"}
          title={theme.mode === "dark" ? "☀️ Light Mode (लाइट मोड)" : "🌙 Dark Mode (डार्क मोड)"}
          subtitle={theme.mode === "dark" ? "Light theme par switch karein" : "Dark theme par switch karein"}
          onPress={() => theme.toggle()}
          theme={theme}
        />
        <OptionRow
          icon="log-out"
          title="🚪 Logout"
          subtitle="Profile sign-out"
          onPress={handleLogout}
          theme={theme}
          isLast
        />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

interface OptionRowProps {
  icon: any;
  title: string;
  subtitle: string;
  onPress: () => void;
  theme: any;
  isLast?: boolean;
}

function OptionRow({ icon, title, subtitle, onPress, theme, isLast }: OptionRowProps) {
  return (
    <TouchableOpacity
      style={[
        styles.optionRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
      ]}
      onPress={onPress}
    >
      <View style={styles.optionLeft}>
        <View style={[styles.iconBg, { backgroundColor: theme.bgSurface }]}>
          <Ionicons name={icon} color={theme.primary} size={20} />
        </View>
        <View style={styles.optionTexts}>
          <Text style={[styles.optionTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.optionSubtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" color={theme.neutral500} size={18} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: spacing[4],
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: "bold",
  },
  userInfo: {
    marginLeft: spacing[3],
    flex: 1,
  },
  userName: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  userUsername: {
    fontSize: fontSize.bodySm,
    color: "#FFFFFFCC",
    marginTop: 2,
  },
  streakContainer: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
  },
  streakText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: fontSize.caption,
  },
  card: {
    margin: spacing[4],
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  },
  levelTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
  },
  levelSubtitle: {
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginVertical: spacing[2],
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: fontSize.tiny,
    textAlign: "right",
  },
  shelfContainer: {
    paddingHorizontal: spacing[4],
    marginBottom: spacing[4],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  },
  sectionTitle: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  sectionLink: {
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  badgeScroll: {
    paddingVertical: spacing[2],
  },
  badgeItem: {
    width: 80,
    alignItems: "center",
    marginRight: spacing[3],
  },
  badgeRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  badgeIcon: {
    fontSize: 22,
  },
  badgeName: {
    fontSize: fontSize.tiny,
    fontWeight: "600",
    textAlign: "center",
  },
  badgeRarity: {
    fontSize: 8,
    fontWeight: "bold",
    marginTop: 2,
  },
  emptyBadgeContainer: {
    padding: spacing[3],
  },
  emptyBadgeText: {
    fontSize: fontSize.bodySm,
    fontStyle: "italic",
    textAlign: "center",
  },
  optionsContainer: {
    marginTop: spacing[2],
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconBg: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  optionTexts: {
    marginLeft: spacing[3],
    flex: 1,
  },
  optionTitle: {
    fontSize: fontSize.body,
    fontWeight: "600",
  },
  optionSubtitle: {
    fontSize: fontSize.tiny,
    marginTop: 1,
  },
});
