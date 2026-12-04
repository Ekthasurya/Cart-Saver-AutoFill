
import mongoose from "mongoose";

const comparisonSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    products: [
      {
        productId: {
          type: String,
          required: true,
        },

        title: {
          type: String,
          required: true,
        },

        price: {
          type: Number,
          required: true,
          min: 0,
        },

        image: {
          type: String,
          default: "",
        },

        url: {
          type: String,
          required: true,
        },

        store: {
          type: String,
          enum: ["amazon", "flipkart", "ebay"],
          required: true,
        },

        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

comparisonSchema.index({ user: 1, updatedAt: -1 });

const Comparison = mongoose.model(
  "Comparison",
  comparisonSchema
);

export default Comparison;
