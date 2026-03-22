// app/(dashboard)/completed-tasks.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { getCompletedUploadsAPI } from "../../api/agentService";
import Header from "../../components/ui/Header";

// IMPORT ENDPOINTS
import { ENDPOINTS } from "../../api/api";

const getBaseUrl = () => {
  try {
    const url = new URL(ENDPOINTS.VENDOR_LIST);
    return `${url.protocol}//${url.host}`;
  } catch (e) {
    return "http://10.0.2.2:8001";
  }
};

export default function CompletedTasksScreen() {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🌟 NEW STATES FOR FULL SCREEN IMAGE
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchCompletedUploads = async () => {
    try {
      setLoading(true);
      const agentData = JSON.parse(await AsyncStorage.getItem("agentInfo"));
      if (agentData && agentData.id) {
        const { ok, data } = await getCompletedUploadsAPI(agentData.id);
        if (ok) setUploads(data.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCompletedUploads();
    }, []),
  );

  // 🌟 HELPER TO OPEN THE IMAGE VIEWER
  const openImageViewer = (imageUrl) => {
    setSelectedImage(imageUrl);
    setIsViewerVisible(true);
  };

  const renderStatusBadge = (isVerified) => {
    if (isVerified === 1) {
      return (
        <View style={[styles.badge, styles.badgeVerified]}>
          <Ionicons name="checkmark-done" size={14} color="#059669" />
          <Text style={styles.badgeTextVerified}>VERIFIED</Text>
        </View>
      );
    } else if (isVerified === 2) {
      return (
        <View style={[styles.badge, styles.badgeRejected]}>
          <Ionicons name="close-circle" size={14} color="#DC2626" />
          <Text style={styles.badgeTextRejected}>REJECTED</Text>
        </View>
      );
    } else {
      return (
        <View style={[styles.badge, styles.badgePending]}>
          <Ionicons name="time" size={14} color="#D97706" />
          <Text style={styles.badgeTextPending}>PENDING REVIEW</Text>
        </View>
      );
    }
  };

  const UploadCard = ({ item }) => {
    const formattedDate = new Date(item.date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const imageUrl = `${getBaseUrl()}${item.image}`;

    return (
      <View style={styles.card}>
        {/* 🌟 WRAPPED IMAGE IN TOUCHABLE OPACITY 🌟 */}
        <TouchableOpacity
          style={styles.imageContainer}
          activeOpacity={0.8}
          onPress={() => openImageViewer(imageUrl)}
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.thumbnail}
            defaultSource={require("../../assets/images/favicon.png")}
          />
          {/* Subtle zoom icon overlay on thumbnail */}
          <View style={styles.zoomOverlay}>
            <Ionicons name="scan-outline" size={18} color="#FFF" />
          </View>
        </TouchableOpacity>

        <View style={styles.detailsContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.hoardingId}>{item.hoarding_id}</Text>
            {renderStatusBadge(item.is_verified)}
          </View>

          <Text style={styles.campaignName} numberOfLines={2}>
            {item.campaign_name || "Unknown Campaign"}
          </Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color="#64748B" />
            <Text style={styles.infoText}>{formattedDate}</Text>
          </View>

          {item.vendor_remarks ? (
            <View style={styles.remarksBox}>
              <Text style={styles.remarksLabel}>Remark:</Text>
              <Text style={styles.remarksText} numberOfLines={2}>
                {item.vendor_remarks}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Header title="Completed Uploads" />

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 50 }}
          size="large"
          color="#003366"
        />
      ) : (
        <FlatList
          data={uploads}
          keyExtractor={(item) => item.upload_id.toString()}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => <UploadCard item={item} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="images-outline" size={60} color="#E2E8F0" />
              <Text style={styles.emptyText}>No completed uploads yet.</Text>
              <Text style={styles.emptySubText}>
                Tasks you complete will appear here.
              </Text>
            </View>
          }
        />
      )}

      {/* 🌟 THE FULL SCREEN IMAGE MODAL 🌟 */}
      <Modal
        visible={isViewerVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsViewerVisible(false)}
      >
        <View style={styles.modalBackground}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setIsViewerVisible(false)}
          >
            <Ionicons name="close" size={30} color="#FFF" />
          </TouchableOpacity>

          {selectedImage && (
            <Image
              source={{ uri: selectedImage }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  listContainer: { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 16,
    padding: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },

  // Image Thumbnail Styles
  imageContainer: {
    width: 90,
    height: 110,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#F8FAFC",
    marginRight: 15,
    position: "relative",
  },
  thumbnail: { width: "100%", height: "100%", resizeMode: "cover" },
  zoomOverlay: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 12,
    padding: 4,
  },

  detailsContainer: { flex: 1, justifyContent: "center" },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  hoardingId: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.5,
    flex: 1,
  },
  campaignName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 10,
    lineHeight: 20,
  },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  infoText: {
    fontSize: 12,
    color: "#64748B",
    marginLeft: 6,
    fontWeight: "500",
  },
  remarksBox: {
    marginTop: 8,
    backgroundColor: "#FEF2F2",
    padding: 8,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: "#EF4444",
  },
  remarksLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#991B1B",
    textTransform: "uppercase",
  },
  remarksText: { fontSize: 11, color: "#7F1D1D", marginTop: 2 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeVerified: { backgroundColor: "#D1FAE5" },
  badgeTextVerified: {
    color: "#059669",
    fontSize: 9,
    fontWeight: "800",
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  badgePending: { backgroundColor: "#FEF3C7" },
  badgeTextPending: {
    color: "#D97706",
    fontSize: 9,
    fontWeight: "800",
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  badgeRejected: { backgroundColor: "#FEE2E2" },
  badgeTextRejected: {
    color: "#DC2626",
    fontSize: 9,
    fontWeight: "800",
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: {
    marginTop: 15,
    fontSize: 18,
    color: "#0F172A",
    fontWeight: "700",
  },
  emptySubText: {
    marginTop: 8,
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },

  // 🌟 MODAL STYLES
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 25,
  },
  fullScreenImage: { width: "100%", height: "100%" },
});
