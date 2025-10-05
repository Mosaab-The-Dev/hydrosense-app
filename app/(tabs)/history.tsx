import { supabase } from "@/utils/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Experiment = {
  id: string;
  name: string;
  description: string | null;
  ph: string | null;
  temperature: string | null;
  turbidity: string | null;
  solution: string | null;
  summary: string | null;
  createdAt: string;
};

const History = () => {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchExperiments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchExperiments = async () => {
    try {
      setError(null);

      // Get the current user
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setError("You must be logged in to view experiments");
        setLoading(false);
        return;
      }

      // Fetch experiments from API
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/experiments?userId=${userData.user.id}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch experiments");
      }

      const data = await response.json();
      setExperiments(data.experiments || []);
    } catch (err) {
      console.error("Error fetching experiments:", err);
      setError("Failed to load experiments");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchExperiments();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleExperimentPress = (id: string) => {
    router.push(`/experiments/${id}`);
  };

  // Loading state
  if (loading) {
    return (
      <View className="flex-1 bg-gray-50">
        <View className="px-6 pt-16 pb-6 bg-white">
          <Text className="text-3xl font-bold text-gray-900 mb-2">
            Experiment History
          </Text>
          <Text className="text-gray-600">
            View all your past water quality experiments
          </Text>
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text className="text-gray-600 mt-4">Loading experiments...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View className="flex-1 bg-gray-50">
        <View className="px-6 pt-16 pb-6 bg-white">
          <Text className="text-3xl font-bold text-gray-900 mb-2">
            Experiment History
          </Text>
          <Text className="text-gray-600">
            View all your past water quality experiments
          </Text>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
          <Text className="text-xl font-semibold text-gray-900 mt-4">
            {error}
          </Text>
          <TouchableOpacity
            onPress={fetchExperiments}
            className="mt-6 bg-blue-500 px-6 py-3 rounded-xl"
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View className="px-6 pt-16 pb-6 bg-white">
          <Text className="text-3xl font-bold text-gray-900 mb-2">
            Experiment History
          </Text>
          <Text className="text-gray-600">
            View all your past water quality experiments
          </Text>
        </View>

        {/* Empty State */}
        {experiments.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6 py-20">
            <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="flask-outline" size={48} color="#9ca3af" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2">
              No Experiments Yet
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              Start your first water quality experiment to see it here
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/")}
              className="bg-blue-500 px-6 py-3 rounded-xl"
            >
              <Text className="text-white font-semibold">
                Create Experiment
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Experiments List */
          <View className="px-6 mt-4">
            {experiments.map((experiment) => (
              <TouchableOpacity
                key={experiment.id}
                onPress={() => handleExperimentPress(experiment.id)}
                className="bg-white mb-4 p-5 rounded-2xl border border-gray-100 active:opacity-70"
                activeOpacity={0.7}
              >
                {/* Card Header */}
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-gray-900 mb-1">
                      {experiment.name}
                    </Text>
                    <View className="flex-row items-center">
                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color="#9ca3af"
                      />
                      <Text className="text-sm text-gray-500 ml-1">
                        {formatDate(experiment.createdAt)}
                      </Text>
                    </View>
                  </View>
                  <View className="ml-3">
                    <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
                      <Ionicons name="flask" size={20} color="#3b82f6" />
                    </View>
                  </View>
                </View>

                {/* Description */}
                {experiment.description && (
                  <Text className="text-gray-600 leading-5 mb-3">
                    {experiment.description}
                  </Text>
                )}

                {/* Footer */}
                <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
                  <View className="flex-row items-center">
                    <View
                      className={`w-2 h-2 rounded-full mr-2 ${
                        experiment.ph &&
                        experiment.temperature &&
                        experiment.turbidity
                          ? "bg-green-500"
                          : "bg-yellow-500"
                      }`}
                    />
                    <Text className="text-sm text-gray-600">
                      {experiment.ph &&
                      experiment.temperature &&
                      experiment.turbidity
                        ? "Completed"
                        : "Processing"}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Text className="text-sm text-blue-600 font-medium mr-1">
                      View Details
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#3b82f6"
                    />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default History;
