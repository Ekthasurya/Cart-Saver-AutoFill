
const API_URL = "https://cart-saver-autofill.onrender.com/api/price-history";

// Get authentication token
const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");
  const authData = result.authToken;

  if (!authData) {
    throw new Error("Please log in to continue.");
  }

  return typeof authData === "string"
    ? authData
    : authData.token;
};

// Common API request
const priceHistoryRequest = async (endpoint, options = {}) => {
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
      data.message || "Price history request failed."
    );
  }

  return data;
};

// Record product price
export const recordProductPrice = async (product) => {
  return priceHistoryRequest("/", {
    method: "POST",
    body: JSON.stringify(product),
  });
};

// Get product price history
export const getProductPriceHistory = async (
  productId,
  store
) => {
  const query = store
    ? `?store=${encodeURIComponent(store)}`
    : "";

  return priceHistoryRequest(
    `/${encodeURIComponent(productId)}${query}`
  );
};
