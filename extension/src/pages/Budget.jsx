import { useEffect, useState } from "react";
import {
  Wallet,
  IndianRupee,
  Save,
  LoaderCircle,
  TrendingUp,
  PiggyBank,
} from "lucide-react";

import {
  getBudget,
  updateBudget,
} from "../services/budgetService";

const Budget = () => {
  const [budget, setBudget] = useState(null);
  const [monthlyLimit, setMonthlyLimit] = useState("10000");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadBudget = async () => {
      try {
        const response = await getBudget();

        const data = response.budget;

        setBudget(data);
        setMonthlyLimit(String(data.monthlyLimit));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadBudget();
  }, []);

  const handleUpdateBudget = async (e) => {
    e.preventDefault();

    const amount = Number(monthlyLimit);

    if (!Number.isFinite(amount) || amount < 0) {
      setError("Please enter a valid budget.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await updateBudget(amount, "INR");

      setBudget(response.budget);
      setMonthlyLimit(String(response.budget.monthlyLimit));
      setMessage("Monthly budget updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: budget?.currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-5 text-white">
      <div>
        <div className="flex items-center gap-3">
          <Wallet size={30} className="text-blue-400" />
          <h1 className="text-2xl font-bold">Budget Planner</h1>
        </div>

        <p className="mt-2 text-sm text-gray-400">
          Manage your monthly shopping budget.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
          {message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-700 bg-gray-900 p-5">
          <div className="flex items-center gap-3 text-gray-400">
            <PiggyBank size={22} />
            Monthly Budget
          </div>

          <h2 className="mt-4 text-3xl font-bold">
            {formatPrice(budget?.monthlyLimit)}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-700 bg-gray-900 p-5">
          <div className="flex items-center gap-3 text-gray-400">
            <TrendingUp size={22} />
            Budget Status
          </div>

          <h2 className="mt-4 text-xl font-bold text-blue-400">
            Ready to Track
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Spending analytics will be connected in the next step.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleUpdateBudget}
        className="rounded-xl border border-gray-700 bg-gray-900 p-5"
      >
        <h2 className="mb-5 text-lg font-semibold">
          Update Monthly Budget
        </h2>

        <label className="mb-2 block text-sm text-gray-400">
          Monthly Budget Limit
        </label>

        <div className="mb-5 flex items-center gap-3 rounded-lg border border-gray-700 px-4">
          <IndianRupee size={20} className="text-gray-400" />

          <input
            type="number"
            min="0"
            step="1"
            value={monthlyLimit}
            onChange={(e) => setMonthlyLimit(e.target.value)}
            placeholder="Enter monthly budget"
            className="w-full bg-transparent py-3 text-white outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}

          {saving ? "Saving..." : "Save Budget"}
        </button>
      </form>
    </div>
  );
};

export default Budget;