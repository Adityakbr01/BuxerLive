import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import SafeScreen from "@/components/common/SafeScreen";
import NewsCard from "@/modules/news/components/NewsCard";
import { fontSize, spacing, radius } from "@/constants/tokens";

export default function ReadHistoryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: historyList, isLoading } = useQuery({
    queryKey: ["read-history"],
    queryFn: async () => {
      const res = await api.get("/user/history");
      return res.data.data || [];
    },
  });

  const clearMutation = useMutation({
    mutationFn: async () => {
      await api.delete("/user/history");
    },
    onSuccess: () => {
      Alert.alert("History Cleared", "Your reading history was successfully cleared.");
      queryClient.invalidateQueries({ queryKey: ["read-history"] });
    },
    onError: (err: any) => {
      Alert.alert("Error", err.message || "Failed to clear history");
    },
  });

  const handleClearHistory = () => {
    Alert.alert(
      "Confirm Clear",
      "Are you sure you want to clear your entire reading history?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: () => clearMutation.mutate() },
      ]
    );
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Read History</Text>
        {historyList?.length > 0 ? (
          <TouchableOpacity onPress={handleClearHistory} style={styles.clearBtn}>
            <Text style={{ color: theme.error, fontWeight: "600" }}>Clear</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />
        ) : historyList?.length > 0 ? (
          <View style={{ paddingBottom: 20 }}>
            {historyList.map((histObj: any) => {
              const news = histObj.news;
              if (!news) return null;
              return (
                <View key={histObj._id}>
                  <Text style={[styles.readAtText, { color: theme.textSecondary }]}>
                    Padha gaya: {new Date(histObj.readAt).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  <NewsCard item={news} />
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Aapne abhi koi khabar nahi padhi hai.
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
  clearBtn: {
    paddingHorizontal: spacing[2],
  },
  scrollContent: {
    padding: spacing[4],
  },
  readAtText: {
    fontSize: fontSize.tiny,
    fontWeight: "600",
    marginBottom: 4,
    marginTop: spacing[2],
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
