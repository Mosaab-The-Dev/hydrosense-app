import StartDetection from "@/components/StartDetection";
import { IconSymbol } from "@/components/ui/icon-symbol";
import React from "react";
import { Image, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const parameterCards = [
    {
      title: "PH Levels",
      icon: "drop.fill",
      color: "#3B82F6",
      bgColor: "bg-blue-50",
    },
    {
      title: "Turbidity",
      icon: "eye.fill",
      color: "#8B5CF6",
      bgColor: "bg-purple-50",
    },
    {
      title: "Temperature",
      icon: "thermometer",
      color: "#F59E0B",
      bgColor: "bg-orange-50",
    },
    {
      title: "TDS",
      icon: "speedometer",
      color: "#10B981",
      bgColor: "bg-green-50",
    },
  ];

  return (
    <SafeAreaProvider className="h-screen">
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-between items-center p-6">
          {/* Logo and Title */}
          <View className="items-center mb-8">
            <View className="w-20 h-20 mb-4 rounded-full items-center justify-center">
              <Image
                source={require("@/assets/images/logo-transparent.png")}
                style={{ width: 256, height: 256 }}
                resizeMode="contain"
                onError={(error) => console.log("Image load error:", error)}
                onLoad={() => console.log("Image loaded successfully")}
                className="mt-24"
              />
            </View>
          </View>

          {/* Parameter Cards */}
          <View>
            <View className="w-full mb-8">
              <View className="flex-row flex-wrap justify-between">
                {parameterCards.map((card, index) => (
                  <View
                    key={index}
                    className="w-[48%] mb-4 bg-white rounded-2xl border border-gray-100 p-6 items-center"
                  >
                    <View
                      className={`w-12 h-12 ${card.bgColor} rounded-full items-center justify-center mb-3`}
                    >
                      <IconSymbol
                        name={card.icon as any}
                        size={24}
                        color={card.color}
                      />
                    </View>
                    <Text className="text-gray-700 font-medium text-center">
                      {card.title}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Start Detection Button with Background */}
            <View className="bg-white rounded-2xl border border-gray-100 p-6">
              <View className="items-center mb-4">
                <Text className="text-xl font-semibold text-gray-900 mb-2">
                  Start New Experiment
                </Text>
                <Text className="text-gray-600 text-center leading-5">
                  Begin water quality analysis with our advanced sensors
                </Text>
              </View>
              <StartDetection />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
