import { Platform, StyleSheet, View, type ColorValue } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TAB_CONTENT_HEIGHT = 58;
const ICON_TOUCH_SIZE = 44;

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const canAccessCitizen = isAuthenticated && !isLoading;

  const bottomPadding =
    insets.bottom > 0 ? insets.bottom : Platform.OS === "ios" ? 14 : 8;
  const barHeight = TAB_CONTENT_HEIGHT + bottomPadding;

  const renderIcon =
    (
      activeName: keyof typeof Ionicons.glyphMap,
      inactiveName: keyof typeof Ionicons.glyphMap,
    ) =>
    function TabBarIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
      return (
        <View
          style={[
            styles.iconShell,
            focused && { backgroundColor: `${theme.primary}18` },
          ]}
        >
          <Ionicons
            name={focused ? activeName : inactiveName}
            color={color}
            size={focused ? 25 : 24}
          />
        </View>
      );
    };

  return (
    <Tabs
      key={theme.mode}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.neutral500,
        tabBarShowLabel: false,
        tabBarItemStyle: {
          alignItems: "center",
          justifyContent: "center",
          height: TAB_CONTENT_HEIGHT,
          margin: 0,
          padding: 0,
        },
        tabBarIconStyle: {
          alignItems: "center",
          justifyContent: "center",
          height: TAB_CONTENT_HEIGHT,
          margin: 0,
        },
        tabBarStyle: {
          backgroundColor: theme.bgCard,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.border,
          height: barHeight,
          paddingBottom: bottomPadding,
          paddingTop: 0,
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: theme.mode === "dark" ? 0.25 : 0.08,
          shadowRadius: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: renderIcon("home", "home-outline"),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: "Categories",
          tabBarIcon: renderIcon("grid", "grid-outline"),
        }}
      />
      <Tabs.Screen
        name="citizen"
        options={{
          title: "Citizen Hub",
          href: canAccessCitizen ? undefined : null,
          tabBarIcon: renderIcon("camera", "camera-outline"),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: renderIcon("person", "person-outline"),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconShell: {
    width: ICON_TOUCH_SIZE,
    height: ICON_TOUCH_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: ICON_TOUCH_SIZE / 2,
  },
});
