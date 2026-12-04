
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
};

// Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

// Get Current Logged-in User
export const getCurrentUser = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        autofillProfile: req.user.autofillProfile,
      },
    });
  } catch (error) {
    console.error("Get Current User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user details.",
    });
  }
};

// Update Smart Autofill Profile
export const updateAutofillProfile = async (req, res) => {
  try {
    const { phone, address } = req.body;

    if (
      phone !== undefined &&
      typeof phone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be a string.",
      });
    }

    if (
      address !== undefined &&
      (typeof address !== "object" ||
        address === null ||
        Array.isArray(address))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid address details.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const currentProfile = user.autofillProfile || {};
    const currentAddress = currentProfile.address || {};

    const addressFields = [
      "addressLine1",
      "addressLine2",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    const updatedAddress = { ...currentAddress.toObject?.() || currentAddress };

    if (address !== undefined) {
      for (const field of addressFields) {
        if (address[field] !== undefined) {
          if (typeof address[field] !== "string") {
            return res.status(400).json({
              success: false,
              message: `${field} must be a string.`,
            });
          }

          updatedAddress[field] = address[field].trim();
        }
      }
    }

    user.autofillProfile = {
      phone:
        phone !== undefined
          ? phone.trim()
          : currentProfile.phone || "",
      address: updatedAddress,
    };

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Autofill profile updated successfully.",
      autofillProfile: user.autofillProfile,
    });
  } catch (error) {
    console.error("Update Autofill Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update autofill profile.",
    });
  }
};
