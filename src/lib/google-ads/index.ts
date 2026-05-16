// Barrel export for google-ads module
export { getAuthorizationUrl, exchangeCodeForTokens, refreshAccessToken } from "./oauth";
export { getCustomer, fetchCampaigns, fetchKeywords, fetchAccessibleCustomers } from "./client";
export { syncAccount, syncAllAccounts } from "./sync";
export { computeHealthScore } from "./health-score";
export { pauseKeyword, enableKeyword } from "./actions";
