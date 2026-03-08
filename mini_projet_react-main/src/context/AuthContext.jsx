// ============================================================
// src/context/AuthContext.jsx
// JWT simulé + Login + Inscription + Logout + Auto-login
// ============================================================
import { createContext, useContext, useState, useEffect, useCallback } from "react";

// ─── JWT Simulation ──────────────────────────────────────────
export const JWT = {
  sign(payload)  { return btoa(JSON.stringify({ ...payload, exp: Date.now() + 86400000 })); },
  verify(token)  {
    try {
      const d = JSON.parse(atob(token));
      return d.exp < Date.now() ? null : d;
    } catch { return null; }
  },
  save(token)    { localStorage.setItem("sh_token", token); },
  load()         { return localStorage.getItem("sh_token"); },
  remove()       { localStorage.removeItem("sh_token"); },
};

// ─── Context ─────────────────────────────────────────────────
const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

// ─── Provider ────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Auto-login au démarrage
  useEffect(() => {
    const token = JWT.load();
    if (token) {
      const payload = JWT.verify(token);
      if (payload) {
        const users = JSON.parse(localStorage.getItem("sh_users") || "[]");
        const u = users.find(x => x.id === payload.id);
        if (u) setUser(u); else JWT.remove();
      } else JWT.remove();
    }
    setLoading(false);
  }, []);

  // API Auth 1 — Login
  const login = useCallback(async (email, password) => {
    await new Promise(r => setTimeout(r, 700));
    const users = JSON.parse(localStorage.getItem("sh_users") || "[]");
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase());
    if (!u)              throw new Error("Email introuvable");
    if (u.password !== password) throw new Error("Mot de passe incorrect");
    JWT.save(JWT.sign({ id: u.id, role: u.role }));
    setUser(u);
    return u;
  }, []);

  // API Auth 2 — Inscription
  const register = useCallback(async (data) => {
    await new Promise(r => setTimeout(r, 900));
    const users = JSON.parse(localStorage.getItem("sh_users") || "[]");
    if (users.find(x => x.email.toLowerCase() === data.email.toLowerCase()))
      throw new Error("Cet email est déjà utilisé");
    const avColors  = ["av-g", "av-b", "av-p", "av-r"];
    const initials  = data.nom.split(" ").map(w => w[0] || "").join("").toUpperCase().slice(0, 2);
    const newUser = {
      id:         "u" + Date.now(),
      nom:        data.nom,
      email:      data.email,
      password:   data.password,
      role:       data.role,
      ville:      data.ville || "",
      tel:        data.tel   || "",
      avatar:     initials,
      avClass:    avColors[Math.floor(Math.random() * 4)],
      services:   data.services || [],
      note:       5.0,
      avis:       0,
      tarif:      data.tarif ? Number(data.tarif) : 60,
      disponible: true,
      bio:        data.bio || "",
      certifications: [],
      createdAt:  new Date().toISOString().split("T")[0],
    };
    users.push(newUser);
    localStorage.setItem("sh_users", JSON.stringify(users));
    JWT.save(JWT.sign({ id: newUser.id, role: newUser.role }));
    setUser(newUser);
    return newUser;
  }, []);

  // Déconnexion
  const logout = useCallback(() => { JWT.remove(); setUser(null); }, []);

  // Rafraîchir le profil
  const refreshUser = useCallback(() => {
    if (!user) return;
    const users = JSON.parse(localStorage.getItem("sh_users") || "[]");
    const u = users.find(x => x.id === user.id);
    if (u) setUser(u);
  }, [user]);

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthCtx.Provider>
  );
}
