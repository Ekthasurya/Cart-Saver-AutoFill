
const API_URL = "https://cart-saver-autofill.onrender.com/api/purchases";

// Get authentication token
const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");

  const authToken = result.authToken;

  if (!authToken) {
    throw new Error("Please log in first.");
  }

  return typeof authToken === "string"
    ? authToken
    : authToken.token;
};

// Common API request
const purchaseRequest = async (endpoint = "", options = {}) => {
  const token = await getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Purchase request failed."
    );
  }

  return data;
};

// Record a purchase
export const createPurchase = async (purchaseData) => {
  return purchaseRequest("", {
    method: "POST",
    body: JSON.stringify(purchaseData),
  });
};

// Get purchase history
export const getPurchaseHistory = async () => {
  return purchaseRequest("");
};

// Delete purchase record
export const deletePurchase = async (purchaseId) => {
  return purchaseRequest(`/${purchaseId}`, {
    method: "DELETE",
  });
};
