// app/(dashboard)/assigned-campaigns.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"; // <-- Added Alert and Linking
import { getAssignedCampaignsAPI } from "../../api/campaignService";
import Header from "../../components/ui/Header";

// 🛑 IMPORTANT: Update this to match your computer's local IP address and Node port!
// Make sure it DOES NOT end with a slash (/)
const BASE_URL = "http://192.168.29.39:8001";

// Helper to safely parse stringified arrays
const safeParseArray = (jsonString) => {
  if (!jsonString) return [];
  try {
    const parsed = JSON.parse(jsonString);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
};

// Helper to extract just the file name
const extractFileName = (path) => {
  if (!path) return "";
  return path.split(/[/\\]/).pop();
};

export default function AssignedCampaignsScreen() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = async () => {
    try {
      const vendorDataString = await AsyncStorage.getItem("vendorInfo");
      if (vendorDataString) {
        const vendorData = JSON.parse(vendorDataString);
        const { ok, data } = await getAssignedCampaignsAPI(vendorData.id);
        if (ok) setCampaigns(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCampaigns();
    }, []),
  );

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const d = new Date(dateString);
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getFullYear()}`;
  };

  // 🌟 NEW: Function to open the file URL
  const handleOpenFile = async (paths, type) => {
    if (!paths || paths.length === 0) return;

    // Note: If there are multiple images, this currently opens the FIRST one.
    // You can build a gallery modal later if you want to show all of them!
    const filePath = paths[0];

    // Ensure forward slashes
    const cleanPath = filePath.replace(/\\/g, "/");
    const fullUrl = `${BASE_URL}/${cleanPath}`;

    try {
      const supported = await Linking.canOpenURL(fullUrl);
      if (supported) {
        await Linking.openURL(fullUrl);
      } else {
        Alert.alert(
          "Unsupported Format",
          `Cannot open this ${type} URL on this device.`,
        );
      }
    } catch (error) {
      Alert.alert("Error", `Could not open the ${type}. Please try again.`);
    }
  };

  const CampaignCard = ({ item, index }) => {
    const imagesArr = safeParseArray(item.images);
    const pdfsArr = safeParseArray(item.pdf);
    const workordersArr = safeParseArray(item.workorder);

    const hasImages = imagesArr.length > 0;
    const hasPdf = pdfsArr.length > 0;
    const hasWorkorder = workordersArr.length > 0;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>#{index + 1}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              item.status.toLowerCase() === "active"
                ? styles.statusActive
                : styles.statusDraft,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.status.toLowerCase() === "active"
                  ? styles.statusTextActive
                  : styles.statusTextDraft,
              ]}
            >
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.campaignName}>{item.campaign_name}</Text>

        <View style={styles.dateGrid}>
          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>START DATE</Text>
            <Text style={styles.dateValue}>{formatDate(item.start_date)}</Text>
          </View>
          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>END DATE</Text>
            <Text style={styles.dateValue}>{formatDate(item.end_date)}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.assetRow}>
          {/* 🌟 FIX: Wrapped in TouchableOpacity */}
          <TouchableOpacity
            style={styles.assetItem}
            activeOpacity={hasImages ? 0.6 : 1}
            onPress={() => hasImages && handleOpenFile(imagesArr, "Image")}
          >
            <Ionicons
              name="image-outline"
              size={16}
              color={hasImages ? "#6366F1" : "#94A3B8"}
            />
            <Text
              style={[styles.assetText, !hasImages && styles.assetTextInactive]}
            >
              {hasImages ? `${imagesArr.length} Image(s)` : "No Image"}
            </Text>
          </TouchableOpacity>

          {/* 🌟 FIX: Wrapped in TouchableOpacity */}
          <TouchableOpacity
            style={styles.assetItem}
            activeOpacity={hasPdf ? 0.6 : 1}
            onPress={() => hasPdf && handleOpenFile(pdfsArr, "PDF")}
          >
            <Ionicons
              name="document-text-outline"
              size={16}
              color={hasPdf ? "#EF4444" : "#94A3B8"}
            />
            <Text
              style={[styles.assetText, !hasPdf && styles.assetTextInactive]}
            >
              {hasPdf ? `${pdfsArr.length} PDF(s)` : "No PDF"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.workorderBox}>
          <Text style={styles.workorderLabel}>WORKORDER DOCUMENT</Text>
          {hasWorkorder ? (
            /* 🌟 FIX: Wrapped in TouchableOpacity */
            <TouchableOpacity
              style={styles.workorderFileRow}
              activeOpacity={0.6}
              onPress={() => handleOpenFile(workordersArr, "Workorder")}
            >
              <Ionicons name="document-attach" size={16} color="#6366F1" />
              <Text
                style={styles.workorderValue}
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {extractFileName(workordersArr[0])}
              </Text>
              <Ionicons
                name="download-outline"
                size={16}
                color="#64748B"
                style={{ marginLeft: "auto" }}
              />
            </TouchableOpacity>
          ) : (
            <Text style={[styles.workorderValue, { color: "#94A3B8" }]}>
              Not Generated
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() =>
            router.push({
              pathname: "/(dashboard)/hoarding-details",
              params: { campaignId: item.id, campaignName: item.campaign_name },
            })
          }
        >
          <Text style={styles.actionBtnText}>VIEW HOARDING DETAILS</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Header title="Assigned Campaigns" />
      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 50 }}
          size="large"
          color="#003366"
        />
      ) : (
        <FlatList
          data={campaigns}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          renderItem={({ item, index }) => (
            <CampaignCard item={item} index={index} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  card: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  badge: {
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: "#94A3B8" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusActive: { backgroundColor: "#D1FAE5" },
  statusDraft: { backgroundColor: "#FEF3C7" },
  statusText: { fontSize: 10, fontWeight: "bold" },
  statusTextActive: { color: "#059669" },
  statusTextDraft: { color: "#D97706" },
  campaignName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 15,
  },
  dateGrid: { flexDirection: "row", gap: 10, marginBottom: 15 },
  dateBox: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  dateLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "bold",
    marginBottom: 4,
  },
  dateValue: { fontSize: 14, color: "#1E293B", fontWeight: "700" },
  divider: { height: 1, backgroundColor: "#F1F5F9", marginBottom: 15 },
  assetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
    paddingHorizontal: 5,
  },

  assetItem: { flexDirection: "row", alignItems: "center", paddingVertical: 4 }, // Added padding for better touch area
  assetText: {
    fontSize: 13,
    color: "#6366F1",
    marginLeft: 6,
    fontWeight: "700",
    textDecorationLine: "underline",
  }, // Underlined to look clickable
  assetTextInactive: {
    color: "#94A3B8",
    fontWeight: "500",
    textDecorationLine: "none",
  },

  workorderBox: {
    backgroundColor: "#EEF2FF",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: "#6366F1",
  },
  workorderLabel: {
    fontSize: 10,
    color: "#6366F1",
    fontWeight: "bold",
    marginBottom: 6,
  },
  workorderFileRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E0E7FF",
  }, // Made it look like a downloadable file box
  workorderValue: {
    fontSize: 13,
    color: "#4F46E5",
    fontWeight: "700",
    marginLeft: 8,
    flex: 1,
    textDecorationLine: "underline",
  },

  actionBtn: {
    backgroundColor: "#003366",
    padding: 14,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  actionBtnText: {
    color: "#FFF",
    fontWeight: "bold",
    marginRight: 8,
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
