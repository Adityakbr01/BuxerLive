import React from "react";
import { View, Text } from "react-native";
import { fontSize } from "@/constants/tokens";
import { mStyles } from "../styles/management.styles";

interface EmptyListProps {
  text: string;
  theme: any;
}

export default function EmptyList({ text, theme }: EmptyListProps) {
  return (
    <View style={mStyles.emptyContainer}>
      <Text style={{ color: theme.textSecondary, fontSize: fontSize.body, fontStyle: "italic" }}>
        {text}
      </Text>
    </View>
  );
}
