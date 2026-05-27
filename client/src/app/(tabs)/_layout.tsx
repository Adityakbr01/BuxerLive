import { Platform, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Home01Icon, UserIcon, Grid02Icon, Camera01Icon } from "@hugeicons/core-free-icons";
import { useTheme } from "@/lib/theme";
import { fontSize } from "@/constants/tokens";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const bottomPadding = insets.bottom > 0 ? insets.bottom : (Platform.OS === "ios" ? 20 : 8);
  const barHeight = Platform.OS === "android" 
    ? 58 + bottomPadding 
    : 52 + bottomPadding;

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
          marginTop: Platform.OS === "android" ? 2 : 0,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
        tabBarStyle: {
          backgroundColor: theme.bgCard,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.border,
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          height: barHeight,
          paddingBottom: bottomPadding,
          paddingTop: 8,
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
        name="categories"
        options={{
          title: "Categories",
          tabBarIcon: ({ color, size }) => (
            <HugeiconsIcon icon={Grid02Icon} color={color} size={size ?? 24} />
          ),
        }}
      />
      <Tabs.Screen
        name="citizen"
        options={{
          title: "Khabar Bhejo",
          tabBarIcon: ({ color, size }) => (
            <HugeiconsIcon icon={Camera01Icon} color={color} size={size ?? 24} />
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
