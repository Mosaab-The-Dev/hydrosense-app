import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/utils/supabase";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, Text, View } from "react-native";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const StartDetection = () => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    // Validation: Title is required
    if (!title.trim()) {
      Alert.alert("Validation Error", "Title is required");
      return;
    }

    setLoading(true);

    try {
      // Get the current user
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        Alert.alert("Error", "You must be logged in to create an experiment");
        setLoading(false);
        return;
      }

      // Create the experiment via POST request
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/experiments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userData.user.id,
            name: title.trim(),
            description: description.trim() || null,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create experiment");
      }

      const data = await response.json();
      const experimentId = data.experimentId;

      // Generate dummy sensor data immediately
      const sensorData = {
        ph: (Math.random() * (8.5 - 6.5) + 6.5).toFixed(2), // pH between 6.5-8.5
        temperature: (Math.random() * (30 - 18) + 18).toFixed(1), // Temp between 18-30°C
        turbidity: (Math.random() * (5 - 0.5) + 0.5).toFixed(2), // Turbidity between 0.5-5 NTU
      };

      // Update experiment with sensor data via PATCH request
      const updateResponse = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/experiments/${experimentId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(sensorData),
        }
      );

      if (!updateResponse.ok) {
        console.error("Failed to update experiment with sensor data");
      }

      // Navigate to the experiment page immediately
      setLoading(false);
      setOpen(false);
      setTitle("");
      setDescription("");
      router.push(`/experiments/${experimentId}`);
    } catch (error) {
      console.error("Error creating experiment:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to create experiment"
      );
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          onPress={() => setOpen(true)}
          className="bg-[#0279C2] text-white"
        >
          <Text className="text-white font-semibold">Start Detection</Text>
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-white rounded-2xl w-[90vw] max-w-md">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-xl">New Experiment</DialogTitle>
          <DialogDescription className="text-gray-600 pt-1">
            Create a new detection experiment. Fill in the details below to get
            started.
          </DialogDescription>
        </DialogHeader>

        <View className="gap-5">
          <View className="gap-2">
            <Text className="text-sm font-semibold text-gray-900">
              Title <Text className="text-red-500">*</Text>
            </Text>
            <Input
              placeholder="e.g., Water Quality Test - Sample A"
              value={title}
              onChangeText={setTitle}
              editable={!loading}
              className="border-gray-300 rounded-lg"
            />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold text-gray-900">
              Description
            </Text>
            <Input
              placeholder="Optional description of your experiment"
              value={description}
              onChangeText={setDescription}
              editable={!loading}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="border-gray-300 rounded-lg min-h-[100px] py-3"
            />
          </View>
        </View>

        <DialogFooter className="pt-24 flex-row gap-3">
          <Button
            variant="outline"
            onPress={() => setOpen(false)}
            disabled={loading}
            className="flex-1 border-gray-300"
          >
            <Text className="text-gray-700 font-medium">Cancel</Text>
          </Button>
          <Button
            onPress={handleStart}
            disabled={loading || !title.trim()}
            className="flex-1 bg-[#0279C2]"
          >
            <Text className="font-medium text-white">
              {loading ? "Starting..." : "Start Experiment"}
            </Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StartDetection;
