import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import SafeScreen from "@/components/common/SafeScreen";
import { useTheme } from "@/lib/theme";
import TopNewsCarousel from "../components/TopNewsCarousel";
import NewsCard from "../components/NewsCard";
import CategoryChips from "../components/CategoryChips";
import { MOCK_BREAKING, MOCK_TRENDING, MOCK_NEWS } from "../utils/mockData";
import type { NewsCategory } from "../utils/types";
import { fontSize, spacing, radius } from "@/constants/tokens";

export default function HomeFeedScreen() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | null>(
    null,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filtered = selectedCategory
    ? MOCK_NEWS.filter((n) => n.category === selectedCategory)
    : MOCK_NEWS;

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ["news"] });
      await new Promise((r) => setTimeout(r, 800));
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, queryClient]);

  return (
    <SafeScreen edges={["left", "right"]}>
      <View style={localStyles.scrollView}>
        <ScrollView
          style={localStyles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
            />
          }
        >
          <TopNewsCarousel />

          {/* Breaking News */}
          <View style={{ marginBottom: spacing[6] }}>
            <View style={localStyles.sectionHeader}>
              <Text style={[localStyles.sectionTitle, { color: theme.text }]}>
                Breaking News
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingLeft: spacing[4],
                paddingRight: spacing[4],
              }}
            >
              {MOCK_BREAKING.map((item) => (
                <TouchableOpacity
                  key={item._id}
                  style={localStyles.breakingCard}
                  onPress={() => router.push(`/news/${item.slug}` as any)}
                >
                  <Text style={localStyles.breakingLabel}>BREAKING</Text>
                  <Text style={localStyles.breakingTitle} numberOfLines={3}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Trending Now */}
          <View style={{ marginBottom: spacing[6] }}>
            <View style={localStyles.sectionHeader}>
              <Text style={[localStyles.sectionTitle, { color: theme.text }]}>
                Trending Now
              </Text>
              <Text style={[localStyles.sectionLink, { color: theme.primary }]}>
                See all
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingLeft: spacing[4],
                paddingRight: spacing[4],
              }}
            >
              {MOCK_TRENDING.map((item) => (
                <TouchableOpacity
                  key={item._id}
                  style={[
                    localStyles.trendingChip,
                    {
                      backgroundColor: theme.bgCard,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => router.push(`/news/${item.slug}` as any)}
                >
                  <Text
                    style={[
                      localStyles.trendingText,
                      { color: theme.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Categories */}
          <CategoryChips
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          {/* News List */}
          <View style={{ paddingBottom: 24 }}>
            {filtered.map((item) => (
              <NewsCard key={item._id} item={item as any} />
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeScreen>
  );
}

const localStyles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    marginBottom: spacing[3],
  },
  sectionTitle: {
    fontSize: fontSize.h4,
    fontWeight: "700",
  },
  sectionLink: {
    fontSize: fontSize.bodySm,
    fontWeight: "600",
  },
  breakingCard: {
    backgroundColor: "#E53935",
    borderRadius: radius.md,
    padding: spacing[3],
    marginRight: spacing[3],
    width: 280,
  },
  breakingLabel: {
    color: "#FFFFFF",
    fontSize: fontSize.tiny,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  breakingTitle: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "600",
    marginTop: spacing[1],
  },
  trendingChip: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    marginRight: spacing[2],
    borderWidth: 1,
  },
  trendingText: {
    fontSize: fontSize.bodySm,
    fontWeight: "500",
  },
});
