import { ConfigContext, ExpoConfig } from "expo/config";
import pkg from "./package.json";

require("dotenv").config({
  path: process.env.EXPO_PUBLIC_ENV ? `.env` : `.env.local`,
});

const PLATFORM = process.env.EAS_BUILD_PLATFORM ?? "local";
const ENV = process.env.EXPO_PUBLIC_ENV ?? "development";
const VERSION = pkg.version;

export default ({ config }: ConfigContext): ExpoConfig => ({
  version: VERSION,
  name: "mapee",
  slug: "mapee",
  orientation: "portrait",
  scheme: "mapee",
  icon: "./src/assets/app-icons/ios-light.png",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.mapee.app",
    icon: {
      dark: "./src/assets/app-icons/ios-dark.png",
      light: "./src/assets/app-icons/ios-light.png",
    },
    config: {
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
    },
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSLocationWhenInUseUsageDescription:
        "This app needs access to your location to show your current position.",
      NSPhotoLibraryUsageDescription:
        "Nous avons besoin d'accéder à votre galerie pour ajouter une photo.",
    },
  },
  android: {
    package: "com.mapee.app",
    icon: "./src/assets/app-icons/android-adaptive-icon.png",
    adaptiveIcon: {
      foregroundImage: "./src/assets/app-icons/icon-android-foreground.png",
      monochromeImage: "./src/assets/app-icons/icon-android-foreground.png",
      backgroundImage: "./src/assets/app-icons/icon-android-background.png",
    },
    edgeToEdgeEnabled: true,
    permissions: ["android.permission.ACCESS_FINE_LOCATION"],
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      },
    },
  },
  plugins: [
    "expo-router",
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission:
          "This app needs access to your location to show your current position.",
      },
    ],
    [
      "expo-splash-screen",
      {
        backgroundColor: "#0c7cff",
        image: "./src/assets/app-icons/splash-icon-light.png",
        imageWidth: 200,
        dark: {
          backgroundColor: "#0c2a49",
          image: "./src/assets/app-icons/splash-icon-dark.png",
          imageWidth: 200,
        },
      },
    ],
  ],
  // extra: {
  //   eas: {
  //     projectId: "15dbe528-6846-4ffd-ade4-4c87a819f6c2",
  //   },
  // },
});
