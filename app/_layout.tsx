import { Stack } from "expo-router";
import "../global.css";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        animationDuration: 300,
        gestureEnabled: true,
        animationTypeForReplace: "push",

        // FIX: Set dark background to prevent white flash
        contentStyle: {
          backgroundColor: "#0f172a", // Dark background matching your app theme
        },
      }}
    />
  );
}
