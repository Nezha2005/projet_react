// ============================================================
// src/components/DashboardPrestataire.jsx — API 4 + API 5
// Dashboard prestataire avec KPIs et gestion des commandes
// ============================================================
import { useState, useEffect } from "react";
import { fetchReservations, updateStatutReservation } from "../api/api-enhanced";

const SCFG = {
  "en attente": { color:"#fbbf24", bg:"rgba(251,191,36,.12)",  emoji:"⏳", label:"En attente" },
  "confirmé":   { color:"#60a5fa", bg:"rgba(96,165,250,.12)",  emoji:"✅", label:"Confirmé"   },
  "en cours":   { color:"#c4b5fd", bg:"rgba(196,181,253,.12)", emoji:"🔄", label:"En cours"   },
  "terminé":    { color:"#34d399", bg:"rgba(52,211,153,.12)",  emoji:"🎉", label:"Terminé"    },
  "annulé":     { color:"#fb7185", bg:"rgba(251,113,133,.12)", emoji:"❌", label:"Annulé"     },
};

const ACTIONS_MAP = {
  "en attente": [{ key:"confirmé",  cls:"btn-acc",   lbl:"✅ Accepter" }, { key:"annulé", cls:"btn-ref", lbl:"❌ Refuser" }],
  "confirmé":   [{ key:"en cours",  cls:"btn-start", lbl:"🔄 Démarrer" }, { key:"annulé", cls:"btn-ref", lbl:"❌ Annuler" }],
  "en cours":   [{ key:"terminé",   cls:"btn-done",  lbl:"🎉 Terminer" }],
  "terminé":    [],
  "annulé":     [],
};

function Toast({ toast }) {
  if (!toast) return null;
  return <div className={`toast ${toast.type === "ok" ? "ok" : "err"}`}>{toast.type === "ok" ? "✅" : "❌"} {toast.msg}</div>;
}

export default function DashboardPrestataire({ userId }) {
  const [resas, setResas]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [toast, setToast]     = useState(null);

  const showToast = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    setLoading(true);
    fetchReservations(userId, "prestataire")
      .then(r => { if (r.success) setResas(r.data); })
      .finally(() => setLoading(false));
  }, [userId]);

  const handleAction = async (id, statut) => {
    setUpdating(id);
    const r = await updateStatutReservation(id, statut);
    if (r.success) {
      setResas(prev => prev.map(x => x.id === id ? { ...x, statut } : x));
      showToast(r.message, "ok");
    } else {
      showToast(r.message, "err");
    }
    setUpdating(null);
  };

  // KPIs
  const att  = resas.filter(r => r.statut === "en attente").length;
  const enc  = resas.filter(r => r.statut === "en cours").length;
  const ter  = resas.filter(r => r.statut === "terminé").length;
  const rev  = resas.filter(r => r.statut === "terminé").reduce((s, r) => s + (r.prix || 0), 0);

  return (
    <section className="sblock">
      <Toast toast={toast} />
      <div className="stitle">Tableau de Bord</div>
      <div className="ssub">Gérez vos interventions en temps réel</div>

      {/* KPIs */}
      <div className="kpi-g">
        <div className="kpi-c kpi-or"><span className="kpi-n">{att}</span><div className="kpi-l">⏳ En attente</div></div>
        <div className="kpi-c kpi-pu"><span className="kpi-n">{enc}</span><div className="kpi-l">🔄 En cours</div></div>
        <div className="kpi-c kpi-gr"><span className="kpi-n">{ter}</span><div className="kpi-l">✅ Terminées</div></div>
        <div className="kpi-c kpi-go"><span className="kpi-n">{rev} MAD</span><div className="kpi-l">💰 Revenus</div></div>
      </div>

      <h3 className="ssub" style={{ color:"var(--txt)", marginBottom:14 }}>Commandes reçues</h3>

      {loading ? (
        <div className="sk-g">{[1,2,3].map(i => <div key={i} className="sk h2" />)}</div>
      ) : resas.length === 0 ? (
        <div className="empty"><span className="empty-ico">📋</span><p>Aucune commande pour l'instant</p></div>
      ) : (
        <div className="cmd-g">
          {resas.map(r => {
            const cfg  = SCFG[r.statut] || SCFG["en attente"];
            const acts = ACTIONS_MAP[r.statut] || [];
            return (
              <div key={r.id} className="cmd-c">
                <div className="cmd-h">
                  <span className="cmd-id">#{r.id.slice(-6)}</span>
                  <span className="sbadge" style={{ color:cfg.color, background:cfg.bg }}>
                    {cfg.emoji} {cfg.label}
                  </span>
                </div>
                <div className="cmd-body">
                  <div className="cmd-svc">{r.svcIcon} {r.svcName}</div>
                  <div className="cmd-det">👤 {r.clientName}</div>
                  <div className="cmd-det">📅 {r.date} à {r.heure}</div>
                  <div className="cmd-det">📍 {r.adresse}</div>
                  <div className="cmd-prix">💰 {r.prix} MAD</div>
                </div>
                {acts.length > 0 && (
                  <div className="cmd-foot">
                    {acts.map(a => (
                      <button
                        key={a.key}
                        className={`btn-act ${a.cls}`}
                        onClick={() => handleAction(r.id, a.key)}
                        disabled={updating === r.id}
                      >
                        {updating === r.id ? "…" : a.lbl}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
