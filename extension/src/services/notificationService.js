
const API_URL = "https://cart-saver-autofill.onrender.com/api/notifications";

// Get authentication token
const getToken = async () => {
  const authData = await chrome.storage.local.get("authToken");

  const storedToken = authData.authToken;

  const token =
    typeof storedToken === "string"
      ? storedToken
      : storedToken?.token;

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return token;
};

// Get notifications
export const getNotifications = async () => {
  const token = await getToken();

  const response = await fetch(API_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch notifications."
    );
  }

  return data;
};

// Mark one notification as read
export const markNotificationAsRead = async (id) => {
  const token = await getToken();

  const response = await fetch(`${API_URL}/${id}/read`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to mark notification as read."
    );
  }

  return data;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  const token = await getToken();

  const response = await fetch(`${API_URL}/read-all`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to mark all notifications as read."
    );
  }

  return data;
};
