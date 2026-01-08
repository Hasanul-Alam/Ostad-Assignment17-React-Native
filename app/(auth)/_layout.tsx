import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
        gestureDirection: "horizontal",
        animationDuration: 300,
        animationTypeForReplace: "push",

        // FIX: Set dark background to match your gradient
        contentStyle: {
          backgroundColor: "#0f172a", // Match your gradient's starting color
        },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
