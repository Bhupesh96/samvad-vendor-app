// src/api/campaignService.js
import { ENDPOINTS } from "./api";

// Helper to safely ensure a trailing slash exists to prevent routing errors
const getSafeBaseUrl = (url) => (url.endsWith("/") ? url : `${url}/`);

// ==========================================
// 1. GET ALL ASSIGNED CAMPAIGNS (For Listing)
// ==========================================
export const getAssignedCampaignsAPI = async (vendor_id) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.CAMPAIGN_LIST);
    const response = await fetch(`${baseUrl}assigned-campaigns/${vendor_id}`);

    // 🛡️ CRASH PREVENTION: Read as text first, then try to parse as JSON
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
// 2. GET ALL HOARDINGS FOR A SPECIFIC CAMPAIGN
// ==========================================
export const getCampaignHoardingsAPI = async (campaign_id, vendor_id) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.CAMPAIGN_LIST);
    const response = await fetch(
      `${baseUrl}campaign-hoardings/${campaign_id}/${vendor_id}`,
    );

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
// 3. GET ONLY "PENDING" CAMPAIGNS (For Assignment Dropdown)
// ==========================================
export const getPendingCampaignsAPI = async (vendor_id) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.CAMPAIGN_LIST);
    const response = await fetch(`${baseUrl}pending-campaigns/${vendor_id}`);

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

// ==========================================
// 4. GET ONLY "PENDING" HOARDINGS (For Assignment Dropdown)
// ==========================================
export const getPendingHoardingsAPI = async (campaign_id, vendor_id) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.CAMPAIGN_LIST);
    const response = await fetch(
      `${baseUrl}pending-hoardings/${campaign_id}/${vendor_id}`,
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

// ==========================================
// 5. POST: ASSIGN A FIELD AGENT TO A HOARDING
// ==========================================
export const assignAgentToHoardingAPI = async (
  campaign_id,
  hoarding_id,
  fieldagent_id,
) => {
  try {
    const baseUrl = getSafeBaseUrl(ENDPOINTS.CAMPAIGN_LIST);
    const response = await fetch(`${baseUrl}assign-field-agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campaign_id, hoarding_id, fieldagent_id }),
    });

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
