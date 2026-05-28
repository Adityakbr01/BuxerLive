import React from "react";
import { View, ScrollView, TouchableOpacity, Text } from "react-native";
import { mStyles } from "../styles/management.styles";

interface Tab {
  key: string;
  label: string;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (key: string) => void;
  theme: any;
}

export default function TabBar({ tabs, activeTab, onTabChange, theme }: TabBarProps) {
  return (
    <View style={[mStyles.tabBar, { borderBottomColor: theme.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            style={[
              mStyles.tabBtn,
              activeTab === tab.key && {
                borderBottomColor: theme.primary,
                borderBottomWidth: 3,
              },
            ]}
          >
            <Text
              style={[
                mStyles.tabText,
                { color: activeTab === tab.key ? theme.primary : theme.textSecondary },
                activeTab === tab.key && { fontWeight: "bold" },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
