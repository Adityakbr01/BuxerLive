import { Platform, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Home01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { useTheme } from "@/lib/theme";
import { fontSize } from "@/constants/tokens";

export default function TabLayout() {
  const theme = useTheme();

  return (
    <Tabs
      key={theme.mode}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.neutral500,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: fontSize.caption,
          fontWeight: "600",
          marginTop: 2,
        },
        tabBarIconStyle: {
          marginTop: Platform.OS === "android" ? 4 : 0,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
        tabBarStyle: {
          backgroundColor: theme.bgCard,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.border,
          elevation: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          height: Platform.OS === "android" ? 60 : 85,
          paddingBottom: Platform.OS === "android" ? 8 : 20,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <HugeiconsIcon icon={Home01Icon} color={color} size={size ?? 24} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <HugeiconsIcon icon={UserIcon} color={color} size={size ?? 24} />
          ),
        }}
      />
    </Tabs>
  );
}
