// app/(dashboard)/assign-field-agent.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import CustomAlert from "../../components/ui/CustomAlert";
import Header from "../../components/ui/Header";

// ✅ Using the new Pending APIs!
import { getVendorAgentsAPI } from "../../api/agentService";
import {
  assignAgentToHoardingAPI,
  getPendingCampaignsAPI,
  getPendingHoardingsAPI,
} from "../../api/campaignService";

export default function AssignFieldAgentScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
  });

  const [campaignsList, setCampaignsList] = useState([]);
  const [hoardingsList, setHoardingsList] = useState([]);
  const [agentsList, setAgentsList] = useState([]);

  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [selectedHoarding, setSelectedHoarding] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: "",
    data: [],
    type: "",
  });

  // Function to load/reload fresh data
  const fetchInitialData = async () => {
    try {
      const vendorData = JSON.parse(await AsyncStorage.getItem("vendorInfo"));

      // ✅ Fetch ONLY campaigns that have unassigned hoardings
      const [campaignsRes, agentsRes] = await Promise.all([
        getPendingCampaignsAPI(vendorData.id),
        getVendorAgentsAPI(vendorData.id),
      ]);

      if (campaignsRes.ok) setCampaignsList(campaignsRes.data.data || []);

      if (agentsRes.ok) {
        const activeAgents = (agentsRes.data.data || []).filter(
          (a) => a.status === 1,
        );
        setAgentsList(activeAgents);
      }
    } catch (error) {
      console.error("Error fetching initial data", error);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchHoardings = async () => {
      if (!selectedCampaign) return;
      setSelectedHoarding(null);

      try {
        const vendorData = JSON.parse(await AsyncStorage.getItem("vendorInfo"));
        // ✅ Fetch ONLY unassigned hoardings for this specific campaign
        const res = await getPendingHoardingsAPI(
          selectedCampaign.id,
          vendorData.id,
        );
        if (res.ok) setHoardingsList(res.data.data || []);
      } catch (error) {
        console.error("Error fetching hoardings", error);
      }
    };
    fetchHoardings();
  }, [selectedCampaign]);

  const handleAssign = async () => {
    if (!selectedCampaign || !selectedHoarding || !selectedAgent) {
      setAlertConfig({
        visible: true,
        title: "Missing Fields",
        message: "Please select all three options.",
        type: "warning",
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await assignAgentToHoardingAPI(
        selectedCampaign.id,
        selectedHoarding.hoarding_id,
        selectedAgent.id,
      );
      if (res.ok) {
        setAlertConfig({
          visible: true,
          title: "Success!",
          message: "Field Agent assigned successfully.",
          type: "success",
        });

        // Reset Selections
        setSelectedCampaign(null);
        setSelectedHoarding(null);
        setSelectedAgent(null);
        setHoardingsList([]);

        // ✅ Refresh the lists so the assigned items disappear!
        fetchInitialData();
      } else {
        setAlertConfig({
          visible: true,
          title: "Failed",
          message: res.data?.message || "Could not assign agent.",
          type: "error",
        });
      }
    } catch (e) {
      setAlertConfig({
        visible: true,
        title: "Network Error",
        message: "Failed to reach server.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openSelectionModal = (title, data, type) => {
    setModalConfig({ title, data, type });
    setModalVisible(true);
  };

  const handleSelectOption = (item) => {
    if (modalConfig.type === "campaign") setSelectedCampaign(item);
    if (modalConfig.type === "hoarding") setSelectedHoarding(item);
    if (modalConfig.type === "agent") setSelectedAgent(item);
    setModalVisible(false);
  };

  const SelectionCard = ({
    title,
    placeholder,
    value,
    icon,
    onPress,
    disabled = false,
  }) => (
    <View style={styles.selectionWrapper}>
      <Text style={styles.inputLabel}>{title}</Text>
      <TouchableOpacity
        style={[styles.dropdownBox, disabled && styles.dropdownDisabled]}
        activeOpacity={0.7}
        onPress={onPress}
        disabled={disabled}
      >
        <View style={styles.dropdownLeft}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={icon}
              size={20}
              color={disabled ? "#CBD5E1" : "#64748B"}
            />
          </View>
          <Text
            style={[styles.dropdownText, !value && styles.placeholderText]}
            numberOfLines={1}
          >
            {value || placeholder}
          </Text>
        </View>
        <Ionicons
          name="chevron-down"
          size={20}
          color={disabled ? "#CBD5E1" : "#94A3B8"}
          style={{ marginRight: 15 }}
        />
      </TouchableOpacity>
    </View>
  );

  if (isFetching) {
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
    <View style={styles.container}>
      <StatusBar style="light" />
      <Header title="Assign Field Agent" />

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
      />

      <Modal visible={modalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalConfig.title}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={modalConfig.data}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => {
                let displayText = "";
                let subText = "";
                if (modalConfig.type === "campaign")
                  displayText = item.campaign_name;
                if (modalConfig.type === "agent") displayText = item.name;
                if (modalConfig.type === "hoarding") {
                  displayText = `ID: ${item.hoarding_id}`;
                  subText = item.location_address || "Location not available";
                }

                return (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => handleSelectOption(item)}
                  >
                    <Text style={styles.modalItemText}>{displayText}</Text>
                    {subText ? (
                      <Text style={styles.modalSubText}>{subText}</Text>
                    ) : null}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  No pending assignments available.
                </Text>
              }
            />
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerTextContainer}>
          <Text style={styles.pageTitle}>Task Delegation</Text>
          <Text style={styles.pageSubtitle}>
            Select an active campaign and assign a registered field agent to a
            specific pending hoarding site.
          </Text>
        </View>

        <View style={styles.formCard}>
          <SelectionCard
            title="1. Select Pending Campaign"
            placeholder={
              campaignsList.length === 0
                ? "All campaigns fully assigned!"
                : "Choose an assigned campaign..."
            }
            value={selectedCampaign?.campaign_name}
            icon="megaphone-outline"
            disabled={campaignsList.length === 0}
            onPress={() =>
              openSelectionModal("Select Campaign", campaignsList, "campaign")
            }
          />

          <SelectionCard
            title="2. Select Pending Hoarding Site"
            placeholder={
              selectedCampaign
                ? "Choose a hoarding location..."
                : "Select a campaign first"
            }
            value={
              selectedHoarding ? `ID: ${selectedHoarding.hoarding_id}` : null
            }
            icon="map-outline"
            disabled={!selectedCampaign || hoardingsList.length === 0}
            onPress={() =>
              openSelectionModal("Select Hoarding", hoardingsList, "hoarding")
            }
          />

          <SelectionCard
            title="3. Assign Field Agent"
            placeholder="Choose a field agent..."
            value={selectedAgent?.name}
            icon="person-add-outline"
            disabled={agentsList.length === 0}
            onPress={() =>
              openSelectionModal("Select Field Agent", agentsList, "agent")
            }
          />
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            isLoading && styles.submitButtonDisabled,
          ]}
          onPress={handleAssign}
          disabled={isLoading || campaignsList.length === 0}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitButtonText}>ASSIGN TO HOARDING</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scrollContent: { padding: 20 },
  headerTextContainer: { marginBottom: 25, marginTop: 10 },
  pageTitle: { fontSize: 22, fontWeight: "800", color: "#0F172A" },
  pageSubtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 5,
    lineHeight: 20,
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    marginBottom: 20,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
  },
  selectionWrapper: { marginBottom: 20 },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
    marginLeft: 4,
  },
  dropdownBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    height: 52,
  },
  dropdownDisabled: { backgroundColor: "#F1F5F9", opacity: 0.7 },
  dropdownLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  iconContainer: {
    width: 50,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E2E8F0",
    height: "100%",
  },
  dropdownText: {
    paddingHorizontal: 15,
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "500",
    flex: 1,
  },
  placeholderText: { color: "#94A3B8" },

  submitButton: {
    backgroundColor: "#003366",
    padding: 16,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonDisabled: { backgroundColor: "#94A3B8" },
  submitButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  modalItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#F1F5F9",
  },
  modalItemText: { fontSize: 16, fontWeight: "600", color: "#1E293B" },
  modalSubText: { fontSize: 12, color: "#64748B", marginTop: 4 },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    color: "#94A3B8",
    fontSize: 15,
  },
});
