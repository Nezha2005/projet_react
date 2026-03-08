# 🏠 ServiceHome — Mini Projet React

## 🚀 Lancer le projet

```bash
npm install
npm start
```

## 📁 Structure

```
servicehome/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   └── api.js                     ← 5 APIs (localStorage)
│   ├── context/
│   │   └── AuthContext.jsx            ← JWT + Auth complet
│   ├── components/
│   │   ├── AuthPage.jsx               ← Login / Inscription
│   │   ├── ServicesGrid.jsx           ← API 1
│   │   ├── PrestatairesListe.jsx      ← API 2
│   │   ├── FormulaireReservation.jsx  ← API 3
│   │   ├── HistoriqueReservations.jsx ← API 4
│   │   └── DashboardPrestataire.jsx   ← API 4 + 5
│   ├── App.jsx
│   ├── App.css
│   └── index.js
└── package.json
```

## 🔐 Comptes de démo

| Rôle        | Email             | Mot de passe |
|-------------|-------------------|--------------|
| Client      | sara@demo.com     | demo1234     |
| Prestataire | ahmed@demo.com    | demo1234     |

## 📡 Les 5 APIs

| # | Fonction                        | Composant                  |
|---|---------------------------------|----------------------------|
| 1 | `fetchServices()`               | ServicesGrid               |
| 2 | `fetchPrestataires(filtres)`    | PrestatairesListe          |
| 3 | `creerReservation(payload)`     | FormulaireReservation      |
| 4 | `fetchReservations(userId)`     | HistoriqueReservations     |
| 5 | `updateStatutReservation(id)`   | DashboardPrestataire       |
