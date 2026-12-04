
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Coupon from "./models/Coupon.js";

dotenv.config();

const coupons = [
  {
    code: "SAVE10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscount: 1000,
    store: "all",
    isActive: true,
  },
  {
    code: "SAVE20",
    discountType: "percentage",
    discountValue: 20,
    minOrderAmount: 1000,
    maxDiscount: 2000,
    store: "amazon",
    isActive: true,
  },
  {
    code: "FLAT100",
    discountType: "fixed",
    discountValue: 100,
    minOrderAmount: 500,
    store: "flipkart",
    isActive: true,
  },
];

const seedCoupons = async () => {
  try {
    await connectDB();

    for (const coupon of coupons) {
      await Coupon.findOneAndUpdate(
        { code: coupon.code },
        { $set: coupon },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );
    }

    console.log("Coupons seeded successfully!");

    process.exit(0);
  } catch (error) {
    console.error("Coupon seeding failed:", error);
    process.exit(1);
  }
};

seedCoupons();
