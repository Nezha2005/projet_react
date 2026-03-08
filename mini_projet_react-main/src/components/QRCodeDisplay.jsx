// ============================================================
// src/components/QRCodeDisplay.jsx
// Affichage du QR Code généré
// ============================================================
import { useState, useEffect } from "react";
import { getQRCode } from "../api/api-enhanced";

export default function QRCodeDisplay({ reservationId, qrCode }) {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (qrCode) {
      loadQRCode();
    }
  }, [reservationId, qrCode]);

  const loadQRCode = async () => {
    setLoading(true);
    try {
      const result = await getQRCode(reservationId);
      if (result.success) {
        setQrData(result.data);
      }
    } catch (err) {
      console.error("Erreur chargement QR Code:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="qr-loading">
        <div className="spin" />
        <p>Génération du QR Code...</p>
      </div>
    );
  }

  if (!qrData) {
    return (
      <div className="qr-placeholder">
        <div className="qr-placeholder-icon">📱</div>
        <p>QR Code en attente de confirmation</p>
      </div>
    );
  }

  const downloadQR = () => {
    // Simuler un téléchargement
    const link = document.createElement('a');
    link.href = qrData.qrCodeUrl;
    link.download = `qr-code-${reservationId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="qr-display">
      <div className="qr-header">
        <div className="qr-title">
          <span className="qr-icon">✅</span>
          Réservation confirmée !
        </div>
      </div>

      <div className="qr-container">
        <img 
          src={qrData.qrCodeUrl} 
          alt="QR Code"
          className="qr-image"
        />
      </div>

      <div className="qr-info">
        <div className="qr-info-item">
          <span className="qr-info-label">Code de réservation</span>
          <span className="qr-info-value">{qrData.qrCode}</span>
        </div>
      </div>

      <div className="qr-instructions">
        <p className="qr-instruction-title">📱 Instructions</p>
        <ul className="qr-instruction-list">
          <li>Présentez ce QR code au prestataire</li>
          <li>Le prestataire le scannera pour confirmer la prestation</li>
          <li>Vous pouvez télécharger ou faire une capture d'écran</li>
        </ul>
      </div>

      <button className="btn-gold" onClick={downloadQR}>
        📥 Télécharger le QR Code
      </button>
    </div>
  );
}
