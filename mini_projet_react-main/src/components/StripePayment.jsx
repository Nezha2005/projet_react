// ============================================================
// src/components/StripePayment.jsx
// Composant de paiement Stripe (simulé)
// ============================================================
import { useState } from "react";
import { processStripePayment } from "../api/api-enhanced";

export default function StripePayment({ reservationId, amount, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
    cardName: ""
  });

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(" ");
    } else {
      return value;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.slice(0, 2) + "/" + v.slice(2, 4);
    }
    return v;
  };

  const handleChange = (field) => (e) => {
    let value = e.target.value;
    
    if (field === "cardNumber") {
      value = formatCardNumber(value);
      if (value.replace(/\s/g, "").length > 16) return;
    } else if (field === "cardExpiry") {
      value = formatExpiry(value);
      if (value.replace(/\//g, "").length > 4) return;
    } else if (field === "cardCvc") {
      value = value.replace(/[^0-9]/gi, "");
      if (value.length > 3) return;
    }
    
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validation
    if (form.cardNumber.replace(/\s/g, "").length !== 16) {
      setError("Numéro de carte invalide (16 chiffres requis)");
      return;
    }
    
    if (!form.cardExpiry.match(/^\d{2}\/\d{2}$/)) {
      setError("Date d'expiration invalide (MM/AA)");
      return;
    }
    
    if (form.cardCvc.length !== 3) {
      setError("CVC invalide (3 chiffres requis)");
      return;
    }
    
    if (!form.cardName.trim()) {
      setError("Nom du titulaire requis");
      return;
    }
    
    setLoading(true);
    
    try {
      const result = await processStripePayment({
        reservationId,
        amount,
        cardNumber: form.cardNumber.replace(/\s/g, ""),
        cardExpiry: form.cardExpiry,
        cardCvc: form.cardCvc,
        cardName: form.cardName
      });
      
      if (result.success) {
        onSuccess(result.data);
      } else {
        setError(result.message || "Erreur lors du paiement");
      }
    } catch (err) {
      setError("Une erreur est survenue lors du paiement");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCard = () => {
    setForm({
      cardNumber: "4242 4242 4242 4242",
      cardExpiry: "12/25",
      cardCvc: "123",
      cardName: "Test User"
    });
  };

  return (
    <div className="stripe-payment">
      <div className="payment-header">
        <div className="payment-title">
          <span className="payment-icon">💳</span>
          Paiement sécurisé
        </div>
        <div className="payment-amount">
          {amount} MAD
        </div>
      </div>

      <div className="stripe-badge">
        <span>🔒 Paiement sécurisé par </span>
        <span style={{ fontWeight: 600, color: "#635BFF" }}>Stripe</span>
      </div>

      {error && (
        <div className="err-msg" style={{ marginBottom: 16 }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="payment-form">
        <div className="fgroup">
          <label className="flabel">Numéro de carte</label>
          <div className="finput-wrap">
            <span className="finput-icon">💳</span>
            <input
              className="finput has-icon"
              type="text"
              value={form.cardNumber}
              onChange={handleChange("cardNumber")}
              placeholder="1234 5678 9012 3456"
              required
            />
          </div>
        </div>

        <div className="frow">
          <div className="fgroup">
            <label className="flabel">Expiration</label>
            <div className="finput-wrap">
              <span className="finput-icon">📅</span>
              <input
                className="finput has-icon"
                type="text"
                value={form.cardExpiry}
                onChange={handleChange("cardExpiry")}
                placeholder="MM/AA"
                required
              />
            </div>
          </div>
          <div className="fgroup">
            <label className="flabel">CVC</label>
            <div className="finput-wrap">
              <span className="finput-icon">🔒</span>
              <input
                className="finput has-icon"
                type="text"
                value={form.cardCvc}
                onChange={handleChange("cardCvc")}
                placeholder="123"
                required
              />
            </div>
          </div>
        </div>

        <div className="fgroup">
          <label className="flabel">Nom du titulaire</label>
          <div className="finput-wrap">
            <span className="finput-icon">👤</span>
            <input
              className="finput has-icon"
              type="text"
              value={form.cardName}
              onChange={handleChange("cardName")}
              placeholder="Nom sur la carte"
              required
            />
          </div>
        </div>

        <button
          type="button"
          className="demo-btn"
          onClick={fillDemoCard}
          style={{ marginBottom: 12, width: "100%" }}
        >
          🧪 Utiliser une carte de test
        </button>

        <div className="payment-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="btn-gold"
            disabled={loading}
          >
            {loading ? <span className="spin-dark" /> : `💳 Payer ${amount} MAD`}
          </button>
        </div>
      </form>

      <div className="payment-security">
        <p>🔒 Vos informations sont sécurisées et cryptées</p>
        <p style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
          Nous n'enregistrons jamais vos données bancaires
        </p>
      </div>
    </div>
  );
}
