
const API_URL = "https://cart-saver-autofill.onrender.com/api/savings";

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

// Common API request
const savingsRequest = async (endpoint = "", options = {}) => {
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
      data.message || "Savings request failed."
    );
  }

  return data;
};

// Record savings
export const createSavings = async (savingsData) => {
  return savingsRequest("", {
    method: "POST",
    body: JSON.stringify(savingsData),
  });
};

// Get savings history
export const getSavings = async () => {
  return savingsRequest("");
};

// Delete savings record
export const deleteSavings = async (savingsId) => {
  return savingsRequest(`/${savingsId}`, {
    method: "DELETE",
  });
};
