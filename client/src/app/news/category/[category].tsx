import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useNewsByCategoryQuery } from "@/modules/news/api/news";
import SafeScreen from "@/components/common/SafeScreen";
import NewsCard from "@/modules/news/components/NewsCard";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { fontSize, spacing } from "@/constants/tokens";
import { CATEGORIES, type NewsCategory } from "@/modules/news/utils/types";

export default function CategoryNewsListScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { category } = useLocalSearchParams<{ category: string }>();

  const currentCat = CATEGORIES.find((c) => c.key === category);
  const title = currentCat ? currentCat.label : "News";

  const { data: catData, isLoading } = useNewsByCategoryQuery((category as NewsCategory) || null);

  const newsItems = catData?.items || [];

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{title} Khabarein</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} size="large" />
        ) : newsItems.length > 0 ? (
          <View style={{ paddingBottom: 20 }}>
            {newsItems.map((item) => (
              <NewsCard key={item._id} item={item} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: 40 }}>📰</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Is category me abhi koi khabar nahi hai.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    padding: spacing[4],
  },
  emptyContainer: {
    padding: spacing[5],
    alignItems: "center",
    marginTop: 80,
    gap: 16,
  },
  emptyText: {
    fontSize: fontSize.body,
    textAlign: "center",
  },
});
