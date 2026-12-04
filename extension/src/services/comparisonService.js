
const API_URL = "https://cart-saver-autofill.onrender.com/api/comparison";

// Get authentication token
const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");

  const token =
    typeof result.authToken === "string"
      ? result.authToken
      : result.authToken?.token;

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return token;
};

// Common API request
const comparisonRequest = async (endpoint = "", options = {}) => {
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
      data.message || "Comparison request failed."
    );
  }

  return data;
};

// Get comparison products
export const getComparison = async () => {
  return comparisonRequest("/");
};

// Add product to comparison
export const addToComparison = async (product) => {
  return comparisonRequest("/", {
    method: "POST",
    body: JSON.stringify(product),
  });
};

// Remove product from comparison
export const removeFromComparison = async (productId, store) => {
  return comparisonRequest(
    `/${encodeURIComponent(productId)}/${encodeURIComponent(store)}`,
    {
      method: "DELETE",
    }
  );
};

// Clear comparison list
export const clearComparison = async () => {
  return comparisonRequest("/clear", {
    method: "DELETE",
  });
};
