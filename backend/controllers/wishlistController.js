
import Wishlist from "../models/Wishlist.js";

// Get user's wishlist
export const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      wishlist: wishlist || { products: [] },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist.",
      error: error.message,
    });
  }
};

// Add product to wishlist
export const addToWishlist = async (req, res) => {
  try {
    const {
      productId,
      title,
      price,
      image,
      url,
      store,
      targetPrice,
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

    const existingWishlist = await Wishlist.findOne({
      user: req.user._id,
    });

    if (
      existingWishlist?.products.some(
        (product) => product.url === url
      )
    ) {
      return res.status(409).json({
        success: false,
        message: "Product already exists in wishlist.",
      });
    }

    const product = {
      productId,
      title,
      price,
      image: image || "",
      url,
      store,
      targetPrice: targetPrice ?? null,
    };

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $setOnInsert: { user: req.user._id },
        $push: { products: product },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(201).json({
      success: true,
      message: "Product added to wishlist.",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add product to wishlist.",
      error: error.message,
    });
  }
};

// Remove product from wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $pull: {
          products: { productId },
        },
      },
      {
        new: true,
      }
    );

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist.",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to remove product.",
      error: error.message,
    });
  }
};

// Update product target price
export const updateTargetPrice = async (req, res) => {
  try {
    const { productId } = req.params;
    const { targetPrice } = req.body;

    if (
      typeof targetPrice !== "number" ||
      !Number.isFinite(targetPrice) ||
      targetPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid target price.",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      {
        user: req.user._id,
        "products.productId": productId,
      },
      {
        $set: {
          "products.$.targetPrice": targetPrice,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist product not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Target price updated.",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update target price.",
      error: error.message,
    });
  }
};
