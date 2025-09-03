// app.config.js

require('dotenv').config();

export default {
  name: "ManguMarketApp",
  slug: "momarket-app",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/logo.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/logo.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff"
  },
  assetBundlePatterns: [
    "**/*"
  ],
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.momarket.app",
    config: {
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
    },
    infoPlist: {
      NSLocationWhenInUseUsageDescription: "This app uses your location to calculate delivery fees and show nearby products.",
      NSLocationAlwaysAndWhenInUseUsageDescription: "This app uses your location to calculate delivery fees and show nearby products."
    }
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/logo.png",
      backgroundColor: "#FFFFFF"
    },
    package: "com.momarket.app",
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      }
    },
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION"
    ]
  },
  web: {
    favicon: "./assets/logo.png"
  },
  plugins: [
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission: "Allow Mangu Market to use your location for delivery calculations."
      }
    ]
  ],
  extra: {
    googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
    backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL,
    companyLat: 0.3113,
    companyLng: 32.5799,
  },
};