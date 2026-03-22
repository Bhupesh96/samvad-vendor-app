import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ✅ Import both login APIs
import { loginAgentAPI, loginVendorAPI } from "../api/authService";
import CustomAlert from "../components/ui/CustomAlert";

const LoginScreen = () => {
  const router = useRouter();

  const [isChecking, setIsChecking] = useState(true);

  // ✅ NEW: Replaced loginMethod with userRole
  const [userRole, setUserRole] = useState("vendor"); // "vendor" or "agent"

  const [language, setLanguage] = useState("EN");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
    onConfirm: null,
  });

  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        if (token) {
          router.replace("/(dashboard)");
        } else {
          setIsChecking(false);
        }
      } catch (error) {
        setIsChecking(false);
      }
    };
    checkExistingSession();
  }, []);

  const triggerAlert = (title, message, type = "info", onConfirm = null) => {
    setAlertConfig({ visible: true, title, message, type, onConfirm });
  };

  const closeAlert = () => {
    const { onConfirm } = alertConfig;
    setAlertConfig({ ...alertConfig, visible: false });
    if (onConfirm) {
      onConfirm();
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "EN" ? "HI" : "EN");
  };

  const handleLogin = async () => {
    if (!contact || !password) {
      triggerAlert(
        "Validation Error",
        "Please enter both Contact Number and Password.",
        "warning",
      );
      return;
    }

    setIsLoading(true);

    try {
      let ok, data;

      // ✅ Check which role the user selected and call the correct API
      if (userRole === "vendor") {
        ({ ok, data } = await loginVendorAPI(contact, password));
      } else {
        ({ ok, data } = await loginAgentAPI(contact, password));
      }

      if (ok && data.success) {
        // Save the token
        await AsyncStorage.setItem("userToken", data.token);

        // Save the specific user info based on role
        if (userRole === "vendor") {
          await AsyncStorage.setItem("vendorInfo", JSON.stringify(data.vendor));
          await AsyncStorage.setItem("userRole", "vendor");
        } else {
          await AsyncStorage.setItem("agentInfo", JSON.stringify(data.agent));
          await AsyncStorage.setItem("userRole", "field_agent");
        }

        triggerAlert("Welcome", data.message, "success", () => {
          // Eventually, you might route agents to a different dashboard folder!
          router.replace("/(dashboard)");
        });
      } else {
        triggerAlert(
          "Login Failed",
          data.message || "Invalid credentials.",
          "error",
        );
      }
    } catch (error) {
      triggerAlert(
        "Network Error",
        "Unable to connect to the server. Please check your internet connection.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isChecking) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#003366" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <StatusBar
        style="dark"
        backgroundColor="transparent"
        translucent={true}
      />

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={closeAlert}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Bar - Language Toggle */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={toggleLanguage} style={styles.langButton}>
            <Text style={styles.langText}>
              {language === "EN" ? "A/अ" : "अ/A"}
            </Text>
            <Text style={styles.langLabel}>
              {language === "EN" ? " English" : " हिंदी"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.logoPlaceholder}>
            <Text style={styles.logoText}>सत्यमेव जयते</Text>
          </View>
          <Text style={styles.title}>
            {language === "EN" ? "SAMVAD" : "संवाद"}
          </Text>
          <Text style={styles.subtitle}>
            {language === "EN"
              ? "Gov-Vendor Procurement Portal"
              : "सरकारी विक्रेता खरीद पोर्टल"}
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.formCard}>
          {/* ✅ Role Toggle Tabs */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, userRole === "vendor" && styles.activeTab]}
              onPress={() => setUserRole("vendor")}
            >
              <Text
                style={[
                  styles.tabText,
                  userRole === "vendor" && styles.activeTabText,
                ]}
              >
                Vendor
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, userRole === "agent" && styles.activeTab]}
              onPress={() => setUserRole("agent")}
            >
              <Text
                style={[
                  styles.tabText,
                  userRole === "agent" && styles.activeTabText,
                ]}
              >
                Field Agent
              </Text>
            </TouchableOpacity>
          </View>

          {/* ✅ Inputs (No more OTP logic) */}
          <Text style={styles.label}>Registered Contact Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Contact Number"
            value={contact}
            onChangeText={setContact}
            keyboardType="phone-pad"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {/* Action Button */}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>SECURE LOGIN</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Section */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Need assistance? </Text>
          <TouchableOpacity>
            <Text style={styles.helpText}>Contact Support Desk</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.govNote}>
          Digital India | Ministry of Procurement
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F4F8" },
  scrollContainer: { flexGrow: 1, padding: 20, paddingTop: 50 },
  topBar: { alignItems: "flex-end", marginBottom: 20 },
  langButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  langText: { fontWeight: "bold", color: "#003366" },
  langLabel: { fontSize: 12, color: "#333" },
  headerSection: { alignItems: "center", marginBottom: 30 },
  logoPlaceholder: {
    width: 70,
    height: 70,
    backgroundColor: "#003366",
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "#D97706",
  },
  logoText: { color: "#FFF", fontSize: 9, fontWeight: "bold" },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1E293B",
    letterSpacing: 1,
  },
  subtitle: { fontSize: 14, color: "#475569", marginTop: 4 },
  formCard: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 10,
    borderTopWidth: 4,
    borderTopColor: "#003366",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: 20,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    padding: 4,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 6 },
  activeTab: {
    backgroundColor: "#FFF",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  tabText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
  activeTabText: { color: "#003366" },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#F8FAFC",
    color: "#0F172A",
  },
  loginButton: {
    backgroundColor: "#003366",
    padding: 16,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 10,
  },
  loginButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 25 },
  footerText: { color: "#64748B", fontSize: 13 },
  helpText: {
    color: "#003366",
    fontWeight: "bold",
    fontSize: 13,
    textDecorationLine: "underline",
  },
  govNote: {
    textAlign: "center",
    marginTop: 35,
    fontSize: 11,
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});

export default LoginScreen;
