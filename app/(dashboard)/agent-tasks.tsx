// app/(dashboard)/agent-tasks.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { getAgentTasksAPI } from "../../api/agentService";
import CustomAlert from "../../components/ui/CustomAlert"; // ✅ Imported CustomAlert
import Header from "../../components/ui/Header";

export default function AgentTasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Added State for CustomAlert
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
    showCancel: false,
    onConfirm: () => {},
    onCancel: () => {},
  });

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const agentData = JSON.parse(await AsyncStorage.getItem("agentInfo"));
      if (agentData && agentData.id) {
        const { ok, data } = await getAgentTasksAPI(agentData.id);
        if (ok) setTasks(data.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, []),
  );

  // ✅ Function to trigger the Custom Alert before opening the camera
  const handleCameraClick = (item) => {
    setAlertConfig({
      visible: true,
      title: "Capture Proof",
      message: `Are you at the location to capture photo proof for hoarding ID: ${item.hoarding_id}?`,
      type: "info",
      showCancel: true,
      onConfirm: () => {
        // Close the alert
        setAlertConfig((prev) => ({ ...prev, visible: false }));

        // Navigate to the Camera Screen and pass the task details
        router.push({
          pathname: "/(dashboard)/camera",
          params: {
            assignment_id: item.assignment_id,
            hoarding_id: item.hoarding_id,
          },
        });
      },
      onCancel: () => setAlertConfig((prev) => ({ ...prev, visible: false })),
    });
  };

  const TaskCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>PENDING</Text>
        </View>
        <Text style={styles.hoardingId}>ID: {item.hoarding_id}</Text>
      </View>

      <Text style={styles.campaignName}>{item.campaign_name}</Text>

      <View style={styles.locationBox}>
        <Ionicons name="location" size={16} color="#EF4444" />
        <Text style={styles.locationText}>
          {item.location_address || "Location Not Specified"}
        </Text>
      </View>

      <View style={styles.sizeRow}>
        <Ionicons name="expand-outline" size={16} color="#64748B" />
        <Text style={styles.sizeText}>
          Size: {item.size_h_x_w ? `${item.size_h_x_w} ft` : "N/A"}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.uploadBtn}
        activeOpacity={0.8}
        // ✅ Replaced alert() with handleCameraClick
        onPress={() => handleCameraClick(item)}
      >
        <Ionicons name="camera-outline" size={20} color="#FFF" />
        <Text style={styles.uploadBtnText}>CLICK PHOTO PROOF</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Header title="My Assigned Tasks" />

      {/* ✅ Add CustomAlert to the UI */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        showCancel={alertConfig.showCancel}
        buttonText="Open Camera"
        cancelText="Not Yet"
        onClose={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
      />

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 50 }}
          size="large"
          color="#003366"
        />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.assignment_id.toString()}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => <TaskCard item={item} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="checkmark-done-circle"
                size={60}
                color="#D1FAE5"
              />
              <Text style={styles.emptyText}>
                You have no pending tasks right now!
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  listContainer: { padding: 20, paddingBottom: 100 },
  card: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  badge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 10, fontWeight: "bold", color: "#D97706" },
  hoardingId: { fontSize: 13, fontWeight: "700", color: "#64748B" },
  campaignName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },
  locationBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  locationText: {
    marginLeft: 8,
    fontSize: 13,
    color: "#991B1B",
    fontWeight: "600",
    flex: 1,
  },
  sizeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  sizeText: {
    marginLeft: 8,
    fontSize: 13,
    color: "#475569",
    fontWeight: "600",
  },
  uploadBtn: {
    backgroundColor: "#003366",
    padding: 14,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  uploadBtnText: {
    color: "#FFF",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  emptyContainer: { alignItems: "center", marginTop: 80 },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    color: "#64748B",
    fontWeight: "600",
  },
});
