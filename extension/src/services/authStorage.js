
// Save authentication data
export const saveAuthData = async (authData) => {
  await chrome.storage.local.set({
    authToken: authData.token,
    authUser: authData.user,
  });
};

// Get saved authentication data
export const getAuthData = async () => {
  const result = await chrome.storage.local.get([
    "authToken",
    "authUser",
  ]);

  return {
    token: result.authToken || null,
    user: result.authUser || null,
  };
};

// Remove authentication data
export const clearAuthData = async () => {
  await chrome.storage.local.remove([
    "authToken",
    "authUser",
  ]);
};
