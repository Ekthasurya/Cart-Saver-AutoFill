
import Coupon from "../models/Coupon.js";
import Cart from "../models/Cart.js";

// Calculate coupon discount
const calculateDiscount = (coupon, subtotal) => {
  let discount = 0;

  if (coupon.discountType === "percentage") {
    discount = (subtotal * coupon.discountValue) / 100;

    if (coupon.maxDiscount !== null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }

  return Math.min(
    Math.round(discount * 100) / 100,
    subtotal
  );
};

// Apply coupon
export const applyCoupon = async (req, res) => {
  try {
    const { code, subtotal, store = "all" } = req.body;

    if (!code || subtotal === undefined) {
      return res.status(400).json({
        success: false,
        message: "Coupon code and subtotal are required.",
      });
    }

    const cartSubtotal = Number(subtotal);

    if (!Number.isFinite(cartSubtotal) || cartSubtotal < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart subtotal.",
      });
    }

    const selectedStore = String(store).trim().toLowerCase();

    const allowedStores = [
      "all",
      "amazon",
      "flipkart",
      "ebay",
    ];

    if (!allowedStores.includes(selectedStore)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store selection.",
      });
    }

    const coupon = await Coupon.findOne({
      code: String(code).trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid or inactive coupon code.",
      });
    }

    if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "This coupon has expired.",
      });
    }

    if (
      coupon.store !== "all" &&
      coupon.store !== selectedStore
    ) {
      return res.status(400).json({
        success: false,
        message: `This coupon is valid only for ${coupon.store}. Please select ${coupon.store} in your cart.`,
      });
    }

    if (cartSubtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${coupon.minOrderAmount}.`,
      });
    }

    const discount = calculateDiscount(
      coupon,
      cartSubtotal
    );

    const total =
      Math.round((cartSubtotal - discount) * 100) / 100;

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully.",

      coupon: {
        code: coupon.code,
        store: coupon.store,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },

      selectedStore,
      subtotal: cartSubtotal,
      discount,
      total,
    });
  } catch (error) {
    console.error("Apply coupon error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to apply coupon.",
    });
  }
};

// Suggest the best eligible coupon
export const suggestBestCoupon = async (req, res) => {
  try {
    const { subtotal, store = "all" } = req.query;

    if (subtotal === undefined) {
      return res.status(400).json({
        success: false,
        message: "Cart subtotal is required.",
      });
    }

    const cartSubtotal = Number(subtotal);

    if (!Number.isFinite(cartSubtotal) || cartSubtotal <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart subtotal.",
      });
    }

    const selectedStore = String(store).trim().toLowerCase();

    const allowedStores = [
      "all",
      "amazon",
      "flipkart",
      "ebay",
    ];

    if (!allowedStores.includes(selectedStore)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store selection.",
      });
    }

    // Find active coupons for the selected store
    const coupons = await Coupon.find({
      isActive: true,
      store: {
        $in: ["all", selectedStore],
      },
    });

    const now = new Date();

    // Filter eligible coupons and calculate discounts
    const eligibleCoupons = coupons
      .filter((coupon) => {
        const notExpired =
          !coupon.expiresAt || coupon.expiresAt > now;

        const meetsMinimum =
          cartSubtotal >= coupon.minOrderAmount;

        return notExpired && meetsMinimum;
      })
      .map((coupon) => ({
        code: coupon.code,
        store: coupon.store,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount: calculateDiscount(
          coupon,
          cartSubtotal
        ),
      }))
      .filter((coupon) => coupon.discount > 0)
      .sort((a, b) => b.discount - a.discount);

    if (eligibleCoupons.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No eligible coupons found.",
        bestCoupon: null,
        subtotal: cartSubtotal,
        discount: 0,
        total: cartSubtotal,
      });
    }

    const bestCoupon = eligibleCoupons[0];

    const total =
      Math.round(
        (cartSubtotal - bestCoupon.discount) * 100
      ) / 100;

    return res.status(200).json({
      success: true,
      message: "Best coupon found successfully.",

      bestCoupon,
      selectedStore,
      subtotal: cartSubtotal,
      discount: bestCoupon.discount,
      total,
    });
  } catch (error) {
    console.error("Best coupon suggestion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to find the best coupon.",
    });
  }
};

// Recommend the best coupons based on the user's saved cart
export const getCartCouponRecommendations = async (req, res) => {
  try {
    // Get user's cart
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Your cart is empty.",
        recommendations: [],
        storeSubtotals: [],
      });
    }

    // Calculate subtotal separately for each store
    const storeTotals = {};

    cart.items.forEach((item) => {
      const store = String(item.store || "")
        .trim()
        .toLowerCase();

      if (!["amazon", "flipkart", "ebay"].includes(store)) {
        return;
      }

      // Convert price strings such as ₹1,299 into numbers
      const price = Number(
        String(item.price || "").replace(/[^0-9.-]/g, "")
      );

      const quantity = Number(item.quantity || 1);

      if (
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        return;
      }

      storeTotals[store] =
        (storeTotals[store] || 0) + price * quantity;
    });

    const storeEntries = Object.entries(storeTotals)
      .map(([store, subtotal]) => ({
        store,
        subtotal: Math.round(subtotal * 100) / 100,
      }))
      .filter((entry) => entry.subtotal > 0);

    if (storeEntries.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No valid cart items found.",
        recommendations: [],
        storeSubtotals: [],
      });
    }

    // Find active coupons
    const now = new Date();

    const coupons = await Coupon.find({
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: now } },
      ],
    });

    const recommendations = [];

    // Evaluate coupons separately for each store
    storeEntries.forEach(({ store, subtotal }) => {
      coupons.forEach((coupon) => {
        if (
          coupon.store !== "all" &&
          coupon.store !== store
        ) {
          return;
        }

        const meetsMinimum =
          subtotal >= coupon.minOrderAmount;

        if (!meetsMinimum) {
          return;
        }

        const discount = calculateDiscount(
          coupon,
          subtotal
        );

        if (discount <= 0) {
          return;
        }

        recommendations.push({
          code: coupon.code,
          store,
          couponStore: coupon.store,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minOrderAmount: coupon.minOrderAmount,
          maxDiscount: coupon.maxDiscount,
          subtotal,
          discount,
          total:
            Math.round((subtotal - discount) * 100) / 100,
          savingsPercentage:
            Math.round((discount / subtotal) * 10000) / 100,
          expiresAt: coupon.expiresAt,
        });
      });
    });

    // Show the highest savings first
    recommendations.sort(
      (a, b) => b.discount - a.discount
    );

    return res.status(200).json({
      success: true,
      message: recommendations.length
        ? "Smart coupon recommendations generated successfully."
        : "No eligible coupons found for your cart.",

      storeSubtotals: storeEntries,

      recommendations,
      totalRecommendations: recommendations.length,
    });
  } catch (error) {
    console.error(
      "Cart coupon recommendations error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to generate coupon recommendations.",
    });
  }
};
