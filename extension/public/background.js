
const PRICE_TRACKING_ALARM = "PRICE_TRACKING_ALARM";

const API_URL = "http://localhost:5000/api/wishlist";
const PRICE_HISTORY_API_URL = "http://localhost:5000/api/price-history";

// Prevent overlapping tracking runs.
let isTrackingPrices = false;

// Get the user's authentication token.
const getAuthToken = async () => {
  const result = await chrome.storage.local.get("authToken");
  const storedToken = result.authToken;

  return typeof storedToken === "string"
    ? storedToken
    : storedToken?.token;
};

// Save extracted price to MongoDB.
const saveProductPrice = async (product) => {
  try {
    const token = await getAuthToken();

    if (!token) {
      console.log("Price saving skipped: Please log in first.");
      return null;
    }

    const response = await fetch(PRICE_HISTORY_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(product),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save product price.");
    }

    console.log("Product price saved:", product.title);

    return data;
  } catch (error) {
    console.error("Product price saving error:", error.message);
    return null;
  }
};

// Extract price from an opened product tab.
const extractAndSavePrice = async (tabId, wishlistProduct) => {
  try {
    const response = await chrome.tabs.sendMessage(tabId, {
      type: "EXTRACT_PRODUCT_PRICE",
    });

    if (!response?.success || !response.product) {
      console.log(
        "Price extraction failed:",
        wishlistProduct.title,
        response?.message
      );
      return;
    }

    const product = {
      ...response.product,
      productId: wishlistProduct.productId,
      title: response.product.title || wishlistProduct.title,
      store: wishlistProduct.store,
      url: wishlistProduct.url,
    };

    await saveProductPrice(product);
  } catch (error) {
    console.error("Price extraction error:", error.message);
  }
};

// Fetch wishlist products from backend.
const fetchWishlistProducts = async () => {
  try {
    const token = await getAuthToken();

    if (!token) {
      console.log("Price tracking skipped: Please log in first.");
      return null;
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
      throw new Error(data.message || "Failed to fetch wishlist.");
    }

    const products = data.wishlist?.products || [];

    console.log(
      `Price tracking: ${products.length} wishlist products found.`
    );

    return products;
  } catch (error) {
    console.error("Wishlist price tracking error:", error.message);
    return null;
  }
};

// Check whether the URL belongs to a supported store.
const isSupportedProductUrl = (url) => {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:") {
      return false;
    }

    const hostname = parsedUrl.hostname.toLowerCase();

    return (
      hostname.includes("amazon.in") ||
      hostname.includes("flipkart.com") ||
      hostname.includes("ebay.com")
    );
  } catch {
    return false;
  }
};

// Wait until the product tab finishes loading.
const waitForTabLoad = (tabId) => {
  return new Promise((resolve, reject) => {
    let timeout;

    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(listener);
      clearTimeout(timeout);
    };

    const listener = (updatedTabId, changeInfo) => {
      if (updatedTabId === tabId && changeInfo.status === "complete") {
        cleanup();
        resolve();
      }
    };

    timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Product page loading timed out."));
    }, 30000);

    chrome.tabs.onUpdated.addListener(listener);

    chrome.tabs.get(tabId).then((tab) => {
      if (tab.status === "complete") {
        cleanup();
        resolve();
      }
    }).catch((error) => {
      cleanup();
      reject(error);
    });
  });
};

// Open a product page, extract its price, and close the tab.
const trackSingleProduct = async (product) => {
  let tabId = null;

  try {
    if (!product.url || !product.productId || !product.store) {
      console.log("Skipping invalid wishlist product:", product.title);
      return;
    }

    if (!isSupportedProductUrl(product.url)) {
      console.log("Unsupported product URL:", product.url);
      return;
    }

    const tab = await chrome.tabs.create({
      url: product.url,
      active: false,
    });

    tabId = tab.id;

    if (tabId === undefined) {
      throw new Error("Could not create product tab.");
    }

    await waitForTabLoad(tabId);

    // Allow the content script to initialize.
    await new Promise((resolve) => setTimeout(resolve, 1000));

    await extractAndSavePrice(tabId, product);
  } catch (error) {
    console.error(
      `Tracking failed for ${product.title}:`,
      error.message
    );
  } finally {
    if (tabId !== null) {
      try {
        await chrome.tabs.remove(tabId);
      } catch {
        // The tab may already have been closed.
      }
    }
  }
};

// Track all products in the user's wishlist sequentially.
const trackWishlistPrices = async () => {
  if (isTrackingPrices) {
    console.log("Price tracking is already running.");
    return;
  }

  isTrackingPrices = true;

  try {
    console.log("Starting scheduled wishlist price tracking...");

    const products = await fetchWishlistProducts();

    if (!products || products.length === 0) {
      console.log("No wishlist products available for tracking.");
      return;
    }

    for (const product of products) {
      await trackSingleProduct(product);

      // Avoid loading store pages too quickly.
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    console.log("Scheduled wishlist price tracking completed.");
  } catch (error) {
    console.error("Scheduled tracking error:", error.message);
  } finally {
    isTrackingPrices = false;
  }
};

// Create the six-hour alarm.
const setupPriceTrackingAlarm = async () => {
  await chrome.alarms.create(PRICE_TRACKING_ALARM, {
    periodInMinutes: 360,
  });

  console.log("Price tracking alarm scheduled every 6 hours.");

  // Run an initial tracking cycle.
  await trackWishlistPrices();
};

// Initialize after installation or extension update.
chrome.runtime.onInstalled.addListener(() => {
  setupPriceTrackingAlarm();
});

// Initialize when Chrome starts.
chrome.runtime.onStartup.addListener(() => {
  setupPriceTrackingAlarm();
});

// Handle scheduled tracking.
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === PRICE_TRACKING_ALARM) {
    console.log("Scheduled price tracking triggered.");
    trackWishlistPrices();
  }
});

// Existing checkout detection functionality.
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    if (message.type === "CHECKOUT_FIELDS_DETECTED") {
      chrome.storage.local.set({
        checkoutDetection: {
          store: message.store,
          fields: message.fields,
          tabId: sender.tab?.id || null,
          detectedAt: new Date().toISOString(),
        },
      });

      sendResponse({ success: true });
    }

    return true;
  }
);

console.log("Cart Saver background service worker is running.");
