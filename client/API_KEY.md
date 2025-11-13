# 📍 Google Maps API Key - Guide d'installation rapide

Ce tutoriel explique comment créer une **clé API Google Maps** et l'utiliser
dans un projet **React Native (Expo)**.

---

## 1. 🔐 Créer une clé API Google Maps

    1. Accède à [console.cloud.google.com](https://console.cloud.google.com/).
    2. Crée un projet **ou sélectionne-en un existant**.
    3. Dans le menu, va dans **"API & Services" > "Identifiants"**.
    4. Clique sur **"Créer des identifiants" > "Clé API"**.
    5. Une clé API sera générée automatiquement.

✅ **Copie-la !** Tu en auras besoin pour la suite.

---

## 2. 🧩 Activer les API nécessaires

Toujours dans Google Cloud Console :

    1. Va dans **"API & Services" > "Bibliothèque"**.
    2. Recherche et active les API suivantes :
    - `Maps JavaScript API`
    - `Directions API`
    - `Geocoding API`
    - `Places API` (si besoin)
    - `Distance Matrix API` (si besoin)

---

## 3. 💳 Activer la facturation

L'utilisation de l'API nécessite que la **facturation soit activée**, même pour
un usage gratuit.

    1. Va dans **"Facturation"** dans le menu Google Cloud.
    2. Associe un compte de facturation à ton projet.

> 💡 Tu disposes de **$200 de crédit gratuit par mois**, ce qui suffit pour la
> plupart des projets de développement.

---

## 4. 🛡️ (Optionnel) Restreindre la clé API

Pour éviter les abus, restreins ta clé :

    1. Dans **"Identifiants"**, clique sur ta clé.
    2. Active les restrictions :
    - Par application (Android/iOS/HTTP référent)
    - Par API utilisée

---

## 5. 🔧 Utilisation avec Expo (React Native)

### a. Crée un fichier `.env` à la racine de ton projet

    ```env
    EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=ta_clé_api_ici
    ```

### b. Accède à la clé dans ton code React Native

    ```js
    const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "";
    ```

### c. Redémarre Expo avec cache vidé

    ```bash
    npx expo start -c
    ```

---

## 🆘 Ressources utiles

- [Documentation officielle Google Maps](https://developers.google.com/maps/documentation)
- [Créer un projet sur Google Cloud](https://console.cloud.google.com/projectcreate)
- [Activer les API Google Maps](https://console.cloud.google.com/apis/library)

---
