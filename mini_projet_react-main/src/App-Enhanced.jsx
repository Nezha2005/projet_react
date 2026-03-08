// ============================================================
// src/App-Enhanced.jsx — Application avec toutes les nouvelles fonctionnalités
// Router Auth → ClientApp ou PrestataireApp
// ============================================================
import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./components/AuthPage";
import ServicesGrid from "./components/ServicesGrid";
import PrestatairesListe from "./components/PrestatairesListe";
import FormulaireReservationEnhanced from "./components/FormulaireReservationEnhanced";
import HistoriqueReservations from "./components/HistoriqueReservations";
import DashboardPrestataireEnhanced from "./components/DashboardPrestataireEnhanced";
import NotificationCenter from "./components/NotificationCenter";
import "./App.css";
import "./components-enhanced.css";

// ── Header avec notifications ─────────────────────────────
function Header({ user, activeTab, setActiveTab, tabs }) {
  const { logout } = useAuth();
  
  const handleNotificationClick = (notif) => {
    // Rediriger vers l'onglet approprié selon le type de notification
    if (notif.type === "nouvelle_reservation" || notif.type === "reservation_confirmee") {
      setActiveTab(user.role === "client" ? "history" : "dashboard");
    }
  };
  
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-icon">🏠</div>
          <span className="brand-name">ServiceHome</span>
        </div>
        <nav className="nav-tabs">
          {tabs.map(t => (
            <button 
              key={t.key} 
              className={`nav-tab ${activeTab === t.key ? "active" : ""}`} 
              onClick={() => setActiveTab(t.key)}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <NotificationCenter 
            userId={user.id} 
            onNotificationClick={handleNotificationClick}
          />
          <div className="user-chip">
            <div className={`user-chip-av ${user.avClass || "av-g"}`}>{user.avatar}</div>
            <div>
              <div className="user-chip-name">{user.nom.split(" ")[0]}</div>
              <div className="user-chip-role">{user.role === "client" ? "Client" : "Pro"}</div>
            </div>
          </div>
          <button className="btn-logout" onClick={logout}>🚪 Déconnexion</button>
        </div>
      </div>
    </header>
  );
}

// ── Hero Banner ───────────────────────────────────────────
function Hero({ user }) {
  const isClient = user.role === "client";
  return (
    <div className="hero">
      <div className="hero-left">
        <h1>
          {isClient ? "Bonjour, " : "Espace Pro, "}
          <span>{user.nom.split(" ")[0]}</span> 
          {isClient ? " 👋" : " 🔧"}
        </h1>
        <p>
          {isClient 
            ? "Que cherchez-vous aujourd'hui ?" 
            : "Gérez vos interventions et développez votre activité"}
        </p>
      </div>
      <div 
        className="hero-badge" 
        style={!isClient ? { 
          background:"rgba(45,212,191,.1)", 
          borderColor:"rgba(45,212,191,.2)", 
          color:"var(--teal)" 
        } : {}}
      >
        {isClient 
          ? `✨ ${new Date().toLocaleDateString("fr-FR", { 
              weekday:"long", 
              day:"numeric", 
              month:"long" 
            })}`
          : `● ${user.disponible ? "Disponible" : "Indisponible"}`
        }
      </div>
    </div>
  );
}

// ── Page Profil ───────────────────────────────────────────
function ProfilePage() {
  const { user } = useAuth();
  return (
    <div>
      <div className="profile-card">
        <div className="profile-banner" />
        <div className="profile-body">
          <div className={`av ${user.avClass || "av-g"} av-lg profile-av`}>
            {user.avatar}
          </div>
          <div className="profile-name">{user.nom}</div>
          <div className="profile-role">
            {user.role === "client" ? "👤 Client" : "🔧 Prestataire"}
          </div>
          <div className="profile-info">
            <div className="pinfo-item">
              <div className="pinfo-label">Email</div>
              <div className="pinfo-val">{user.email}</div>
            </div>
            <div className="pinfo-item">
              <div className="pinfo-label">Ville</div>
              <div className="pinfo-val">{user.ville || "—"}</div>
            </div>
            <div className="pinfo-item">
              <div className="pinfo-label">Téléphone</div>
              <div className="pinfo-val">{user.tel || "—"}</div>
            </div>
            <div className="pinfo-item">
              <div className="pinfo-label">Membre depuis</div>
              <div className="pinfo-val">{user.createdAt}</div>
            </div>
            {user.role === "prestataire" && <>
              <div className="pinfo-item">
                <div className="pinfo-label">Tarif</div>
                <div className="pinfo-val" style={{ color:"var(--gold)" }}>
                  {user.tarif} MAD/h
                </div>
              </div>
              <div className="pinfo-item">
                <div className="pinfo-label">Note</div>
                <div className="pinfo-val">⭐ {user.note} ({user.avis} avis)</div>
              </div>
              {user.services && user.services.length > 0 && (
                <div className="pinfo-item">
                  <div className="pinfo-label">Services</div>
                  <div className="pinfo-val">
                    {user.services.length} service(s)
                  </div>
                </div>
              )}
            </>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── App Client ────────────────────────────────────────────
function ClientApp({ user }) {
  const [activeTab, setActiveTab] = useState("home");
  const [step, setStep]           = useState(1);
  const [selSvc, setSelSvc]       = useState(null);
  const [selPresta, setSelPresta] = useState(null);
  const [refresh, setRefresh]     = useState(0);

  const tabs = [
    { key:"home",    icon:"🏠", label:"Accueil" },
    { key:"history", icon:"📋", label:"Réservations" },
    { key:"profile", icon:"👤", label:"Profil" },
  ];

  const STEPS = [
    { id:1, label:"Service",     icon:"🔧" },
    { id:2, label:"Prestataire", icon:"👤" },
    { id:3, label:"Réserver",    icon:"📅" },
  ];

  const onSvc    = s => { setSelSvc(s);    setStep(2); };
  const onPresta = p => { setSelPresta(p); setStep(3); };
  const onSuccess = () => {
    setRefresh(r => r + 1);
    setTimeout(() => { setStep(1); setActiveTab("history"); }, 1500);
  };

  return (
    <div className="app-root">
      <Header user={user} activeTab={activeTab} setActiveTab={setActiveTab} tabs={tabs} />
      <main className="main">
        {activeTab === "home" && (
          <>
            <Hero user={user} />
            {/* Stepper */}
            <div className="stepper">
              {STEPS.map((s, i) => (
                <div key={s.id} className="step-wr">
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                    <button 
                      className={`sdot ${step === s.id ? "act" : ""} ${step > s.id ? "done" : ""}`} 
                      onClick={() => step > s.id && setStep(s.id)}
                    >
                      {step > s.id ? "✓" : s.icon}
                    </button>
                    <span className="slbl">{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div 
                      className={`sline ${step > s.id ? "done" : ""}`} 
                      style={{ marginBottom:18 }} 
                    />
                  )}
                </div>
              ))}
            </div>
            
            {step === 1 && (
              <ServicesGrid 
                onSelectService={onSvc} 
                selectedServiceId={selSvc?.id} 
              />
            )}
            
            {step === 2 && (
              <>
                <div className="back-row">
                  <button className="btn-back" onClick={() => setStep(1)}>
                    ← Retour
                  </button>
                  {selSvc && (
                    <span className="crumb">{selSvc.icon} {selSvc.name}</span>
                  )}
                </div>
                <PrestatairesListe 
                  serviceId={selSvc?.id} 
                  onSelectPrestataire={onPresta} 
                />
              </>
            )}
            
            {step === 3 && (
              <>
                <div className="back-row">
                  <button className="btn-back" onClick={() => setStep(2)}>
                    ← Retour
                  </button>
                </div>
                <FormulaireReservationEnhanced 
                  service={selSvc} 
                  prestataire={selPresta} 
                  clientId={user.id} 
                  onSuccess={onSuccess} 
                />
              </>
            )}
          </>
        )}
        {activeTab === "history" && (
          <HistoriqueReservations 
            userId={user.id} 
            role="client" 
            refresh={refresh} 
          />
        )}
        {activeTab === "profile" && <ProfilePage />}
      </main>
      <footer className="footer">
        © 2024 ServiceHome — Mini-Projet React · 5 APIs + Stripe + QR Code + Notifications
      </footer>
    </div>
  );
}

// ── App Prestataire ───────────────────────────────────────
function PrestataireApp({ user }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  
  const tabs = [
    { key:"dashboard", icon:"📊", label:"Dashboard" },
    { key:"history",   icon:"📋", label:"Historique" },
    { key:"profile",   icon:"🔧", label:"Profil" },
  ];
  
  return (
    <div className="app-root">
      <Header user={user} activeTab={activeTab} setActiveTab={setActiveTab} tabs={tabs} />
      <main className="main">
        {activeTab === "dashboard" && (
          <>
            <Hero user={user} />
            <DashboardPrestataireEnhanced userId={user.id} />
          </>
        )}
        {activeTab === "history" && (
          <HistoriqueReservations userId={user.id} role="prestataire" />
        )}
        {activeTab === "profile" && <ProfilePage />}
      </main>
      <footer className="footer">
        © 2024 ServiceHome — Mini-Projet React · 5 APIs + Stripe + QR Code + Notifications
      </footer>
    </div>
  );
}

// ── Router Auth ───────────────────────────────────────────
function AppRouter() {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Chargement…</p>
      </div>
    );
  }
  
  if (!user) return <AuthPage />;
  if (user.role === "prestataire") return <PrestataireApp user={user} />;
  return <ClientApp user={user} />;
}

// ── Export ────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
