import React from "react";
import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fontSize, spacing, radius } from "@/constants/tokens";
import type { EnrichedCategory } from "../api/categories.api";

interface CategoryCardProps {
  category: EnrichedCategory;
  onPress: () => void;
}

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  const { meta } = category;

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={{ width: "100%" }}>
      <LinearGradient
        colors={meta.colors}
        style={styles.card}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.cardEmoji}>{meta.emoji}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.cardTitleHindi}>{meta.labelHindi}</Text>
          <Text style={styles.cardTitle}>{category.label}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    height: 120,
    borderRadius: radius.lg,
    padding: spacing[3],
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  cardEmoji: {
    fontSize: 28,
  },
  textContainer: {
    marginTop: "auto",
  },
  cardTitleHindi: {
    color: "#FFFFFF",
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  cardTitle: {
    color: "#FFFFFFCC",
    fontSize: fontSize.caption,
    fontWeight: "500",
    textTransform: "uppercase",
    marginTop: 1,
  },
});
