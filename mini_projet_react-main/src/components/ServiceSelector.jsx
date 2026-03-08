// ============================================================
// src/components/ServiceSelector.jsx
// Composant pour sélectionner les services offerts par le prestataire
// ============================================================
import { useState, useEffect } from "react";
import { SERVICES_CATALOGUE } from "../api/api-enhanced";

export default function ServiceSelector({ selectedServices, onServicesChange, required = false }) {
  const [services, setServices] = useState(selectedServices || []);

  useEffect(() => {
    onServicesChange(services);
  }, [services]);

  const toggleService = (serviceId) => {
    setServices(prev => {
      if (prev.includes(serviceId)) {
        return prev.filter(id => id !== serviceId);
      } else {
        return [...prev, serviceId];
      }
    });
  };

  return (
    <div className="service-selector">
      <label className="flabel">
        Services proposés {required && <span style={{ color: "var(--red)" }}>*</span>}
      </label>
      <div className="service-grid-select">
        {SERVICES_CATALOGUE.map(svc => (
          <button
            key={svc.id}
            type="button"
            className={`service-select-card ${services.includes(svc.id) ? "selected" : ""}`}
            onClick={() => toggleService(svc.id)}
          >
            <span className="service-select-icon">{svc.icon}</span>
            <span className="service-select-name">{svc.name}</span>
            <span className="service-select-price">{svc.price} MAD/h</span>
            {services.includes(svc.id) && (
              <div className="service-select-check">✓</div>
            )}
          </button>
        ))}
      </div>
      {services.length === 0 && (
        <p className="service-select-hint">
          Sélectionnez au moins un service que vous proposez
        </p>
      )}
    </div>
  );
}
