
import { useEffect, useMemo, useState } from "react";
import { getCloudCart } from "../services/cartApi";

import {
  ShoppingCart,
  Trash2,
  ExternalLink,
  PackageOpen,
  LoaderCircle,
  Trash,
  IndianRupee,
  Plus,
  Minus,
  Tag,
  X,
  Sparkles,
} from "lucide-react";

import {
  removeProductFromCart,
  clearCart,
  updateProductQuantity,
} from "../services/cartService";

import {
  validateCoupon,
  getBestCoupon,
} from "../services/couponServices";

const CART_STORES = ["amazon", "flipkart", "ebay"];

// Convert price text into a number
const parsePrice = (price) => {
  if (!price) return null;

  const cleanedPrice = String(price).replace(/[^\d.]/g, "");
  const amount = Number(cleanedPrice);

  return Number.isFinite(amount) && amount > 0
    ? amount
    : null;
};

// Normalize store hostname
const normalizeStore = (store = "") => {
  const hostname = String(store).toLowerCase();

  if (hostname.includes("amazon")) return "amazon";
  if (hostname.includes("flipkart")) return "flipkart";
  if (hostname.includes("ebay")) return "ebay";

  return null;
};

function Cart() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearLoading, setClearLoading] = useState(false);

  // Coupon states
  const [couponCode, setCouponCode] = useState("");
  const [selectedStore, setSelectedStore] = useState("all");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);

  // Best coupon state
  const [bestCouponLoading, setBestCouponLoading] = useState(false);

  // Load cloud cart and restore saved coupon
  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const savedProducts = await getCloudCart();

        const normalizedProducts = savedProducts.map((product) => ({
          ...product,
          quantity: Math.max(1, Number(product.quantity) || 1),
        }));

        if (cancelled) return;

        setProducts(normalizedProducts);

        const storageData = await chrome.storage.local.get(
          "appliedCoupon"
        );

        if (cancelled) return;

        const savedCoupon = storageData.appliedCoupon;

        if (savedCoupon && normalizedProducts.length > 0) {
          const savedStore = [
            "all",
            ...CART_STORES,
          ].includes(savedCoupon.store)
            ? savedCoupon.store
            : "all";

          setAppliedCoupon({
            ...savedCoupon,
            store: savedStore,
          });

          setCouponCode(savedCoupon.code);
          setSelectedStore(savedStore);
        } else {
          await chrome.storage.local.remove("appliedCoupon");
        }
      } catch (error) {
        console.error("Failed to load cart:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Calculate total cart value
  const totalCartValue = products.reduce((total, product) => {
    const price = parsePrice(product.price);

    return price !== null
      ? total + price * product.quantity
      : total;
  }, 0);

  const productsWithPrice = products.filter(
    (product) => parsePrice(product.price) !== null
  ).length;

  // Identify stores present in the cart
  const availableStores = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => normalizeStore(product.store))
          .filter(Boolean)
      ),
    ];
  }, [products]);

  // Calculate subtotal for selected store
  const eligibleSubtotal = useMemo(() => {
    return products.reduce((total, product) => {
      const productStore = normalizeStore(product.store);

      const isEligible =
        selectedStore === "all" ||
        productStore === selectedStore;

      if (!isEligible) return total;

      const price = parsePrice(product.price);

      return price !== null
        ? total + price * product.quantity
        : total;
    }, 0);
  }, [products, selectedStore]);

  // Format price
  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  // Remove coupon
  const handleRemoveCoupon = async () => {
    try {
      await chrome.storage.local.remove("appliedCoupon");

      setAppliedCoupon(null);
      setCouponCode("");
      setCouponMessage("");
      setCouponError(false);
    } catch (error) {
      console.error("Failed to remove saved coupon:", error);
    }
  };

  // Apply coupon manually
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError(true);
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    if (eligibleSubtotal <= 0) {
      setCouponError(true);
      setCouponMessage(
        "No valid product prices found for this store."
      );
      return;
    }

    setCouponLoading(true);
    setCouponMessage("");

    try {
      const result = await validateCoupon(
        couponCode,
        eligibleSubtotal,
        selectedStore
      );

      if (!result.success) {
        setCouponError(true);
        setCouponMessage(result.message);
        return;
      }

      const couponData = {
        code: result.coupon.code,
        store: selectedStore,
        discount: result.discount,
        total: result.total,
        subtotal: result.subtotal,
      };

      await chrome.storage.local.set({
        appliedCoupon: couponData,
      });

      setAppliedCoupon(couponData);
      setCouponCode(result.coupon.code);
      setCouponError(false);
      setCouponMessage(result.message);
    } catch (error) {
      setCouponError(true);
      setCouponMessage(
        error.message || "Unable to apply coupon."
      );
    } finally {
      setCouponLoading(false);
    }
  };

  // Find and apply the best available coupon
  const handleSuggestBestCoupon = async () => {
    if (eligibleSubtotal <= 0) {
      setCouponError(true);
      setCouponMessage("No eligible products found.");
      return;
    }

    setBestCouponLoading(true);
    setCouponMessage("");

    try {
      const result = await getBestCoupon(
        eligibleSubtotal,
        selectedStore
      );

      if (!result.success) {
        setCouponError(true);
        setCouponMessage(
          result.message || "Unable to find the best coupon."
        );
        return;
      }

      if (!result.bestCoupon) {
        setCouponError(true);
        setCouponMessage(
          result.message || "No eligible coupons found."
        );
        return;
      }

      const best = result.bestCoupon;

      const couponData = {
        code: best.code,
        store: selectedStore,
        discount: result.discount,
        total: result.total,
        subtotal: result.subtotal,
      };

      await chrome.storage.local.set({
        appliedCoupon: couponData,
      });

      setAppliedCoupon(couponData);
      setCouponCode(best.code);
      setCouponError(false);

      setCouponMessage(
        `Best coupon ${best.code} applied! You save ${formatPrice(best.discount)}.`
      );
    } catch (error) {
      setCouponError(true);
      setCouponMessage(
        error.message || "Unable to find the best coupon."
      );
    } finally {
      setBestCouponLoading(false);
    }
  };

  // Revalidate coupon when eligible subtotal changes
  useEffect(() => {
    if (loading || !appliedCoupon) return;

    let cancelled = false;

    const revalidateCoupon = async () => {
      try {
        const couponStore = appliedCoupon.store || "all";

        const currentSubtotal = products.reduce((total, product) => {
          const productStore = normalizeStore(product.store);

          const isEligible =
            couponStore === "all" ||
            productStore === couponStore;

          if (!isEligible) return total;

          const price = parsePrice(product.price);

          return price !== null
            ? total + price * product.quantity
            : total;
        }, 0);

        if (currentSubtotal <= 0) {
          await chrome.storage.local.remove("appliedCoupon");

          if (cancelled) return;

          setAppliedCoupon(null);
          setCouponCode("");
          setCouponError(true);
          setCouponMessage(
            "Coupon removed because no eligible products remain."
          );

          return;
        }

        if (appliedCoupon.subtotal === currentSubtotal) return;

        const result = await validateCoupon(
          appliedCoupon.code,
          currentSubtotal,
          couponStore
        );

        if (cancelled) return;

        if (!result.success) {
          await chrome.storage.local.remove("appliedCoupon");

          if (cancelled) return;

          setAppliedCoupon(null);
          setCouponCode("");
          setCouponError(true);
          setCouponMessage(
            "Coupon removed because your cart no longer meets its requirements."
          );

          return;
        }

        const updatedCoupon = {
          code: result.coupon.code,
          store: couponStore,
          discount: result.discount,
          total: result.total,
          subtotal: result.subtotal,
        };

        await chrome.storage.local.set({
          appliedCoupon: updatedCoupon,
        });

        if (cancelled) return;

        setAppliedCoupon(updatedCoupon);
      } catch (error) {
        if (!cancelled) {
          console.error("Coupon revalidation failed:", error);
        }
      }
    };

    revalidateCoupon();

    return () => {
      cancelled = true;
    };
  }, [loading, products, appliedCoupon]);

  // Calculate discount and final cart total
  const discountAmount = appliedCoupon
    ? appliedCoupon.discount
    : 0;

  const finalTotal = Math.max(
    0,
    totalCartValue - discountAmount
  );

  // Update quantity
  const handleQuantityChange = async (productId, change) => {
    const selectedProduct = products.find(
      (product) => product.id === productId
    );

    if (!selectedProduct) return;

    const newQuantity = selectedProduct.quantity + change;

    if (newQuantity < 1) {
      const confirmed = window.confirm(
        "Do you want to remove this product from your cart?"
      );

      if (!confirmed) return;

      await handleRemove(productId);
      return;
    }

    try {
      const updatedCart = await updateProductQuantity(
        productId,
        newQuantity
      );

      setProducts(updatedCart);
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  // Remove a product
  const handleRemove = async (productId) => {
    try {
      const updatedCart = await removeProductFromCart(productId);
      setProducts(updatedCart);
    } catch (error) {
      console.error("Failed to remove product:", error);
    }
  };

  // Clear all products
  const handleClearCart = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove all products from your cart?"
    );

    if (!confirmed) return;

    setClearLoading(true);

    try {
      const updatedCart = await clearCart();

      setProducts(updatedCart);
      await handleRemoveCoupon();
    } catch (error) {
      console.error("Failed to clear cart:", error);
    } finally {
      setClearLoading(false);
    }
  };

  // Open original product page
  const handleViewProduct = (url) => {
    if (url) {
      chrome.tabs.create({ url });
    }
  };

  if (loading) {
    return (
      <div className="w-[360px] min-h-[400px] flex items-center justify-center">
        <LoaderCircle
          className="animate-spin text-emerald-600"
          size={28}
        />
      </div>
    );
  }

  return (
    <div className="w-[360px] min-h-[500px] bg-gray-50 text-gray-900">

      {/* Header */}
      <header className="flex items-center gap-3 bg-white border-b px-5 py-4">
        <ShoppingCart className="text-emerald-600" size={23} />

        <div>
          <h1 className="text-lg font-bold">Universal Cart</h1>
          <p className="text-xs text-gray-500">
            Your saved shopping products
          </p>
        </div>
      </header>

      {/* Cart Summary */}
      <section className="px-5 py-4">
        <div className="bg-emerald-600 text-white rounded-xl p-4">
          <p className="text-sm text-emerald-100">
            Total Saved Products
          </p>

          <h2 className="text-3xl font-bold mt-1">
            {products.length}
          </h2>
        </div>
      </section>

      {/* Total Cart Value */}
      <section className="px-5 pb-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-500">
            <IndianRupee size={18} />

            <p className="text-sm font-medium">
              Total Cart Value
            </p>
          </div>

          <h2 className="text-2xl font-bold text-emerald-600 mt-2">
            {formatPrice(totalCartValue)}
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            Calculated from {productsWithPrice} of {products.length} products with readable prices.
          </p>
        </div>
      </section>

      {/* Coupon Section */}
      {products.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-white border border-gray-200 rounded-xl p-4">

            <div className="flex items-center gap-2 mb-3">
              <Tag size={18} className="text-emerald-600" />

              <h3 className="font-semibold text-sm">
                Apply Coupon
              </h3>
            </div>

            {!appliedCoupon ? (
              <>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  Select shopping store
                </label>

                <select
                  value={selectedStore}
                  onChange={(e) => {
                    setSelectedStore(e.target.value);
                    setCouponMessage("");
                    setCouponError(false);
                  }}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-3 outline-none focus:border-emerald-500"
                >
                  <option value="all">All Stores</option>

                  {CART_STORES.map((store) => (
                    <option
                      key={store}
                      value={store}
                      disabled={!availableStores.includes(store)}
                    >
                      {store.charAt(0).toUpperCase() + store.slice(1)}
                      {!availableStores.includes(store)
                        ? " (No products)"
                        : ""}
                    </option>
                  ))}
                </select>

                <p className="text-xs text-gray-500 mb-3">
                  Eligible subtotal: {formatPrice(eligibleSubtotal)}
                </p>

                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value);
                    setCouponMessage("");
                    setCouponError(false);
                  }}
                  placeholder="Enter coupon code"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase outline-none focus:border-emerald-500 mb-3"
                />

                {/* Apply and Best Deal Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={handleApplyCoupon}
                    disabled={
                      couponLoading ||
                      bestCouponLoading ||
                      eligibleSubtotal <= 0
                    }
                    className="flex-1 flex items-center justify-center gap-1 bg-emerald-600 text-white px-3 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {couponLoading ? (
                      <>
                        <LoaderCircle size={15} className="animate-spin" />
                        Applying...
                      </>
                    ) : (
                      "Apply"
                    )}
                  </button>

                  <button
                    onClick={handleSuggestBestCoupon}
                    disabled={
                      bestCouponLoading ||
                      couponLoading ||
                      eligibleSubtotal <= 0
                    }
                    className="flex-1 flex items-center justify-center gap-1 bg-indigo-600 text-white px-3 py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {bestCouponLoading ? (
                      <>
                        <LoaderCircle size={15} className="animate-spin" />
                        Finding...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        Best Deal
                      </>
                    )}
                  </button>
                </div>

                {couponMessage && (
                  <p
                    className={`text-xs mt-3 ${
                      couponError
                        ? "text-red-500"
                        : "text-emerald-600"
                    }`}
                  >
                    {couponMessage}
                  </p>
                )}
              </>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500">
                      Applied Coupon
                    </p>

                    <p className="font-bold text-emerald-700">
                      {appliedCoupon.code}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Store: {appliedCoupon.store || "all"}
                    </p>
                  </div>

                  <button
                    onClick={handleRemoveCoupon}
                    className="flex items-center gap-1 text-red-500 text-xs font-semibold"
                  >
                    <X size={15} />
                    Remove
                  </button>
                </div>

                <p className="text-xs text-emerald-600 mt-2">
                  You saved {formatPrice(discountAmount)}!
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Price Breakdown */}
      <section className="px-5 pb-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">

          <h3 className="font-semibold text-sm">
            Price Summary
          </h3>

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">
              Subtotal
            </span>

            <span className="font-medium">
              {formatPrice(totalCartValue)}
            </span>
          </div>

          {appliedCoupon && (
            <div className="flex justify-between text-xs text-gray-500">
              <span>
                Coupon eligible subtotal
              </span>

              <span>
                {formatPrice(appliedCoupon.subtotal)}
              </span>
            </div>
          )}

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">
              Coupon Discount
            </span>

            <span className="font-semibold text-emerald-600">
              - {formatPrice(discountAmount)}
            </span>
          </div>

          <div className="border-t pt-3 flex justify-between items-center">
            <span className="font-bold text-sm">
              Final Total
            </span>

            <span className="text-xl font-bold text-emerald-600">
              {formatPrice(finalTotal)}
            </span>
          </div>

        </div>
      </section>

      {/* Clear All Button */}
      {products.length > 0 && (
        <section className="px-5 mb-4">
          <button
            onClick={handleClearCart}
            disabled={clearLoading}
            className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-100 py-2.5 rounded-lg font-semibold text-sm hover:bg-red-100 disabled:opacity-60"
          >
            {clearLoading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Clearing Cart...
              </>
            ) : (
              <>
                <Trash size={16} />
                Clear All Products
              </>
            )}
          </button>
        </section>
      )}

      {/* Product List */}
      <section className="px-5 pb-5">
        {products.length === 0 ? (
          <div className="bg-white rounded-xl border p-8 text-center">
            <PackageOpen
              size={42}
              className="mx-auto text-gray-300"
            />

            <h3 className="font-semibold mt-3">
              Your cart is empty
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Detect and save products from your favorite stores.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((product) => {
              const price = parsePrice(product.price);

              return (
                <div
                  key={product.id}
                  className="bg-white border rounded-xl p-3"
                >
                  <div className="flex gap-3">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-20 h-20 object-contain rounded-lg bg-gray-50"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="text-gray-400" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold line-clamp-2">
                        {product.title}
                      </h3>

                      <p className="text-emerald-600 font-bold mt-2">
                        {product.price || "Price unavailable"}
                      </p>

                      <p className="text-xs text-gray-400 mt-1 truncate">
                        {product.store}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Management */}
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs font-medium text-gray-500">
                      Quantity
                    </p>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          handleQuantityChange(product.id, -1)
                        }
                        className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200"
                        title="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="font-semibold text-sm w-5 text-center">
                        {product.quantity}
                      </span>

                      <button
                        onClick={() =>
                          handleQuantityChange(product.id, 1)
                        }
                        className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200"
                        title="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Product Subtotal */}
                  <div className="flex justify-between items-center mt-3 pt-3 border-t">
                    <span className="text-xs text-gray-500">
                      Product subtotal
                    </span>

                    <span className="text-sm font-bold text-gray-900">
                      {price !== null
                        ? formatPrice(price * product.quantity)
                        : "Price unavailable"}
                    </span>
                  </div>

                  {/* Product Actions */}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleViewProduct(product.url)}
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white text-xs font-semibold py-2 rounded-lg hover:bg-emerald-700"
                    >
                      <ExternalLink size={14} />
                      View Product
                    </button>

                    <button
                      onClick={() => handleRemove(product.id)}
                      className="flex items-center justify-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100"
                    >
                      <Trash2 size={15} />

                      <span className="text-xs font-semibold">
                        Remove
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Cart;
