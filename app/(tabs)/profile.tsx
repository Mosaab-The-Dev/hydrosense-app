import { supabase } from "@/utils/supabase";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const profile = () => {
  const Logout = async () => {
    await supabase.auth.signOut();
    router.replace("/(auth)");
  };

  return (
    <SafeAreaProvider className="h-full">
      <SafeAreaView className="flex-1 justify-center items-center bg-white">
        <View className="w-full px-6">
          <TouchableOpacity
            onPress={() => Logout()}
            className="bg-red-500 hover:bg-red-600 active:bg-red-700 py-4 px-8 rounded-lg shadow-lg"
          >
            <Text className="text-white text-center font-semibold text-lg">
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default profile;
