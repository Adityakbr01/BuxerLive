import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/report.styles";
import { categoryInfo } from "../api/types";

interface CategoryPickerProps {
  selected: string | null;
  onSelect: (cat: string) => void;
}

export default function CategoryPicker({ selected, onSelect }: CategoryPickerProps) {
  const theme = useTheme();
  return (
    <View style={rStyles.pickerRow}>
      {Object.entries(categoryInfo).map(([key, info]) => {
        const active = selected === key;
        return (
          <TouchableOpacity
            key={key}
            style={[
              rStyles.pickerChip,
              { borderColor: active ? info.color : theme.border, backgroundColor: active ? info.color + "15" : theme.bgSurface },
            ]}
            onPress={() => onSelect(key)}
          >
            <Text style={[rStyles.pickerChipText, { color: active ? info.color : theme.text }]}>{info.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
