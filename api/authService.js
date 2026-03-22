// src/api/authService.js

import { ENDPOINTS } from "./api"; // Make sure this path points to the api.js file above!

export const loginVendorAPI = async (contact, password) => {
  try {
    console.log("Fetching to:", ENDPOINTS.VENDOR_LOGIN); // This will prove if the URL is working!

    const response = await fetch(ENDPOINTS.VENDOR_LOGIN, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contact: contact,
        password: password,
      }),
    });

    // Parse the JSON data from the backend
    const data = await response.json();

    // Return both the ok status and the data so the UI knows how to react
    return {
      ok: response.ok,
      data: data,
    };
  } catch (error) {
    // This catches network errors (like server down, no wifi, or wrong IP)
    console.error("AuthService Error:", error);
    throw error;
  }
};
// src/api/authService.js

// Add this alongside your loginVendorAPI
export const loginAgentAPI = async (contact, password) => {
  try {
    const response = await fetch(`${ENDPOINTS.VENDOR_LIST}agent-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact, password }),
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


