// ============================================================
// src/components/FormulaireReservationEnhanced.jsx
// Formulaire avec paiement Stripe intégré
// ============================================================
import { useState } from "react";
import { creerReservation } from "../api/api-enhanced";
import StripePayment from "./StripePayment";

export default function FormulaireReservationEnhanced({ 
  service, 
  prestataire, 
  clientId, 
  onSuccess 
}) {
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [reservationData, setReservationData] = useState(null);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({
    date: "",
    heure: "",
    adresse: "",
    notes: ""
  });

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!form.date || !form.heure || !form.adresse) {
      setErr("Veuillez remplir tous les champs obligatoires");
      return;
    }

    // Vérifier que la date n'est pas dans le passé
    const selectedDate = new Date(form.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setErr("La date ne peut pas être dans le passé");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        clientId,
        prestataireId: prestataire.id,
        serviceId: service.id,
        date: form.date,
        heure: form.heure,
        adresse: form.adresse,
        notes: form.notes,
        paiementMethode: "stripe"
      };

      const result = await creerReservation(payload);

      if (result.success) {
        setReservationData(result.data);
        setShowPayment(true);
      } else {
        setErr(result.message);
      }
    } catch (error) {
      setErr("Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = (paymentData) => {
    setTimeout(() => {
      if (onSuccess) onSuccess();
    }, 2000);
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setReservationData(null);
  };

  if (showPayment && reservationData) {
    return (
      <div className="reservation-payment-container">
        <StripePayment
          reservationId={reservationData.id}
          amount={reservationData.prix}
          onSuccess={handlePaymentSuccess}
          onCancel={handlePaymentCancel}
        />
      </div>
    );
  }

  return (
    <div className="form-reservation">
      <div className="form-resa-header">
        <div className="service-summary">
          <span className="service-icon-lg">{service.icon}</span>
          <div>
            <h3>{service.name}</h3>
            <p className="service-desc">{service.desc}</p>
          </div>
        </div>
        <div className="presta-summary">
          <div className={`av av-md ${prestataire.avClass}`}>
            {prestataire.avatar}
          </div>
          <div>
            <div className="presta-name">{prestataire.nom}</div>
            <div className="presta-tarif">{prestataire.tarif} MAD/h</div>
          </div>
        </div>
      </div>

      {err && (
        <div className="err-msg" style={{ marginBottom: 16 }}>
          ⚠️ {err}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="frow">
          <div className="fgroup">
            <label className="flabel">Date <span style={{ color: "var(--red)" }}>*</span></label>
            <div className="finput-wrap">
              <span className="finput-icon">📅</span>
              <input
                className="finput has-icon"
                type="date"
                value={form.date}
                onChange={set("date")}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>
          <div className="fgroup">
            <label className="flabel">Heure <span style={{ color: "var(--red)" }}>*</span></label>
            <div className="finput-wrap">
              <span className="finput-icon">⏰</span>
              <input
                className="finput has-icon"
                type="time"
                value={form.heure}
                onChange={set("heure")}
                required
              />
            </div>
          </div>
        </div>

        <div className="fgroup">
          <label className="flabel">Adresse <span style={{ color: "var(--red)" }}>*</span></label>
          <div className="finput-wrap">
            <span className="finput-icon">📍</span>
            <input
              className="finput has-icon"
              value={form.adresse}
              onChange={set("adresse")}
              placeholder="Adresse complète de l'intervention"
              required
            />
          </div>
        </div>

        <div className="fgroup">
          <label className="flabel">Notes / Instructions (optionnel)</label>
          <textarea
            className="finput"
            rows="3"
            value={form.notes}
            onChange={set("notes")}
            placeholder="Ajoutez des détails ou instructions particulières..."
          />
        </div>

        <div className="resa-summary-box">
          <div className="resa-summary-row">
            <span>Tarif horaire</span>
            <span className="resa-price">{prestataire.tarif} MAD</span>
          </div>
          <div className="resa-summary-total">
            <span>Total à payer</span>
            <span className="resa-total-price">{prestataire.tarif} MAD</span>
          </div>
        </div>

        <button
          type="submit"
          className="btn-full btn-gold"
          disabled={loading}
        >
          {loading ? (
            <span className="spin-dark" />
          ) : (
            <>💳 Continuer vers le paiement</>
          )}
        </button>

        <p className="resa-note">
          💡 Vous serez redirigé vers notre page de paiement sécurisée
        </p>
      </form>
    </div>
  );
}
