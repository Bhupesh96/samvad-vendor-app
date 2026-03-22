// app/(dashboard)/assign-field-agent.tsx
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import CustomAlert from "../../components/ui/CustomAlert";
import Header from "../../components/ui/Header";

export default function AssignFieldAgentScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
  });

  // Placeholder states for dropdown selections
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [selectedHoarding, setSelectedHoarding] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);

  const handleAssign = () => {
    setAlertConfig({
      visible: true,
      title: "Coming Soon",
      message:
        "The API to link Field Agents to Campaign Hoardings will be connected here!",
      type: "info",
    });
  };

  // A beautiful mock dropdown component to make the UI look expensive
  const SelectionCard = ({ title, placeholder, value, icon }) => (
    <View style={styles.selectionWrapper}>
      <Text style={styles.inputLabel}>{title}</Text>
      <TouchableOpacity
        style={styles.dropdownBox}
        activeOpacity={0.7}
        onPress={() => {}}
      >
        <View style={styles.dropdownLeft}>
          <View style={styles.iconContainer}>
            <Ionicons name={icon} size={20} color="#64748B" />
          </View>
          <Text style={[styles.dropdownText, !value && styles.placeholderText]}>
            {value || placeholder}
          </Text>
        </View>
        <Ionicons
          name="chevron-down"
          size={20}
          color="#94A3B8"
          style={{ marginRight: 15 }}
        />
      </TouchableOpacity>
    </View>
  );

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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerTextContainer}>
          <Text style={styles.pageTitle}>Task Delegation</Text>
          <Text style={styles.pageSubtitle}>
            Select an active campaign and assign a registered field agent to a
            specific hoarding site.
          </Text>
        </View>

        <View style={styles.formCard}>
          <SelectionCard
            title="1. Select Campaign"
            placeholder="Choose an assigned campaign..."
            value={selectedCampaign}
            icon="megaphone-outline"
          />

          <SelectionCard
            title="2. Select Hoarding Site"
            placeholder="Choose a hoarding location..."
            value={selectedHoarding}
            icon="map-outline"
          />

          <SelectionCard
            title="3. Assign Field Agent"
            placeholder="Choose a field agent..."
            value={selectedAgent}
            icon="person-add-outline"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            isLoading && styles.submitButtonDisabled,
          ]}
          onPress={handleAssign}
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
});
