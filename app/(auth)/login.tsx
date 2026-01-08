import { auth } from "@/src/configurations/firebaseConfig";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert("Success", "Logged in successfully!");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#334155"]}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 48,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo/Title Section */}
          <View className="mb-12">
            <View className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 mb-6 items-center justify-center">
              <Text className="text-white text-3xl font-bold">◆</Text>
            </View>
            <Text
              className="text-white text-4xl font-bold mb-2"
              style={{
                fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
              }}
            >
              Welcome Back
            </Text>
            <Text className="text-slate-400 text-base">
              Sign in to continue your journey
            </Text>
          </View>

          {/* Form Section */}
          <View>
            {/* Email Input */}
            <View className="mb-5">
              <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                Email Address
              </Text>
              <View
                className={`bg-slate-800/50 rounded-2xl border-2 ${
                  focusedInput === "email"
                    ? "border-cyan-500"
                    : "border-slate-700"
                }`}
              >
                <TextInput
                  className="px-5 py-4 text-white text-base"
                  placeholder="your.email@example.com"
                  placeholderTextColor="#64748b"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedInput("email")}
                  onBlur={() => setFocusedInput(null)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>
            </View>

            {/* Password Input */}
            <View className="mb-5">
              <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                Password
              </Text>
              <View
                className={`bg-slate-800/50 rounded-2xl border-2 ${
                  focusedInput === "password"
                    ? "border-cyan-500"
                    : "border-slate-700"
                }`}
              >
                <TextInput
                  className="px-5 py-4 text-white text-base"
                  placeholder="Enter your password"
                  placeholderTextColor="#64748b"
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedInput("password")}
                  onBlur={() => setFocusedInput(null)}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                />
              </View>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity className="self-end mb-4">
              <Text className="text-cyan-400 text-sm font-medium">
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              className="mt-4 bg-cyan-500 rounded-2xl shadow-lg"
              activeOpacity={0.8}
            >
              <Text className="text-white text-lg font-bold text-center py-4">
                {loading ? "Signing In..." : "Sign In"}
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View className="flex-row items-center my-6">
              <View className="flex-1 h-px bg-slate-700" />
              <Text className="text-slate-500 px-4 text-sm">OR</Text>
              <View className="flex-1 h-px bg-slate-700" />
            </View>

            {/* Sign Up Link */}
            <View className="flex-row justify-center items-center">
              <Text className="text-slate-400 text-base">
                Don&apos;t have an account?{" "}
              </Text>
              {/* @ts-ignore */}
              <TouchableOpacity onPress={() => router.push("/signup")}>
                <Text className="text-cyan-400 text-base font-bold">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}
