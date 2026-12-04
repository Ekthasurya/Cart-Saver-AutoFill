
import Purchase from "../models/Purchase.js";

// Record a completed purchase
export const createPurchase = async (req, res) => {
  try {
    const { items, currency = "INR", notes = "" } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one purchased product is required.",
      });
    }

    if (
      !items.every(
        (item) =>
          item.id &&
          item.title &&
          item.url &&
          item.store &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) >= 1
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchased product details.",
      });
    }

    const normalizedItems = items.map((item) => ({
      id: String(item.id),
      title: String(item.title),
      price: String(item.price || ""),
      image: String(item.image || ""),
      url: String(item.url),
      store: String(item.store),
      quantity: Number(item.quantity),
      category: String(item.category || "Other"),
    }));

    // Parse product prices and calculate total
    const totalAmount = normalizedItems.reduce((total, item) => {
      const numericPrice = Number(
        item.price.replace(/[^\d.]/g, "")
      );

      if (!Number.isFinite(numericPrice)) {
        return total;
      }

      return total + numericPrice * item.quantity;
    }, 0);

    const purchase = await Purchase.create({
      user: req.user._id,
      items: normalizedItems,
      totalAmount,
      currency,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Purchase recorded successfully.",
      purchase,
    });
  } catch (error) {
    console.error("Create purchase error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record purchase.",
    });
  }
};

// Get logged-in user's purchase history
export const getPurchaseHistory = async (req, res) => {
  try {
    const purchases = await Purchase.find({
      user: req.user._id,
    }).sort({ purchaseDate: -1 });

    return res.status(200).json({
      success: true,
      count: purchases.length,
      purchases,
    });
  } catch (error) {
    console.error("Get purchase history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchase history.",
    });
  }
};

// Delete a purchase record
export const deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findOneAndDelete({
      _id: req.params.purchaseId,
      user: req.user._id,
    });

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Purchase record deleted successfully.",
    });
  } catch (error) {
    console.error("Delete purchase error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete purchase record.",
    });
  }
};
