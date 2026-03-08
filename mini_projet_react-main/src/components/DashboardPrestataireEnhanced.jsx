// ============================================================
// src/components/DashboardPrestataireEnhanced.jsx
// Dashboard avec gestion avancée des réservations et QR Code
// ============================================================
import { useState, useEffect } from "react";
import { fetchReservations, updateStatutReservation } from "../api/api-enhanced";
import QRCodeDisplay from "./QRCodeDisplay";

export default function DashboardPrestataireEnhanced({ userId }) {
  const [resas, setResas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResa, setSelectedResa] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [qrReservation, setQrReservation] = useState(null);
  
  useEffect(() => {
    loadReservations();
  }, [userId]);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const result = await fetchReservations(userId, "prestataire");
      if (result.success) {
        setResas(result.data);
      }
    } catch (err) {
      console.error("Erreur chargement réservations:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatutChange = async (resaId, newStatut) => {
    try {
      const result = await updateStatutReservation(resaId, newStatut, userId);
      if (result.success) {
        loadReservations();
        
        // Si confirmé et QR Code généré, afficher le QR Code
        if (newStatut === "confirmé" && result.qrCode) {
          setQrReservation(result.data);
          setShowQR(true);
        }
      }
    } catch (err) {
      console.error("Erreur mise à jour statut:", err);
    }
  };

  const getStatutBadge = (statut) => {
    const configs = {
      "en attente": { bg: "#fff3cd", color: "#856404", icon: "⏳" },
      "confirmé":   { bg: "#d1ecf1", color: "#0c5460", icon: "✅" },
      "en cours":   { bg: "#d4edda", color: "#155724", icon: "🔄" },
      "terminé":    { bg: "#e2e3e5", color: "#383d41", icon: "✓" },
      "annulé":     { bg: "#f8d7da", color: "#721c24", icon: "✕" },
    };
    const cfg = configs[statut] || configs["en attente"];
    return (
      <span 
        className="statut-badge" 
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.icon} {statut}
      </span>
    );
  };

  const resasEnAttente = resas.filter(r => r.statut === "en attente");
  const resasConfirmees = resas.filter(r => r.statut === "confirmé");
  const resasEnCours = resas.filter(r => r.statut === "en cours");
  const resasTerminees = resas.filter(r => r.statut === "terminé");

  if (loading) {
    return (
      <div className="loading-center">
        <div className="spin" />
        <p>Chargement...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-presta">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card" style={{ borderColor: "#ffc107" }}>
          <div className="stat-icon" style={{ background: "#fff3cd", color: "#856404" }}>
            ⏳
          </div>
          <div className="stat-info">
            <div className="stat-value">{resasEnAttente.length}</div>
            <div className="stat-label">En attente</div>
          </div>
        </div>
        
        <div className="stat-card" style={{ borderColor: "#17a2b8" }}>
          <div className="stat-icon" style={{ background: "#d1ecf1", color: "#0c5460" }}>
            ✅
          </div>
          <div className="stat-info">
            <div className="stat-value">{resasConfirmees.length}</div>
            <div className="stat-label">Confirmées</div>
          </div>
        </div>
        
        <div className="stat-card" style={{ borderColor: "#28a745" }}>
          <div className="stat-icon" style={{ background: "#d4edda", color: "#155724" }}>
            🔄
          </div>
          <div className="stat-info">
            <div className="stat-value">{resasEnCours.length}</div>
            <div className="stat-label">En cours</div>
          </div>
        </div>
        
        <div className="stat-card" style={{ borderColor: "#6c757d" }}>
          <div className="stat-icon" style={{ background: "#e2e3e5", color: "#383d41" }}>
            ✓
          </div>
          <div className="stat-info">
            <div className="stat-value">{resasTerminees.length}</div>
            <div className="stat-label">Terminées</div>
          </div>
        </div>
      </div>

      {/* Réservations en attente (prioritaires) */}
      {resasEnAttente.length > 0 && (
        <div className="resa-section">
          <h3 className="resa-section-title">
            ⏳ Nouvelles demandes ({resasEnAttente.length})
          </h3>
          <div className="resa-list">
            {resasEnAttente.map(resa => (
              <div key={resa.id} className="resa-card highlight">
                <div className="resa-card-header">
                  <div className="resa-client">
                    <div className={`av av-sm ${resa.clientAvClass}`}>
                      {resa.clientAvatar}
                    </div>
                    <div>
                      <div className="resa-client-name">{resa.clientName}</div>
                      <div className="resa-service">
                        {resa.svcIcon} {resa.svcName}
                      </div>
                    </div>
                  </div>
                  {getStatutBadge(resa.statut)}
                </div>
                
                <div className="resa-details">
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">📅</span>
                    <span>{new Date(resa.date).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long"
                    })}</span>
                  </div>
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">⏰</span>
                    <span>{resa.heure}</span>
                  </div>
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">📍</span>
                    <span>{resa.adresse}</span>
                  </div>
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">💰</span>
                    <span className="resa-prix">{resa.prix} MAD</span>
                  </div>
                </div>
                
                <div className="resa-actions">
                  <button
                    className="btn-action btn-success"
                    onClick={() => handleStatutChange(resa.id, "confirmé")}
                  >
                    ✅ Accepter
                  </button>
                  <button
                    className="btn-action btn-danger"
                    onClick={() => handleStatutChange(resa.id, "annulé")}
                  >
                    ✕ Refuser
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Réservations confirmées */}
      {resasConfirmees.length > 0 && (
        <div className="resa-section">
          <h3 className="resa-section-title">
            ✅ Confirmées ({resasConfirmees.length})
          </h3>
          <div className="resa-list">
            {resasConfirmees.map(resa => (
              <div key={resa.id} className="resa-card">
                <div className="resa-card-header">
                  <div className="resa-client">
                    <div className={`av av-sm ${resa.clientAvClass}`}>
                      {resa.clientAvatar}
                    </div>
                    <div>
                      <div className="resa-client-name">{resa.clientName}</div>
                      <div className="resa-service">
                        {resa.svcIcon} {resa.svcName}
                      </div>
                    </div>
                  </div>
                  {getStatutBadge(resa.statut)}
                </div>
                
                <div className="resa-details">
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">📅</span>
                    <span>{new Date(resa.date).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long"
                    })}</span>
                  </div>
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">⏰</span>
                    <span>{resa.heure}</span>
                  </div>
                  <div className="resa-detail-item">
                    <span className="resa-detail-icon">💰</span>
                    <span>{resa.prix} MAD</span>
                  </div>
                  {resa.qrCode && (
                    <div className="resa-detail-item">
                      <span className="resa-detail-icon">📱</span>
                      <button
                        className="btn-link"
                        onClick={() => {
                          setQrReservation(resa);
                          setShowQR(true);
                        }}
                      >
                        Voir QR Code
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="resa-actions">
                  <button
                    className="btn-action btn-primary"
                    onClick={() => handleStatutChange(resa.id, "en cours")}
                  >
                    🔄 Démarrer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal QR Code */}
      {showQR && qrReservation && (
        <div className="modal-overlay" onClick={() => setShowQR(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowQR(false)}>
              ✕
            </button>
            <QRCodeDisplay
              reservationId={qrReservation.id}
              qrCode={qrReservation.qrCode}
            />
          </div>
        </div>
      )}

      {resas.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>Aucune réservation</h3>
          <p>Vos nouvelles demandes apparaîtront ici</p>
        </div>
      )}
    </div>
  );
}
