
import { useEffect, useState } from "react";

import {
  BarChart3,
  RefreshCw,
  LoaderCircle,
  CalendarDays,
  TrendingUp,
  ShoppingBag,
  Wallet,
} from "lucide-react";

import {
  getMonthlySpending,
  getCategorySpending,
} from "../services/analyticsService";

const currentYear = new Date().getFullYear();

const formatCurrency = (amount, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
  }
};

const Analytics = () => {
  const [year, setYear] = useState(currentYear);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [monthly, category] = await Promise.all([
        getMonthlySpending(year),
        getCategorySpending(year),
      ]);

      setMonthlyData(monthly.analytics || []);
      setCategoryData(category.analytics || []);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [year]);

  // Monthly totals separated by currency
  const monthlyTotals = monthlyData.reduce((totals, item) => {
    const currency = item.currency || "INR";

    totals[currency] =
      (totals[currency] || 0) + Number(item.totalSpent || 0);

    return totals;
  }, {});

  // Category totals separated by currency
  const categoryTotals = categoryData.reduce((totals, item) => {
    const currency = item.currency || "INR";

    totals[currency] =
      (totals[currency] || 0) + Number(item.totalSpent || 0);

    return totals;
  }, {});

  const totalPurchases = categoryData.reduce(
    (sum, item) => sum + Number(item.purchaseCount || 0),
    0
  );

  // Group category records by currency
  const categoriesByCurrency = categoryData.reduce((groups, item) => {
    const currency = item.currency || "INR";

    if (!groups[currency]) {
      groups[currency] = [];
    }

    groups[currency].push(item);

    return groups;
  }, {});

  // Get distinct currencies
  const monthlyCurrencies = Object.keys(monthlyTotals);
  const categoryCurrencies = Object.keys(categoriesByCurrency);

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Spending Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Understand your shopping and spending patterns.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {Array.from(
                { length: 5 },
                (_, index) => currentYear - index
              ).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {/* Monthly Spending */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Monthly Spending Total
                  </p>

                  <Wallet className="text-blue-600" size={22} />
                </div>

                <div className="mt-3 space-y-1">
                  {monthlyCurrencies.length === 0 ? (
                    <p className="text-xl font-bold text-slate-900">
                      No spending
                    </p>
                  ) : (
                    monthlyCurrencies.map((currency) => (
                      <h2
                        key={currency}
                        className="text-2xl font-bold text-slate-900"
                      >
                        {formatCurrency(
                          monthlyTotals[currency],
                          currency
                        )}
                      </h2>
                    ))
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Recorded in {year}
                </p>
              </div>

              {/* Categories */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Categories
                  </p>

                  <BarChart3 className="text-purple-600" size={22} />
                </div>

                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  {categoryData.length}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Category and currency records
                </p>
              </div>

              {/* Purchase Count */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Purchase Count
                  </p>

                  <ShoppingBag className="text-green-600" size={22} />
                </div>

                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                  {totalPurchases}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Recorded purchases by category
                </p>
              </div>
            </div>

            {/* Monthly Spending */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-6 flex items-center gap-2">
                <CalendarDays className="text-blue-600" size={20} />

                <h2 className="text-lg font-semibold text-slate-900">
                  Monthly Spending
                </h2>
              </div>

              {monthlyData.length === 0 ? (
                <p className="py-10 text-center text-slate-500">
                  No monthly spending data available.
                </p>
              ) : (
                <div className="space-y-8">
                  {monthlyCurrencies.map((currency) => {
                    const currencyMonths = monthlyData.filter(
                      (item) => (item.currency || "INR") === currency
                    );

                    const maxAmount = Math.max(
                      ...currencyMonths.map(
                        (item) => Number(item.totalSpent || 0)
                      ),
                      1
                    );

                    return (
                      <div key={currency}>
                        <h3 className="mb-4 font-semibold text-slate-700">
                          Spending in {currency}
                        </h3>

                        <div className="space-y-4">
                          {currencyMonths.map((item) => {
                            const amount = Number(item.totalSpent || 0);
                            const percentage = (amount / maxAmount) * 100;

                            return (
                              <div key={`${currency}-${item.month}`}>
                                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                  <span className="font-medium text-slate-700">
                                    {item.monthName ||
                                      `Month ${item.month}`}
                                  </span>

                                  <span className="font-semibold text-slate-900">
                                    {formatCurrency(amount, currency)}
                                  </span>
                                </div>

                                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-blue-600 transition-all"
                                    style={{
                                      width: `${percentage}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Category Spending */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-6 flex items-center gap-2">
                <TrendingUp className="text-purple-600" size={20} />

                <h2 className="text-lg font-semibold text-slate-900">
                  Category-wise Spending
                </h2>
              </div>

              {categoryData.length === 0 ? (
                <p className="py-10 text-center text-slate-500">
                  No category spending data available.
                </p>
              ) : (
                <div className="space-y-8">
                  {categoryCurrencies.map((currency) => {
                    const items = categoriesByCurrency[currency];

                    const maxAmount = Math.max(
                      ...items.map(
                        (item) => Number(item.totalSpent || 0)
                      ),
                      1
                    );

                    return (
                      <div key={currency}>
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold text-slate-700">
                            Spending in {currency}
                          </h3>

                          <p className="text-sm font-semibold text-slate-900">
                            Total:{" "}
                            {formatCurrency(
                              categoryTotals[currency],
                              currency
                            )}
                          </p>
                        </div>

                        <div className="space-y-5">
                          {items.map((item, index) => {
                            const amount = Number(item.totalSpent || 0);
                            const percentage = (amount / maxAmount) * 100;

                            return (
                              <div
                                key={`${currency}-${item.category}-${index}`}
                              >
                                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                  <div>
                                    <p className="font-medium capitalize text-slate-700">
                                      {item.category || "Other"}
                                    </p>

                                    <p className="text-xs text-slate-400">
                                      {item.productCount || 0} products
                                    </p>
                                  </div>

                                  <span className="font-semibold text-slate-900">
                                    {formatCurrency(amount, currency)}
                                  </span>
                                </div>

                                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-purple-600 transition-all"
                                    style={{
                                      width: `${percentage}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <p className="text-xs text-slate-500">
              Analytics are calculated from manually recorded purchase
              history. Different currencies are displayed separately
              without automatic currency conversion.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Analytics;
