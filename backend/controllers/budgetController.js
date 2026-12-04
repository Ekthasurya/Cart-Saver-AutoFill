import Budget from "../models/Budget.js";

// Get user's budget
export const getBudget = async (req, res) => {
  try {
    let budget = await Budget.findOne({
      user: req.user._id,
    });

    if (!budget) {
      budget = await Budget.create({
        user: req.user._id,
        monthlyLimit: 10000,
      });
    }

    res.status(200).json({
      success: true,
      budget,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create or update user's budget
export const updateBudget = async (req, res) => {
  try {
    const { monthlyLimit, currency } = req.body;

    if (
      monthlyLimit === undefined ||
      !Number.isFinite(Number(monthlyLimit)) ||
      Number(monthlyLimit) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid monthly budget.",
      });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          monthlyLimit: Number(monthlyLimit),
          ...(currency ? { currency } : {}),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Budget updated successfully.",
      budget,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};