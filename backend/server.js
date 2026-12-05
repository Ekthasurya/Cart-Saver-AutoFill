
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import priceHistoryRoutes from "./routes/priceHistoryRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import comparisonRoutes from "./routes/comparisonRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import savingsRoutes from "./routes/savingsRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";

import { startPriceTrackingScheduler } from "./services/priceTrackingService.js";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// Allowed frontend origins
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "chrome-extension://mgceoicdbfibiphmojibohjhfomfpehp",
].filter(Boolean);

// CORS Configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without Origin (Postman, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// Middleware
app.use(helmet());

app.use(cors(corsOptions));

// Handle preflight requests
app.options(/.*/, cors(corsOptions));

app.use(express.json());

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Cart Saver API is running!",
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Cart Routes
app.use("/api/cart", cartRoutes);

// Coupon Routes
app.use("/api/coupons", couponRoutes);

// Wishlist Routes
app.use("/api/wishlist", wishlistRoutes);

// Price History Routes
app.use("/api/price-history", priceHistoryRoutes);

// Notification Routes
app.use("/api/notifications", notificationRoutes);

// Comparison Routes
app.use("/api/comparison", comparisonRoutes);

// Budget Routes
app.use("/api/budget", budgetRoutes);

// Purchase Routes
app.use("/api/purchases", purchaseRoutes);

// Analytics Routes
app.use("/api/analytics", analyticsRoutes);

// Savings Routes
app.use("/api/savings", savingsRoutes);

// Recommendation Routes
app.use("/api/recommendations", recommendationRoutes);

// Connect Database and Start Server
const startServer = async () => {
  try {
    await connectDB();

    startPriceTrackingScheduler();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
