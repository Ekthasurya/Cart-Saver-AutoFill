
import { useEffect, useState } from "react";

import {
  TrendingDown,
  TrendingUp,
  Search,
  LoaderCircle,
  IndianRupee,
  Clock,
  AlertCircle,
  Package,
} from "lucide-react";

import { getProductPriceHistory } from "../services/priceHistoryService";
import { getWishlist } from "../services/wishlistService";

const PriceTracker = () => {
  const [products, setProducts] = useState([]);
  const [selectedProductKey, setSelectedProductKey] = useState("");

  const [priceData, setPriceData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(true);

  const [error, setError] = useState("");

  // Load Wishlist products
  useEffect(() => {
    const loadWishlist = async () => {
      try {
        setWishlistLoading(true);
        setError("");

        const response = await getWishlist();

        const wishlistProducts =
          response?.wishlist?.products ||
          response?.products ||
          [];

        setProducts(wishlistProducts);
      } catch (err) {
        setError(
          err.message || "Unable to load Wishlist products."
        );
      } finally {
        setWishlistLoading(false);
      }
    };

    loadWishlist();
  }, []);

  // Get selected product
  const selectedProduct = products.find(
    (product) =>
      (product.productId || product.url) === selectedProductKey
  );

  // Search price history
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!selectedProduct) {
      setError("Please select a product from your Wishlist.");
      return;
    }

    const productId =
      selectedProduct.productId || selectedProduct.url;

    if (!productId || !selectedProduct.store) {
      setError("Product ID or store information is missing.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setPriceData(null);

      const response = await getProductPriceHistory(
        String(productId),
        selectedProduct.store
      );

      setPriceData(response);
    } catch (err) {
      setError(
        err.message || "Unable to fetch price history."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (price == null || !Number.isFinite(Number(price))) {
      return "N/A";
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const history = priceData?.history || [];

  const currentPrice =
    priceData?.currentPrice ??
    priceData?.current ??
    history[history.length - 1]?.price;

  const lowestPrice =
    priceData?.lowestPrice ??
    priceData?.lowest;

  const highestPrice =
    priceData?.highestPrice ??
    priceData?.highest;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Price Tracker
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor product prices and review historical
            price changes.
          </p>
        </div>

        {/* Product Selection */}
        <form
          onSubmit={handleSearch}
          className="mb-8 rounded-xl border bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold">
            Select Wishlist Product
          </h2>

          {wishlistLoading ? (
            <div className="flex items-center gap-2 py-4 text-gray-500">
              <LoaderCircle size={20} className="animate-spin" />
              Loading Wishlist products...
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-lg bg-gray-50 p-5 text-center">
              <Package
                size={35}
                className="mx-auto mb-3 text-gray-400"
              />

              <p className="font-medium text-gray-700">
                No Wishlist products found.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Save products to your Wishlist before tracking
                their prices.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-3">

                <select
                  value={selectedProductKey}
                  onChange={(e) => {
                    setSelectedProductKey(e.target.value);
                    setPriceData(null);
                    setError("");
                  }}
                  className="rounded-lg border px-4 py-3 outline-none focus:border-blue-500 md:col-span-2"
                >
                  <option value="">
                    Select a product
                  </option>

                  {products.map((product, index) => {
                    const productKey =
                      product.productId || product.url;

                    return (
                      <option
                        key={productKey || index}
                        value={productKey}
                      >
                        {product.title || "Untitled Product"} (
                        {product.store || "Unknown Store"})
                      </option>
                    );
                  })}
                </select>

                <button
                  type="submit"
                  disabled={loading || !selectedProduct}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle
                      className="animate-spin"
                      size={20}
                    />
                  ) : (
                    <Search size={20} />
                  )}

                  {loading ? "Searching..." : "Track Price"}
                </button>

              </div>

              {/* Selected Product Preview */}
              {selectedProduct && (
                <div className="mt-5 flex items-center gap-4 rounded-lg border bg-gray-50 p-4">

                  {selectedProduct.image ? (
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.title}
                      className="h-20 w-20 rounded-lg bg-white object-contain"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-200">
                      <Package size={30} className="text-gray-500" />
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {selectedProduct.title}
                    </h3>

                    <p className="mt-1 text-sm capitalize text-gray-500">
                      Store: {selectedProduct.store}
                    </p>

                    <p className="mt-1 font-semibold text-blue-600">
                      {formatPrice(selectedProduct.price)}
                    </p>
                  </div>

                </div>
              )}
            </>
          )}
        </form>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Results */}
        {priceData && (
          <>
            {/* Summary Cards */}
            <div className="mb-8 grid gap-5 md:grid-cols-3">

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-gray-500">
                  <IndianRupee size={20} />
                  Current Price
                </div>

                <p className="text-2xl font-bold text-gray-900">
                  {formatPrice(currentPrice)}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-green-600">
                  <TrendingDown size={20} />
                  Lowest Price
                </div>

                <p className="text-2xl font-bold text-green-600">
                  {formatPrice(lowestPrice)}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-red-500">
                  <TrendingUp size={20} />
                  Highest Price
                </div>

                <p className="text-2xl font-bold text-red-500">
                  {formatPrice(highestPrice)}
                </p>
              </div>

            </div>

            {/* Price History */}
            <div className="rounded-xl border bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-2">
                <Clock size={22} className="text-blue-600" />

                <h2 className="text-xl font-semibold">
                  Price History
                </h2>
              </div>

              {history.length === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  No price history available.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        <th className="p-4">Date</th>
                        <th className="p-4">Store</th>
                        <th className="p-4">Price</th>
                      </tr>
                    </thead>

                    <tbody>
                      {history.map((item, index) => (
                        <tr
                          key={item._id || index}
                          className="border-b last:border-0"
                        >
                          <td className="p-4 text-gray-600">
                            {new Date(
                              item.recordedAt
                            ).toLocaleString("en-IN")}
                          </td>

                          <td className="p-4 capitalize">
                            {item.store}
                          </td>

                          <td className="p-4 font-semibold">
                            {formatPrice(item.price)}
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

        {/* Empty State */}
        {!priceData &&
          !loading &&
          !error &&
          !wishlistLoading &&
          products.length > 0 && (
            <div className="rounded-xl border border-dashed bg-white p-12 text-center">
              <TrendingDown
                size={45}
                className="mx-auto mb-4 text-blue-500"
              />

              <h2 className="text-xl font-semibold text-gray-800">
                Track Your Product Prices
              </h2>

              <p className="mt-2 text-gray-500">
                Select a product from your Wishlist to view
                its recorded price history.
              </p>
            </div>
          )}

      </div>
    </div>
  );
};

export default PriceTracker;
