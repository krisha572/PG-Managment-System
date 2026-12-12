import { useState, useEffect } from "react";
import {
  Bell,
  CreditCard,
  MessageSquare,
  Users,
  BedDouble,
  CheckCheck,
  Trash2,
  RefreshCw,
} from "lucide-react";
import API from "../api";
import "./OwnerNotifications.css";

function OwnerNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD NOTIFICATIONS FROM DATABASE
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/notifications");
      setNotifications(res.data.notifications || []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Notifications load nahi hui."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // MARK SINGLE AS READ
  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, read: true } : item
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Update nahi hua.");
    }
  };

  // MARK ALL AS READ
  const markAllAsRead = async () => {
    try {
      await API.put("/notifications/mark-all-read");

      setNotifications((prev) =>
        prev.map((item) => ({ ...item, read: true }))
      );
    } catch (err) {
      alert(err.response?.data?.message || "Update nahi hua.");
    }
  };

  // DELETE NOTIFICATION
  const deleteNotification = async (id) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      await API.delete(`/notifications/${id}`);

      setNotifications((prev) =>
        prev.filter((item) => item._id !== id)
      );
    } catch (err) {
      alert(err.response?.data?.message || "Delete nahi hua.");
    }
  };

  // ICON BY TYPE
  const getIcon = (type) => {
    switch (type) {
      case "payment":
        return <CreditCard size={20} />;
      case "complaint":
        return <MessageSquare size={20} />;
      case "user":
        return <Users size={20} />;
      case "room":
        return <BedDouble size={20} />;
      default:
        return <Bell size={20} />;
    }
  };

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  return (
    <div className="owner-notifications-page">
      <div className="notifications-header">
        <div>
          <h2>Notifications</h2>
          <p>Stay updated with your PG activities</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchNotifications}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="notification-summary">
        <div className="notification-summary-icon">
          <Bell size={25} />
        </div>
        <div>
          <h3>{unreadCount} Unread Notifications</h3>
          <p>You have {notifications.length} total notifications.</p>
        </div>
      </div>

      <div className="notifications-list-card">
        <div className="notifications-list-header">
          <h3>All Notifications</h3>

          {unreadCount > 0 && (
            <button
              className="mark-all-btn"
              onClick={markAllAsRead}
            >
              <CheckCheck size={17} />
              Mark All as Read
            </button>
          )}
        </div>

        {loading ? (
          <p className="notification-empty">Loading notifications...</p>
        ) : error ? (
          <div className="notification-empty">
            <p>{error}</p>
            <button onClick={fetchNotifications}>Try Again</button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <Bell size={40} />
            <h3>No Notifications Yet</h3>
            <p>New PG updates will appear here.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((item) => (
              <div
                className={`notification-item ${
                  item.read ? "read" : "unread"
                }`}
                key={item._id}
              >
                <div className={`notification-icon ${item.type}`}>
                  {getIcon(item.type)}
                </div>

                <div className="notification-content">
                  <h4>{item.title}</h4>
                  <p>{item.message}</p>
                  <small>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : ""}
                  </small>
                </div>

                <div className="notification-actions">
                  {!item.read && (
                    <button
                      title="Mark as read"
                      onClick={() => markAsRead(item._id)}
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    title="Delete"
                    onClick={() => deleteNotification(item._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OwnerNotifications;