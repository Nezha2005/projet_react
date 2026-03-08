// ============================================================
// src/api/api-enhanced.js
// 5 APIs complètes : Services, Prestataires, Réservations, Paiement Stripe, QR Code
// ============================================================

const delay = ms => new Promise(r => setTimeout(r, ms));

// ═══════════════════════════════════════════════════════════
// BASE DE DONNÉES (localStorage)
// ═══════════════════════════════════════════════════════════
export const DB = {
  init() {
    if (!localStorage.getItem("sh_users")) {
      localStorage.setItem("sh_users", JSON.stringify([
        { 
          id:"u1", nom:"Ahmed Benali", email:"ahmed@demo.com", password:"demo1234", 
          role:"prestataire", ville:"Casablanca", tel:"0661234567", 
          avatar:"AB", avClass:"av-g", services:[1,2], note:4.8, avis:124, 
          tarif:85, disponible:true, createdAt:"2024-01-01",
          bio: "Plombier professionnel avec 10 ans d'expérience",
          certifications: ["Certification Pro", "Formation Sécurité"]
        },
        { 
          id:"u2", nom:"Fatima Zahra", email:"fatima@demo.com", password:"demo1234", 
          role:"prestataire", ville:"Rabat", tel:"0662345678", 
          avatar:"FZ", avClass:"av-b", services:[3,4], note:4.9, avis:89, 
          tarif:50, disponible:true, createdAt:"2024-01-05",
          bio: "Spécialiste ménage et jardinage",
          certifications: ["Pro Nettoyage"]
        },
        { 
          id:"u3", nom:"Karim Idrissi", email:"karim@demo.com", password:"demo1234", 
          role:"prestataire", ville:"Marrakech", tel:"0663456789", 
          avatar:"KI", avClass:"av-p", services:[5,6], note:4.7, avis:67, 
          tarif:130, disponible:false, createdAt:"2024-01-10",
          bio: "Peintre et déménageur professionnel",
          certifications: ["Artisan Peintre"]
        },
        { 
          id:"u4", nom:"Sara Alami", email:"sara@demo.com", password:"demo1234", 
          role:"client", ville:"Fès", tel:"0664567890", 
          avatar:"SA", avClass:"av-r", services:[], createdAt:"2024-01-12" 
        },
        { 
          id:"u5", nom:"Youssef Tazi", email:"youssef@demo.com", password:"demo1234", 
          role:"client", ville:"Casablanca", tel:"0665678901", 
          avatar:"YT", avClass:"av-g", services:[], createdAt:"2024-01-15" 
        },
      ]));
    }
    if (!localStorage.getItem("sh_reservations")) {
      localStorage.setItem("sh_reservations", JSON.stringify([
        { 
          id:"r1", clientId:"u4", prestataireId:"u1", serviceId:1, 
          date:"2024-02-10", heure:"09:00", statut:"terminé", 
          prix:120, adresse:"12 Rue Hassan II, Casablanca",
          paiementStatut: "payé", qrCode: null
        },
        { 
          id:"r2", clientId:"u4", prestataireId:"u2", serviceId:3, 
          date:"2024-02-15", heure:"14:00", statut:"confirmé", 
          prix:75, adresse:"5 Avenue Mohammed V, Rabat",
          paiementStatut: "payé", qrCode: "QR_r2_code"
        },
        { 
          id:"r3", clientId:"u5", prestataireId:"u1", serviceId:2, 
          date:"2024-02-20", heure:"10:00", statut:"en attente", 
          prix:90, adresse:"8 Bd Zerktouni, Casablanca",
          paiementStatut: "en attente", qrCode: null
        },
      ]));
    }
    if (!localStorage.getItem("sh_notifications")) {
      localStorage.setItem("sh_notifications", JSON.stringify([]));
    }
  },
  getUsers()            { return JSON.parse(localStorage.getItem("sh_users") || "[]"); },
  saveUsers(u)          { localStorage.setItem("sh_users", JSON.stringify(u)); },
  getReservations()     { return JSON.parse(localStorage.getItem("sh_reservations") || "[]"); },
  saveReservations(r)   { localStorage.setItem("sh_reservations", JSON.stringify(r)); },
  getUser(id)           { return this.getUsers().find(u => u.id === id) || null; },
  getNotifications()    { return JSON.parse(localStorage.getItem("sh_notifications") || "[]"); },
  saveNotifications(n)  { localStorage.setItem("sh_notifications", JSON.stringify(n)); },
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
// API 2 — Récupérer les prestataires (AUTOMATIQUE après inscription)
// Un prestataire inscrit apparaît IMMÉDIATEMENT dans la liste
// ═══════════════════════════════════════════════════════════
export async function fetchPrestataires(filtres = {}) {
  await delay(600);
  let users = DB.getUsers().filter(u => u.role === "prestataire");
  
  // Filtrage par service
  if (filtres.serviceId) {
    users = users.filter(u => {
      // Si le prestataire n'a pas encore choisi de services, on l'affiche quand même
      if (!u.services || u.services.length === 0) return true;
      return u.services.includes(Number(filtres.serviceId));
    });
  }
  
  // Filtrage par ville
  if (filtres.ville) {
    users = users.filter(u => 
      u.ville?.toLowerCase().includes(filtres.ville.toLowerCase())
    );
  }
  
  // Filtrage par disponibilité
  if (filtres.disponible) {
    users = users.filter(u => u.disponible);
  }
  
  // Tri par note (les mieux notés en premier)
  users = users.sort((a, b) => (b.note || 0) - (a.note || 0));
  
  return { 
    success: true, 
    data: users, 
    total: users.length,
    message: users.length === 0 ? "Aucun prestataire trouvé" : `${users.length} prestataire(s) disponible(s)`
  };
}

// ═══════════════════════════════════════════════════════════
// API 3 — Créer une réservation avec paiement Stripe
// ═══════════════════════════════════════════════════════════
export async function creerReservation(payload) {
  await delay(800);
  const { clientId, prestataireId, serviceId, date, heure, adresse, paiementMethode } = payload;
  
  // Validation
  if (!clientId || !prestataireId || !serviceId || !date || !heure || !adresse) {
    return { success: false, message: "Tous les champs sont requis" };
  }
  
  const presta = DB.getUser(prestataireId);
  if (!presta) {
    return { success: false, message: "Prestataire introuvable" };
  }
  
  // Créer la réservation
  const reservation = {
    id: "r" + Date.now(),
    clientId,
    prestataireId,
    serviceId: Number(serviceId),
    date,
    heure,
    statut: "en attente",
    prix: presta.tarif,
    adresse,
    paiementStatut: "en attente",
    paiementMethode: paiementMethode || "stripe",
    qrCode: null,
    createdAt: new Date().toISOString(),
  };
  
  const reservations = DB.getReservations();
  reservations.push(reservation);
  DB.saveReservations(reservations);
  
  // Créer une notification pour le prestataire
  creerNotification({
    userId: prestataireId,
    type: "nouvelle_reservation",
    titre: "Nouvelle réservation !",
    message: `Vous avez reçu une nouvelle demande de réservation`,
    reservationId: reservation.id,
    lu: false,
  });
  
  return { 
    success: true, 
    data: reservation, 
    message: "Réservation créée avec succès ! En attente de confirmation." 
  };
}

// ═══════════════════════════════════════════════════════════
// API 4 — Paiement avec Stripe (Simulé)
// ═══════════════════════════════════════════════════════════
export async function processStripePayment(paymentData) {
  await delay(1500); // Simule l'appel à l'API Stripe
  
  const { reservationId, amount, cardNumber, cardExpiry, cardCvc } = paymentData;
  
  // Validation basique (dans la vraie vie, Stripe gère ça)
  if (!cardNumber || cardNumber.length < 16) {
    return { success: false, message: "Numéro de carte invalide" };
  }
  if (!cardExpiry || !cardCvc) {
    return { success: false, message: "Informations de carte incomplètes" };
  }
  
  // Simuler un paiement réussi
  const paymentIntent = {
    id: "pi_" + Date.now(),
    amount: amount * 100, // Stripe utilise les centimes
    currency: "mad",
    status: "succeeded",
    created: Date.now(),
  };
  
  // Mettre à jour le statut de paiement de la réservation
  const reservations = DB.getReservations();
  const resaIndex = reservations.findIndex(r => r.id === reservationId);
  
  if (resaIndex !== -1) {
    reservations[resaIndex].paiementStatut = "payé";
    reservations[resaIndex].paiementId = paymentIntent.id;
    reservations[resaIndex].paiementDate = new Date().toISOString();
    DB.saveReservations(reservations);
  }
  
  return {
    success: true,
    data: paymentIntent,
    message: "Paiement effectué avec succès !"
  };
}

// ═══════════════════════════════════════════════════════════
// API 5 — Mettre à jour le statut + Générer QR Code automatiquement
// ═══════════════════════════════════════════════════════════
export async function updateStatutReservation(id, statut, userId) {
  await delay(400);
  
  const resas = DB.getReservations();
  const index = resas.findIndex(r => r.id === id);
  
  if (index === -1) {
    return { success: false, message: "Réservation introuvable" };
  }
  
  const valides = ["en attente", "confirmé", "en cours", "terminé", "annulé"];
  if (!valides.includes(statut)) {
    return { success: false, message: "Statut invalide" };
  }
  
  const reservation = resas[index];
  
  // GÉNÉRATION AUTOMATIQUE DU QR CODE quand le prestataire accepte
  let qrCode = reservation.qrCode;
  if (statut === "confirmé" && !qrCode) {
    qrCode = await genererQRCode(reservation);
    
    // Notifier le client
    creerNotification({
      userId: reservation.clientId,
      type: "reservation_confirmee",
      titre: "Réservation confirmée ! ✅",
      message: `Votre réservation a été acceptée. QR Code généré.`,
      reservationId: id,
      lu: false,
    });
  }
  
  // Mettre à jour la réservation
  resas[index] = { 
    ...reservation, 
    statut,
    qrCode,
    updatedAt: new Date().toISOString()
  };
  
  DB.saveReservations(resas);
  
  return { 
    success: true, 
    data: resas[index], 
    qrCode,
    message: `Statut mis à jour : ${statut}` 
  };
}

// ═══════════════════════════════════════════════════════════
// Fonction auxiliaire : Générer un QR Code (Simulé)
// ═══════════════════════════════════════════════════════════
async function genererQRCode(reservation) {
  await delay(300);
  
  // Dans la vraie vie, on utiliserait une bibliothèque comme qrcode
  // Ici on génère un code unique
  const qrData = {
    reservationId: reservation.id,
    clientId: reservation.clientId,
    prestataireId: reservation.prestataireId,
    serviceId: reservation.serviceId,
    date: reservation.date,
    heure: reservation.heure,
    timestamp: Date.now(),
  };
  
  // Encoder en base64 (simulation)
  const qrString = btoa(JSON.stringify(qrData));
  
  return `QR_${reservation.id}_${Date.now()}`;
}

// ═══════════════════════════════════════════════════════════
// Récupérer le QR Code d'une réservation
// ═══════════════════════════════════════════════════════════
export async function getQRCode(reservationId) {
  await delay(200);
  
  const resas = DB.getReservations();
  const resa = resas.find(r => r.id === reservationId);
  
  if (!resa) {
    return { success: false, message: "Réservation introuvable" };
  }
  
  if (!resa.qrCode) {
    return { success: false, message: "QR Code pas encore généré" };
  }
  
  // Générer une URL de QR Code (simulation avec API publique)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(resa.qrCode)}`;
  
  return {
    success: true,
    data: {
      qrCode: resa.qrCode,
      qrCodeUrl,
      reservation: resa
    }
  };
}

// ═══════════════════════════════════════════════════════════
// Récupérer les réservations (client ou prestataire)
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
      prestataireAvatar: presta?.avatar || "?",
      prestataireAvClass: presta?.avClass || "av-g",
      clientName: client?.nom || "Inconnu",
      clientAvatar: client?.avatar || "?",
      clientAvClass: client?.avClass || "av-g",
      svcIcon: svc?.icon || "🔧",
      svcName: svc?.name || "Service",
    };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  return { success: true, data: list, total: list.length };
}

// ═══════════════════════════════════════════════════════════
// Système de notifications
// ═══════════════════════════════════════════════════════════
function creerNotification(notif) {
  const notifs = DB.getNotifications();
  const newNotif = {
    id: "n" + Date.now(),
    ...notif,
    createdAt: new Date().toISOString(),
  };
  notifs.push(newNotif);
  DB.saveNotifications(notifs);
  return newNotif;
}

export async function fetchNotifications(userId) {
  await delay(200);
  const notifs = DB.getNotifications()
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  return { success: true, data: notifs, total: notifs.length };
}

export async function marquerNotificationLue(notifId) {
  await delay(100);
  const notifs = DB.getNotifications();
  const index = notifs.findIndex(n => n.id === notifId);
  
  if (index !== -1) {
    notifs[index].lu = true;
    DB.saveNotifications(notifs);
    return { success: true };
  }
  
  return { success: false, message: "Notification introuvable" };
}

// ═══════════════════════════════════════════════════════════
// Mettre à jour les services d'un prestataire
// ═══════════════════════════════════════════════════════════
export async function updatePrestataireServices(userId, serviceIds) {
  await delay(300);
  
  const users = DB.getUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return { success: false, message: "Utilisateur introuvable" };
  }
  
  if (users[userIndex].role !== "prestataire") {
    return { success: false, message: "Cet utilisateur n'est pas un prestataire" };
  }
  
  users[userIndex].services = serviceIds;
  DB.saveUsers(users);
  
  return {
    success: true,
    data: users[userIndex],
    message: "Services mis à jour avec succès !"
  };
}
