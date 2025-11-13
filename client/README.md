# Mapee-Client

```bash
npm install
```

## Commandes

## 🏃Run the project

```bash
# development
$ npx expo start

```

## 🧪 Run tests

```bash
# units tests
$ npm test

```

## 🌳 Architecture

<!-- markdownlint-disable line-length -->

```lang-none
.
└── client/                                  # 🚪 Point d'entrée
    ├── assets/                                 # 📁 Ressource static de l'application
    │   ├── fonts
    │   └── images
    ├── src/                                    # 📂 code source de l'application
    │   ├── app/                                # 👤 Point d'entrée du routage Expo
    │   │   ├── (protected)                     # 🔒 Routes protegé pour les utilisateur authentifié
    │   │   ├── (public)                        # 🌐 Routes accèssible publiquement
    │   │   ├── _layout.tsx
    │   │   └── index.tsx
    │   ├── components/                         # 📦 Composants de l'application
    │   │   ├── card/
    │   │   │   └── card.tsx
    │   │   └── modals/
    │   │       ├── login_modal.tsx
    │   │       └── logout_modal.tsx
    │   ├── configs/                            # ⚙️ Fichiers de configuration
    │   │   └── axios_config.ts
    │   ├── constants/                          # 🔢 valeurs fixes de l'application
    │   │   └── colors.ts
    │   ├── context/                            # 🌐 Contexte pour la gestion de l'état global
    │   │   └── auth_context.tsx
    │   ├── styles/                             # 🎨 Styles globaux pour l'application
    │   │   └── global.css
    │   └── utils                               # 🔧 Fonctions utilitaires réutilisables
    ├── app.json                                # 📄 Configuration de l'application
    ├── index.ts                                # 📄 Point d'entrée TypeScript pour l'application
    ├── package.json
    ├── .env.local.example                      # Fichier de reférence pour les variable d'env local
    ├── .env.local                              # Fichier contenant les variable d'env local
    ├── .env                                    # Fichier contenant les variable d'env pour un build avec le profile preview lorsqu'il est lancé en local
    ├── .env.example                            # Fichier de reférence pour les variable d'env pour un build en preview en local (similaire au build en prod)
    └── tsconfig.json
```

## Builds

### Build en local (uniquement sous MACOS)

1. Créer un fichier `.env` contenant les variables d’environnement pour le build local basé
   sur le fichier `.env.example`
2. Initialiser le projet avec eas init et copier le project ID créé en bas du fichier app.config.ts dans le champ
   extra.eas.projectId si ce n'est pas fait automatiquement
3. lancer le build avec le profile souhaité

```bash
    eas build --profile [PROFILE] --platform [PLATFORM] --output ./build/local-build.apk --local
    # PROFILE -> profile in eas.json file
    # PLATFORM -> ios | android
```

### Build dans le cloud sur les serveurs d'EAS

1. Créer un fichier `.env` contenant les variables d’environnement pour le build basé
   sur le fichier `.env.example`
2. Initialiser le projet avec `eas init` et copier le project ID créé en bas du fichier `app.config.ts` dans le champ
   `extra.eas.projectId`
3. Aller manuellement dans le dashboard EAS et ajouter ou mettre à jour les variables d'environnement dans la section "
   Project Settings > Environment Variables".
   - Les variables doivent être ajoutées avec la bonne visibilité :

   - EXPO*PUBLIC*\* pour les variables accessibles côté client (visibilité "public")

   - autres (clés secrètes, tokens, etc.) avec visibilité "secret"

   - Cette opération peut être faite à la main dans le dashboard ou automatiquement avec :

   ```bash
   eas env:create --name [NOM_ENV] --value [VALEUR] --type=secret|plain
   # ou
   eas env:push [ENVIRONNEMENT] --path .env
   ```

   Pour plus d'infos, voir : <https://github.com/expo/eas-cli?tab=readme-ov-file#commands>

4. lancer le build avec le profile souhaité

```bash
    eas build --profile [PROFILE] --platform [PLATFORM]
    # PROFILE -> profile in eas.json file
    # PLATFORM -> ios | android
```

### Developpement local avec Expo Go

1. Créer un fichier `.env.local` contenant toutes les variables d’environnement nécessaires pour le développement basé
   sur le fichier `.env.local.example`
2. Ce fichier est automatiquement chargé par `app.config.ts` lors du lancement avec Expo Go

```bash
   npx expo start -c
```

## Conventions

### Fonctions

```typescript
  const handleForm = async () => {
...
};
```

> **camelCase** : Utilisé pour les variables et les fonctions

### Composants

```typescript
type ComponentProps = {
  title: string
  id: int
};

const Component = ({props1, props2}: ComponentProps) => {
  return (
   <>
...
  </>
)
}

export default Component
```

### Constantes

```typescript
MA_VARIABLE = "test";
```

> **UPPER_CASE** : Utilisé pour les constantes
