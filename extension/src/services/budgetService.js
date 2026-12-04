const API_URL = "https://cart-saver-autofill.onrender.com/api/budget";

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

const budgetRequest = async (endpoint = "", options = {}) => {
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
    throw new Error(data.message || "Budget request failed.");
  }

  return data;
};

export const getBudget = async () => {
  return budgetRequest("/");
};

export const updateBudget = async (monthlyLimit, currency = "INR") => {
  return budgetRequest("/", {
    method: "PUT",
    body: JSON.stringify({
      monthlyLimit,
      currency,
    }),
  });
};