const BASE_URL = 'http://192.168.31.167:3000/pr';

export const ENDPOINTS = {
    // Auth & Vendor Routes
    VENDOR_LOGIN: `${BASE_URL}/pr-vendor/login`,
    VENDOR_LIST: `${BASE_URL}/pr-vendor/`,
    CAMPAIGN_LIST: `${BASE_URL}/pr-campaign/`,
    CREATE_AGENT: `${BASE_URL}/pr-vendor/create-agent`,
};