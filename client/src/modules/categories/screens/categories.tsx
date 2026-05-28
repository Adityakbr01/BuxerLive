import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { useCategories } from "../hooks/categories.hooks";
import CategoryCard from "../components/CategoryCard";
import { screenStyles as s, CARD_WIDTH } from "../styles/categoriesScreen.styles";

export default function CategoriesTab() {
  const theme = useTheme();
  const router = useRouter();
  const categories = useCategories();

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[s.header, { borderBottomColor: theme.border }]}>
        <Text style={[s.headerTitle, { color: theme.text }]}>Categories (श्रेणियां)</Text>
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[s.subtitle, { color: theme.textSecondary }]}>
          Apni pasandida category chunein aur Buxar ki taaza khabrein padhein.
        </Text>

        <View style={s.grid}>
          {categories.map((cat) => (
            <View key={cat.key} style={{ width: CARD_WIDTH }}>
              <CategoryCard
                category={cat}
                onPress={() => router.push(`/news/category/${cat.key}` as any)}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
