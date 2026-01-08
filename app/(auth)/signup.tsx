import { auth } from "@/src/configurations/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Signup() {
  // Personal Information
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState<"Male" | "Female" | null>(null);

  // Password fields
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // UI states
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  const router = useRouter();

  // Mark field as touched
  const handleBlur = (fieldName: string) => {
    setTouched({ ...touched, [fieldName]: true });
    setFocusedInput(null);
  };

  // Validation functions
  const validateName = (name: string): boolean => {
    return /^[A-Za-z\s]+$/.test(name) && name.trim().length > 0;
  };

  const validatePhone = (phone: string): boolean => {
    return /^[0-9]+$/.test(phone) && phone.length >= 10;
  };

  const validateAge = (dob: Date | null): boolean => {
    if (!dob) return false;
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const dayDiff = today.getDate() - dob.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      return age - 1 >= 18;
    }
    return age >= 18;
  };

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    if (!password) return { label: "", color: "" };

    const length = password.length;
    const hasLetters = /[a-zA-Z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (length >= 10 && hasLetters && hasNumbers && hasSymbols) {
      return { label: "Strong", color: "text-green-500" };
    } else if (length >= 8 && hasLetters && hasNumbers) {
      return { label: "Medium", color: "text-yellow-500" };
    } else if (length >= 6) {
      return { label: "Weak", color: "text-red-500" };
    }
    return { label: "Too Short", color: "text-red-500" };
  }, [password]);

  // Error messages
  const getError = (field: string): string | null => {
    if (!touched[field]) return null;

    switch (field) {
      case "firstName":
        if (!firstName) return "First name is required";
        if (!validateName(firstName))
          return "First name must contain letters only";
        return null;
      case "lastName":
        if (!lastName) return "Last name is required";
        if (!validateName(lastName))
          return "Last name must contain letters only";
        return null;
      case "email":
        if (!email) return "Email is required";
        if (!/\S+@\S+\.\S+/.test(email)) return "Invalid email address";
        return null;
      case "phoneNumber":
        if (!phoneNumber) return "Phone number is required";
        if (!validatePhone(phoneNumber))
          return "Phone number must contain numbers only (min 10 digits)";
        return null;
      case "dateOfBirth":
        if (!dateOfBirth) return "Date of birth is required";
        if (!validateAge(dateOfBirth))
          return "You must be at least 18 years old";
        return null;
      case "gender":
        if (!gender) return "Please select a gender";
        return null;
      case "password":
        if (!password) return "Password is required";
        if (password.length < 6)
          return "Password must be at least 6 characters";
        return null;
      case "confirmPassword":
        if (!confirmPassword) return "Please confirm your password";
        if (password !== confirmPassword) return "Passwords do not match";
        return null;
      default:
        return null;
    }
  };

  // Check if form is valid
  const isFormValid = useMemo(() => {
    return (
      firstName &&
      validateName(firstName) &&
      lastName &&
      validateName(lastName) &&
      email &&
      /\S+@\S+\.\S+/.test(email) &&
      phoneNumber &&
      validatePhone(phoneNumber) &&
      dateOfBirth &&
      validateAge(dateOfBirth) &&
      gender &&
      password &&
      password.length >= 6 &&
      confirmPassword &&
      password === confirmPassword
    );
  }, [
    firstName,
    lastName,
    email,
    phoneNumber,
    dateOfBirth,
    gender,
    password,
    confirmPassword,
  ]);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      setDateOfBirth(selectedDate);
      setTouched({ ...touched, dateOfBirth: true });
    }
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return "Select date";
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSignup = async () => {
    // Mark all fields as touched to show errors
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phoneNumber: true,
      dateOfBirth: true,
      gender: true,
      password: true,
      confirmPassword: true,
    });

    if (!isFormValid) {
      Alert.alert(
        "Error",
        "Please fix all validation errors before continuing"
      );
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Update user profile with display name
      await updateProfile(userCredential.user, {
        displayName: `${firstName} ${lastName}`,
      });

      Alert.alert("Success", "Account created successfully!");
    } catch (error: any) {
      let errorMessage = "An error occurred during signup";

      if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak";
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const ErrorText = ({ message }: { message: string | null }) => {
    if (!message) return null;
    return <Text className="text-red-400 text-xs mt-1 ml-1">{message}</Text>;
  };

  return (
    <>
      <SafeAreaView className="flex-1 bg-transparent" edges={["top"]}>
        <LinearGradient
          colors={["#0f172a", "#1e293b", "#334155"]}
          className="flex-1"
        >
          <KeyboardAwareScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              paddingHorizontal: 24,
            }}
            showsVerticalScrollIndicator={false}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={20}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo/Title Section */}
            <View className="mb-8">
              <View className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 mb-6 items-center justify-center">
                <Text className="text-white text-3xl font-bold">◆</Text>
              </View>
              <Text
                className="text-white text-4xl font-bold mb-2"
                style={{
                  fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
                }}
              >
                Create Account
              </Text>
              <Text className="text-slate-400 text-base">
                Sign up to get started
              </Text>
            </View>

            {/* Form Section */}
            <View>
              {/* First Name Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  First Name <Text className="text-red-400">*</Text>
                </Text>
                <View
                  className={`bg-slate-800/50 rounded-2xl border-2 ${
                    focusedInput === "firstName"
                      ? "border-cyan-500"
                      : getError("firstName")
                        ? "border-red-500"
                        : "border-slate-700"
                  }`}
                >
                  <TextInput
                    className="px-5 py-4 text-white text-base"
                    placeholder="John"
                    placeholderTextColor="#64748b"
                    value={firstName}
                    onChangeText={setFirstName}
                    onFocus={() => setFocusedInput("firstName")}
                    onBlur={() => handleBlur("firstName")}
                    autoCapitalize="words"
                    autoComplete="name-given"
                  />
                </View>
                <ErrorText message={getError("firstName")} />
              </View>

              {/* Last Name Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Last Name <Text className="text-red-400">*</Text>
                </Text>
                <View
                  className={`bg-slate-800/50 rounded-2xl border-2 ${
                    focusedInput === "lastName"
                      ? "border-cyan-500"
                      : getError("lastName")
                        ? "border-red-500"
                        : "border-slate-700"
                  }`}
                >
                  <TextInput
                    className="px-5 py-4 text-white text-base"
                    placeholder="Doe"
                    placeholderTextColor="#64748b"
                    value={lastName}
                    onChangeText={setLastName}
                    onFocus={() => setFocusedInput("lastName")}
                    onBlur={() => handleBlur("lastName")}
                    autoCapitalize="words"
                    autoComplete="name-family"
                  />
                </View>
                <ErrorText message={getError("lastName")} />
              </View>

              {/* Email Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Email Address <Text className="text-red-400">*</Text>
                </Text>
                <View
                  className={`bg-slate-800/50 rounded-2xl border-2 ${
                    focusedInput === "email"
                      ? "border-cyan-500"
                      : getError("email")
                        ? "border-red-500"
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
                    onBlur={() => handleBlur("email")}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
                <ErrorText message={getError("email")} />
              </View>

              {/* Phone Number Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Phone Number <Text className="text-red-400">*</Text>
                </Text>
                <View
                  className={`bg-slate-800/50 rounded-2xl border-2 ${
                    focusedInput === "phoneNumber"
                      ? "border-cyan-500"
                      : getError("phoneNumber")
                        ? "border-red-500"
                        : "border-slate-700"
                  }`}
                >
                  <TextInput
                    className="px-5 py-4 text-white text-base"
                    placeholder="1234567890"
                    placeholderTextColor="#64748b"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    onFocus={() => setFocusedInput("phoneNumber")}
                    onBlur={() => handleBlur("phoneNumber")}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                  />
                </View>
                <ErrorText message={getError("phoneNumber")} />
              </View>

              {/* Date of Birth Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Date of Birth <Text className="text-red-400">*</Text>
                </Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(true)}
                  className={`bg-slate-800/50 rounded-2xl border-2 ${
                    getError("dateOfBirth")
                      ? "border-red-500"
                      : "border-slate-700"
                  }`}
                >
                  <View className="px-5 py-4">
                    <Text
                      className={`text-base ${
                        dateOfBirth ? "text-white" : "text-slate-500"
                      }`}
                    >
                      {formatDate(dateOfBirth)}
                    </Text>
                  </View>
                </TouchableOpacity>
                <ErrorText message={getError("dateOfBirth")} />

                {showDatePicker && (
                  <DateTimePicker
                    value={dateOfBirth || new Date()}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                  />
                )}
              </View>

              {/* Gender Selection */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Gender <Text className="text-red-400">*</Text>
                </Text>
                <View className="flex-row gap-4">
                  <TouchableOpacity
                    onPress={() => {
                      setGender("Male");
                      setTouched({ ...touched, gender: true });
                    }}
                    className={`flex-1 rounded-2xl border-2 ${
                      gender === "Male"
                        ? "bg-cyan-500/20 border-cyan-500"
                        : "bg-slate-800/50 border-slate-700"
                    }`}
                  >
                    <View className="px-5 py-4 flex-row items-center">
                      <View
                        className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${
                          gender === "Male"
                            ? "border-cyan-500"
                            : "border-slate-500"
                        }`}
                      >
                        {gender === "Male" && (
                          <View className="w-3 h-3 rounded-full bg-cyan-500" />
                        )}
                      </View>
                      <Text className="text-white text-base">Male</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setGender("Female");
                      setTouched({ ...touched, gender: true });
                    }}
                    className={`flex-1 rounded-2xl border-2 ${
                      gender === "Female"
                        ? "bg-cyan-500/20 border-cyan-500"
                        : "bg-slate-800/50 border-slate-700"
                    }`}
                  >
                    <View className="px-5 py-4 flex-row items-center">
                      <View
                        className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${
                          gender === "Female"
                            ? "border-cyan-500"
                            : "border-slate-500"
                        }`}
                      >
                        {gender === "Female" && (
                          <View className="w-3 h-3 rounded-full bg-cyan-500" />
                        )}
                      </View>
                      <Text className="text-white text-base">Female</Text>
                    </View>
                  </TouchableOpacity>
                </View>
                <ErrorText message={getError("gender")} />
              </View>

              {/* Password Input */}
              <View className="mb-4">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Password <Text className="text-red-400">*</Text>
                </Text>
                <View
                  className={`bg-slate-800/50 rounded-2xl border-2 flex-row items-center ${
                    focusedInput === "password"
                      ? "border-cyan-500"
                      : getError("password")
                        ? "border-red-500"
                        : "border-slate-700"
                  }`}
                >
                  <TextInput
                    className="px-5 py-4 text-white text-base flex-1"
                    placeholder="Create a strong password"
                    placeholderTextColor="#64748b"
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedInput("password")}
                    onBlur={() => handleBlur("password")}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="px-4"
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showPassword ? "eye-outline" : "eye-off-outline"}
                      size={24}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
                <ErrorText message={getError("password")} />

                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <View className="mt-2 ml-1">
                    <Text className="text-slate-400 text-xs">
                      Password Strength:{" "}
                      <Text className={`font-bold ${passwordStrength.color}`}>
                        {passwordStrength.label}
                      </Text>
                    </Text>
                  </View>
                )}
              </View>

              {/* Confirm Password Input */}
              <View className="mb-5">
                <Text className="text-slate-300 text-sm font-medium mb-2 ml-1">
                  Confirm Password <Text className="text-red-400">*</Text>
                </Text>
                <View
                  className={`bg-slate-800/50 rounded-2xl border-2 flex-row items-center ${
                    focusedInput === "confirmPassword"
                      ? "border-cyan-500"
                      : getError("confirmPassword")
                        ? "border-red-500"
                        : "border-slate-700"
                  }`}
                >
                  <TextInput
                    className="px-5 py-4 text-white text-base flex-1"
                    placeholder="Re-enter your password"
                    placeholderTextColor="#64748b"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => setFocusedInput("confirmPassword")}
                    onBlur={() => handleBlur("confirmPassword")}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="px-4"
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-outline" : "eye-off-outline"
                      }
                      size={24}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
                <ErrorText message={getError("confirmPassword")} />
              </View>

              {/* Sign Up Button */}
              <TouchableOpacity
                onPress={handleSignup}
                disabled={loading || !isFormValid}
                className={`mt-4 rounded-2xl shadow-lg ${
                  loading || !isFormValid ? "bg-slate-600" : "bg-cyan-500"
                }`}
                activeOpacity={0.8}
              >
                <View className="py-4 flex-row items-center justify-center">
                  {loading && (
                    <ActivityIndicator
                      color="#ffffff"
                      size="small"
                      style={{ marginRight: 8 }}
                    />
                  )}
                  <Text className="text-white text-lg font-bold text-center">
                    {loading ? "Creating Account..." : "Create Account"}
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Terms and Privacy */}
              <Text className="text-slate-500 text-xs text-center mt-4 px-4">
                By signing up, you agree to our Terms of Service and Privacy
                Policy
              </Text>

              {/* Divider */}
              <View className="flex-row items-center my-6">
                <View className="flex-1 h-px bg-slate-700" />
                <Text className="text-slate-500 px-4 text-sm">OR</Text>
                <View className="flex-1 h-px bg-slate-700" />
              </View>

              {/* Login Link */}
              <View className="flex-row justify-center items-center pb-10">
                <Text className="text-slate-400 text-base">
                  Already have an account?{" "}
                </Text>
                {/* @ts-ignore */}
                <TouchableOpacity
                  onPress={() => router.replace("/(auth)/login")}
                >
                  <Text className="text-cyan-400 text-base font-bold">
                    Sign In
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAwareScrollView>
        </LinearGradient>
      </SafeAreaView>
    </>
  );
}
