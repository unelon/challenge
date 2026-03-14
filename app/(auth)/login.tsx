import { useAuth } from "@/lib/auth-context";
import { router } from "expo-router";
import { ArrowRight, Eye, EyeOff, Leaf, Lock, Mail } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const C = {
  bg: "#071c0b",
  inputBg: "#0d2a10",
  inputBorder: "#1a3d1e",
  green: "#22c55e",
  greenDark: "#15803d",
  greenIcon: "#4ade80",
  white: "#ffffff",
  gray: "#9ca3af",
  grayDark: "#6b7280",
  divider: "#1a3d1e",
  ssoBtn: "#0d2a10",
  ssoBtnBorder: "#1a3d1e",
};

export default function LoginScreen() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (err: any) {
      Alert.alert("Login Failed", err.message ?? "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoWrap}>
          <View style={styles.logoBox}>
            <Leaf size={32} color={C.greenIcon} fill={C.greenIcon} />
          </View>
        </View>

        {/* Hero text */}
        <Text style={styles.heroTitle}>Welcome Back</Text>
        <Text style={styles.heroSubtitle}>
          Sign in to continue your journey{"\n"}of growth and daily recovery.
        </Text>

        {/* Form */}
        <View style={styles.form}>
          {/* Email */}
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputRow}>
            <Mail size={18} color={C.grayDark} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="example@email.com"
              placeholderTextColor={C.grayDark}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password */}
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Lock size={18} color={C.grayDark} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor={C.grayDark}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeBtn}
            >
              {showPassword ? (
                <Eye size={18} color={C.grayDark} />
              ) : (
                <EyeOff size={18} color={C.grayDark} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign In Button */}
        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Text style={styles.primaryBtnText}>Sign In</Text>
              <ArrowRight size={20} color="#000" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* SSO Google (static) */}
        <TouchableOpacity style={styles.ssoBtn} activeOpacity={0.8}>
          <Text style={styles.ssoGoogleG}>G</Text>
        </TouchableOpacity>

        {/* Sign up link */}
        <View style={styles.signupRow}>
          <Text style={styles.signupText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/signup")}>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Terms */}
        <Text style={styles.terms}>
          By signing in, you agree to our{" "}
          <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
          <Text style={styles.termsLink}>Privacy Policy</Text>.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 90,
    paddingBottom: 40,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 56,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: C.divider,
    marginBottom: 32,
  },
  headerTitle: {
    color: C.white,
    fontSize: 18,
    fontWeight: "700",
  },
  headerRight: {
    width: 60,
  },

  // Logo
  logoWrap: {
    alignItems: "center",
    marginBottom: 20,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: C.greenDark,
    alignItems: "center",
    justifyContent: "center",
  },

  // Hero
  heroTitle: {
    color: C.white,
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },
  heroSubtitle: {
    color: C.gray,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },

  // Form
  form: {
    gap: 4,
    marginBottom: 24,
  },
  label: {
    color: C.white,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.inputBorder,
    paddingHorizontal: 14,
    height: 54,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: C.white,
    fontSize: 15,
    height: "100%",
  },
  eyeBtn: {
    padding: 4,
  },

  // Primary Button
  primaryBtn: {
    backgroundColor: C.green,
    borderRadius: 14,
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: "#000",
    fontSize: 17,
    fontWeight: "700",
  },

  // Divider
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.divider,
  },
  dividerText: {
    color: C.grayDark,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
  },

  // SSO
  ssoBtn: {
    height: 56,
    backgroundColor: C.ssoBtn,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.ssoBtnBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  ssoGoogleG: {
    fontSize: 22,
    fontWeight: "700",
    color: C.white,
  },

  // Signup link
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  signupText: {
    color: C.gray,
    fontSize: 14,
  },
  signupLink: {
    color: C.green,
    fontSize: 14,
    fontWeight: "700",
  },

  // Terms
  terms: {
    color: C.grayDark,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  termsLink: {
    color: C.gray,
    textDecorationLine: "underline",
  },
});
