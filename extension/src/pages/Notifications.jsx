import { useEffect, useState } from "react";

import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  ExternalLink,
  LoaderCircle,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notificationService";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  // Load notifications
  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getNotifications();

      setNotifications(response.notifications || []);
      setUnreadCount(response.unreadCount || 0);
    } catch (err) {
      setError(err.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  // Mark one as read
  const handleMarkAsRead = async (id) => {
    try {
      setActionLoading(true);

      await markNotificationAsRead(id);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(err.message || "Failed to update notification.");
    } finally {
      setActionLoading(false);
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading(true);
      setError("");

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      setError(err.message || "Failed to update notifications.");
    } finally {
      setActionLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (price == null || !Number.isFinite(Number(price))) {
      return "N/A";
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <BellRing className="text-blue-600" size={28} />

              <h1 className="text-3xl font-bold text-gray-900">
                Notifications
              </h1>
            </div>

            <p className="mt-2 text-gray-500">
              Stay updated on product price drops.
            </p>
          </div>

          {unreadCount > 0 && (
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {unreadCount} unread
            </span>
          )}
        </div>

        {/* Mark All */}
        {unreadCount > 0 && !loading && (
          <div className="mb-5 flex justify-end">
            <button
              onClick={handleMarkAllAsRead}
              disabled={actionLoading}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-60"
            >
              <CheckCheck size={18} />
              Mark all as read
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center rounded-xl border bg-white p-12">
            <LoaderCircle size={35} className="animate-spin text-blue-600" />
          </div>
        ) : notifications.length === 0 ? (
          /* Empty State */
          <div className="rounded-xl border border-dashed bg-white p-12 text-center">
            <Bell size={45} className="mx-auto mb-4 text-gray-400" />

            <h2 className="text-xl font-semibold text-gray-800">
              No notifications yet
            </h2>

            <p className="mt-2 text-gray-500">
              We'll notify you when a product reaches your target price.
            </p>
          </div>
        ) : (
          /* Notifications List */
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`rounded-xl border bg-white p-5 shadow-sm transition ${
                  notification.isRead
                    ? "border-gray-200"
                    : "border-blue-200 bg-blue-50/40"
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="rounded-full bg-green-100 p-3 text-green-600">
                    <ShoppingBag size={22} />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="h-2 w-2 rounded-full bg-blue-600" />
                      )}
                    </div>

                    <p className="mt-2 text-sm text-gray-600">
                      {notification.message}
                    </p>

                    {/* Price Details */}
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-white p-3">
                        <p className="text-xs text-gray-500">Previous Price</p>

                        <p className="mt-1 font-semibold text-gray-700">
                          {formatPrice(notification.oldPrice)}
                        </p>
                      </div>

                      <div className="rounded-lg bg-green-50 p-3">
                        <p className="text-xs text-green-600">New Price</p>

                        <p className="mt-1 font-semibold text-green-700">
                          {notification.targetPrice != null
                            ? formatPrice(notification.targetPrice)
                            : "No target set"}
                        </p>
                      </div>

                      <div className="col-span-2 rounded-lg bg-white p-3 sm:col-span-1">
                        <p className="text-xs text-gray-500">Target Price</p>

                        <p className="mt-1 font-semibold text-blue-600">
                          {formatPrice(notification.targetPrice)}
                        </p>
                      </div>
                    </div>

                    {/* Store and Date */}
                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="capitalize">
                        Store: {notification.store}
                      </span>

                      <span>{formatDate(notification.createdAt)}</span>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      {notification.productUrl && (
                        <a
                          href={notification.productUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          <ExternalLink size={16} />
                          View Product
                        </a>
                      )}

                      {!notification.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(notification._id)}
                          disabled={actionLoading}
                          className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 disabled:opacity-60"
                        >
                          <Check size={16} />
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
