
const API_URL = "https://cart-saver-autofill.onrender.com/api/analytics";

// Get authentication token
const getToken = async () => {
  const result = await chrome.storage.local.get("authToken");
  const authToken = result.authToken;

  if (!authToken) {
    throw new Error("Please log in first.");
  }

  const token =
    typeof authToken === "string"
      ? authToken
      : authToken.token;

  if (!token) {
    throw new Error("Invalid authentication token.");
  }

  return token;
};

// Common analytics API request
const analyticsRequest = async (endpoint) => {
  const token = await getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch analytics."
    );
  }

  return data;
};

// Get monthly spending analytics
export const getMonthlySpending = async (year) => {
  return analyticsRequest(
    `/monthly-spending?year=${year}`
  );
};

// Get category spending analytics
export const getCategorySpending = async (year) => {
  return analyticsRequest(
    `/category-spending?year=${year}`
  );
};
