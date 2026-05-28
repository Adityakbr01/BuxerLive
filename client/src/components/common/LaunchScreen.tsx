import { Image, StyleSheet, View } from "react-native";

const splashLogo = require("../../../assets/images/splash-logo.png");

export default function LaunchScreen() {
  return (
    <View style={styles.container}>
      <Image source={splashLogo} style={styles.logo} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  logo: {
    width: 220,
    height: 220,
  },
});
