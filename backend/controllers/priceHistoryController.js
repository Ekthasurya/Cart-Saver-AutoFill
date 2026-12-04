
import PriceHistory from "../models/PriceHistory.js";
import Wishlist from "../models/Wishlist.js";
import Notification from "../models/Notification.js";

// Record a product price and generate price-drop alerts
export const recordPrice = async (req, res) => {
  try {
    const {
      productId,
      title,
      store,
      url,
      price,
    } = req.body;

    if (
      !productId ||
      !title ||
      !store ||
      !url ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All product price details are required.",
      });
    }

    const selectedStore = String(store).trim().toLowerCase();

    if (!["amazon", "flipkart", "ebay"].includes(selectedStore)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store.",
      });
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid product price.",
      });
    }

    // Get previous recorded price
    const previousRecord = await PriceHistory.findOne({
      productId,
      store: selectedStore,
    }).sort({ recordedAt: -1 });

    const previousPrice = previousRecord?.price ?? null;

    // Save current price
    const priceRecord = await PriceHistory.create({
      productId,
      title,
      store: selectedStore,
      url,
      price,
    });

    // Find users who saved this product
    const wishlists = await Wishlist.find({
      "products.productId": productId,
      "products.store": selectedStore,
    });

    const alerts = [];

    // Check whether the price has dropped
    const isPriceDropped =
      previousPrice !== null && price < previousPrice;

    const percentageDrop = isPriceDropped
      ? Math.round(
          ((previousPrice - price) / previousPrice) * 10000
        ) / 100
      : 0;

    for (const wishlist of wishlists) {
      const product = wishlist.products.find(
        (item) =>
          item.productId === productId &&
          item.store === selectedStore
      );

      if (!product) {
        continue;
      }

      const targetPrice = product.targetPrice ?? null;

      // Check target-price eligibility
      const reachedTarget =
        targetPrice !== null && price <= targetPrice;

      const crossedTarget =
        reachedTarget &&
        (
          previousPrice === null ||
          previousPrice > targetPrice
        );

      // General price-drop alert
      const shouldSendDropAlert = isPriceDropped;

      // Skip if neither alert condition is met
      if (!shouldSendDropAlert && !crossedTarget) {
        continue;
      }

      // Prevent duplicate alerts for the same recorded price
      const existingAlert = await Notification.findOne({
        user: wishlist.user,
        productId,
        store: selectedStore,
        oldPrice: previousPrice ?? product.price,
        newPrice: price,
      });

      if (existingAlert) {
        continue;
      }

      const oldPrice = previousPrice ?? product.price;

      if (
        !Number.isFinite(oldPrice) ||
        oldPrice <= price
      ) {
        continue;
      }

      const notification = await Notification.create({
        user: wishlist.user,
        type: "price_drop",
        title: crossedTarget
          ? "Target Price Reached!"
          : "Price Drop Alert!",
        message: crossedTarget
          ? `${title} is now available for ₹${price}. Your target price was ₹${targetPrice}.`
          : `${title} price dropped from ₹${oldPrice} to ₹${price}. You save ${percentageDrop}%.`,
        productId,
        productUrl: url,
        store: selectedStore,
        oldPrice,
        newPrice: price,
        targetPrice,
      });

      alerts.push(notification);
    }

    return res.status(201).json({
      success: true,
      message: "Product price recorded successfully.",
      priceRecord,
      priceDropped: isPriceDropped,
      previousPrice,
      currentPrice: price,
      percentageDrop,
      alertsCreated: alerts.length,
      alerts,
    });
  } catch (error) {
    console.error("Record price error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record product price.",
      error: error.message,
    });
  }
};

// Get product price history
export const getPriceHistory = async (req, res) => {
  try {
    const { productId } = req.params;
    const { store } = req.query;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const filter = { productId };

    if (store) {
      filter.store = store;
    }

    const history = await PriceHistory.find(filter)
      .sort({ recordedAt: 1 })
      .limit(365);

    if (!history.length) {
      return res.status(404).json({
        success: false,
        message: "No price history found.",
      });
    }

    const prices = history.map((record) => record.price);

    const lowestPrice = Math.min(...prices);
    const highestPrice = Math.max(...prices);
    const currentPrice = prices[prices.length - 1];

    return res.status(200).json({
      success: true,
      count: history.length,
      summary: {
        currentPrice,
        lowestPrice,
        highestPrice,
      },
      history,
    });
  } catch (error) {
    console.error("Get price history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch price history.",
      error: error.message,
    });
  }
};
