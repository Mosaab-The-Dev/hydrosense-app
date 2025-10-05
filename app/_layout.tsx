import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "./globals.css";
export const unstable_settings = {
  anchor: "(auth)",
};

export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="experiments/[id]/index"
          options={{
            headerShown: true,
            title: "Experiment",
            headerStyle: {
              backgroundColor: "#ffffff",
            },
            headerTintColor: "#374151",
            headerShadowVisible: true,
            headerBackVisible: true,
          }}
        />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
      <StatusBar style="dark" />
      <PortalHost />
    </ThemeProvider>
  );
}
