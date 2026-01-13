<p align="center">
  <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZTwJ4gTIWaiEZigUPW2FuqnfdM2AaQNP6qQ&s" alt="Logo EFREI Paris" width="200"/>
</p>

<h1 align="center">e-Santé – Mon Espace Santé en Ligne</h1>

---

## 📌 Contexte

La transformation numérique touche aujourd’hui tous les secteurs, et la **santé** ne fait pas exception.

Pourtant, malgré l’émergence de nombreuses solutions, **leur adoption reste limitée** :

- **40 %** des Français ont déjà **renoncé à des soins** pour des raisons logistiques (Assurance Maladie)
- **20 %** des patients chroniques ont des difficultés à suivre rigoureusement leurs traitements
- **31 %** des personnes de plus de 70 ans ne sont **pas à l’aise avec les outils numériques** (DREES, 2023)

Les applications santé existantes sont souvent **trop limitées**, **fragmentées** ou **complexes à utiliser**.

---

## 🎯 Objectifs du projet

**e-Santé** est une application mobile pensée pour **centraliser toutes les dimensions de la santé personnelle** dans une interface unique, simple et sécurisée.

### Fonctionnalités principales

- 📋 Gestion des **traitements médicaux**  
- 📅 Prise et gestion des **rendez-vous**  
- 📎 Téléversement et accès aux **documents médicaux**  
- 🔔 Notifications de rappels personnalisables  
- 👥 Gestion des **aidants** avec droits contrôlés (lecture / écriture)  
- 🔐 Interface distincte pour **patients**, **aidants** et **administrateurs**  
- ✅ Respect du **RGPD**, traçabilité via **MongoDB**

---

## 👤 Utilisateurs visés

| Rôle         | Fonctionnalités principales                                                                 |
|--------------|----------------------------------------------------------------------------------------------|
| **Patient**  | Suivi complet de sa santé, documents, traitements, rappels                                  |
| **Aidant**   | Vue partielle ou complète sur le patient accompagné selon permissions                        |
| **Admin**    | Supervision technique uniquement : accès aux logs MongoDB, sans accès aux données médicales |

> 🔒 Une séparation stricte des droits assure **confidentialité, personnalisation et conformité**.

---

## 🚀 Démarrage rapide

### Backend (PHP)

```bash
cd backend/
php -S 127.0.0.1:8000 -t public
```

> 🔧 Assurez-vous que votre base de données **MariaDB** est en ligne.  
> Le fichier `core/Database.php` doit contenir vos identifiants de connexion corrects.

---

### Frontend (React Native + Expo)

```bash
cd front/mon-app-esante
npm install
npm start
```

> ✅ Testé avec **Expo Go** sur Android et iOS  
> 📱 L’application est **responsive** et adaptée à différents formats mobiles.

---

## 🐳 Docker & Conteneurisation

Le projet peut être exécuté via Docker grâce à un fichier `docker-compose.yml` qui définit les services suivants :

- **MariaDB** pour la base relationnelle  
- **MongoDB** pour la journalisation des actions  
- **PHP Backend** via un Dockerfile basé sur `php:8.2-cli` avec `pdo_mysql` et `mongodb`  
- **Frontend React Native** basé sur l’image `node:20`

### Lancer le projet avec Docker :

```bash
docker-compose up --build
```

---

## 🔐 Sécurité et conformité

- Authentification avec **JWT**
- Requêtes SQL sécurisées avec **PDO**
- Vérification des rôles utilisateurs (`isAdmin()`, `isCaregiver()`)
- Respect du **RGPD** : consentement, accès limité aux données, droit à l’oubli
- Journalisation des actions sensibles dans **MongoDB**

---

## 🛠️ Technologies utilisées

| Technologie     | Usage                                  |
|------------------|------------------------------------------|
| **PHP**          | Backend – API REST                      |
| **MariaDB**      | Stockage structuré                      |
| **MongoDB**      | Audit & journalisation (logs admin)     |
| **React Native** | Application mobile cross-platform       |
| **Expo**         | Test & déploiement mobile               |
| **Postman**      | Tests manuels des endpoints             |
| **PHPUnit**      | Tests automatisés backend               |
| **SonarQube**    | Analyse de qualité de code              |
| **Docker**       | Conteneurisation de l’environnement     |

---

## 🎓 Projet académique

Projet développé dans le cadre du **Certificat de Concepteur Développeur d’Applications**  
**EFREI Paris – Promo 2025**  
**© Ilyès Manai**
