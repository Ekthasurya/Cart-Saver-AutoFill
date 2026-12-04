
import { useEffect, useState } from "react";

import {
  LoaderCircle,
  RefreshCw,
  TrendingUp,
  ShoppingBag,
  Package,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  getMonthlySpending,
  getCategorySpending,
} from "../../services/analyticsService";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#9333ea",
  "#ec4899",
  "#0891b2",
  "#ea580c",
  "#64748b",
];

const formatPrice = (price, currency = "INR") => {
  const amount = Number(price) || 0;

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const StatCard = ({ title, value, description, icon: Icon }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-900">
          {value}
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          {description}
        </p>
      </div>

      <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
        <Icon size={23} />
      </div>
    </div>
  </div>
);

const Analytics = () => {
  const currentYear = new Date().getFullYear();

  const [year, setYear] = useState(currentYear);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [monthlyResponse, categoryResponse] =
        await Promise.all([
          getMonthlySpending(year),
          getCategorySpending(year),
        ]);

      setMonthlyData(monthlyResponse.analytics || []);
      setCategoryData(categoryResponse.analytics || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [year]);

  // Group records by currency
  const currencies = [
    ...new Set([
      ...monthlyData.map((item) => item.currency),
      ...categoryData.map((item) => item.currency),
    ]),
  ];

  // Calculate total statistics separately for each currency
  const currencyStats = currencies.map((currency) => {
    const monthlyRecords = monthlyData.filter(
      (item) => item.currency === currency
    );

    const categoryRecords = categoryData.filter(
      (item) => item.currency === currency
    );

    return {
      currency,
      totalSpent: monthlyRecords.reduce(
        (sum, item) => sum + item.totalSpent,
        0
      ),
      purchases: monthlyRecords.reduce(
        (sum, item) => sum + item.purchaseCount,
        0
      ),
      products: monthlyRecords.reduce(
        (sum, item) => sum + item.productCount,
        0
      ),
      categories: categoryRecords,
    };
  });

  const primaryCurrency = currencyStats[0]?.currency || "INR";

  const monthlyChartData = monthlyData
    .filter((item) => item.currency === primaryCurrency)
    .sort((a, b) => a.month - b.month)
    .map((item) => ({
      month: item.monthName.slice(0, 3),
      spending: item.totalSpent,
    }));

  const categoryChartData = categoryData
    .filter((item) => item.currency === primaryCurrency)
    .map((item) => ({
      name: item.category,
      value: item.totalSpent,
    }));

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoaderCircle
          size={36}
          className="animate-spin text-blue-600"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Spending Analytics
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Understand your shopping expenses and spending patterns.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            {Array.from({ length: 5 }, (_, index) => {
              const selectedYear = currentYear - index;

              return (
                <option key={selectedYear} value={selectedYear}>
                  {selectedYear}
                </option>
              );
            })}
          </select>

          <button
            type="button"
            onClick={fetchAnalytics}
            className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
            aria-label="Refresh analytics"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Summary cards */}
      {currencyStats.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <ShoppingBag
            size={40}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-3 font-semibold text-slate-800">
            No purchase data available
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Your analytics will appear here after you record purchases.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <StatCard
              title="Total Spending"
              value={formatPrice(
                currencyStats[0].totalSpent,
                primaryCurrency
              )}
              description={`Recorded purchases in ${year}`}
              icon={TrendingUp}
            />

            <StatCard
              title="Total Purchases"
              value={currencyStats.reduce(
                (sum, item) => sum + item.purchases,
                0
              )}
              description={`Recorded in ${year}`}
              icon={ShoppingBag}
            />

            <StatCard
              title="Products Purchased"
              value={currencyStats.reduce(
                (sum, item) => sum + item.products,
                0
              )}
              description={`Items purchased in ${year}`}
              icon={Package}
            />
          </div>

          {/* Currency breakdown */}
          {currencyStats.length > 1 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 font-semibold text-slate-900">
                Spending by Currency
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {currencyStats.map((item) => (
                  <div
                    key={item.currency}
                    className="rounded-lg bg-slate-50 p-4"
                  >
                    <p className="text-sm text-slate-500">
                      {item.currency}
                    </p>

                    <p className="mt-2 text-xl font-bold text-slate-900">
                      {formatPrice(item.totalSpent, item.currency)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Monthly spending chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900">
                Monthly Spending
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Monthly spending trend for {year} ({primaryCurrency})
              </p>
            </div>

            {monthlyChartData.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No monthly spending data available.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={monthlyChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="month" />

                  <YAxis
                    tickFormatter={(value) =>
                      new Intl.NumberFormat("en-IN", {
                        notation: "compact",
                      }).format(value)
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatPrice(value, primaryCurrency),
                      "Spending",
                    ]}
                  />

                  <Bar
                    dataKey="spending"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Category spending chart */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-slate-900">
                Category-wise Spending
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Spending distribution by category ({primaryCurrency})
              </p>

              {categoryChartData.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  No category data available.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {categoryChartData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        formatPrice(value, primaryCurrency)
                      }
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Category details */}
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-slate-900">
                Category Breakdown
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Detailed spending information.
              </p>

              <div className="mt-5 space-y-4">
                {categoryChartData.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No category details available.
                  </p>
                ) : (
                  categoryChartData.map((item, index) => {
                    const total = currencyStats[0].categories.reduce(
                      (sum, category) => sum + category.totalSpent,
                      0
                    );

                    const percentage =
                      total > 0 ? (item.value / total) * 100 : 0;

                    const category = currencyStats[0].categories.find(
                      (entry) => entry.category === item.name
                    );

                    return (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{
                                backgroundColor:
                                  COLORS[index % COLORS.length],
                              }}
                            />

                            <span className="text-sm font-medium text-slate-700">
                              {item.name}
                            </span>
                          </div>

                          <span className="text-sm font-semibold text-slate-900">
                            {formatPrice(item.value, primaryCurrency)}
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor:
                                COLORS[index % COLORS.length],
                            }}
                          />
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          {category?.productCount || 0} products ·{" "}
                          {percentage.toFixed(1)}% of spending
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
