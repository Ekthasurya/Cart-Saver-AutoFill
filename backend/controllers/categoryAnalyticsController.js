
import Purchase from "../models/Purchase.js";

// Get category-based spending analytics
export const getCategorySpending = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const selectedYear = Number(year);

    // Validate year
    if (
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid year.",
      });
    }

    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear + 1, 0, 1);

    const analytics = await Purchase.aggregate([
      {
        $match: {
          user: req.user._id,
          purchaseDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },

      {
        $unwind: "$items",
      },

      // Convert price strings into numbers
      {
        $addFields: {
          numericPrice: {
            $convert: {
              input: {
                $ifNull: ["$items.price", "0"],
              },
              to: "double",
              onError: 0,
              onNull: 0,
            },
          },

          itemQuantity: {
            $ifNull: ["$items.quantity", 1],
          },
        },
      },

      // Group by category and currency
      {
        $group: {
          _id: {
            category: {
              $ifNull: ["$items.category", "Other"],
            },
            currency: {
              $ifNull: ["$currency", "INR"],
            },
          },

          totalSpent: {
            $sum: {
              $multiply: [
                "$numericPrice",
                "$itemQuantity",
              ],
            },
          },

          productCount: {
            $sum: "$itemQuantity",
          },

          purchaseCount: {
            $addToSet: "$_id",
          },
        },
      },

      // Format response
      {
        $project: {
          _id: 0,
          category: "$_id.category",
          currency: "$_id.currency",
          totalSpent: {
            $round: ["$totalSpent", 2],
          },
          productCount: 1,
          purchaseCount: {
            $size: "$purchaseCount",
          },
        },
      },

      // Sort by currency and spending
      {
        $sort: {
          currency: 1,
          totalSpent: -1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      year: selectedYear,
      analytics,
    });
  } catch (error) {
    console.error("Category analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to calculate category spending.",
    });
  }
};
