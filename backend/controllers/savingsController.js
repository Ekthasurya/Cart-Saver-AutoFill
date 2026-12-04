
import Savings from "../models/Savings.js";

// Record savings
export const createSavings = async (req, res) => {
  try {
    const {
      type,
      amount,
      currency = "INR",
      store = "",
      productTitle = "",
      couponCode = "",
      originalPrice,
      paidPrice,
      notes = "",
    } = req.body;

    if (!["coupon", "price_drop"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid savings type.",
      });
    }

    const savingsAmount = Number(amount);

    if (
      !Number.isFinite(savingsAmount) ||
      savingsAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Savings amount must be greater than zero.",
      });
    }

    if (type === "price_drop") {
      const original = Number(originalPrice);
      const paid = Number(paidPrice);

      if (
        !Number.isFinite(original) ||
        !Number.isFinite(paid) ||
        original <= paid ||
        paid < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Original price must be greater than paid price.",
        });
      }

      if (Math.abs(original - paid - savingsAmount) > 0.01) {
        return res.status(400).json({
          success: false,
          message: "Savings amount must equal original price minus paid price.",
        });
      }
    }

    const savings = await Savings.create({
      user: req.user._id,
      type,
      amount: savingsAmount,
      currency,
      store,
      productTitle,
      couponCode: type === "coupon" ? couponCode : "",
      originalPrice:
        type === "price_drop" ? Number(originalPrice) : null,
      paidPrice:
        type === "price_drop" ? Number(paidPrice) : null,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Savings recorded successfully.",
      savings,
    });
  } catch (error) {
    console.error("Create savings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record savings.",
    });
  }
};

// Get logged-in user's savings
export const getSavings = async (req, res) => {
  try {
    const savings = await Savings.find({
      user: req.user._id,
    }).sort({ savedAt: -1 });

    const totalSavings = savings.reduce(
      (total, item) => total + item.amount,
      0
    );

    return res.status(200).json({
      success: true,
      count: savings.length,
      totalSavings,
      savings,
    });
  } catch (error) {
    console.error("Get savings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch savings.",
    });
  }
};

// Delete a savings record
export const deleteSavings = async (req, res) => {
  try {
    const savings = await Savings.findOneAndDelete({
      _id: req.params.savingsId,
      user: req.user._id,
    });

    if (!savings) {
      return res.status(404).json({
        success: false,
        message: "Savings record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Savings record deleted successfully.",
    });
  } catch (error) {
    console.error("Delete savings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete savings record.",
    });
  }
};
