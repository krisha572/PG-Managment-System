import { useEffect, useState } from "react";
import {
  Mail,
  Phone,
  User,
  MessageSquare,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  Calendar,
  Inbox,
} from "lucide-react";

import API from "../api";
import "./OwnerContactMessages.css";

function OwnerContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/contact");

      setMessages(response.data.messages || []);
    } catch (err) {
      console.error("CONTACT MESSAGES ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load contact messages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // MARK AS READ / UNREAD
  const toggleReadStatus = async (id, currentStatus) => {
    try {
      const response = await API.patch(`/contact/${id}/read`, {
        isRead: !currentStatus,
      });

      setMessages((prev) =>
        prev.map((item) =>
          item._id === id
            ? response.data.contactMessage
            : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update message status."
      );
    }
  };

  // DELETE MESSAGE
  const deleteMessage = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this message? It will be deleted for all Owners."
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/contact/${id}`);

      setMessages((prev) =>
        prev.filter((item) => item._id !== id)
      );

      alert("Contact message deleted successfully.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete contact message."
      );
    }
  };

  const unreadCount = messages.filter(
    (item) => !item.isRead
  ).length;

  const filteredMessages = messages.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(searchText) ||
      item.email?.toLowerCase().includes(searchText) ||
      item.phone?.toLowerCase().includes(searchText) ||
      item.message?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="owner-contact-page">
      {/* HEADER */}
      <div className="owner-contact-header">
        <div>
          <span className="owner-contact-subtitle">
            CUSTOMER SUPPORT
          </span>
          <h1>Contact Messages</h1>
          <p>
            Manage messages received from your public website.
          </p>
        </div>

        <button
          className="owner-contact-refresh"
          onClick={fetchMessages}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="owner-contact-stats">
        <div className="owner-contact-stat-card">
          <div className="owner-contact-stat-icon purple">
            <Inbox size={23} />
          </div>
          <div>
            <p>Total Messages</p>
            <h2>{messages.length}</h2>
          </div>
        </div>

        <div className="owner-contact-stat-card">
          <div className="owner-contact-stat-icon orange">
            <Mail size={23} />
          </div>
          <div>
            <p>Unread Messages</p>
            <h2>{unreadCount}</h2>
          </div>
        </div>

        <div className="owner-contact-stat-card">
          <div className="owner-contact-stat-icon green">
            <Eye size={23} />
          </div>
          <div>
            <p>Read Messages</p>
            <h2>{messages.length - unreadCount}</h2>
          </div>
        </div>
      </div>

      {/* MESSAGE CONTENT */}
      <div className="owner-contact-content">
        <div className="owner-contact-toolbar">
          <div>
            <h2>Received Messages</h2>
            <p>All website contact enquiries</p>
          </div>

          <div className="owner-contact-search">
            <input
              type="text"
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="owner-contact-error">
            {error}
            <button onClick={fetchMessages}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="owner-contact-empty">
            <RefreshCw size={30} />
            <h3>Loading Messages...</h3>
            <p>Please wait.</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="owner-contact-empty">
            <MessageSquare size={40} />
            <h3>No Messages Found</h3>
            <p>
              {search
                ? "No messages match your search."
                : "Website contact messages will appear here."}
            </p>
          </div>
        ) : (
          <div className="owner-contact-list">
            {filteredMessages.map((item) => (
              <div
                className={`owner-contact-message ${
                  item.isRead ? "read" : "unread"
                }`}
                key={item._id}
              >
                <div className="owner-contact-message-top">
                  <div className="owner-contact-sender">
                    <div className="owner-contact-avatar">
                      <User size={23} />
                    </div>

                    <div>
                      <h3>{item.name}</h3>
                      <span>
                        {item.isRead ? "Read" : "New Message"}
                      </span>
                    </div>
                  </div>

                  <div className="owner-contact-actions">
                    <button
                      className="owner-contact-read-btn"
                      onClick={() =>
                        toggleReadStatus(item._id, item.isRead)
                      }
                      title={
                        item.isRead
                          ? "Mark as unread"
                          : "Mark as read"
                      }
                    >
                      {item.isRead ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>

                    <button
                      className="owner-contact-delete-btn"
                      onClick={() => deleteMessage(item._id)}
                      title="Delete message"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="owner-contact-details">
                  <div>
                    <Mail size={16} />
                    <span>{item.email}</span>
                  </div>

                  <div>
                    <Phone size={16} />
                    <span>{item.phone}</span>
                  </div>

                  <div>
                    <Calendar size={16} />
                    <span>
                      {new Date(item.createdAt).toLocaleString(
                        "en-IN"
                      )}
                    </span>
                  </div>
                </div>

                <div className="owner-contact-message-body">
                  <strong>Message</strong>
                  <p>{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OwnerContactMessages;