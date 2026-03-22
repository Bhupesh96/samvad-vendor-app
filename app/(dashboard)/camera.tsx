// app/(dashboard)/camera.tsx
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { uploadProofAPI } from "../../api/agentService";
import CustomAlert from "../../components/ui/CustomAlert";
export default function CameraScreen() {
  const router = useRouter();
  const { assignment_id, hoarding_id } = useLocalSearchParams();

  const [permission, requestPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);

  const cameraRef = useRef(null);

  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ✅ State for CustomAlert
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
    buttonText: "Okay",
    onConfirm: () => {},
  });

  const hideAlert = () =>
    setAlertConfig((prev) => ({ ...prev, visible: false }));

  const triggerAlert = (
    title,
    message,
    type,
    buttonText = "Okay",
    onConfirm = hideAlert,
  ) => {
    setAlertConfig({
      visible: true,
      title,
      message,
      type,
      buttonText,
      onConfirm,
    });
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === "granted");
    })();
  }, []);

  if (!permission || locationPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#003366" />
      </View>
    );
  }

  if (!permission.granted || !locationPermission) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="lock-closed-outline"
          size={60}
          color="#0F172A"
          style={{ marginBottom: 20 }}
        />
        <Text style={styles.permissionTitle}>Access Required</Text>
        <Text style={styles.permissionText}>
          Camera and GPS permissions are required to capture authenticated proof
          of execution.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
          activeOpacity={0.8}
        >
          <Text style={styles.permissionButtonText}>AUTHORIZE ACCESS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ marginTop: 25 }}
          onPress={() => router.back()}
        >
          <Text style={styles.goBackText}>Return to Tasks</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      setIsCapturing(true);
      try {
        const photoData = await cameraRef.current.takePictureAsync({
          quality: 0.7,
          base64: false,
        });

        const locData = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        setPhoto(photoData.uri);
        setLocation({
          latitude: locData.coords.latitude,
          longitude: locData.coords.longitude,
          timestamp: new Date().toLocaleString("en-IN", {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
        });
      } catch (error) {
        console.error("Failed to capture", error);
        triggerAlert(
          "Capture Error",
          "Failed to capture high-resolution photo or secure GPS location.",
          "error",
        );
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const submitProof = async () => {
    setIsSubmitting(true);
    try {
      // Build the data object
      const uploadData = {
        assignment_id: assignment_id,
        latitude: location.latitude,
        longitude: location.longitude,
        timestamp: location.timestamp,
      };

      // Call our real API!
      const { ok, data } = await uploadProofAPI(photo, uploadData);

      if (ok && data.success) {
        triggerAlert(
          "Verification Complete",
          "Proof of execution has been securely uploaded and authenticated.",
          "success",
          "Done",
          () => {
            hideAlert();
            router.back();
          },
        );
      } else {
        triggerAlert(
          "Upload Failed",
          data.message || "Could not save file to server.",
          "error",
        );
      }
    } catch (error) {
      console.error(error);
      triggerAlert(
        "Network Error",
        "Connection interrupted. Could not upload the proof.",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  // --- SUB-COMPONENT: REUSABLE DATA ROW ---
  const GeoDataRow = ({ icon, label, value }) => (
    <View style={styles.geoRow}>
      <Ionicons name={icon} size={14} color="#94A3B8" style={styles.geoIcon} />
      <Text style={styles.geoLabel}>{label}</Text>
      <Text style={styles.geoValue}>{value}</Text>
    </View>
  );

  // ==========================================
  // UI: PHOTO PREVIEW SCREEN
  // ==========================================
  if (photo) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <Image source={{ uri: photo }} style={styles.previewImage} />

        {/* Glassmorphism Geotag Overlay (No Emojis, Premium Look) */}
        <View style={styles.geotagOverlay}>
          <View style={styles.geoHeader}>
            <Ionicons name="shield-checkmark" size={16} color="#10B981" />
            <Text style={styles.geoHeaderText}>VERIFIED CAPTURE</Text>
          </View>
          <View style={styles.geoDivider} />
          <GeoDataRow
            icon="barcode-outline"
            label="ASSET ID"
            value={hoarding_id}
          />
          <GeoDataRow
            icon="location-outline"
            label="LATITUDE"
            value={location?.latitude?.toFixed(6)}
          />
          <GeoDataRow
            icon="navigate-outline"
            label="LONGITUDE"
            value={location?.longitude?.toFixed(6)}
          />
          <GeoDataRow
            icon="time-outline"
            label="TIMESTAMP"
            value={location?.timestamp}
          />
        </View>

        {/* Sleek Action Area */}
        <View style={styles.previewActions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.retakeBtn]}
            onPress={() => setPhoto(null)}
            disabled={isSubmitting}
            activeOpacity={0.7}
          >
            <Ionicons name="close-outline" size={22} color="#FFFFFF" />
            <Text style={styles.retakeBtnText}>DISCARD</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.submitBtn]}
            onPress={submitProof}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.btnContentRow}>
                <Ionicons name="cloud-upload" size={20} color="#0F172A" />
                <Text style={styles.submitBtnText}>SECURE UPLOAD</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <CustomAlert {...alertConfig} onClose={alertConfig.onConfirm} />
      </View>
    );
  }

  // ==========================================
  // UI: LIVE CAMERA FEED
  // ==========================================
  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden />

      <CameraView style={styles.camera} facing="back" ref={cameraRef}>
        <View style={styles.cameraHeader}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerPill}>
            <View style={styles.recordingDot} />
            <Text style={styles.headerPillText}>{hoarding_id}</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.cameraFooter}>
          <TouchableOpacity
            style={styles.captureOuterRing}
            onPress={takePicture}
            disabled={isCapturing}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.captureInnerCircle,
                isCapturing && styles.captureInnerCircleActive,
              ]}
            >
              {isCapturing ? (
                <ActivityIndicator size="small" color="#000" />
              ) : null}
            </View>
          </TouchableOpacity>
        </View>
      </CameraView>

      <CustomAlert {...alertConfig} onClose={alertConfig.onConfirm} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
    backgroundColor: "#FFFFFF",
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 10,
  },
  permissionText: {
    textAlign: "center",
    fontSize: 14,
    color: "#64748B",
    marginBottom: 35,
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: "#0F172A",
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  permissionButtonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: 1,
  },
  goBackText: { color: "#64748B", fontWeight: "600", fontSize: 14 },

  // Live Camera Styles
  camera: { flex: 1 },
  cameraHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    backdropFilter: "blur(10px)",
  },
  headerPill: {
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    marginRight: 8,
  },
  headerPillText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  cameraFooter: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    paddingBottom: 60,
    alignItems: "center",
  },
  captureOuterRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  captureInnerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInnerCircleActive: { transform: [{ scale: 0.85 }] },

  // Preview Styles
  previewImage: { flex: 1, resizeMode: "cover" },
  geotagOverlay: {
    position: "absolute",
    bottom: 120,
    alignSelf: "center",
    width: "90%",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  geoHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  geoHeaderText: {
    color: "#10B981",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    marginLeft: 8,
  },
  geoDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginBottom: 12,
  },
  geoRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  geoIcon: { width: 20 },
  geoLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    width: 90,
  },
  geoValue: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },

  previewActions: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    flexDirection: "row",
    padding: 25,
    backgroundColor: "#0F172A",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
  },
  retakeBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  retakeBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 1,
    marginLeft: 8,
  },
  submitBtn: { backgroundColor: "#FFFFFF" },
  submitBtnText: {
    color: "#0F172A",
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: 1,
    marginLeft: 8,
  },
  btnContentRow: { flexDirection: "row", alignItems: "center" },
});
