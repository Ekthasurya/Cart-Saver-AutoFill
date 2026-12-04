
import { useEffect, useState } from "react";

import {
  Heart,
  Trash2,
  ExternalLink,
  LoaderCircle,
  Tag,
  RefreshCw,
} from "lucide-react";

import {
  getWishlist,
  removeFromWishlist,
  updateTargetPrice,
} from "../services/wishlistService";

function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [targetPrices, setTargetPrices] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  // Load wishlist
  const fetchWishlist = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getWishlist();

      setProducts(response.wishlist?.products || []);
    } catch (err) {
      setError(err.message || "Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // Remove product
  const handleRemove = async (productId) => {
    setError("");
    setMessage("");

    try {
      await removeFromWishlist(productId);

      setProducts((previous) =>
        previous.filter(
          (product) => product.productId !== productId
        )
      );

      setMessage("Product removed from wishlist.");
    } catch (err) {
      setError(err.message || "Failed to remove product.");
    }
  };

  // Update target price
  const handleTargetPrice = async (productId) => {
    const value = targetPrices[productId];

    const price = Number(value);

    if (
      value === undefined ||
      value.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid target price.");
      return;
    }

    setUpdatingId(productId);
    setError("");
    setMessage("");

    try {
      const response = await updateTargetPrice(
        productId,
        price
      );

      setProducts(response.wishlist.products);

      setTargetPrices((previous) => ({
        ...previous,
        [productId]: "",
      }));

      setMessage("Target price updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update target price.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <LoaderCircle
          size={30}
          className="animate-spin text-emerald-600"
        />

        <p className="text-sm text-gray-500 mt-3">
          Loading wishlist...
        </p>
      </div>
    );
  }

  return (
    <div className="px-5 pb-6">

      {/* Heading */}
      <div className="flex items-center justify-between mt-3 mb-5">
        <div>
          <h2 className="text-xl font-bold">
            My Wishlist
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            Track your favorite products and prices.
          </p>
        </div>

        <button
          onClick={fetchWishlist}
          className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50"
          title="Refresh wishlist"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      {/* Success */}
      {message && (
        <p className="text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg mb-4">
          {message}
        </p>
      )}

      {/* Empty Wishlist */}
      {products.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <Heart
            size={38}
            className="mx-auto text-pink-400"
          />

          <h3 className="font-semibold mt-4">
            Your wishlist is empty
          </h3>

          <p className="text-xs text-gray-500 mt-2">
            Save products from your favorite shopping
            websites to track them here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">

          {products.map((product) => (
            <div
              key={product.productId}
              className="bg-white border border-gray-200 rounded-xl p-4"
            >
              {/* Product details */}
              <div className="flex gap-3">

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-20 h-20 object-contain rounded-lg bg-gray-50"
                  />
                ) : (
                  <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Heart
                      size={25}
                      className="text-gray-400"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold line-clamp-2">
                    {product.title}
                  </h3>

                  <p className="text-xs text-gray-500 mt-1 capitalize">
                    {product.store}
                  </p>

                  <p className="text-lg font-bold text-emerald-600 mt-2">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Target price */}
              <div className="mt-4 bg-gray-50 rounded-lg p-3">
                <label className="text-xs font-semibold text-gray-700">
                  Set Target Price (₹)
                </label>

                <div className="flex gap-2 mt-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      targetPrices[product.productId] ?? ""
                    }
                    onChange={(event) =>
                      setTargetPrices((previous) => ({
                        ...previous,
                        [product.productId]: event.target.value,
                      }))
                    }
                    placeholder={
                      product.targetPrice !== null
                        ? String(product.targetPrice)
                        : "Enter target price"
                    }
                    className="min-w-0 flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />

                  <button
                    onClick={() =>
                      handleTargetPrice(product.productId)
                    }
                    disabled={
                      updatingId === product.productId
                    }
                    className="bg-emerald-600 text-white px-3 rounded-lg text-xs font-semibold disabled:opacity-60"
                  >
                    {updatingId === product.productId ? (
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      "Save"
                    )}
                  </button>
                </div>

                {product.targetPrice !== null && (
                  <p className="text-xs text-gray-500 mt-2">
                    Target: ₹
                    {Number(product.targetPrice).toLocaleString("en-IN")}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-3">

                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white py-2 rounded-lg text-xs font-semibold"
                >
                  <ExternalLink size={14} />
                  View Product
                </a>

                <button
                  onClick={() =>
                    handleRemove(product.productId)
                  }
                  className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                  title="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

        </div>
      )}
    </div>
  );
}

export default Wishlist;
