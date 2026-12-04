
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Basic account details
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    // Smart Autofill profile
    autofillProfile: {
      phone: {
        type: String,
        trim: true,
        default: "",
      },

      address: {
        addressLine1: {
          type: String,
          trim: true,
          default: "",
        },

        addressLine2: {
          type: String,
          trim: true,
          default: "",
        },

        city: {
          type: String,
          trim: true,
          default: "",
        },

        state: {
          type: String,
          trim: true,
          default: "",
        },

        postalCode: {
          type: String,
          trim: true,
          default: "",
        },

        country: {
          type: String,
          trim: true,
          default: "",
        },
      },
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
