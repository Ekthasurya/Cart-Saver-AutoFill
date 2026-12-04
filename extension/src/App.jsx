import { useEffect, useState } from "react";

import {
  ShoppingCart,
  Search,
  Tag,
  Heart,
  ArrowUpRight,
  ShoppingBag,
  LoaderCircle,
  Check,
  ArrowLeft,
  LogOut,
  MapPin,
  TrendingUp,
  Bell,
  ArrowLeftRight,
  Wallet,
} from "lucide-react";

import { detectProduct } from "./services/productService";

import { getCart, saveProductToCart } from "./services/cartService";

import { getAuthData, clearAuthData } from "./services/authStorage";

import { getCurrentUser } from "./services/authService";

import { syncCartAfterLogin } from "./services/cartSyncService";

import { addToWishlist } from "./services/wishlistService";

import { recordProductPrice } from "./services/priceHistoryService";

import { getNotifications } from "./services/notificationService";

import { addToComparison } from "./services/comparisonService";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import PriceTracker from "./pages/PriceTracker";
import AutofillProfile from "./pages/AutofillProfile";
import Notifications from "./pages/Notifications";
import Comparison from "./pages/Comparison";
import Budget from "./pages/Budget";

function App() {
  const [product, setProduct] = useState(null);
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [comparisonMessage, setComparisonMessage] = useState("");
  const [priceMessage, setPriceMessage] = useState("");

  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showPriceTracker, setShowPriceTracker] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showAutofill, setShowAutofill] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showBudget, setShowBudget] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);

  const [checkoutDetection, setCheckoutDetection] = useState(null);

  // Restore authentication, cart and checkout detection
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const [savedCart, authData] = await Promise.all([
          getCart(),
          getAuthData(),
        ]);

        setCart(savedCart);

        try {
          const [activeTab] = await chrome.tabs.query({
            active: true,
            currentWindow: true,
          });

          const { checkoutDetection: savedDetection } =
            await chrome.storage.local.get("checkoutDetection");

          if (savedDetection && savedDetection.tabId === activeTab?.id) {
            setCheckoutDetection(savedDetection);
          } else {
            setCheckoutDetection(null);
          }
        } catch (detectionError) {
          console.error("Checkout detection loading failed:", detectionError);
        }

        if (authData.token) {
          setToken(authData.token);

          try {
            const response = await getCurrentUser(authData.token);

            setUser(response.user);

            const cloudCart = await syncCartAfterLogin(response.user);

            setCart(cloudCart);
          } catch (error) {
            console.error("Session or cart synchronization failed:", error);

            if (
              error.message.includes("token") ||
              error.message.includes("authorized")
            ) {
              await clearAuthData();
              setUser(null);
              setToken(null);
            }
          }
        }
      } catch (error) {
        console.error("App initialization failed:", error);
      } finally {
        setAuthLoading(false);
      }
    };

    initializeApp();

    const handleStorageChange = (changes, areaName) => {
      if (areaName !== "local") return;

      if (changes.universalCart) {
        setCart(changes.universalCart.newValue || []);
      }

      if (changes.checkoutDetection) {
        setCheckoutDetection(changes.checkoutDetection.newValue || null);
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  // Load unread notification count
  useEffect(() => {
    if (!user) return;

    const loadUnreadNotifications = async () => {
      try {
        const response = await getNotifications();

        setUnreadCount(response.unreadCount || 0);
      } catch (error) {
        console.error("Failed to load notification count:", error);
      }
    };

    loadUnreadNotifications();
  }, [user]);

  // Normalize store name
  const getStoreName = (store, url) => {
    const value = `${store || ""} ${url || ""}`.toLowerCase();

    if (value.includes("amazon")) return "amazon";
    if (value.includes("flipkart")) return "flipkart";
    if (value.includes("ebay")) return "ebay";

    return "";
  };

  // Get numeric price
  const getNumericPrice = (price) => {
    const numericPrice = Number(String(price || "").replace(/[^\d.]/g, ""));

    return Number.isFinite(numericPrice) && numericPrice > 0
      ? numericPrice
      : null;
  };

  // Record detected product price
  const handleRecordProductPrice = async (detectedProduct) => {
    try {
      const productUrl = detectedProduct.url;

      const numericPrice = getNumericPrice(detectedProduct.price);

      const store = getStoreName(detectedProduct.store, productUrl);

      if (!productUrl || !numericPrice || !store) {
        console.warn("Price history skipped: product details are incomplete.");
        return;
      }

      const productId =
        detectedProduct.productId || detectedProduct.id || productUrl;

      const response = await recordProductPrice({
        productId: String(productId),
        title: detectedProduct.title,
        store,
        url: productUrl,
        price: numericPrice,
      });

      setPriceMessage("Price history updated successfully!");

      if (response?.alertsCreated > 0) {
        setUnreadCount((previous) => previous + response.alertsCreated);
      }
    } catch (err) {
      console.error("Price history recording failed:", err);

      setPriceMessage("Product detected. Price history could not be saved.");
    }
  };

  // Handle successful login or registration
  const handleAuthSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser);

    setShowRegister(false);
    setShowCart(false);
    setShowWishlist(false);
    setShowPriceTracker(false);
    setShowAutofill(false);
    setShowNotifications(false);
    setShowComparison(false);
    setShowBudget(false);

    try {
      const authData = await getAuthData();

      setToken(authData.token);

      const cloudCart = await syncCartAfterLogin(authenticatedUser);

      setCart(cloudCart);
      setError("");
    } catch (error) {
      console.error("Cart synchronization failed:", error);

      setError(
        "Login successful, but cart synchronization failed. Please try again.",
      );
    }
  };

  // Logout
  const handleLogout = async () => {
    await clearAuthData();

    setUser(null);
    setToken(null);

    setShowCart(false);
    setShowWishlist(false);
    setShowPriceTracker(false);
    setShowAutofill(false);
    setShowNotifications(false);
    setShowComparison(false);
    setShowBudget(false);

    setUnreadCount(0);

    setProduct(null);
    setError("");
    setSaveMessage("");
    setWishlistMessage("");
    setComparisonMessage("");
    setPriceMessage("");
  };

  // Detect product and record its price
  const handleDetectProduct = async () => {
    setLoading(true);
    setError("");
    setProduct(null);
    setSaveMessage("");
    setWishlistMessage("");
    setComparisonMessage("");
    setPriceMessage("");

    try {
      const detectedProduct = await detectProduct();

      setProduct(detectedProduct);

      await handleRecordProductPrice(detectedProduct);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Save product to cart
  const handleSaveProduct = async () => {
    if (!product) return;

    setSaveLoading(true);
    setError("");
    setSaveMessage("");

    try {
      const updatedCart = await saveProductToCart(product);

      setCart(updatedCart);
      setSaveMessage("Product saved successfully!");
    } catch (err) {
      setError(err.message || "Failed to save product.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Save detected product to wishlist
  const handleSaveToWishlist = async () => {
    if (!product) return;

    setWishlistLoading(true);
    setError("");
    setWishlistMessage("");

    try {
      const productUrl = product.url;

      if (!productUrl) {
        throw new Error("Product URL is missing.");
      }

      const numericPrice = getNumericPrice(product.price);

      if (!numericPrice) {
        throw new Error(
          "A valid product price is required to save it to your wishlist.",
        );
      }

      const store = getStoreName(product.store, productUrl);

      if (!store) {
        throw new Error("Unsupported shopping store.");
      }

      const productId = product.productId || product.id || productUrl;

      await addToWishlist({
        productId: String(productId),
        title: product.title,
        price: numericPrice,
        image: product.image || "",
        url: productUrl,
        store,
      });

      setWishlistMessage("Product added to your wishlist!");
    } catch (err) {
      setError(err.message || "Failed to add product to wishlist.");
    } finally {
      setWishlistLoading(false);
    }
  };

  // Add detected product to comparison
  const handleAddToComparison = async () => {
    if (!product) return;

    setComparisonLoading(true);
    setError("");
    setComparisonMessage("");

    try {
      const productUrl = product.url;

      if (!productUrl) {
        throw new Error("Product URL is missing.");
      }

      if (!product.title) {
        throw new Error("Product title is missing.");
      }

      const numericPrice = getNumericPrice(product.price);

      if (!numericPrice) {
        throw new Error("A valid product price is required for comparison.");
      }

      const store = getStoreName(product.store, productUrl);

      if (!store) {
        throw new Error("Unsupported shopping store.");
      }

      const productId = product.productId || product.id || productUrl;

      await addToComparison({
        productId: String(productId),
        title: product.title,
        price: numericPrice,
        image: product.image || "",
        url: productUrl,
        store,
      });

      setComparisonMessage("Product added to comparison!");
    } catch (err) {
      setError(err.message || "Failed to add product to comparison.");
    } finally {
      setComparisonLoading(false);
    }
  };

  // Authentication loading screen
  if (authLoading) {
    return (
      <div className="w-[360px] min-h-[500px] flex flex-col items-center justify-center bg-gray-50">
        <LoaderCircle size={32} className="text-emerald-600 animate-spin" />

        <p className="text-sm text-gray-500 mt-3">Checking your account...</p>
      </div>
    );
  }

  // Login and Register
  if (!user) {
    return showRegister ? (
      <Register
        onRegisterSuccess={handleAuthSuccess}
        onShowLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLoginSuccess={handleAuthSuccess}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  // Universal Cart
  if (showCart) {
    return (
      <div className="w-[360px] min-h-[500px] bg-gray-50">
        <button
          onClick={() => setShowCart(false)}
          className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-600 hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <Cart />
      </div>
    );
  }

  // Wishlist
  if (showWishlist) {
    return (
      <div className="w-[360px] min-h-[500px] bg-gray-50">
        <button
          onClick={() => setShowWishlist(false)}
          className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-600 hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <Wishlist />
      </div>
    );
  }

  // Price Tracker
  if (showPriceTracker) {
    return (
      <div className="w-[360px] min-h-[500px] bg-gray-50">
        <button
          onClick={() => setShowPriceTracker(false)}
          className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-600 hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <PriceTracker />
      </div>
    );
  }

  // Smart Autofill Profile
  if (showAutofill) {
    return (
      <AutofillProfile token={token} onBack={() => setShowAutofill(false)} />
    );
  }

  // Notifications
  if (showNotifications) {
    return (
      <div className="w-[360px] min-h-[500px] bg-gray-50">
        <button
          onClick={() => setShowNotifications(false)}
          className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-600 hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <Notifications />
      </div>
    );
  }

  // Product Comparison
  if (showComparison) {
    return (
      <div className="w-[360px] min-h-[500px] bg-gray-50">
        <button
          onClick={() => setShowComparison(false)}
          className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-600 hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <Comparison />
      </div>
    );
  }

  // Budget Planner
  if (showBudget) {
    return (
      <div className="w-[360px] min-h-[500px] bg-gray-50">
        <button
          onClick={() => setShowBudget(false)}
          className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-gray-600 hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <Budget />
      </div>
    );
  }

  return (
    <div className="w-[360px] min-h-[500px] bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-xl">
            <ShoppingCart className="text-white" size={20} />
          </div>

          <div>
            <h1 className="text-lg font-bold">Cart Saver</h1>
            <p className="text-xs text-gray-500">Smart shopping assistant</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"
        >
          <LogOut size={18} />
        </button>
      </header>

      {/* Welcome */}
      <section className="px-5 pt-5">
        <h2 className="text-xl font-bold">Welcome, {user.name}!</h2>

        <p className="text-sm text-gray-500 mt-1">Your shopping, simplified.</p>
      </section>

      {/* Checkout Detection */}
      <section className="px-5 mt-5">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Checkout Detection</h3>

            {checkoutDetection &&
            Object.values(checkoutDetection.fields || {}).some(Boolean) ? (
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                Detected
              </span>
            ) : (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                Not detected
              </span>
            )}
          </div>

          {checkoutDetection ? (
            <>
              <p className="text-sm text-gray-600 mt-3">
                Store:{" "}
                <span className="font-semibold text-gray-900">
                  {checkoutDetection.store}
                </span>
              </p>

              <p className="text-xs text-gray-500 mt-3 mb-2">
                Detected checkout fields:
              </p>

              <div className="flex flex-wrap gap-2">
                {Object.entries(checkoutDetection.fields || {})
                  .filter(([, detected]) => detected)
                  .map(([field]) => (
                    <span
                      key={field}
                      className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md"
                    >
                      {field}
                    </span>
                  ))}
              </div>

              {!Object.values(checkoutDetection.fields || {}).some(Boolean) && (
                <p className="text-xs text-gray-500 mt-2">
                  No supported checkout fields found.
                </p>
              )}
            </>
          ) : (
            <p className="text-xs text-gray-500 mt-3">
              Open Amazon, Flipkart or eBay and visit a checkout page to detect
              available fields.
            </p>
          )}
        </div>
      </section>

      {/* Universal Cart Overview */}
      <section className="px-5 mt-5">
        <div className="bg-emerald-600 text-white rounded-2xl p-5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-emerald-100">Your Universal Cart</p>

              <h2 className="text-3xl font-bold mt-2">
                {cart.length} {cart.length === 1 ? "Item" : "Items"}
              </h2>

              <p className="text-sm text-emerald-100 mt-1">
                Start saving products from any store
              </p>
            </div>

            <div className="bg-white/20 p-3 rounded-xl">
              <ShoppingBag size={24} />
            </div>
          </div>
        </div>
      </section>

      {/* Product Detection */}
      <section className="px-5 mt-5">
        <button
          onClick={handleDetectProduct}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white font-semibold py-3 rounded-xl hover:bg-gray-800 disabled:opacity-60 transition"
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Detecting Product...
            </>
          ) : (
            <>
              <Search size={18} />
              Detect Current Product
            </>
          )}
        </button>

        {error && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 p-3 rounded-xl">
            {error}
          </p>
        )}

        {/* Detected Product */}
        {product && (
          <div className="mt-4 bg-white border border-gray-200 rounded-xl p-4">
            <h3 className="font-semibold text-sm text-emerald-700">
              Product Detected
            </h3>

            {product.image && (
              <img
                src={product.image}
                alt={product.title || "Detected product"}
                className="w-full h-40 object-contain mt-3"
              />
            )}

            <p className="text-sm font-medium mt-3">{product.title}</p>

            <p className="text-lg font-bold text-emerald-600 mt-2">
              {product.price || "Price unavailable"}
            </p>

            <p className="text-xs text-gray-500 mt-2 break-all">
              {product.store}
            </p>

            <p className="text-xs text-gray-400 mt-1 break-all">
              {product.url}
            </p>

            {priceMessage && (
              <p className="text-xs text-blue-600 mt-3 flex items-center gap-2">
                <TrendingUp size={15} />
                {priceMessage}
              </p>
            )}

            {/* Save to Universal Cart */}
            <button
              onClick={handleSaveProduct}
              disabled={saveLoading}
              className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold mt-4 hover:bg-emerald-700 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saveLoading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <ShoppingCart size={18} />
                  Save to Universal Cart
                </>
              )}
            </button>

            {saveMessage && (
              <p className="text-sm text-emerald-600 mt-3 flex items-center gap-2">
                <Check size={16} />
                {saveMessage}
              </p>
            )}

            {/* Save to Wishlist */}
            <button
              onClick={handleSaveToWishlist}
              disabled={wishlistLoading}
              className="w-full bg-pink-50 text-pink-600 border border-pink-100 py-2.5 rounded-lg font-semibold mt-2 hover:bg-pink-100 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {wishlistLoading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Heart size={18} />
                  Save to Wishlist
                </>
              )}
            </button>

            {wishlistMessage && (
              <p className="text-sm text-emerald-600 mt-3 flex items-center gap-2">
                <Check size={16} />
                {wishlistMessage}
              </p>
            )}

            {/* Add to Comparison */}
            <button
              onClick={handleAddToComparison}
              disabled={comparisonLoading}
              className="w-full bg-blue-50 text-blue-600 border border-blue-100 py-2.5 rounded-lg font-semibold mt-2 hover:bg-blue-100 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {comparisonLoading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <ArrowLeftRight size={18} />
                  Add to Comparison
                </>
              )}
            </button>

            {comparisonMessage && (
              <p className="text-sm text-emerald-600 mt-3 flex items-center gap-2">
                <Check size={16} />
                {comparisonMessage}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section className="px-5 mt-6">
        <h3 className="font-semibold text-sm mb-3">Quick Actions</h3>

        <div className="grid grid-cols-2 gap-3">
          {/* Compare Prices */}
          <button
            onClick={() => setShowComparison(true)}
            className="text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-blue-300 transition"
          >
            <div className="bg-blue-50 text-blue-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Search size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Compare Prices</h4>

            <p className="text-xs text-gray-500 mt-1">Find better deals</p>
          </button>

          {/* Budget Planner */}
          <button
            onClick={() => {
              setShowBudget(true);
              setShowComparison(false);
            }}
            className="text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-emerald-300 transition"
          >
            <div className="bg-emerald-50 text-emerald-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Wallet size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Budget Planner</h4>

            <p className="text-xs text-gray-500 mt-1">Manage monthly budget</p>
          </button>

          {/* Find Coupons */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="bg-orange-50 text-orange-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Tag size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Find Coupons</h4>

            <p className="text-xs text-gray-500 mt-1">Save on checkout</p>
          </div>

          {/* Wishlist */}
          <button
            onClick={() => setShowWishlist(true)}
            className="text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-pink-300 transition"
          >
            <div className="bg-pink-50 text-pink-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Heart size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Wishlist</h4>

            <p className="text-xs text-gray-500 mt-1">Track your favorites</p>
          </button>

          {/* Price Tracker */}
          <button
            onClick={() => setShowPriceTracker(true)}
            className="text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-blue-300 transition"
          >
            <div className="bg-blue-50 text-blue-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <TrendingUp size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Price Tracker</h4>

            <p className="text-xs text-gray-500 mt-1">Monitor price history</p>
          </button>

          {/* Smart Cart */}
          <button
            onClick={() => setShowCart(true)}
            className="text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-emerald-300 transition"
          >
            <div className="bg-purple-50 text-purple-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <ShoppingCart size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Smart Cart</h4>

            <p className="text-xs text-gray-500 mt-1">Manage all stores</p>
          </button>

          {/* Smart Autofill */}
          <button
            onClick={() => setShowAutofill(true)}
            className="text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-emerald-300 transition"
          >
            <div className="bg-emerald-50 text-emerald-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <MapPin size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Smart Autofill</h4>

            <p className="text-xs text-gray-500 mt-1">Save checkout details</p>
          </button>

          {/* Notifications */}
          <button
            onClick={() => setShowNotifications(true)}
            className="relative text-left bg-white border border-gray-100 rounded-xl p-4 hover:border-yellow-300 transition"
          >
            <div className="bg-yellow-50 text-yellow-600 w-10 h-10 rounded-lg flex items-center justify-center">
              <Bell size={20} />
            </div>

            <h4 className="font-semibold text-sm mt-3">Notifications</h4>

            <p className="text-xs text-gray-500 mt-1">Price drop alerts</p>

            {unreadCount > 0 && (
              <span className="absolute right-3 top-3 flex min-w-5 h-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Supported Stores */}
      <section className="px-5 mt-6 pb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Supported Stores</h3>

          <ArrowUpRight size={16} className="text-gray-400" />
        </div>

        <div className="flex gap-2 flex-wrap">
          {["Amazon", "Flipkart", "eBay"].map((store) => (
            <span
              key={store}
              className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium text-gray-600"
            >
              {store}
            </span>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white px-5 py-3">
        <p className="text-center text-xs text-gray-400">
          Shop smarter. Save more.
        </p>
      </footer>
    </div>
  );
}

export default App;
