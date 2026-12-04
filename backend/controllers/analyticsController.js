
import Purchase from "../models/Purchase.js";

// Get monthly spending analytics
export const getMonthlySpending = async (req, res) => {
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

      // Convert price into a number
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
        },
      },

      // Group by month and currency
      {
        $group: {
          _id: {
            month: {
              $month: "$purchaseDate",
            },
            currency: {
              $ifNull: ["$currency", "INR"],
            },
          },

          totalSpent: {
            $sum: {
              $multiply: [
                "$numericPrice",
                {
                  $ifNull: ["$items.quantity", 1],
                },
              ],
            },
          },

          purchaseCount: {
            $addToSet: "$_id",
          },

          productCount: {
            $sum: {
              $ifNull: ["$items.quantity", 1],
            },
          },
        },
      },

      // Format response
      {
        $project: {
          _id: 0,
          month: "$_id.month",
          currency: "$_id.currency",
          totalSpent: {
            $round: ["$totalSpent", 2],
          },
          purchaseCount: {
            $size: "$purchaseCount",
          },
          productCount: 1,
        },
      },

      {
        $sort: {
          currency: 1,
          month: 1,
        },
      },
    ]);

    const currencies = [
      ...new Set(analytics.map((item) => item.currency)),
    ];

    // Create 12 monthly records for each currency
    const monthlyData = currencies.flatMap((currency) => {
      return Array.from({ length: 12 }, (_, index) => {
        const month = index + 1;

        const existingRecord = analytics.find(
          (item) =>
            item.month === month &&
            item.currency === currency
        );

        return {
          month,
          monthName: new Date(
            selectedYear,
            index,
            1
          ).toLocaleString("en-US", {
            month: "long",
          }),
          currency,
          totalSpent: existingRecord?.totalSpent || 0,
          purchaseCount: existingRecord?.purchaseCount || 0,
          productCount: existingRecord?.productCount || 0,
        };
      });
    });

    return res.status(200).json({
      success: true,
      year: selectedYear,
      currencies,
      analytics: monthlyData,
    });
  } catch (error) {
    console.error("Monthly spending analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to calculate monthly spending.",
    });
  }
};
