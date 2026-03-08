// ============================================================
// src/components/AuthPage.jsx
// Page Login + Inscription avec choix de rôle
// ============================================================
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import ServiceSelector from "./ServiceSelector";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode]     = useState("login");
  const [role, setRole]     = useState("client");
  const [loading, setLoading] = useState(false);
  const [err, setErr]       = useState("");
  const [ok, setOk]         = useState("");
  const [form, setForm]     = useState({ nom:"", email:"", password:"", confirm:"", ville:"", tel:"", tarif:"" });
  const [selectedServices, setSelectedServices] = useState([]);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const fillDemo = r => {
    const demos = { client:{ email:"sara@demo.com", password:"demo1234" }, prestataire:{ email:"ahmed@demo.com", password:"demo1234" } };
    setForm(p => ({ ...p, ...demos[r] }));
    setMode("login"); setErr(""); setOk("");
  };

  const handleSubmit = async e => {
    e.preventDefault(); setErr(""); setOk("");
    if (mode === "register") {
      if (!form.nom.trim())                   return setErr("Le nom est requis");
      if (form.password.length < 6)           return setErr("Mot de passe minimum 6 caractères");
      if (form.password !== form.confirm)     return setErr("Les mots de passe ne correspondent pas");
      if (role === "prestataire" && selectedServices.length === 0) {
        return setErr("Sélectionnez au moins un service");
      }
    }
    setLoading(true);
    try {
      if (mode === "login") { await login(form.email, form.password); }
      else                  { 
        await register({ ...form, role, services: selectedServices }); 
        setOk("Compte créé ! Redirection…"); 
      }
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      {/* ── Panel Gauche ── */}
      <div className="auth-left">
        <div className="auth-left-grid" />
        <div className="auth-hero-icon">🏠</div>
        <h1 className="auth-hero-title">Services à domicile,<br /><span>sans effort</span></h1>
        <p className="auth-hero-sub">Trouvez des professionnels vérifiés pour tous vos besoins. Rapide, fiable, et à portée de main.</p>
        <div className="auth-features">
          {["Prestataires vérifiés & notés","Réservation en 3 étapes simples","Suivi en temps réel","Support 24h/24"].map(f => (
            <div key={f} className="auth-feat"><div className="auth-feat-dot" /><span>{f}</span></div>
          ))}
        </div>
        <div style={{ marginTop:36 }}>
          <p className="demo-title">COMPTES DE DÉMONSTRATION</p>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {["client","prestataire"].map(r => (
              <button key={r} className="demo-btn" onClick={() => fillDemo(r)}>
                {r === "client" ? "👤" : "🔧"} Démo {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Panel Droit ── */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2 className="auth-form-title">{mode === "login" ? "Connexion" : "Créer un compte"}</h2>
          <p className="auth-form-sub">{mode === "login" ? "Bon retour ! Entrez vos identifiants." : "Rejoignez ServiceHome en quelques secondes."}</p>

          <div className="auth-tabs">
            <button className={`auth-tab ${mode === "login" ? "active" : ""}`}    onClick={() => { setMode("login");    setErr(""); setOk(""); }}>Se connecter</button>
            <button className={`auth-tab ${mode === "register" ? "active" : ""}`} onClick={() => { setMode("register"); setErr(""); setOk(""); }}>S'inscrire</button>
          </div>

          {err && <div className="err-msg">⚠️ {err}</div>}
          {ok  && <div className="ok-msg">✅ {ok}</div>}

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="fgroup">
                  <label className="flabel">Vous êtes</label>
                  <div className="frole">
                    <button type="button" className={`frole-btn ${role === "client" ? "active" : ""}`} onClick={() => setRole("client")}>
                      <span className="frole-icon">👤</span>
                      <span className="frole-label">Client</span>
                      <span className="frole-sub">Je cherche un service</span>
                    </button>
                    <button type="button" className={`frole-btn ${role === "prestataire" ? "active" : ""}`} onClick={() => setRole("prestataire")}>
                      <span className="frole-icon">🔧</span>
                      <span className="frole-label">Prestataire</span>
                      <span className="frole-sub">Je propose un service</span>
                    </button>
                  </div>
                </div>
                <div className="fgroup">
                  <label className="flabel">Nom complet</label>
                  <div className="finput-wrap"><span className="finput-icon">👤</span>
                    <input className="finput has-icon" value={form.nom} onChange={set("nom")} placeholder="Ex: Mohammed Alami" required />
                  </div>
                </div>
              </>
            )}

            <div className="fgroup">
              <label className="flabel">Email</label>
              <div className="finput-wrap"><span className="finput-icon">✉️</span>
                <input className="finput has-icon" type="email" value={form.email} onChange={set("email")} placeholder="votre@email.com" required />
              </div>
            </div>

            <div className={mode === "register" ? "frow" : ""}>
              <div className="fgroup">
                <label className="flabel">Mot de passe</label>
                <div className="finput-wrap"><span className="finput-icon">🔒</span>
                  <input className="finput has-icon" type="password" value={form.password} onChange={set("password")} placeholder="••••••••" required />
                </div>
              </div>
              {mode === "register" && (
                <div className="fgroup">
                  <label className="flabel">Confirmer</label>
                  <div className="finput-wrap"><span className="finput-icon">🔒</span>
                    <input className="finput has-icon" type="password" value={form.confirm} onChange={set("confirm")} placeholder="••••••••" required />
                  </div>
                </div>
              )}
            </div>

            {mode === "register" && (
              <>
                <div className="frow">
                  <div className="fgroup">
                    <label className="flabel">Ville</label>
                    <div className="finput-wrap"><span className="finput-icon">📍</span>
                      <input className="finput has-icon" value={form.ville} onChange={set("ville")} placeholder="Casablanca" />
                    </div>
                  </div>
                  <div className="fgroup">
                    <label className="flabel">Téléphone</label>
                    <div className="finput-wrap"><span className="finput-icon">📞</span>
                      <input className="finput has-icon" value={form.tel} onChange={set("tel")} placeholder="06XXXXXXXX" />
                    </div>
                  </div>
                </div>
                {role === "prestataire" && (
                  <div className="fgroup">
                    <label className="flabel">Tarif horaire (MAD)</label>
                    <div className="finput-wrap"><span className="finput-icon">💰</span>
                      <input className="finput has-icon" type="number" min="30" value={form.tarif} onChange={set("tarif")} placeholder="Ex: 80" />
                    </div>
                  </div>
                )}
                {role === "prestataire" && (
                  <ServiceSelector
                    selectedServices={selectedServices}
                    onServicesChange={setSelectedServices}
                    required={true}
                  />
                )}
              </>
            )}

            <button className="btn-full btn-gold" type="submit" disabled={loading} style={{ marginTop:8 }}>
              {loading ? <span className="spin-dark" /> : mode === "login" ? "🔓 Se connecter" : "🚀 Créer mon compte"}
            </button>
          </form>

          <p className="auth-switch" style={{ marginTop:20 }}>
            {mode === "login"
              ? <>Pas encore de compte ? <button onClick={() => { setMode("register"); setErr(""); }}>S'inscrire</button></>
              : <>Déjà inscrit ? <button onClick={() => { setMode("login"); setErr(""); }}>Se connecter</button></>}
          </p>
        </div>
      </div>
    </div>
  );
}
