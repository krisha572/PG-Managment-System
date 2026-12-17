import React, { useEffect, useState } from "react";
import {
  Bell,
  RefreshCw,
  CheckCheck,
  Check,
  Trash2,
  Search,
  AlertCircle,
  X,
} from "lucide-react";
import API from "../api/axios";
import "./OwnerNotifications.css";

const OwnerNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // FETCH NOTIFICATIONS
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/notifications");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.notifications || [];

      setNotifications(data);
    } catch (err) {
      console.error("FETCH NOTIFICATIONS ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // MARK AS READ
  const markAsRead = async (notification) => {
    if (notification.isRead || notification.read) return;

    try {
      setUpdatingId(notification._id);
      setError("");
      setMessage("");

      await API.put(`/notifications/${notification._id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true, read: true }
            : item
        )
      );

      setMessage("Notification marked as read.");
    } catch (err) {
      console.error("MARK READ ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to mark notification as read."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // MARK ALL AS READ
  const markAllAsRead = async () => {
    try {
      setUpdatingId("all");
      setError("");
      setMessage("");

      await API.put("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
          read: true,
        }))
      );

      setMessage("All notifications marked as read.");
    } catch (err) {
      console.error("MARK ALL READ ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update notifications."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // DELETE NOTIFICATION
  const deleteNotification = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmDelete) return;

    try {
      setUpdatingId(id);
      setError("");
      setMessage("");

      await API.delete(`/notifications/${id}`);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setMessage("Notification deleted successfully.");
    } catch (err) {
      console.error("DELETE NOTIFICATION ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to delete notification."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const isRead = (notification) =>
    notification.isRead === true || notification.read === true;

  const unreadCount = notifications.filter(
    (item) => !isRead(item)
  ).length;

  const filteredNotifications = notifications.filter((item) => {
    const text = search.toLowerCase();

    const matchesSearch =
      (item.title || "").toLowerCase().includes(text) ||
      (item.message || item.description || "")
        .toLowerCase()
        .includes(text);

    const matchesFilter =
      filter === "All" ||
      (filter === "Unread" && !isRead(item)) ||
      (filter === "Read" && isRead(item));

    return matchesSearch && matchesFilter;
  });

  const getType = (notification) =>
    (notification.type || "General").toLowerCase();

  return (
    <div className="owner-notifications">

      {/* HEADER */}
      <div className="notifications-header">
        <div>
          <h2>Notifications</h2>
          <p>Manage your latest PG updates and alerts.</p>
        </div>

        <button
          className="notifications-refresh-btn"
          onClick={fetchNotifications}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ALERTS */}
      {message && (
        <div className="notifications-success">
          {message}
        </div>
      )}

      {error && (
        <div className="notifications-error">
          {error}
        </div>
      )}

      {/* SUMMARY */}
      <div className="notifications-summary">

        <div className="notifications-summary-card">
          <div className="notifications-icon purple">
            <Bell />
          </div>
          <div>
            <span>Total Notifications</span>
            <h3>{notifications.length}</h3>
          </div>
        </div>

        <div className="notifications-summary-card">
          <div className="notifications-icon orange">
            <AlertCircle />
          </div>
          <div>
            <span>Unread Notifications</span>
            <h3>{unreadCount}</h3>
          </div>
        </div>

        <div className="notifications-summary-card">
          <div className="notifications-icon green">
            <CheckCheck />
          </div>
          <div>
            <span>Read Notifications</span>
            <h3>{notifications.length - unreadCount}</h3>
          </div>
        </div>

      </div>

      {/* NOTIFICATION LIST */}
      <div className="notifications-list-card">

        <div className="notifications-list-header">
          <div>
            <h3>All Notifications</h3>
            <p>You have {unreadCount} unread notifications.</p>
          </div>

          <button
            className="notifications-read-all-btn"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || updatingId !== null}
          >
            <CheckCheck size={16} />
            Mark All as Read
          </button>
        </div>

        {/* FILTERS */}
        <div className="notifications-filters">

          <div className="notifications-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Notifications</option>
            <option value="Unread">Unread</option>
            <option value="Read">Read</option>
          </select>

        </div>

        {/* LIST */}
        {loading ? (
          <div className="notifications-empty">
            <p>Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <Bell size={38} />
            <h3>No Notifications Found</h3>
            <p>Your notifications will appear here.</p>
          </div>
        ) : (
          <div className="notifications-list">

            {filteredNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-item ${
                  !isRead(notification) ? "unread" : ""
                }`}
              >

                <div className={`notification-item-icon ${getType(notification)}`}>
                  <Bell size={20} />
                </div>

                <div className="notification-item-content">
                  <div className="notification-item-title">
                    <h4>
                      {notification.title || "Notification"}
                    </h4>

                    {!isRead(notification) && (
                      <span className="notification-unread-dot"></span>
                    )}
                  </div>

                  <p>
                    {notification.message ||
                      notification.description ||
                      "No additional details."}
                  </p>

                  <span className="notification-date">
                    {notification.createdAt
                      ? new Date(
                          notification.createdAt
                        ).toLocaleString("en-IN")
                      : "Date unavailable"}
                  </span>
                </div>

                <div className="notification-item-actions">

                  {!isRead(notification) && (
                    <button
                      className="notification-read-btn"
                      title="Mark as read"
                      onClick={() => markAsRead(notification)}
                      disabled={updatingId !== null}
                    >
                      <Check size={17} />
                    </button>
                  )}

                  <button
                    className="notification-delete-btn"
                    title="Delete notification"
                    onClick={() =>
                      deleteNotification(notification._id)
                    }
                    disabled={updatingId !== null}
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
};

export default OwnerNotifications;