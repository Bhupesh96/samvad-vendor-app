// src/api/agentService.js
import { ENDPOINTS } from "./api";

export const createFieldAgentAPI = async (
  vendor_id,
  name,
  contact,
  password,
) => {
  try {
    console.log("Fetching to:", ENDPOINTS.CREATE_AGENT);

    const response = await fetch(ENDPOINTS.CREATE_AGENT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        vendor_id: vendor_id,
        name: name,
        contact: contact,
        password: password,
      }),
    });

    // Parse the JSON data from the backend
    const data = await response.json();

    // Return both the ok status and the data to the UI
    return {
      ok: response.ok,
      data: data,
    };
  } catch (error) {
    console.error("AgentService Error:", error);
    throw error; // Throw the error so the UI catch block can handle it
  }
};
export const getVendorAgentsAPI = async (vendor_id) => {
  try {
    const response = await fetch(`${ENDPOINTS.VENDOR_LIST}agents/${vendor_id}`);
    const data = await response.json();
    return { ok: response.ok, data };
  } catch (error) {
    throw error;
  }
};

export const updateAgentAPI = async (agent_id, updateData) => {
  try {
    const response = await fetch(
      `${ENDPOINTS.VENDOR_LIST}update-agent/${agent_id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      },
    );
    const data = await response.json();
    return { ok: response.ok, data };
  } catch (error) {
    throw error;
  }
};
const getSafeBaseUrl = (url) => (url.endsWith("/") ? url : `${url}/`);
export const getAgentTasksAPI = async (fieldagent_id) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.VENDOR_LIST); // Assuming route is in vendor.js
    const response = await fetch(`${baseUrl}agent-tasks/${fieldagent_id}`);

    // Crash prevention check
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      return { ok: response.ok, data };
    } catch (e) {
      console.error("❌ HTML Error:", text);
      return {
        ok: false,
        data: { message: "Server route not found or crashed." },
      };
    }
  } catch (error) {
    throw error;
  }
};
// ==========================================
// UPLOAD SECURE PROOF
// ==========================================
export const uploadProofAPI = async (photoUri, uploadData) => {
  try {
    const formData = new FormData();

    // 1. Append the physical image file
    const filename = photoUri.split("/").pop() || `proof_${Date.now()}.jpg`;

    // React Native requires this specific object structure for files
    formData.append("photo", {
      uri: photoUri,
      name: filename,
      type: "image/jpeg",
    });

    // 2. Append the text data (IDs, GPS)
    formData.append("assignment_id", uploadData.assignment_id);
    formData.append("latitude", uploadData.latitude);
    formData.append("longitude", uploadData.longitude);
    formData.append("captured_at", uploadData.timestamp);

    const baseUrl = getSafeBaseUrl(ENDPOINTS.VENDOR_LIST);

    // NOTE: Do NOT set Content-Type header. Fetch sets it automatically for FormData!
    const response = await fetch(`${baseUrl}upload-proof`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    return { ok: response.ok, data };
  } catch (error) {
    throw error;
  }
};
// ==========================================
// GET COMPLETED UPLOADS FOR AGENT
// ==========================================
export const getCompletedUploadsAPI = async (fieldagent_id) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.VENDOR_LIST);
    const response = await fetch(
      `${baseUrl}agent-completed-tasks/${fieldagent_id}`,
    );

    const text = await response.text();
    try {
      const data = JSON.parse(text);
      return { ok: response.ok, data };
    } catch (e) {
      console.error("❌ HTML Error:", text);
      return { ok: false, data: { message: "Server route not found." } };
    }
  } catch (error) {
    throw error;
  }
};
