
const API_URL = "http://localhost:5000/api/recommendations";

// Get authentication token
const getAuthToken = async () => {
  const result = await chrome.storage.local.get("authToken");

  const authData = result.authToken;

  return typeof authData === "string"
    ? authData
    : authData?.token;
};

// Fetch personalized recommendations
export const getSmartRecommendations = async () => {
  try {
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Please log in to view recommendations.");
    }

    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to fetch recommendations."
      );
    }

    return data;
  } catch (error) {
    console.error("Recommendation service error:", error);
    throw error;
  }
};
