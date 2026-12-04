
import Comparison from "../models/Comparison.js";

// Add product to comparison
export const addToComparison = async (req, res) => {
  try {
    const {
      productId,
      title,
      price,
      image,
      url,
      store,
    } = req.body;

    if (
      !productId ||
      !title ||
      price === undefined ||
      !url ||
      !store
    ) {
      return res.status(400).json({
        success: false,
        message: "Required product details are missing.",
      });
    }

    if (
      !["amazon", "flipkart", "ebay"].includes(store)
    ) {
      return res.status(400).json({
        success: false,
        message: "Unsupported store.",
      });
    }

    const numericPrice = Number(price);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid product price.",
      });
    }

    let comparison = await Comparison.findOne({
      user: req.user._id,
    });

    if (!comparison) {
      comparison = new Comparison({
        user: req.user._id,
        products: [],
      });
    }

    const existingProduct = comparison.products.find(
      (product) =>
        product.productId === String(productId) &&
        product.store === store
    );

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "Product already exists in comparison.",
      });
    }

    if (comparison.products.length >= 4) {
      return res.status(400).json({
        success: false,
        message: "You can compare up to 4 products.",
      });
    }

    comparison.products.push({
      productId: String(productId),
      title,
      price: numericPrice,
      image: image || "",
      url,
      store,
    });

    await comparison.save();

    res.status(201).json({
      success: true,
      message: "Product added to comparison successfully.",
      comparison,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get comparison products
export const getComparison = async (req, res) => {
  try {
    const comparison = await Comparison.findOne({
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      products: comparison?.products || [],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove product from comparison
export const removeFromComparison = async (req, res) => {
  try {
    const { productId, store } = req.params;

    const comparison = await Comparison.findOne({
      user: req.user._id,
    });

    if (!comparison) {
      return res.status(404).json({
        success: false,
        message: "Comparison list not found.",
      });
    }

    comparison.products = comparison.products.filter(
      (product) =>
        !(
          product.productId === productId &&
          product.store === store
        )
    );

    await comparison.save();

    res.status(200).json({
      success: true,
      message: "Product removed from comparison.",
      products: comparison.products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Clear comparison list
export const clearComparison = async (req, res) => {
  try {
    const comparison = await Comparison.findOne({
      user: req.user._id,
    });

    if (!comparison) {
      return res.status(200).json({
        success: true,
        message: "Comparison list is already empty.",
        products: [],
      });
    }

    comparison.products = [];

    await comparison.save();

    res.status(200).json({
      success: true,
      message: "Comparison list cleared successfully.",
      products: [],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
