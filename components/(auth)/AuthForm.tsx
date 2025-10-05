import { supabase } from "@/utils/supabase";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function signInWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) Alert.alert(error.message);
    setLoading(false);
    if (!error) router.replace("/(tabs)");
  }

  async function signUpWithEmail() {
    setLoading(true);
    const {
      data: { session, user },
      error,
    } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (error) {
      Alert.alert(error.message);
      setLoading(false);
      return;
    }

    // Call your API to create user in your database
    if (user) {
      try {
        const response = await fetch("http://localhost:3000/users", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: user.id, // Supabase user ID
            email: user.email,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Failed to create user in database:", errorData);

          // Sign out the user since account setup is incomplete
          await supabase.auth.signOut();

          Alert.alert(
            "Signup Failed",
            "Could not complete account setup. Please contact support or try again later."
          );
          setLoading(false);
          return;
        }
      } catch (apiError) {
        console.error("Error calling user API:", apiError);

        // Sign out the user since account setup is incomplete
        await supabase.auth.signOut();

        Alert.alert(
          "Signup Failed",
          "Could not connect to the server. Please make sure the server is running and try again."
        );
        setLoading(false);
        return;
      }
    }

    if (!session)
      Alert.alert("Please check your inbox for email verification!");
    setLoading(false);
  }

  return (
    <View style={styles.formContainer}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          onChangeText={(text: string) => setEmail(text)}
          value={email}
          placeholder="email@address.com"
          placeholderTextColor="#999"
          autoCapitalize={"none"}
          keyboardType="email-address"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          onChangeText={(text: string) => setPassword(text)}
          value={password}
          secureTextEntry={true}
          placeholder="Enter your password"
          placeholderTextColor="#999"
          autoCapitalize={"none"}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          styles.primaryButton,
          loading && styles.buttonDisabled,
        ]}
        disabled={loading}
        onPress={() => signInWithEmail()}
      >
        <Text style={styles.buttonText}>
          {loading ? "Loading..." : "Sign In"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.button,
          styles.secondaryButton,
          loading && styles.buttonDisabled,
        ]}
        disabled={loading}
        onPress={() => signUpWithEmail()}
      >
        <Text style={styles.secondaryButtonText}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: "#FFF",
    color: "#1A1A1A",
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: "#2E7D32",
    shadowColor: "#2E7D32",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  secondaryButton: {
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderColor: "#2E7D32",
  },
  buttonDisabled: {
    backgroundColor: "#BDBDBD",
    shadowOpacity: 0,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "600",
  },
  secondaryButtonText: {
    color: "#2E7D32",
    fontSize: 17,
    fontWeight: "600",
  },
});
