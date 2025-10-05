import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";

type Experiment = {
  id: string;
  name: string;
  description: string | null;
  ph: string | null;
  tds: string | null;
  turbidity: string | null;
  solution: string | null;
  summary: string | null;
  createdAt: string;
};

const ExperimentScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchExperiment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchExperiment = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/experiments/${id}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch experiment");
      }

      const data = await response.json();
      setExperiment(data.experiment);
      setError(null);
    } catch (err) {
      console.error("Error fetching experiment:", err);
      setError("Failed to load experiment data");
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (value: number, type: "ph" | "tds" | "turbidity") => {
    if (type === "ph") {
      if (value >= 6.5 && value <= 8.5) return "optimal";
      if (value >= 6.0 && value <= 9.0) return "good";
      return "warning";
    }
    if (type === "tds") {
      if (value < 300) return "excellent";
      if (value >= 300 && value <= 500) return "good";
      if (value > 500 && value <= 900) return "fair";
      return "poor";
    }
    if (type === "turbidity") {
      if (value < 1) return "excellent";
      if (value < 5) return "good";
      return "normal";
    }
    return "normal";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "excellent":
        return "text-green-600 bg-green-50";
      case "optimal":
        return "text-blue-600 bg-blue-50";
      case "good":
        return "text-yellow-600 bg-yellow-50";
      case "fair":
        return "text-orange-600 bg-orange-50";
      case "normal":
        return "text-gray-600 bg-gray-50";
      case "poor":
        return "text-red-600 bg-red-50";
      case "warning":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="text-gray-600 mt-4">Loading experiment data...</Text>
      </View>
    );
  }

  if (error || !experiment) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center px-6">
        <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
        <Text className="text-xl font-semibold text-gray-900 mt-4">
          {error || "Experiment not found"}
        </Text>
        <Text className="text-gray-600 text-center mt-2">
          Unable to load experiment data. Please try again later.
        </Text>
      </View>
    );
  }

  const parameters = [
    {
      id: 1,
      name: "pH Levels",
      icon: "water",
      color: "bg-blue-500",
      value: experiment.ph,
      unit: "pH",
      status: experiment.ph
        ? getStatus(parseFloat(experiment.ph), "ph")
        : "unknown",
    },
    {
      id: 2,
      name: "Turbidity",
      icon: "eye",
      color: "bg-purple-500",
      value: experiment.turbidity,
      unit: "NTU",
      status: experiment.turbidity
        ? getStatus(parseFloat(experiment.turbidity), "turbidity")
        : "unknown",
    },
    {
      id: 3,
      name: "TDS",
      icon: "speedometer",
      color: "bg-green-500",
      value: experiment.tds,
      unit: "ppm",
      status: experiment.tds
        ? getStatus(parseFloat(experiment.tds), "tds")
        : "unknown",
    },
  ];

  const getSolution = () => {
    // Use solution from API if available
    if (experiment.solution) {
      return experiment.solution;
    }

    // Fallback: check if data is still being collected
    const allDataAvailable =
      experiment.ph && experiment.tds && experiment.turbidity;

    if (!allDataAvailable) {
      return "Sensor data is being collected. Please wait for the analysis to complete.";
    }

    // If data is available but no solution, show generic message
    return "Analysis complete. Sensor data has been recorded successfully.";
  };

  const getSummary = () => {
    // Use summary from API if available
    if (experiment.summary) {
      return experiment.summary;
    }

    // Fallback: Generate basic summary from sensor data
    const allDataAvailable =
      experiment.ph && experiment.tds && experiment.turbidity;

    if (!allDataAvailable) {
      return null;
    }

    const phValue = parseFloat(experiment.ph!);
    const tdsValue = parseFloat(experiment.tds!);
    const turbValue = parseFloat(experiment.turbidity!);

    const issues = [];
    if (phValue < 6.5 || phValue > 8.5)
      issues.push("pH levels are outside optimal range");
    if (tdsValue > 500) issues.push("TDS levels are elevated");
    if (turbValue >= 5) issues.push("turbidity is elevated");

    if (issues.length === 0) {
      return "All parameters are within optimal ranges for water quality.";
    } else {
      return `Quality concerns: ${issues.join(", ")}.`;
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Title and Description Section */}
        <View className="bg-white mx-6 mt-6 p-6 rounded-2xl border border-gray-100">
          <Text className="text-3xl font-bold text-gray-900 mb-3">
            {experiment.name}
          </Text>
          {experiment.description && (
            <Text className="text-gray-600 leading-6 mb-4">
              {experiment.description}
            </Text>
          )}
          <Text className="text-gray-400 text-sm">
            Created: {new Date(experiment.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Parameters Grid */}
        <View className="px-6 mt-6">
          <Text className="text-xl font-semibold text-gray-900 mb-4">
            Current Readings
          </Text>
          <View className="flex-row flex-wrap justify-between">
            {parameters.map((param) => (
              <View key={param.id} className="w-[48%] mb-4">
                <View className="bg-white p-6 rounded-2xl border border-gray-100">
                  <View className="items-center">
                    <View
                      className={`w-12 h-12 ${param.color} rounded-full items-center justify-center mb-3`}
                    >
                      <Ionicons
                        name={param.icon as any}
                        size={24}
                        color="white"
                      />
                    </View>
                    <Text className="text-lg font-semibold text-gray-900 mb-1">
                      {param.name}
                    </Text>
                    {param.value ? (
                      <>
                        <View className="flex-row items-baseline mb-2">
                          <Text className="text-2xl font-bold text-gray-900">
                            {param.value}
                          </Text>
                          <Text className="text-sm text-gray-500 ml-1">
                            {param.unit}
                          </Text>
                        </View>
                        <View
                          className={`px-3 py-1 rounded-full ${getStatusColor(param.status)}`}
                        >
                          <Text className="text-xs font-medium capitalize">
                            {param.status}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <View className="py-2">
                        <ActivityIndicator size="small" color="#9ca3af" />
                        <Text className="text-xs text-gray-400 mt-1">
                          Processing...
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Summary Section (if available) */}
        {getSummary() && (
          <View className="bg-gray-50 mx-6 mt-6 p-6 rounded-2xl border border-gray-200">
            <View className="flex-row items-center mb-3">
              <View className="w-8 h-8 bg-gray-200 rounded-full items-center justify-center mr-3">
                <Ionicons name="document-text" size={20} color="#6b7280" />
              </View>
              <Text className="text-lg font-semibold text-gray-900">
                Summary
              </Text>
            </View>
            <Text className="text-gray-700 leading-6">{getSummary()}</Text>
          </View>
        )}
        {/* Summary Section (if available) */}
        {getSolution() && (
          <View className="bg-gray-50 mx-6 mt-6 p-6 rounded-2xl border border-gray-200">
            <View className="flex-row items-center mb-3">
              <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center mr-3">
                <Ionicons name="bulb" size={20} color="#0279C2" />
              </View>
              <Text className="text-lg font-semibold text-gray-900">
                Solution
              </Text>
            </View>
            <Text className="text-gray-700 leading-6">{getSolution()}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default ExperimentScreen;
