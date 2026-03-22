// src/components/ui/SideBar.tsx
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    LayoutAnimation,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    UIManager,
    View,
} from "react-native";
import CustomAlert from "./CustomAlert";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SideBar = ({ navigation }) => {
  const router = useRouter();
  const pathname = usePathname();

  const [userName, setUserName] = useState("Loading...");
  const [userDetail, setUserDetail] = useState("");
  const [userRole, setUserRole] = useState("vendor"); // 'vendor' or 'field_agent'

  // Vendor active states
  const isDashboard =
    pathname === "/" ||
    pathname === "/(dashboard)" ||
    pathname === "/(dashboard)/";
  const isCreateAgent = pathname.includes("create-agent");
  const isManageAgents = pathname.includes("manage-agents");
  const [isFieldAgentOpen, setIsFieldAgentOpen] = useState(
    isCreateAgent || isManageAgents,
  );

  const isCampaigns =
    pathname.includes("campaigns") && !pathname.includes("assigned");
  const isAssignedCampaigns = pathname.includes("assigned-campaigns");
  const isAssignFieldAgent = pathname.includes("assign-field-agent");
  const [isCampaignMenuOpen, setIsCampaignMenuOpen] = useState(
    isAssignedCampaigns || isAssignFieldAgent,
  );

  const [logoutAlertVisible, setLogoutAlertVisible] = useState(false);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const role = await AsyncStorage.getItem("userRole");
        setUserRole(role || "vendor");

        if (role === "field_agent") {
          const agentData = await AsyncStorage.getItem("agentInfo");
          if (agentData) {
            const parsed = JSON.parse(agentData);
            setUserName(parsed.name || "Field Agent");
            setUserDetail(parsed.contact || "");
          }
        } else {
          const vendorData = await AsyncStorage.getItem("vendorInfo");
          if (vendorData) {
            const parsed = JSON.parse(vendorData);
            setUserName(parsed.name || "Vendor User");
            setUserDetail(parsed.email || parsed.contact);
          }
        }
      } catch (error) {
        console.error("Failed to load user info");
      }
    };
    fetchUserInfo();
  }, []);

  const handleLogoutPress = () => {
    navigation.closeDrawer();
    setLogoutAlertVisible(true);
  };

  const confirmLogout = async () => {
    setLogoutAlertVisible(false);
    await AsyncStorage.clear();
    router.replace("/LoginScreen");
  };

  const navigateTo = (path) => {
    router.push(path);
    navigation.closeDrawer();
  };

  const toggleFieldAgentMenu = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (!isFieldAgentOpen) setIsCampaignMenuOpen(false);
    setIsFieldAgentOpen(!isFieldAgentOpen);
  };

  const toggleCampaignMenu = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (!isCampaignMenuOpen) setIsFieldAgentOpen(false);
    setIsCampaignMenuOpen(!isCampaignMenuOpen);
  };

  const MenuItem = ({ icon, name, onPress, isActive = false }) => (
    <TouchableOpacity
      style={[styles.menuItem, isActive && styles.activeMainMenuItem]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View
        style={[
          styles.standardIconContainer,
          isActive && styles.activeMainIconContainer,
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={isActive ? "#6366F1" : "#64748B"}
        />
      </View>
      <Text style={[styles.menuText, isActive && styles.activeMainMenuText]}>
        {name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <CustomAlert
        visible={logoutAlertVisible}
        title="Secure Logout"
        message="Are you sure you want to log out of the SAMVAD portal?"
        type="error"
        buttonText="Log Out"
        showCancel={true}
        onCancel={() => setLogoutAlertVisible(false)}
        onClose={confirmLogout}
      />

      <View style={styles.profileSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>
            {userName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.vendorName} numberOfLines={1}>
          {userName}
        </Text>
        <Text style={styles.vendorEmail}>{userDetail}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {userRole === "field_agent"
              ? "Active Field Agent"
              : "Verified Vendor"}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.menuSection}
        showsVerticalScrollIndicator={false}
      >
        {/* 🎯 BOTH ROLES SEE THIS: */}
        <MenuItem
          icon="grid-outline"
          name={userRole === "field_agent" ? "My Pending Tasks" : "Dashboard"}
          onPress={() => navigateTo("/(dashboard)")}
          isActive={isDashboard}
        />

        {/* 🎯 ONLY VENDORS SEE THESE MENUS: */}
        {userRole === "vendor" && (
          <>
            <MenuItem
              icon="document-text-outline"
              name="My Tenders / Campaigns"
              onPress={() => navigateTo("/(dashboard)/campaigns")}
              isActive={isCampaigns}
            />

            {/* FIELD AGENT EXPANDABLE MENU */}
            <View style={styles.expandableContainer}>
              <TouchableOpacity
                style={[
                  styles.expandableHeader,
                  isFieldAgentOpen && styles.expandableHeaderActive,
                ]}
                activeOpacity={0.7}
                onPress={toggleFieldAgentMenu}
              >
                <View
                  style={[
                    styles.mainMenuIconContainer,
                    isFieldAgentOpen && styles.mainMenuIconContainerActive,
                  ]}
                >
                  <Ionicons
                    name="people-outline"
                    size={20}
                    color={isFieldAgentOpen ? "#6366F1" : "#64748B"}
                  />
                </View>
                <View style={styles.expandableTextContent}>
                  <Text
                    style={[
                      styles.expandableTitle,
                      isFieldAgentOpen && styles.activeText,
                    ]}
                  >
                    Field Agent Management
                  </Text>
                  <Text style={styles.expandableSubtitle}>
                    Create and manage Field Agent details
                  </Text>
                </View>
                <Ionicons
                  name={isFieldAgentOpen ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={isFieldAgentOpen ? "#6366F1" : "#94A3B8"}
                />
              </TouchableOpacity>

              {isFieldAgentOpen && (
                <View style={styles.subMenuContainer}>
                  <View style={styles.subMenuTrack} />
                  <TouchableOpacity
                    style={[
                      styles.subMenuItem,
                      isCreateAgent && styles.activeSubMenuItem,
                    ]}
                    onPress={() => navigateTo("/(dashboard)/create-agent")}
                  >
                    <View
                      style={[
                        styles.subMenuDot,
                        isCreateAgent && styles.activeSubMenuDot,
                      ]}
                    />
                    <Text
                      style={[
                        styles.subMenuText,
                        isCreateAgent && styles.activeSubMenuText,
                      ]}
                    >
                      Create Field Agent
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.subMenuItem,
                      isManageAgents && styles.activeSubMenuItem,
                    ]}
                    onPress={() => navigateTo("/(dashboard)/manage-agents")}
                  >
                    <View
                      style={[
                        styles.subMenuDot,
                        isManageAgents && styles.activeSubMenuDot,
                      ]}
                    />
                    <Text
                      style={[
                        styles.subMenuText,
                        isManageAgents && styles.activeSubMenuText,
                      ]}
                    >
                      Manage Field Agents
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* CAMPAIGNS EXPANDABLE MENU */}
            <View style={styles.expandableContainer}>
              <TouchableOpacity
                style={[
                  styles.expandableHeader,
                  isCampaignMenuOpen && styles.expandableHeaderActive,
                ]}
                activeOpacity={0.7}
                onPress={toggleCampaignMenu}
              >
                <View
                  style={[
                    styles.mainMenuIconContainer,
                    isCampaignMenuOpen && styles.mainMenuIconContainerActive,
                  ]}
                >
                  <Ionicons
                    name="megaphone-outline"
                    size={20}
                    color={isCampaignMenuOpen ? "#6366F1" : "#64748B"}
                  />
                </View>
                <View style={styles.expandableTextContent}>
                  <Text
                    style={[
                      styles.expandableTitle,
                      isCampaignMenuOpen && styles.activeText,
                    ]}
                  >
                    View Assigned Campaigns
                  </Text>
                  <Text style={styles.expandableSubtitle}>
                    Manage tenders and assignments
                  </Text>
                </View>
                <Ionicons
                  name={isCampaignMenuOpen ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={isCampaignMenuOpen ? "#6366F1" : "#94A3B8"}
                />
              </TouchableOpacity>

              {isCampaignMenuOpen && (
                <View style={styles.subMenuContainer}>
                  <View style={styles.subMenuTrack} />
                  <TouchableOpacity
                    style={[
                      styles.subMenuItem,
                      isAssignedCampaigns && styles.activeSubMenuItem,
                    ]}
                    onPress={() =>
                      navigateTo("/(dashboard)/assigned-campaigns")
                    }
                  >
                    <View
                      style={[
                        styles.subMenuDot,
                        isAssignedCampaigns && styles.activeSubMenuDot,
                      ]}
                    />
                    <Text
                      style={[
                        styles.subMenuText,
                        isAssignedCampaigns && styles.activeSubMenuText,
                      ]}
                    >
                      Assigned Campaigns
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.subMenuItem,
                      isAssignFieldAgent && styles.activeSubMenuItem,
                    ]}
                    onPress={() =>
                      navigateTo("/(dashboard)/assign-field-agent")
                    }
                  >
                    <View
                      style={[
                        styles.subMenuDot,
                        isAssignFieldAgent && styles.activeSubMenuDot,
                      ]}
                    />
                    <Text
                      style={[
                        styles.subMenuText,
                        isAssignFieldAgent && styles.activeSubMenuText,
                      ]}
                    >
                      Assign To FieldAgent
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </>
        )}

        {/* 🎯 ONLY AGENTS SEE THIS: */}
        {userRole === "field_agent" && (
          <MenuItem
            icon="checkmark-done-circle-outline"
            name="Completed Uploads"
            onPress={() => navigateTo("/(dashboard)/completed-tasks")} // 👈 Updated this line!
          />
        )}
        <MenuItem
          icon="settings-outline"
          name="Profile Settings"
          onPress={() => {
            navigation.closeDrawer();
          }}
        />
      </ScrollView>

      <View style={styles.footerSection}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogoutPress}
          activeOpacity={0.6}
        >
          <MaterialIcons name="logout" size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Secure Logout</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>SAMVAD App v1.0.0</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  profileSection: {
    backgroundColor: "#003366",
    padding: 20,
    paddingTop: 50,
    alignItems: "center",
    borderBottomWidth: 4,
    borderBottomColor: "#D97706",
  },
  avatarCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  avatarText: { fontSize: 30, fontWeight: "bold", color: "#003366" },
  vendorName: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  vendorEmail: { color: "#94A3B8", fontSize: 13, marginBottom: 10 },
  statusBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  menuSection: { flex: 1, paddingTop: 10 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 10,
    borderRadius: 12,
    marginBottom: 2,
  },
  activeMainMenuItem: { backgroundColor: "#EEF2FF" },
  standardIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  activeMainIconContainer: { backgroundColor: "transparent" },
  menuText: { fontSize: 15, color: "#334155", fontWeight: "600" },
  activeMainMenuText: { color: "#6366F1", fontWeight: "700" },
  expandableContainer: { marginTop: 5, marginBottom: 5, overflow: "hidden" },
  expandableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
  },
  expandableHeaderActive: { backgroundColor: "#FAFAFA" },
  mainMenuIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  mainMenuIconContainerActive: {
    backgroundColor: "#EEF2FF",
    borderColor: "#E0E7FF",
  },
  expandableTextContent: { flex: 1, paddingRight: 10 },
  expandableTitle: { fontSize: 15, fontWeight: "700", color: "#1E293B" },
  activeText: { color: "#6366F1" },
  expandableSubtitle: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 3,
    lineHeight: 14,
  },
  subMenuContainer: {
    paddingTop: 5,
    paddingBottom: 15,
    paddingLeft: 70,
    paddingRight: 20,
    position: "relative",
    backgroundColor: "#FAFAFA",
  },
  subMenuTrack: {
    position: "absolute",
    left: 48,
    top: 0,
    bottom: 25,
    width: 2,
    backgroundColor: "#F1F5F9",
    borderRadius: 1,
  },
  subMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 2,
    position: "relative",
  },
  activeSubMenuItem: { backgroundColor: "#EEF2FF" },
  subMenuDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
    marginRight: 12,
  },
  activeSubMenuDot: {
    backgroundColor: "#6366F1",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 2,
  },
  subMenuText: { fontSize: 14, color: "#64748B", fontWeight: "500" },
  activeSubMenuText: { color: "#6366F1", fontWeight: "700" },
  footerSection: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#FAFAFA",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  logoutText: {
    fontSize: 15,
    color: "#EF4444",
    fontWeight: "700",
    marginLeft: 12,
  },
  versionText: {
    fontSize: 11,
    color: "#CBD5E1",
    marginTop: 15,
    textAlign: "center",
    letterSpacing: 1,
  },
});

export default SideBar;
