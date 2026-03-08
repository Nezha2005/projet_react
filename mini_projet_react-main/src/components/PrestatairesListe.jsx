// ============================================================
// src/components/PrestatairesListe.jsx — API 2
// Liste des prestataires avec filtres (ville, disponibilité)
// ============================================================
import { useState, useEffect } from "react";
import { fetchPrestataires, SERVICE_MAP } from "../api/api-enhanced";

export default function PrestatairesListe({ serviceId, onSelectPrestataire }) {
  const [list, setList]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [ville, setVille]   = useState("");
  const [disp, setDisp]     = useState(false);
  const [selId, setSelId]   = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchPrestataires({ serviceId, ville, disponible: disp || undefined })
      .then(r => { if (r.success) setList(r.data); })
      .finally(() => setLoading(false));
  }, [serviceId, ville, disp]);

  const pick = p => {
    setSelId(p.id);
    onSelectPrestataire && onSelectPrestataire(p);
  };

  return (
    <section className="sblock">
      <div className="stitle">Choisir un Prestataire</div>
      <div className="ssub">{list.length} professionnel(s) trouvé(s)</div>

      {/* Filtres */}
      <div className="fbar">
        <div className="fwrap">
          <span className="fsearch-ico">🔍</span>
          <input className="fsearch" placeholder="Filtrer par ville..." value={ville} onChange={e => setVille(e.target.value)} />
        </div>
        <label className="toggle-l">
          <input type="checkbox" checked={disp} onChange={e => setDisp(e.target.checked)} />
          <div className={`ttrack ${disp ? "on" : ""}`}><div className={`tthumb ${disp ? "on" : ""}`} /></div>
          Disponibles seulement
        </label>
      </div>

      {loading ? (
        <div className="sk-g">{[1,2,3].map(i => <div key={i} className="sk h2" />)}</div>
      ) : list.length === 0 ? (
        <div className="empty"><span className="empty-ico">🔍</span><p>Aucun prestataire trouvé</p></div>
      ) : (
        <div className="pg">
          {list.map(p => (
            <div
              key={p.id}
              className={`pc ${selId === p.id ? "pc-sel" : ""} ${!p.disponible ? "pc-off" : ""}`}
              onClick={() => p.disponible && pick(p)}
            >
              <div className="pc-head">
                <div className={`av ${p.avClass || "av-g"}`}>{p.avatar}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div className="pname">{p.nom}</div>
                  <div className="pvil">📍 {p.ville}</div>
                </div>
                <span className={`sbadge ${p.disponible ? "sdispo" : "sindispo"}`}>
                  {p.disponible ? "● Dispo" : "● Occupé"}
                </span>
              </div>
              <div className="pc-body">
                <div className="rrow">
                  <span className="rstars">{"★".repeat(Math.round(p.note))}</span>
                  <span className="rnote">{p.note}</span>
                  <span className="ravis">({p.avis} avis)</span>
                </div>
                <div className="tags">
                  {(p.services || []).map(sid => (
                    <span key={sid} className="tag">{SERVICE_MAP[sid]?.icon} {SERVICE_MAP[sid]?.name}</span>
                  ))}
                </div>
              </div>
              <div className="pc-foot">
                <span className="tarif">{p.tarif} MAD/h</span>
                <button className={`btn-pick ${selId === p.id ? "picked" : ""}`} disabled={!p.disponible}>
                  {selId === p.id ? "✓ Choisi" : "Choisir"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
