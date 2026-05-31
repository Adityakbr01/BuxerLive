import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useTheme } from "@/lib/theme";
import { spacing } from "@/constants/tokens";

type FilterKey = "all" | "open" | "resolved";
const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "resolved", label: "Resolved" },
];

interface FilterBarProps {
  active: FilterKey;
  onFilter: (key: FilterKey) => void;
}

export default function FilterBar({ active, onFilter }: FilterBarProps) {
  const theme = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing[4], gap: spacing[2] }}>
      {FILTERS.map((f) => {
        const isActive = active === f.key;
        return (
          <TouchableOpacity
            key={f.key}
            style={{
              paddingHorizontal: spacing[4],
              paddingVertical: spacing[2],
              borderRadius: 999,
              backgroundColor: isActive ? theme.primary : theme.bgSurface,
              borderWidth: 1,
              borderColor: isActive ? theme.primary : theme.border,
            }}
            onPress={() => onFilter(f.key)}
          >
            <Text style={{ fontSize: 13, fontWeight: "600", color: isActive ? "#fff" : theme.text }}>{f.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
