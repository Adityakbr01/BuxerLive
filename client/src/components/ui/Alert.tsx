import { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from "react-native";
import { useTheme } from "@/lib/theme";

export type AlertType = "success" | "error" | "warning" | "info";

export interface AlertAction {
  label: string;
  onPress?: () => void;
  style?: "default" | "cancel" | "destructive";
}

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  type?: AlertType;
  actions?: AlertAction[];
  onDismiss?: () => void;
}

export function AlertModal({
  visible,
  title,
  message,
  type = "info",
  actions,
  onDismiss,
}: AlertModalProps) {
  const theme = useTheme();
  const isDark = theme.mode === 'dark';
  const scaleAnim = useRef(new Animated.Value(1.18)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(1.18);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 20,
          stiffness: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const defaultActions: AlertAction[] = actions ?? [
    { label: "OK", onPress: onDismiss, style: "default" },
  ];

  const isHorizontal = defaultActions.length === 2;

  const getActionColor = (actionStyle?: AlertAction["style"]) => {
    if (actionStyle === "destructive") return IOS_RED;
    return isDark ? IOS_BLUE_DARK : IOS_BLUE;
  };

  const getActionWeight = (
    actionStyle?: AlertAction["style"],
  ): "700" | "600" => {
    return actionStyle === "cancel" ? "700" : "600";
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: isDark ? "#2C2C2E" : "#FFFFFF",
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Title + Message */}
          <View style={styles.content}>
            <Text
              style={[styles.title, { color: isDark ? "#FFFFFF" : "#000000" }]}
            >
              {title}
            </Text>
            <Text
              style={[
                styles.message,
                { color: isDark ? "#EBEBF5CC" : "#000000CC" },
              ]}
            >
              {message}
            </Text>
          </View>

          {/* Divider */}
          <View
            style={[
              styles.divider,
              { backgroundColor: isDark ? DIVIDER_DARK : DIVIDER_LIGHT },
            ]}
          />

          {/* Actions */}
          <View style={isHorizontal ? styles.actionsRow : styles.actionsCol}>
            {defaultActions.map((action, index) => (
              <View
                key={index}
                style={[
                  { flexDirection: isHorizontal ? "row" : "column" },
                  isHorizontal && { flex: 1 },
                ]}
              >
                {index > 0 && (
                  <View
                    style={[
                      isHorizontal ? styles.dividerVertical : styles.divider,
                      {
                        backgroundColor: isDark ? DIVIDER_DARK : DIVIDER_LIGHT,
                      },
                    ]}
                  />
                )}
                <TouchableOpacity
                  style={[styles.actionBtn, isHorizontal && { flex: 1 }]}
                  activeOpacity={0.4}
                  onPress={() => {
                    action.onPress?.();
                    onDismiss?.();
                  }}
                >
                  <Text
                    style={[
                      styles.actionText,
                      {
                        color: getActionColor(action.style),
                        fontWeight: getActionWeight(action.style),
                      },
                    ]}
                  >
                    {action.label}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const IOS_BLUE = "#007AFF";
const IOS_BLUE_DARK = "#0A84FF";
const IOS_RED = "#FF3B30";
const DIVIDER_LIGHT = "rgba(60,60,67,0.29)";
const DIVIDER_DARK = "rgba(84,84,88,0.65)";

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: 270,
    borderRadius: 14,
    overflow: "hidden",
    // iOS-style card shadow
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: { elevation: 24 },
    }),
  },
  content: {
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 22,
  },
  message: {
    fontSize: 13,
    fontWeight: "400",
    textAlign: "center",
    lineHeight: 18,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
  dividerVertical: {
    width: StyleSheet.hairlineWidth,
    alignSelf: "stretch",
  },
  actionsRow: {
    flexDirection: "row",
  },
  actionsCol: {
    flexDirection: "column",
  },
  actionBtn: {
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  actionText: {
    fontSize: 17,
    textAlign: "center",
  },
});
