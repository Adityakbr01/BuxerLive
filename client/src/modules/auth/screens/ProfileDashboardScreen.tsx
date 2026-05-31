import { fontSize, radius, spacing } from "@/constants/tokens";
import api from "@/lib/api";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import GoogleSignInButton from "../components/GoogleSignInButton";

export default function ProfileDashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const logout = useAuthStore((s) => s.logout);

  const { data: profileRes, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await api.get("/user/profile");
      return res.data.data;
    },
    refetchOnWindowFocus: true,
    enabled: isAuthenticated,
  });

  const activeUser = profileRes || user;

  const handleLogout = async () => {
    await logout();
  };

  if (!isAuthenticated) {
    return <GuestProfileScreen theme={theme} />;
  }

  if (isLoading && !activeUser) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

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

  const getNextLevelPoints = (points = 0) => {
    if (points < 100) return 100;
    if (points < 300) return 300;
    if (points < 700) return 700;
    if (points < 1500) return 1500;
    if (points < 3000) return 3000;
    return 10000;
  };

  const nextLevelThreshold = getNextLevelPoints(currentPoints);
  const xpPercentage = Math.min(
    100,
    Math.round((currentPoints / nextLevelThreshold) * 100),
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={
          theme.mode === "dark"
            ? [theme.bgCard, theme.bg]
            : [theme.primary, theme.primary + "CC"]
        }
        style={[
          styles.headerGradient,
          theme.mode === "dark" && {
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            {activeUser?.avatar ? (
              <Image
                source={{ uri: activeUser.avatar }}
                style={styles.avatar}
              />
            ) : (
              <View
                style={[
                  styles.avatarPlaceholder,
                  { backgroundColor: theme.bgSurface },
                ]}
              >
                <Text style={[styles.avatarInitial, { color: theme.primary }]}>
                  {activeUser?.name?.charAt(0)?.toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{activeUser?.name || "User"}</Text>
              <Text style={styles.userUsername}>
                {activeUser?.username
                  ? `@${activeUser.username}`
                  : activeUser?.email}
              </Text>
              <View style={styles.streakBadge}>
                <Text style={styles.streakText}>
                  🔥 {activeUser?.streak?.current || 0} Din Streak
                </Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View
        style={[
          styles.xpCard,
          { backgroundColor: theme.bgCard, borderColor: theme.border },
        ]}
      >
        <View style={styles.xpHeader}>
          <View style={styles.xpLevelBadge}>
            <Text style={styles.xpLevelNumber}>{currentLevel}</Text>
          </View>
          <View style={styles.xpInfo}>
            <Text style={[styles.xpLevelLabel, { color: theme.text }]}>
              Level {currentLevel}
            </Text>
            <Text style={[styles.xpLevelName, { color: theme.primary }]}>
              {levelName}
            </Text>
          </View>
          <View style={styles.xpPointsBox}>
            <Text style={[styles.xpPointsValue, { color: theme.primary }]}>
              {currentPoints}
            </Text>
            <Text
              style={[styles.xpPointsLabel, { color: theme.textSecondary }]}
            >
              pts
            </Text>
          </View>
        </View>
        <View
          style={[styles.progressBarBg, { backgroundColor: theme.bgSurface }]}
        >
          <View
            style={[
              styles.progressBarFill,
              { width: `${xpPercentage}%`, backgroundColor: theme.primary },
            ]}
          />
        </View>
        <Text style={[styles.progressText, { color: theme.textSecondary }]}>
          {xpPercentage}% — {currentPoints} / {nextLevelThreshold} points to
          next level
        </Text>
      </View>

      <View style={styles.sectionWrap}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Badges
          </Text>
          {activeUser?.badges?.length > 0 && (
            <TouchableOpacity onPress={() => router.push("/refer" as any)}>
              <Text style={[styles.sectionLink, { color: theme.primary }]}>
                Unlock more
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.badgeScroll}
        >
          {activeUser?.badges?.length > 0 ? (
            activeUser.badges.map((badgeObj: any) => {
              const badge = badgeObj.badgeId;
              if (!badge) return null;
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
                  <Text
                    style={[styles.badgeName, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {badge.nameHindi || badge.name}
                  </Text>
                  <Text
                    style={[
                      styles.badgeRarity,
                      { color: badge.color || theme.neutral500 },
                    ]}
                  >
                    {badge.rarity?.toUpperCase()}
                  </Text>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyBadgeContainer}>
              <Ionicons
                name="trophy-outline"
                size={32}
                color={theme.neutral300}
              />
              <Text
                style={[styles.emptyBadgeText, { color: theme.textSecondary }]}
              >
                Abhi koi badge nahi mila. Khabarein padhein aur dosto ko refer
                karein!
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      <View style={[styles.optionsCard, { borderColor: theme.border }]}>
        {(activeUser?.role === "admin" ||
          activeUser?.role === "superadmin") && (
          <OptionRow
            icon="shield-checkmark"
            title="Management Dashboard"
            subtitle="Manage News, Banners, Users & Payouts"
            onPress={() => router.push("/management-dashboard" as any)}
            theme={theme}
          />
        )}
        <OptionRow
          icon="card"
          title="Wallet & Sikke"
          subtitle="Sikke balance aur UPI withdrawal"
          onPress={() => router.push("/wallet" as any)}
          theme={theme}
        />
        <OptionRow
          icon="share"
          title="Refer & Earn"
          subtitle="Dosto ko refer karein aur ₹50 kamayein"
          onPress={() => router.push("/refer" as any)}
          theme={theme}
        />
        <OptionRow
          icon="camera"
          title="Khabar Bhejo"
          subtitle="Citizen journalism tip submit karein"
          onPress={() => router.push("/citizen-submit" as any)}
          theme={theme}
        />
        <OptionRow
          icon="bookmark"
          title="Saved Khabarein"
          subtitle="Saved news bookmarked list"
          onPress={() => router.push("/saved-news" as any)}
          theme={theme}
        />
        <OptionRow
          icon="time"
          title="Read History"
          subtitle="Aapki padhi hui khabaron ka itihaas"
          onPress={() => router.push("/read-history" as any)}
          theme={theme}
        />
        <OptionRow
          icon="document-text"
          title="Edit Profile"
          subtitle="Naam, bio aur settings badlein"
          onPress={() => router.push("/edit-profile" as any)}
          theme={theme}
        />
        <OptionRow
          icon={theme.mode === "dark" ? "sunny" : "moon"}
          title={theme.mode === "dark" ? "Light Mode" : "Dark Mode"}
          subtitle={
            theme.mode === "dark"
              ? "Light theme par switch karein"
              : "Dark theme par switch karein"
          }
          onPress={() => theme.toggle()}
          theme={theme}
        />
        <OptionRow
          icon="log-out"
          title="Logout"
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

function GuestProfileScreen({ theme }: { theme: any }) {
  return (
    <View style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
      <View style={styles.guestContent}>
        <View style={styles.wordmarkRow}>
          <Text style={[styles.guestWordmarkBuxar, { color: theme.text }]}>BUXAR</Text>
          <View style={[styles.guestWordmarkAccent, { backgroundColor: theme.primary }]}>
            <Text style={styles.guestWordmarkLive}>LIVE</Text>
          </View>
        </View>
        <Text style={[styles.guestTitle, { color: theme.text }]}>
          Profile
        </Text>
        <Text style={[styles.guestSubtitle, { color: theme.textSecondary }]}>
          Login to access your profile, wallet,{'\n'}saved news and more
        </Text>
        <View style={styles.guestButtonWrapper}>
          <GoogleSignInButton />
        </View>
      </View>
    </View>
  );
}

function OptionRow({
  icon,
  title,
  subtitle,
  onPress,
  theme,
  isLast,
}: OptionRowProps) {
  return (
    <TouchableOpacity
      style={[styles.optionRow]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={[styles.optionIcon]}>
        <Ionicons name={icon} color={theme.primary} size={20} />
      </View>
      <View style={styles.optionContent}>
        <Text style={[styles.optionTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.optionSubtitle, { color: theme.textSecondary }]}>
          {subtitle}
        </Text>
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
    paddingBottom: 28,
    paddingHorizontal: spacing[4],
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerContent: {
    flex: 1,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.3)",
  },
  avatarPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(188, 43, 43, 0.3)",
  },
  avatarInitial: {
    fontSize: 26,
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
  streakBadge: {
    flexDirection: "row",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: spacing[3],
    paddingVertical: 4,
    borderRadius: radius.full,
    marginTop: spacing[2],
  },
  streakText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: fontSize.caption,
  },
  xpCard: {
    marginHorizontal: spacing[4],
    marginTop: -16,
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  xpHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing[3],
  },
  xpLevelBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#208AEF",
    alignItems: "center",
    justifyContent: "center",
  },
  xpLevelNumber: {
    color: "#FFFFFF",
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  xpInfo: {
    marginLeft: spacing[3],
    flex: 1,
  },
  xpLevelLabel: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  xpLevelName: {
    fontSize: fontSize.caption,
    fontWeight: "600",
    marginTop: 1,
  },
  xpPointsBox: {
    alignItems: "center",
  },
  xpPointsValue: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
  },
  xpPointsLabel: {
    fontSize: fontSize.tiny,
    fontWeight: "500",
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: fontSize.tiny,
    textAlign: "right",
    marginTop: spacing[1],
  },
  sectionWrap: {
    marginTop: spacing[6],
    paddingHorizontal: spacing[4],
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
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  badgeIcon: {
    fontSize: 24,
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
    padding: spacing[6],
    alignItems: "center",
    flex: 1,
  },
  emptyBadgeText: {
    fontSize: fontSize.bodySm,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: spacing[2],
  },
  optionsCard: {
    marginHorizontal: spacing[2],
    marginTop: spacing[6],
    borderRadius: radius.lg,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  optionContent: {
    marginLeft: spacing[3],
    flex: 1,
  },
  optionTitle: {
    fontSize: fontSize.body,
    fontWeight: "600",
  },
  optionSubtitle: {
    fontSize: fontSize.tiny,
    marginTop: 2,
  },
  guestContent: {
    alignItems: "center",
    paddingHorizontal: spacing[8],
  },
  wordmarkRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  guestWordmarkBuxar: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 2,
  },
  guestWordmarkAccent: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  guestWordmarkLive: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },
  guestTitle: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
    marginTop: spacing[6],
    marginBottom: spacing[2],
  },
  guestSubtitle: {
    fontSize: fontSize.body,
    textAlign: "center",
    marginBottom: spacing[8],
    lineHeight: 20,
  },
  guestButtonWrapper: {
    width: "100%",
  },
});
