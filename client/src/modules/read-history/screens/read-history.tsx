import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { hStyles } from "../styles/readHistory.styles";
import { useReadHistory, useClearHistory } from "../hooks/readHistory.hooks";
import HistoryList from "../components/HistoryList";

export default function ReadHistoryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { data: historyList, isLoading } = useReadHistory();
  const clearMutation = useClearHistory();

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
      <View style={[hStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={hStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[hStyles.headerTitle, { color: theme.text }]}>Read History</Text>
        {historyList?.length > 0 ? (
          <TouchableOpacity onPress={handleClearHistory} style={hStyles.clearBtn}>
            <Text style={{ color: theme.error, fontWeight: "600" }}>Clear</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={hStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <HistoryList historyList={historyList} isLoading={isLoading} />
      </ScrollView>
    </SafeScreen>
  );
}
