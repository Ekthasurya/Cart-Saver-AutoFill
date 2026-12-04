
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ShoppingCart,
  Heart,
  Wallet,
  TicketPercent,
  TrendingUp,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import StatCard from "../../components/dashboard/StatCard";

import { getCart } from "../../services/cartService";
import { getWishlist } from "../../services/wishlistService";
import { getCouponRecommendations } from "../../services/couponService";
import { getSavings } from "../../services/savingsService";

const DashboardHome = () => {
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [couponCount, setCouponCount] = useState(0);
  const [totalSavings, setTotalSavings] = useState(0);

  const [recentProducts, setRecentProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          cartResult,
          wishlistResult,
          couponResult,
          savingsResult,
        ] = await Promise.allSettled([
          getCart(),
          getWishlist(),
          getCouponRecommendations(),
          getSavings(),
        ]);

        // Cart information
        if (cartResult.status === "fulfilled") {
          const products = cartResult.value.cart || [];

          setCartCount(
            products.reduce(
              (total, product) =>
                total + Number(product.quantity || 1),
              0
            )
          );

          setRecentProducts(
            [...products]
              .sort(
                (a, b) =>
                  new Date(b.savedAt || 0) -
                  new Date(a.savedAt || 0)
              )
              .slice(0, 5)
          );
        }

        // Wishlist information
        if (wishlistResult.status === "fulfilled") {
          const products =
            wishlistResult.value.wishlist?.products || [];

          setWishlistCount(products.length);
        }

        // Coupon information
        if (couponResult.status === "fulfilled") {
          const recommendations =
            couponResult.value.recommendations || [];

          setCouponCount(recommendations.length);
        }

        // Savings information
        if (savingsResult.status === "fulfilled") {
          setTotalSavings(
            Number(savingsResult.value.totalSavings) || 0
          );
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Dashboard statistics
  const stats = [
    {
      title: "Cart Products",
      value: loading ? "..." : cartCount,
      description: "Products in your universal cart",
      icon: ShoppingCart,
      color: "blue",
    },
    {
      title: "Wishlist Products",
      value: loading ? "..." : wishlistCount,
      description: "Products saved for later",
      icon: Heart,
      color: "purple",
    },
    {
      title: "Total Savings",
      value: loading
        ? "..."
        : `₹${totalSavings.toLocaleString("en-IN")}`,
      description: "Your recorded shopping savings",
      icon: Wallet,
      color: "green",
    },
    {
      title: "Available Coupons",
      value: loading ? "..." : couponCount,
      description: "Coupons recommended for your cart",
      icon: TicketPercent,
      color: "orange",
    },
  ];

  // Quick navigation links
  const quickLinks = [
    {
      label: "Manage Cart",
      path: "/cart",
      icon: ShoppingCart,
    },
    {
      label: "View Wishlist",
      path: "/wishlist",
      icon: Heart,
    },
    {
      label: "Explore Coupons",
      path: "/coupons",
      icon: TicketPercent,
    },
    {
      label: "View Analytics",
      path: "/analytics",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's your shopping overview.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600">
          Shopping Dashboard
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Main sections */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Shopping activity */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Shopping Activity
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Recently saved products in your cart.
              </p>
            </div>

            <TrendingUp className="text-blue-600" size={23} />
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <LoaderCircle
                size={30}
                className="animate-spin text-blue-600"
              />
            </div>
          ) : recentProducts.length === 0 ? (
            <div className="mt-8 flex min-h-48 flex-col items-center justify-center rounded-lg bg-slate-50 text-center">
              <ShoppingCart size={35} className="text-slate-300" />

              <p className="mt-3 text-sm font-medium text-slate-600">
                No shopping activity yet
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Start saving products to your universal cart.
              </p>

              <Link
                to="/cart"
                className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Go to Cart
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {recentProducts.map((product, index) => (
                <div
                  key={product.productId || product.id || index}
                  className="flex items-center gap-4 rounded-lg border border-slate-100 p-3"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title || "Product"}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100">
                      <ShoppingCart
                        size={22}
                        className="text-slate-400"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {product.title || "Untitled Product"}
                    </p>

                    <p className="mt-1 text-xs capitalize text-slate-500">
                      {product.store || "Online Store"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">
                      {product.price || ""}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Qty: {product.quantity || 1}
                    </p>
                  </div>
                </div>
              ))}

              <Link
                to="/cart"
                className="flex items-center justify-center gap-2 pt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View All Cart Products
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>

        {/* Quick overview */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Quick Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your shopping in one place.
          </p>

          <div className="mt-6 space-y-4">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center justify-between rounded-lg border border-slate-100 p-3 transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <Icon size={19} className="text-blue-600" />

                    <span className="text-sm font-medium text-slate-700">
                      {item.label}
                    </span>
                  </div>

                  <ArrowRight
                    size={17}
                    className="text-slate-400"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
