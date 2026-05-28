import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { sStyles } from "../styles/savedNews.styles";
import { useSavedNews } from "../hooks/savedNews.hooks";
import SavedNewsList from "../components/SavedNewsList";

export default function SavedNewsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { data: savedList, isLoading } = useSavedNews();

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[sStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={sStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[sStyles.headerTitle, { color: theme.text }]}>Saved Khabarein</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={sStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <SavedNewsList savedList={savedList} isLoading={isLoading} />
      </ScrollView>
    </SafeScreen>
  );
}
