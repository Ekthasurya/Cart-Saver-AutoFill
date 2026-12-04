
import { useEffect, useMemo, useState } from "react";

import {
  RefreshCw,
  LoaderCircle,
  TrendingDown,
  TrendingUp,
  Wallet,
  BarChart3,
  CalendarDays,
  ShoppingBag,
} from "lucide-react";

import { getWishlist } from "../services/wishlistService";
import { getProductPriceHistory } from "../services/priceHistoryService";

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

const formatDate = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Simple SVG price history chart.
const PriceChart = ({ history }) => {
  const chartData = useMemo(() => {
    if (!history.length) return [];

    const width = 800;
    const height = 280;
    const padding = 35;

    const prices = history.map((item) => Number(item.price));

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const difference = maxPrice - minPrice || 1;

    return history.map((item, index) => {
      const x =
        padding +
        (index / Math.max(history.length - 1, 1)) *
          (width - padding * 2);

      const y =
        height -
        padding -
        ((Number(item.price) - minPrice) / difference) *
          (height - padding * 2);

      return {
        x,
        y,
        price: Number(item.price),
        date: item.recordedAt,
      };
    });
  }, [history]);

  if (chartData.length === 0) {
    return (
      <p className="py-10 text-center text-slate-500">
        No price history available.
      </p>
    );
  }

  const points = chartData
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints = [
    `${chartData[0].x},245`,
    ...chartData.map((point) => `${point.x},${point.y}`),
    `${chartData[chartData.length - 1].x},245`,
  ].join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 800 280"
        className="h-auto min-w-[550px] w-full"
        role="img"
        aria-label="Product price history chart"
      >
        {[60, 110, 160, 210].map((y) => (
          <line
            key={y}
            x1="35"
            y1={y}
            x2="765"
            y2={y}
            stroke="#e2e8f0"
            strokeDasharray="5 5"
          />
        ))}

        <polygon
          points={areaPoints}
          fill="#dbeafe"
          opacity="0.7"
        />

        <polyline
          points={points}
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {chartData.map((point, index) => (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill="#2563eb"
              stroke="white"
              strokeWidth="2"
            >
              <title>
                {formatCurrency(point.price)} - {formatDate(point.date)}
              </title>
            </circle>
          </g>
        ))}

        <text
          x="35"
          y="270"
          fontSize="11"
          fill="#64748b"
        >
          {new Date(chartData[0].date).toLocaleDateString("en-IN")}
        </text>

        <text
          x="765"
          y="270"
          textAnchor="end"
          fontSize="11"
          fill="#64748b"
        >
          {new Date(
            chartData[chartData.length - 1].date
          ).toLocaleDateString("en-IN")}
        </text>
      </svg>
    </div>
  );
};

const PriceHistory = () => {
  const [products, setProducts] = useState([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState(null);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");

  const selectedProduct = products.find(
    (product) =>
      `${product.store}|${product.productId}` === selectedKey
  );

  // Fetch wishlist products.
  const fetchWishlist = async () => {
    try {
      setLoadingProducts(true);
      setError("");

      const data = await getWishlist();
      const wishlistProducts = data.wishlist?.products || [];

      setProducts(wishlistProducts);

      if (wishlistProducts.length > 0) {
        const firstProduct = wishlistProducts[0];

        setSelectedKey(
          `${firstProduct.store}|${firstProduct.productId}`
        );
      } else {
        setSelectedKey("");
        setHistory([]);
        setSummary(null);
      }
    } catch (err) {
      setError(err.message || "Unable to load wishlist.");
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // Fetch selected product history.
  useEffect(() => {
    if (!selectedProduct) {
      setHistory([]);
      setSummary(null);
      return;
    }

    let cancelled = false;

    const fetchHistory = async () => {
      try {
        setLoadingHistory(true);
        setError("");

        const data = await getProductPriceHistory(
          selectedProduct.productId,
          selectedProduct.store
        );

        if (cancelled) return;

        setHistory(data.history || []);
        setSummary(data.summary || null);
      } catch (err) {
        if (cancelled) return;

        setHistory([]);
        setSummary(null);
        setError(err.message || "Unable to load price history.");
      } finally {
        if (!cancelled) {
          setLoadingHistory(false);
        }
      }
    };

    fetchHistory();

    return () => {
      cancelled = true;
    };
  }, [selectedKey, products]);

  const currentPrice = summary?.currentPrice ?? 0;
  const lowestPrice = summary?.lowestPrice ?? 0;
  const highestPrice = summary?.highestPrice ?? 0;

  const priceDifference = history.length >= 2
    ? Number(history[history.length - 1].price) -
      Number(history[0].price)
    : 0;

  const refreshHistory = async () => {
    if (!selectedProduct) {
      await fetchWishlist();
      return;
    }

    try {
      setLoadingHistory(true);
      setError("");

      const data = await getProductPriceHistory(
        selectedProduct.productId,
        selectedProduct.store
      );

      setHistory(data.history || []);
      setSummary(data.summary || null);
    } catch (err) {
      setError(err.message || "Unable to refresh price history.");
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Price History
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track product prices and understand price changes over time.
            </p>
          </div>

          <button
            onClick={refreshHistory}
            disabled={loadingHistory || loadingProducts}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Product Selector */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Wishlist Product
          </label>

          {loadingProducts ? (
            <div className="flex items-center gap-2 text-slate-500">
              <LoaderCircle size={18} className="animate-spin" />
              Loading wishlist...
            </div>
          ) : products.length === 0 ? (
            <p className="text-sm text-slate-500">
              Your wishlist is empty. Add products to view their price history.
            </p>
          ) : (
            <select
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              {products.map((product) => (
                <option
                  key={`${product.store}|${product.productId}`}
                  value={`${product.store}|${product.productId}`}
                >
                  {product.title} ({product.store})
                </option>
              ))}
            </select>
          )}

          {selectedProduct && (
            <a
              href={selectedProduct.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
            >
              View product on {selectedProduct.store}
            </a>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loadingHistory ? (
          <div className="flex justify-center py-20">
            <LoaderCircle
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : (
          <>
            {summary && (
              <>
                {/* Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        Current Price
                      </p>
                      <Wallet className="text-blue-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-slate-900">
                      {formatCurrency(currentPrice)}
                    </h2>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        Lowest Price
                      </p>
                      <TrendingDown className="text-green-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-green-600">
                      {formatCurrency(lowestPrice)}
                    </h2>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        Highest Price
                      </p>
                      <TrendingUp className="text-red-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-slate-900">
                      {formatCurrency(highestPrice)}
                    </h2>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        Price Records
                      </p>
                      <ShoppingBag className="text-purple-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-slate-900">
                      {history.length}
                    </h2>
                  </div>
                </div>

                {/* Price Change */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="text-blue-600" size={20} />

                    <h2 className="text-lg font-semibold text-slate-900">
                      Overall Price Change
                    </h2>
                  </div>

                  <p className={`mt-3 text-xl font-bold ${
                    priceDifference < 0
                      ? "text-green-600"
                      : priceDifference > 0
                        ? "text-red-600"
                        : "text-slate-700"
                  }`}>
                    {priceDifference > 0 ? "+" : ""}
                    {formatCurrency(priceDifference)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Difference between the first and latest recorded prices.
                  </p>
                </div>

                {/* Chart */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-6 flex items-center gap-2">
                    <TrendingUp className="text-blue-600" size={20} />

                    <h2 className="text-lg font-semibold text-slate-900">
                      Price Trend
                    </h2>
                  </div>

                  <PriceChart history={history} />
                </div>

                {/* History Table */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-5 flex items-center gap-2">
                    <CalendarDays className="text-purple-600" size={20} />

                    <h2 className="text-lg font-semibold text-slate-900">
                      Recorded Price History
                    </h2>
                  </div>

                  {history.length === 0 ? (
                    <p className="py-10 text-center text-slate-500">
                      No price records available.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[500px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="px-3 py-3 font-medium">Date</th>
                            <th className="px-3 py-3 font-medium">Store</th>
                            <th className="px-3 py-3 text-right font-medium">
                              Price
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {[...history].reverse().map((item) => (
                            <tr
                              key={item._id}
                              className="border-b border-slate-100 last:border-0"
                            >
                              <td className="px-3 py-4 text-slate-600">
                                {formatDate(item.recordedAt)}
                              </td>

                              <td className="px-3 py-4 capitalize text-slate-600">
                                {item.store}
                              </td>

                              <td className="px-3 py-4 text-right font-semibold text-slate-900">
                                {formatCurrency(item.price)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {!summary && !error && selectedProduct && (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <BarChart3
                  size={36}
                  className="mx-auto text-slate-400"
                />

                <h2 className="mt-3 font-semibold text-slate-800">
                  No Price History Yet
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Price records will appear here after the product price
                  has been successfully recorded.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PriceHistory;
