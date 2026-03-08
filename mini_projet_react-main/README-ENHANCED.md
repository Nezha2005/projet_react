# 🏠 ServiceHome - Projet Amélioré

## 📋 Vue d'ensemble

ServiceHome est une application de services à domicile avec **5 APIs complètes** et des fonctionnalités avancées :

### ✨ Fonctionnalités principales

1. **Inscription automatique des prestataires**
   - Quand un prestataire s'inscrit (ex: Mohamed le plombier)
   - Son profil apparaît **immédiatement** dans la liste côté client
   - Les clients peuvent le trouver et le contacter directement

2. **Système de réservation complet**
   - Client sélectionne un service
   - Client choisit un prestataire
   - Client crée une réservation
   - Le prestataire reçoit une notification

3. **Paiement Stripe intégré**
   - Interface de paiement sécurisée
   - Simulation complète du flux Stripe
   - Validation de carte bancaire
   - Confirmation de paiement

4. **Génération automatique de QR Code**
   - Quand le prestataire accepte une réservation
   - Un QR Code est généré instantanément
   - Le client reçoit une notification avec le QR Code
   - Le QR Code peut être téléchargé

5. **Notifications en temps réel**
   - Centre de notifications
   - Alertes pour nouvelles réservations
   - Confirmations de réservations
   - Badge avec compteur de notifications non lues

## 🔧 Technologies utilisées

- **Frontend**: React 18
- **Stockage**: LocalStorage (simulation base de données)
- **APIs**: 5 APIs complètes simulées
- **QR Code**: API publique (qrserver.com)
- **Paiement**: Simulation Stripe

## 📦 Structure du projet

```
servicehome/
├── src/
│   ├── api/
│   │   ├── api.js (original)
│   │   └── api-enhanced.js (🆕 5 APIs complètes)
│   ├── components/
│   │   ├── AuthPage.jsx (✅ Mis à jour avec sélection services)
│   │   ├── ServiceSelector.jsx (🆕 Composant sélection services)
│   │   ├── StripePayment.jsx (🆕 Paiement Stripe)
│   │   ├── QRCodeDisplay.jsx (🆕 Affichage QR Code)
│   │   ├── NotificationCenter.jsx (🆕 Centre notifications)
│   │   ├── FormulaireReservationEnhanced.jsx (🆕 Avec paiement)
│   │   ├── DashboardPrestataireEnhanced.jsx (🆕 Avec QR Code)
│   │   └── ... (autres composants originaux)
│   ├── context/
│   │   └── AuthContext.jsx (✅ Mis à jour)
│   ├── components-enhanced.css (🆕 Styles nouveaux composants)
│   ├── App.jsx
│   └── index.js
└── package.json
```

## 🚀 Les 5 APIs

### API 1: Services (`fetchServices`)
```javascript
// Récupère tous les services disponibles
const services = await fetchServices();
// Retourne: [Plomberie, Électricité, Ménage, Jardinage, Peinture, Déménagement]
```

### API 2: Prestataires (`fetchPrestataires`)
```javascript
// Récupère les prestataires avec filtres
const prestataires = await fetchPrestataires({
  serviceId: 1,      // Optionnel: filtrer par service
  ville: "Casablanca", // Optionnel: filtrer par ville
  disponible: true   // Optionnel: seulement les disponibles
});
// Les prestataires nouvellement inscrits apparaissent automatiquement!
```

### API 3: Créer réservation (`creerReservation`)
```javascript
// Crée une nouvelle réservation
const reservation = await creerReservation({
  clientId: "u4",
  prestataireId: "u1",
  serviceId: 1,
  date: "2024-02-20",
  heure: "10:00",
  adresse: "12 Rue Example, Casablanca",
  paiementMethode: "stripe"
});
// Crée automatiquement une notification pour le prestataire
```

### API 4: Paiement Stripe (`processStripePayment`)
```javascript
// Traite un paiement via Stripe (simulé)
const payment = await processStripePayment({
  reservationId: "r123",
  amount: 85,
  cardNumber: "4242424242424242",
  cardExpiry: "12/25",
  cardCvc: "123"
});
// Met à jour le statut de paiement de la réservation
```

### API 5: Mise à jour statut + QR Code (`updateStatutReservation`)
```javascript
// Met à jour le statut d'une réservation
const result = await updateStatutReservation("r123", "confirmé", "u1");
// Si statut = "confirmé" → Génère automatiquement un QR Code!
// Envoie une notification au client avec le QR Code
```

## 🎯 Flux utilisateur complet

### Pour un nouveau prestataire (ex: Mohamed le plombier)

1. **Inscription**
   ```
   Mohamed va sur ServiceHome
   → Clique sur "S'inscrire"
   → Choisit "Prestataire"
   → Remplit nom, email, mot de passe
   → Sélectionne "Plomberie" dans les services
   → Entre son tarif (ex: 85 MAD/h)
   → Clique "Créer mon compte"
   ```

2. **Résultat immédiat**
   ```
   ✅ Compte créé
   ✅ Mohamed apparaît IMMÉDIATEMENT dans la liste des plombiers
   ✅ Les clients peuvent maintenant le voir et le réserver
   ```

### Pour un client qui veut un plombier

1. **Recherche**
   ```
   Client se connecte
   → Clique sur "Plomberie"
   → Voit la liste des plombiers (dont Mohamed!)
   → Clique sur Mohamed
   ```

2. **Réservation**
   ```
   Remplit le formulaire:
   - Date: 20/02/2024
   - Heure: 10:00
   - Adresse: 12 Rue Example
   → Clique "Continuer vers le paiement"
   ```

3. **Paiement**
   ```
   Interface Stripe s'affiche
   → Entre les informations de carte
   → Ou clique "Utiliser une carte de test"
   → Clique "Payer 85 MAD"
   → ✅ Paiement validé
   ```

4. **Confirmation**
   ```
   ✅ Réservation créée
   📬 Mohamed reçoit une notification
   ```

### Pour le prestataire (Mohamed)

1. **Notification**
   ```
   🔔 Nouvelle notification
   "Nouvelle réservation reçue"
   ```

2. **Gestion**
   ```
   Mohamed va dans son Dashboard
   → Voit la demande en "En attente"
   → Clique "✅ Accepter"
   ```

3. **QR Code automatique**
   ```
   ⚡ QR Code généré instantanément
   📱 QR Code affiché
   📧 Client reçoit notification de confirmation
   ```

4. **Pour le client**
   ```
   🔔 Notification: "Réservation confirmée!"
   📱 QR Code disponible dans les réservations
   💾 Peut télécharger le QR Code
   ```

## 💻 Installation et utilisation

### Installation
```bash
cd servicehome
npm install
```

### Lancement
```bash
npm start
```

L'application démarre sur http://localhost:3000

### Comptes de démonstration

**Client:**
- Email: sara@demo.com
- Mot de passe: demo1234

**Prestataire:**
- Email: ahmed@demo.com
- Mot de passe: demo1234

**Carte de test Stripe:**
- Numéro: 4242 4242 4242 4242
- Expiration: 12/25
- CVC: 123

## 🎨 Personnalisation

### Ajouter un nouveau service

Éditez `src/api/api-enhanced.js`:
```javascript
export const SERVICES_CATALOGUE = [
  // ... services existants
  { id:7, name:"Coaching", icon:"💪", price:100, desc:"Coaching sportif" }
];
```

### Modifier les couleurs

Éditez `src/App.css`:
```css
:root {
  --gold: #d4af37;     /* Couleur principale */
  --success: #28a745;  /* Succès */
  --danger: #dc3545;   /* Danger */
}
```

## 📱 Fonctionnalités détaillées

### 1. Inscription prestataire avec services
- Sélection multiple de services
- Validation en temps réel
- Profil créé immédiatement
- Apparition instantanée côté client

### 2. Paiement Stripe
- Interface fidèle à Stripe
- Validation de formulaire
- Formatage automatique des champs
- Simulation complète du flux
- Carte de test intégrée

### 3. QR Code automatique
- Génération instantanée à l'acceptation
- Code unique par réservation
- Téléchargement possible
- API publique pour génération visuelle

### 4. Notifications
- Centre de notifications
- Badge avec compteur
- Notifications en temps réel
- Marquer comme lu
- Types: nouvelle réservation, confirmation, etc.

### 5. Dashboard prestataire
- Vue d'ensemble des stats
- Réservations en attente
- Réservations confirmées
- Actions rapides (accepter/refuser)
- Affichage QR Code

## 🔒 Sécurité

⚠️ **Note importante**: Ce projet est une **simulation éducative**. En production:

1. **API Backend réelle** requise (Node.js, PHP, Python, etc.)
2. **Base de données réelle** (PostgreSQL, MySQL, MongoDB)
3. **Vraie intégration Stripe** avec clés API
4. **Authentification JWT** côté serveur
5. **HTTPS obligatoire**
6. **Validation côté serveur**

## 🛠️ Améliorations futures possibles

- [ ] Chat en temps réel entre client et prestataire
- [ ] Système d'évaluation et avis
- [ ] Calendrier de disponibilité
- [ ] Géolocalisation
- [ ] Notifications push
- [ ] Upload de photos avant/après
- [ ] Historique des paiements
- [ ] Programme de fidélité

## 📞 Support

Pour toute question sur l'utilisation ou la personnalisation du projet, consultez le code source qui est amplement commenté.

## 📄 Licence

Projet éducatif - Libre d'utilisation pour l'apprentissage.

---

**Développé avec ❤️ pour démontrer les capacités d'une plateforme de services à domicile moderne**
