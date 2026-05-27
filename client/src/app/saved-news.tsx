import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import SafeScreen from "@/components/common/SafeScreen";
import NewsCard from "@/modules/news/components/NewsCard";
import { fontSize, spacing } from "@/constants/tokens";

export default function SavedNewsScreen() {
  const theme = useTheme();
  const router = useRouter();

  const { data: savedList, isLoading } = useQuery({
    queryKey: ["saved-news"],
    queryFn: async () => {
      const res = await api.get("/user/saved");
      return res.data.data || [];
    },
  });

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Saved Khabarein</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />
        ) : savedList?.length > 0 ? (
          <View style={{ paddingBottom: 20 }}>
            {savedList.map((item: any) => (
              <NewsCard key={item._id} item={item} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Aapne abhi koi khabar save nahi ki hai.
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
    marginTop: 40,
  },
  emptyText: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
  },
});
