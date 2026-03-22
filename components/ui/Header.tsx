// components/ui/Header.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions } from "@react-navigation/native";
import { useNavigation, useRouter } from "expo-router"; // 🌟 Added useRouter
import React, { useEffect, useState } from "react";
import {
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import CustomAlert from "./CustomAlert"; // 🌟 Imported CustomAlert

const STATUSBAR_HEIGHT =
  Platform.OS === "android" ? StatusBar.currentHeight : 50;

const Header = ({ title }) => {
  const navigation = useNavigation();
  const router = useRouter(); // 🌟 For redirecting after logout

  const [userInitial, setUserInitial] = useState("U"); // 'U' for User as fallback
  const [logoutAlertVisible, setLogoutAlertVisible] = useState(false); // 🌟 State for Logout Alert

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // 1. Check who is logged in
        const role = await AsyncStorage.getItem("userRole");
        let dataString = null;

        // 2. Fetch the correct local storage data based on role
        if (role === "field_agent") {
          dataString = await AsyncStorage.getItem("agentInfo");
        } else {
          dataString = await AsyncStorage.getItem("vendorInfo");
        }

        // 3. Set the initial dynamically
        if (dataString) {
          const parsedData = JSON.parse(dataString);
          if (parsedData.name) {
            setUserInitial(parsedData.name.charAt(0).toUpperCase());
          }
        }
      } catch (error) {
        console.error("Failed to load user for header", error);
      }
    };
    fetchUser();
  }, []);

  // 🌟 THE LOGOUT FUNCTION
  const confirmLogout = async () => {
    setLogoutAlertVisible(false);
    await AsyncStorage.clear(); // Wipe all data
    router.replace("/LoginScreen"); // Send back to login
  };

  return (
    <View
      style={[
        styles.headerContainer,
        { paddingTop: STATUSBAR_HEIGHT, height: STATUSBAR_HEIGHT + 70 },
      ]}
    >
      {/* 🌟 Add the CustomAlert for Logout */}
      <CustomAlert
        visible={logoutAlertVisible}
        title="Secure Logout"
        message="Are you sure you want to log out of the SAMVAD portal?"
        type="error"
        buttonText="Log Out"
        showCancel={true}
        cancelText="Stay Logged In"
        onCancel={() => setLogoutAlertVisible(false)}
        onClose={confirmLogout}
      />

      {/* Left Section (flex: 1) forces center section to the middle */}
      <View style={styles.sideSection}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
          activeOpacity={0.7}
        >
          <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Center Section */}
      <View style={styles.centerSection}>
        <Text style={styles.headerTitle}>{title}</Text>
        <Text style={styles.headerSubtitle}>SAMVAD PORTAL</Text>
      </View>

      {/* Right Section (flex: 1) balances the left side */}
      <View style={[styles.sideSection, styles.rightAlign]}>
        {/* 🌟 Made the avatar clickable to trigger logout */}
        <TouchableOpacity
          style={styles.avatarCircle}
          activeOpacity={0.7}
          onPress={() => setLogoutAlertVisible(true)}
        >
          <Text style={styles.avatarText}>{userInitial}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: "#003366",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 3,
    borderBottomColor: "#D97706",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  sideSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  rightAlign: {
    justifyContent: "flex-end",
  },
  centerSection: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: "#D97706",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 2,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#D97706",
  },
  avatarText: {
    color: "#003366",
    fontSize: 15,
    fontWeight: "bold",
  },
});

export default Header;
