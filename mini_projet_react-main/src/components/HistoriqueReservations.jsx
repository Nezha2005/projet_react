// ============================================================
// src/components/HistoriqueReservations.jsx — API 4
// Historique des réservations (client ou prestataire)
// ============================================================
import { useState, useEffect } from "react";
import { fetchReservations } from "../api/api-enhanced";
import QRCodeDisplay from "./QRCodeDisplay";

const SCFG = {
  "en attente": { color:"#fbbf24", bg:"rgba(251,191,36,.12)",  emoji:"⏳", label:"En attente" },
  "confirmé":   { color:"#60a5fa", bg:"rgba(96,165,250,.12)",  emoji:"✅", label:"Confirmé"   },
  "en cours":   { color:"#c4b5fd", bg:"rgba(196,181,253,.12)", emoji:"🔄", label:"En cours"   },
  "terminé":    { color:"#34d399", bg:"rgba(52,211,153,.12)",  emoji:"🎉", label:"Terminé"    },
  "annulé":     { color:"#fb7185", bg:"rgba(251,113,133,.12)", emoji:"❌", label:"Annulé"     },
};

export default function HistoriqueReservations({ userId, role = "client", refresh }) {
  const [resas, setResas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [selectedResa, setSelectedResa] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchReservations(userId, role)
      .then(r => { if (r.success) setResas(r.data); })
      .finally(() => setLoading(false));
  }, [userId, role, refresh]);

  const total = resas.reduce((s, r) => s + (r.prix || 0), 0);
  const termines = resas.filter(r => r.statut === "terminé").length;

  const handleShowQR = (resa) => {
    setSelectedResa(resa);
    setShowQR(true);
  };

  return (
    <section className="sblock">
      <div className="stitle">{role === "client" ? "Mes Réservations" : "Commandes Reçues"}</div>
      <div className="ssub">{resas.length} réservation(s)</div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-b"><span className="stat-n">{resas.length}</span><span className="stat-l">Total</span></div>
        <div className="stat-b"><span className="stat-n">{termines}</span><span className="stat-l">Terminées</span></div>
        <div className="stat-b"><span className="stat-n">{total} MAD</span><span className="stat-l">{role === "client" ? "Dépensé" : "Encaissé"}</span></div>
      </div>

      {loading ? (
        <div className="sk-g">{[1,2].map(i => <div key={i} className="sk h3" />)}</div>
      ) : resas.length === 0 ? (
        <div className="empty"><span className="empty-ico">📋</span><p>Aucune réservation pour le moment</p></div>
      ) : (
        <div className="rlist">
          {resas.map(r => {
            const cfg = SCFG[r.statut] || SCFG["en attente"];
            return (
              <div key={r.id} className="ritem">
                <span className="ritem-ico">{r.svcIcon}</span>
                <div className="rcnt">
                  <div className="rtop">
                    <span className="rsvc">{r.svcName}</span>
                    <span className="sbadge" style={{ color:cfg.color, background:cfg.bg }}>
                      {cfg.emoji} {cfg.label}
                    </span>
                  </div>
                  <div style={{ fontSize:".82rem", color:"var(--txt2)", marginBottom:4 }}>
                    👤 {role === "client" ? r.prestataireName : r.clientName}
                  </div>
                  <div className="rmeta">
                    <span>📅 {r.date}</span>
                    <span>🕐 {r.heure}</span>
                    <span>📍 {r.adresse?.substring(0, 30)}…</span>
                  </div>
                  <div className="rmeta" style={{ marginTop: 8 }}>
                    <span>💰 {r.prix} MAD</span>
                    {r.paiementStatut && (
                      <span style={{ 
                        color: r.paiementStatut === 'payé' ? '#34d399' : '#fbbf24',
                        fontWeight: 600 
                      }}>
                        {r.paiementStatut === 'payé' ? '✓ Payé' : '⏳ Paiement en attente'}
                      </span>
                    )}
                  </div>
                  
                  {/* Bouton QR Code si la réservation est confirmée */}
                  {r.statut === "confirmé" && r.qrCode && (
                    <button
                      className="btn-qr"
                      onClick={() => handleShowQR(r)}
                      style={{
                        marginTop: 8,
                        padding: '8px 16px',
                        background: 'var(--gold)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      📱 Voir QR Code
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal QR Code */}
      {showQR && selectedResa && (
        <div className="modal-overlay" onClick={() => setShowQR(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowQR(false)}>
              ✕
            </button>
            <QRCodeDisplay
              reservationId={selectedResa.id}
              qrCode={selectedResa.qrCode}
            />
          </div>
        </div>
      )}
    </section>
  );
}
