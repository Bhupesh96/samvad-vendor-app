// src/api/authService.js

import { ENDPOINTS } from './api'; // Make sure this path points to the api.js file above!

export const loginVendorAPI = async (contact, password) => {
    try {
        console.log("Fetching to:", ENDPOINTS.VENDOR_LOGIN); // This will prove if the URL is working!

        const response = await fetch(ENDPOINTS.VENDOR_LOGIN, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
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
            data: data
        };

    } catch (error) {
        // This catches network errors (like server down, no wifi, or wrong IP)
        console.error("AuthService Error:", error);
        throw error;
    }
};