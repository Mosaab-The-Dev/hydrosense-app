import AuthForm from "@/components/(auth)/AuthForm";
import { supabase } from "@/utils/supabase";
import { router } from "expo-router";
import React, { useEffect } from "react";
import {
  AppState,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

// Tells Supabase Auth to continuously refresh the session automatically if
// the app is in the foreground. When this is added, you will continue to receive
// `onAuthStateChange` events with the `TOKEN_REFRESHED` or `SIGNED_OUT` event
// if the user's session is terminated. This should only be registered once.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

export default function AuthScreen() {
  useEffect(() => {
    const checkUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (data?.user) {
        router.replace("/(tabs)");
      }
    };
    checkUser();
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner Image */}
        <View style={styles.bannerContainer} className="rounded-xl">
          <Image
            source={require("@/assets/images/banner.png")}
            style={styles.banner}
            resizeMode="cover"
            className="rounded-2xl"
          />
        </View>

        {/* Title and Subtitle */}
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Join the Clean Water Movement</Text>
          <Text style={styles.subtitle}>
            Track pH levels, turbidity, and other vital parameters to protect
            our water resources.
          </Text>
        </View>

        {/* Auth Form */}
        <AuthForm />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  bannerContainer: {
    width: "100%",
    height: 420,
    backgroundColor: "#E0E0E0",
  },
  banner: {
    width: "100%",
    height: "100%",
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#1A1A1A",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
});
