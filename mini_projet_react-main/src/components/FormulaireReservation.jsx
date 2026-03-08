// ============================================================
// src/components/FormulaireReservation.jsx — API 3
// Formulaire de réservation avec résumé de sélection
// ============================================================
import { useState } from "react";
import { creerReservation } from "../api/api";

export default function FormulaireReservation({ service, prestataire, clientId, onSuccess }) {
  const [form, setForm]     = useState({ date:"", heure:"", adresse:"" });
  const [status, setStatus] = useState(null); // null | "loading" | "ok" | "err"
  const [msg, setMsg]       = useState("");

  const today  = new Date().toISOString().split("T")[0];
  const change = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!prestataire || !service) {
      setStatus("err");
      setMsg("Sélectionnez d'abord un service et un prestataire.");
      return;
    }
    setStatus("loading");
    const r = await creerReservation({
      clientId,
      prestataireId: prestataire.id,
      serviceId:     service.id,
      ...form,
    });
    if (r.success) {
      setStatus("ok");
      setMsg(r.message);
      setForm({ date:"", heure:"", adresse:"" });
      onSuccess && onSuccess(r.data);
    } else {
      setStatus("err");
      setMsg(r.message);
    }
  };

  return (
    <section className="sblock">
      <div className="stitle">Réserver maintenant</div>
      <div className="ssub">Confirmez les détails de votre intervention</div>

      {/* Résumé sélection */}
      <div className="sum-bar">
        <div className="sum-item">
          <span className="sum-ico">{service?.icon || "🔧"}</span>
          <div>
            <div className="slbl2">Service</div>
            <div className="sval">{service?.name || "—"}</div>
          </div>
        </div>
        <span className="sum-div">→</span>
        <div className="sum-item">
          <div className={`av ${prestataire?.avClass || "av-g"}`} style={{ width:36, height:36, fontSize:".75rem" }}>
            {prestataire?.avatar || "?"}
          </div>
          <div>
            <div className="slbl2">Prestataire</div>
            <div className="sval">{prestataire?.nom || "—"}</div>
          </div>
        </div>
        <span className="sum-div">→</span>
        <div className="sum-item">
          <span className="sum-ico">💰</span>
          <div>
            <div className="slbl2">Tarif estimé</div>
            <div className="sval" style={{ color:"var(--gold)" }}>
              {prestataire?.tarif ? `${prestataire.tarif} MAD/h` : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      <form className="rform" onSubmit={submit}>
        <div className="frow">
          <div className="fgroup">
            <label className="flabel">📅 Date</label>
            <input className="finput" type="date" min={today} value={form.date} onChange={change("date")} required />
          </div>
          <div className="fgroup">
            <label className="flabel">🕐 Heure</label>
            <input className="finput" type="time" value={form.heure} onChange={change("heure")} required />
          </div>
        </div>
        <div className="fgroup">
          <label className="flabel">📍 Adresse complète</label>
          <input className="finput" value={form.adresse} onChange={change("adresse")} placeholder="Ex: 25 Rue Ibn Battouta, Casablanca" required />
        </div>

        {status === "err" && <div className="err-msg">⚠️ {msg}</div>}
        {status === "ok"  && <div className="ok-msg">✅ {msg}</div>}

        <button className="btn-submit" type="submit" disabled={status === "loading"}>
          {status === "loading" ? <span className="spin-dark" /> : "🚀 Confirmer la réservation"}
        </button>
      </form>
    </section>
  );
}
