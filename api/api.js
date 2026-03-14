const BASE_URL = 'http://192.168.1.157:8001/pr';

export const ENDPOINTS = {
    // Auth & Vendor Routes
    VENDOR_LOGIN: `${BASE_URL}/pr-vendor/login`,
    VENDOR_LIST: `${BASE_URL}/pr-vendor/`,

    CREATE_AGENT: `${BASE_URL}/pr-vendor/create-agent`,
};