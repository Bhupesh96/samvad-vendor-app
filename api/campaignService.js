import { ENDPOINTS } from './api';

export const getAssignedCampaignsAPI = async (vendor_id) => {
    try {
        const response = await fetch(`${ENDPOINTS.CAMPAIGN_LIST}assigned-campaigns/${vendor_id}`);
        return { ok: response.ok, data: await response.json() };
    } catch (error) { throw error; }
};

export const getCampaignHoardingsAPI = async (campaign_id, vendor_id) => {
    try {
        const response = await fetch(`${ENDPOINTS.CAMPAIGN_LIST}campaign-hoardings/${campaign_id}/${vendor_id}`);
        return { ok: response.ok, data: await response.json() };
    } catch (error) { throw error; }
};