
const API_URL = "https://cart-saver-autofill.onrender.com/api/auth";

// Register a new user
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
};

// Login existing user
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
};

// Get current logged-in user
export const getCurrentUser = async (token) => {
  const response = await fetch(`${API_URL}/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch user");
  }

  return data;
};

// Get Smart Autofill profile
export const getAutofillProfile = async (token) => {
  const data = await getCurrentUser(token);

  return {
    name: data.user.name,
    email: data.user.email,
    ...(data.user.autofillProfile || {}),
  };
};

// Update Smart Autofill profile
export const updateAutofillProfile = async (
  profileData,
  token
) => {
  const response = await fetch(
    `${API_URL}/autofill-profile`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to update autofill profile"
    );
  }

  return data;
};
