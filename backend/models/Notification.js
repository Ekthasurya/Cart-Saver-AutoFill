
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["price_drop"],
      default: "price_drop",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    productId: {
      type: String,
      required: true,
    },

    productUrl: {
      type: String,
      required: true,
    },

    store: {
      type: String,
      enum: ["amazon", "flipkart", "ebay"],
      required: true,
    },

    oldPrice: {
      type: Number,
      min: 0,
      required: true,
    },

    newPrice: {
      type: Number,
      min: 0,
      required: true,
    },

    // Optional because general price-drop alerts
    // don't necessarily have a target price.
    targetPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
