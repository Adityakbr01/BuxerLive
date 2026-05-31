import Constants, { ExecutionEnvironment } from "expo-constants";

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let GoogleSignin: any = {
  configure: () => {},
  hasPlayServices: async () => false,
  signIn: async () => {
    throw new Error(
      "Google Sign-In is not supported in Expo Go. Please use a development build.",
    );
  },
  signOut: async () => {},
};
let statusCodes: any = {};
let isSuccessResponse: any = () => false;

if (!isExpoGo) {
  const gSignin = require("@react-native-google-signin/google-signin");
  GoogleSignin = gSignin.GoogleSignin;
  statusCodes = gSignin.statusCodes;
  isSuccessResponse = gSignin.isSuccessResponse;

  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });
}

export async function signOutGoogle() {
  if (!isExpoGo) {
    try {
      await GoogleSignin.signOut();
    } catch {}
  }
}

export { GoogleSignin, statusCodes, isSuccessResponse, isExpoGo };
