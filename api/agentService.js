// src/api/agentService.js
import { ENDPOINTS } from './api';

export const createFieldAgentAPI = async (vendor_id, name, contact, password) => {
    try {
        console.log("Fetching to:", ENDPOINTS.CREATE_AGENT);

        const response = await fetch(ENDPOINTS.CREATE_AGENT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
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
            data: data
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
    } catch (error) { throw error; }
};

export const updateAgentAPI = async (agent_id, updateData) => {
    try {
        const response = await fetch(`${ENDPOINTS.VENDOR_LIST}update-agent/${agent_id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData),
        });
        const data = await response.json();
        return { ok: response.ok, data };
    } catch (error) { throw error; }
};

