// ============================================================
// src/components/ServicesGrid.jsx — API 1
// Affiche la grille de tous les services disponibles
// ============================================================
import { useState, useEffect } from "react";
import { fetchServices } from "../api/api-enhanced";

export default function ServicesGrid({ onSelectService, selectedServiceId }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    fetchServices()
      .then(r => { if (r.success) setServices(r.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="sk-g">
      {[1,2,3,4,5,6].map(i => <div key={i} className="sk h1" />)}
    </div>
  );

  return (
    <section className="sblock">
      <div className="stitle">Nos Services</div>
      <div className="ssub">Sélectionnez le service dont vous avez besoin</div>
      <div className="svcs-grid">
        {services.map(s => (
          <button
            key={s.id}
            className={`svc-card ${selectedServiceId === s.id ? "sel" : ""}`}
            onClick={() => onSelectService && onSelectService(s)}
          >
            {selectedServiceId === s.id && <span className="svc-check">✓</span>}
            <span className="svc-icon">{s.icon}</span>
            <span className="svc-name">{s.name}</span>
            <span className="svc-desc">{s.desc}</span>
            <span className="svc-price">Dès {s.price} MAD/h</span>
          </button>
        ))}
      </div>
    </section>
  );
}
