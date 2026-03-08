// ============================================================
// src/api/api.js
// Base de données localStorage + 5 APIs complètes
// ============================================================

const delay = ms => new Promise(r => setTimeout(r, ms));

// ═══════════════════════════════════════════════════════════
// BASE DE DONNÉES (localStorage)
// ═══════════════════════════════════════════════════════════
export const DB = {
  init() {
    if (!localStorage.getItem("sh_users")) {
      localStorage.setItem("sh_users", JSON.stringify([
        { id:"u1", nom:"Ahmed Benali",  email:"ahmed@demo.com",   password:"demo1234", role:"prestataire", ville:"Casablanca", tel:"0661234567", avatar:"AB", avClass:"av-g", services:[1,2], note:4.8, avis:124, tarif:85,  disponible:true,  createdAt:"2024-01-01" },
        { id:"u2", nom:"Fatima Zahra", email:"fatima@demo.com",  password:"demo1234", role:"prestataire", ville:"Rabat",       tel:"0662345678", avatar:"FZ", avClass:"av-b", services:[3,4], note:4.9, avis:89,  tarif:50,  disponible:true,  createdAt:"2024-01-05" },
        { id:"u3", nom:"Karim Idrissi",email:"karim@demo.com",   password:"demo1234", role:"prestataire", ville:"Marrakech",  tel:"0663456789", avatar:"KI", avClass:"av-p", services:[5,6], note:4.7, avis:67,  tarif:130, disponible:false, createdAt:"2024-01-10" },
        { id:"u4", nom:"Sara Alami",   email:"sara@demo.com",    password:"demo1234", role:"client",      ville:"Fès",        tel:"0664567890", avatar:"SA", avClass:"av-r", services:[],    createdAt:"2024-01-12" },
        { id:"u5", nom:"Youssef Tazi", email:"youssef@demo.com", password:"demo1234", role:"client",      ville:"Casablanca", tel:"0665678901", avatar:"YT", avClass:"av-g", services:[],    createdAt:"2024-01-15" },
      ]));
    }
    if (!localStorage.getItem("sh_reservations")) {
      localStorage.setItem("sh_reservations", JSON.stringify([
        { id:"r1", clientId:"u4", prestataireId:"u1", serviceId:1, date:"2024-02-10", heure:"09:00", statut:"terminé",    prix:120, adresse:"12 Rue Hassan II, Casablanca" },
        { id:"r2", clientId:"u4", prestataireId:"u2", serviceId:3, date:"2024-02-15", heure:"14:00", statut:"confirmé",   prix:75,  adresse:"5 Avenue Mohammed V, Rabat" },
        { id:"r3", clientId:"u5", prestataireId:"u1", serviceId:2, date:"2024-02-20", heure:"10:00", statut:"en attente", prix:90,  adresse:"8 Bd Zerktouni, Casablanca" },
      ]));
    }
  },
  getUsers()            { return JSON.parse(localStorage.getItem("sh_users") || "[]"); },
  saveUsers(u)          { localStorage.setItem("sh_users", JSON.stringify(u)); },
  getReservations()     { return JSON.parse(localStorage.getItem("sh_reservations") || "[]"); },
  saveReservations(r)   { localStorage.setItem("sh_reservations", JSON.stringify(r)); },
  getUser(id)           { return this.getUsers().find(u => u.id === id) || null; },
};

DB.init();

// ═══════════════════════════════════════════════════════════
// CATALOGUE DES SERVICES
// ═══════════════════════════════════════════════════════════
export const SERVICES_CATALOGUE = [
  { id:1, name:"Plomberie",    icon:"🔧", price:80,  desc:"Réparations & installations" },
  { id:2, name:"Électricité",  icon:"⚡", price:90,  desc:"Dépannage & câblage" },
  { id:3, name:"Ménage",       icon:"🧹", price:45,  desc:"Nettoyage complet" },
  { id:4, name:"Jardinage",    icon:"🌿", price:55,  desc:"Taille & entretien" },
  { id:5, name:"Peinture",     icon:"🎨", price:120, desc:"Intérieur & extérieur" },
  { id:6, name:"Déménagement", icon:"📦", price:200, desc:"Transport & logistique" },
];
export const SERVICE_MAP = Object.fromEntries(SERVICES_CATALOGUE.map(s => [s.id, s]));

// ═══════════════════════════════════════════════════════════
// API 1 — Récupérer tous les services
// ═══════════════════════════════════════════════════════════
export async function fetchServices() {
  await delay(400);
  return { success: true, data: SERVICES_CATALOGUE };
}

// ═══════════════════════════════════════════════════════════
// API 2 — Récupérer les prestataires (avec filtres)
// ═══════════════════════════════════════════════════════════
export async function fetchPrestataires(filtres = {}) {
  await delay(600);
  let users = DB.getUsers().filter(u => u.role === "prestataire");
  if (filtres.serviceId)  users = users.filter(u => u.services?.includes(Number(filtres.serviceId)));
  if (filtres.ville)      users = users.filter(u => u.ville?.toLowerCase().includes(filtres.ville.toLowerCase()));
  if (filtres.disponible) users = users.filter(u => u.disponible);
  return { success: true, data: users, total: users.length };
}

// ═══════════════════════════════════════════════════════════
// API 3 — Créer une réservation
// ═══════════════════════════════════════════════════════════
export async function creerReservation(payload) {
  await delay(800);
  const { clientId, prestataireId, serviceId, date, heure, adresse } = payload;
  if (!clientId || !prestataireId || !serviceId || !date || !heure || !adresse)
    return { success: false, message: "Tous les champs sont requis" };
  const presta = DB.getUser(prestataireId);
  if (!presta?.disponible) return { success: false, message: "Ce prestataire n'est pas disponible" };
  const reservation = {
    id: "r" + Date.now(),
    clientId, prestataireId,
    serviceId: Number(serviceId),
    date, heure,
    statut: "en attente",
    prix: presta.tarif,
    adresse,
    createdAt: new Date().toISOString(),
  };
  const reservations = DB.getReservations();
  reservations.push(reservation);
  DB.saveReservations(reservations);
  return { success: true, data: reservation, message: "Réservation créée avec succès !" };
}

// ═══════════════════════════════════════════════════════════
// API 4 — Récupérer les réservations (client ou prestataire)
// ═══════════════════════════════════════════════════════════
export async function fetchReservations(userId, role = "client") {
  await delay(500);
  const resas = DB.getReservations();
  let list = role === "client"
    ? resas.filter(r => r.clientId === userId)
    : resas.filter(r => r.prestataireId === userId);
  list = list.map(r => {
    const presta = DB.getUser(r.prestataireId);
    const client = DB.getUser(r.clientId);
    const svc    = SERVICE_MAP[r.serviceId];
    return {
      ...r,
      prestataireName: presta?.nom || "Inconnu",
      clientName:      client?.nom || "Inconnu",
      svcIcon:         svc?.icon   || "🔧",
      svcName:         svc?.name   || "Service",
    };
  }).sort((a, b) => b.id.localeCompare(a.id));
  return { success: true, data: list, total: list.length };
}

// ═══════════════════════════════════════════════════════════
// API 5 — Mettre à jour le statut d'une réservation
// ═══════════════════════════════════════════════════════════
export async function updateStatutReservation(id, statut) {
  await delay(400);
  const resas = DB.getReservations();
  const index = resas.findIndex(r => r.id === id);
  if (index === -1) return { success: false, message: "Réservation introuvable" };
  const valides = ["en attente", "confirmé", "en cours", "terminé", "annulé"];
  if (!valides.includes(statut)) return { success: false, message: "Statut invalide" };
  resas[index] = { ...resas[index], statut };
  DB.saveReservations(resas);
  return { success: true, data: resas[index], message: `Statut mis à jour : ${statut}` };
}
