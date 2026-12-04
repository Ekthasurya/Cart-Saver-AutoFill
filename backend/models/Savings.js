
import mongoose from "mongoose";

const savingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["coupon", "price_drop"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
    },

    store: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },

    productTitle: {
      type: String,
      default: "",
      trim: true,
    },

    couponCode: {
      type: String,
      default: "",
      uppercase: true,
      trim: true,
    },

    originalPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    paidPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    savedAt: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

savingsSchema.index({
  user: 1,
  savedAt: -1,
});

const Savings = mongoose.model("Savings", savingsSchema);

export default Savings;
