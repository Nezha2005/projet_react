// ============================================================
// src/components/NotificationCenter.jsx
// Centre de notifications en temps réel
// ============================================================
import { useState, useEffect } from "react";
import { fetchNotifications, marquerNotificationLue } from "../api/api-enhanced";

export default function NotificationCenter({ userId, onNotificationClick }) {
  const [notifications, setNotifications] = useState([]);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      loadNotifications();
      // Rafraîchir toutes les 10 secondes
      const interval = setInterval(loadNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [userId]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const result = await fetchNotifications(userId);
      if (result.success) {
        setNotifications(result.data);
      }
    } catch (err) {
      console.error("Erreur chargement notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.lu) {
      await marquerNotificationLue(notif.id);
      loadNotifications();
    }
    
    if (onNotificationClick) {
      onNotificationClick(notif);
    }
    
    setShowPanel(false);
  };

  const unreadCount = notifications.filter(n => !n.lu).length;

  const getNotifIcon = (type) => {
    const icons = {
      nouvelle_reservation: "📬",
      reservation_confirmee: "✅",
      reservation_annulee: "❌",
      paiement_recu: "💰",
      rappel: "⏰",
    };
    return icons[type] || "🔔";
  };

  return (
    <div className="notification-center">
      <button
        className="notif-bell"
        onClick={() => setShowPanel(!showPanel)}
      >
        🔔
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount}</span>
        )}
      </button>

      {showPanel && (
        <>
          <div className="notif-overlay" onClick={() => setShowPanel(false)} />
          <div className="notif-panel">
            <div className="notif-panel-header">
              <h3>Notifications</h3>
              <button 
                className="notif-close"
                onClick={() => setShowPanel(false)}
              >
                ✕
              </button>
            </div>

            <div className="notif-list">
              {loading && notifications.length === 0 ? (
                <div className="notif-loading">
                  <div className="spin" />
                  <p>Chargement...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="notif-empty">
                  <div className="notif-empty-icon">🔔</div>
                  <p>Aucune notification</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div
                    key={notif.id}
                    className={`notif-item ${!notif.lu ? "unread" : ""}`}
                    onClick={() => handleNotificationClick(notif)}
                  >
                    <div className="notif-icon">
                      {getNotifIcon(notif.type)}
                    </div>
                    <div className="notif-content">
                      <div className="notif-title">{notif.titre}</div>
                      <div className="notif-message">{notif.message}</div>
                      <div className="notif-time">
                        {new Date(notif.createdAt).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </div>
                    </div>
                    {!notif.lu && <div className="notif-dot" />}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
