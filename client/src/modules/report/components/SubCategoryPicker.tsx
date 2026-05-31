import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/report.styles";
import { subCategories, type ReportCategory } from "../api/types";

interface SubCategoryPickerProps {
  category: ReportCategory | null;
  selected: string | null;
  onSelect: (sub: string) => void;
}

export default function SubCategoryPicker({ category, selected, onSelect }: SubCategoryPickerProps) {
  const theme = useTheme();
  if (!category) return null;
  const subs = subCategories[category];
  if (!subs || subs.length === 0) return null;
  return (
    <View style={rStyles.pickerRow}>
      {subs.map((sub) => {
        const active = selected === sub;
        return (
          <TouchableOpacity
            key={sub}
            style={[
              rStyles.smallChip,
              { borderColor: active ? theme.primary : theme.border, backgroundColor: active ? theme.primary + "20" : theme.bgSurface },
            ]}
            onPress={() => onSelect(sub)}
          >
            <Text style={[rStyles.smallChipText, { color: active ? theme.primary : theme.textSecondary }]}>{sub}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
