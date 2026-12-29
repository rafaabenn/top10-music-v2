# TP1 – Top 10 Musique (Apple Music ou Deezer) dans un conteneur Docker

**Auteur :** BENNOUR RAFAA
**Module :** ILISI 2 – Virtualisation

## Description
Application web qui affiche le **Top 10 des chansons du moment** sous forme de tableau
(rang, pochette, titre, artiste), au choix depuis **Apple Music** ou **Deezer** (un onglet par source).

L'utilisateur choisit seulement la source : c'est `MusicService` qui fixe la règle métier
**« toujours le top 10 »** en appelant `provider.getTop(10)`.

Chaque source est branchée par un **adaptateur** qui respecte le même contrat `IMusicProvider` :
il récupère le JSON de la source et le convertit dans un format commun (`Song`).
Un **cache de 10 minutes** par source évite d'interroger l'API à chaque visite ;
si la source est en panne, l'ancienne liste en cache est affichée en secours.

L'application s'exécute dans **un seul conteneur Docker**.

## Technologies
- Node.js et Express (backend)
- Docker
- Sources des données : flux JSON d'Apple Music (RSS) et API publique de Deezer

## Architecture (Version 1)
```
server.js  ──getTop(nom), listProviders()──▶  MusicService  ──getTop(10)──▶  IMusicProvider
                                                                               ├── AppleRSSProvider ──▶ Apple Music RSS
                                                                               └── DeezerProvider   ──▶ Deezer API
```
- **server.js** : lit `?provider=` dans l'adresse et affiche la page ou le JSON.
- **MusicService** : choisit le provider demandé et décide du nombre de chansons (10).
- **IMusicProvider** : le contrat commun (`getTop(limit)`), avec le cache et la gestion des erreurs.
- **AppleRSSProvider / DeezerProvider** : les adaptateurs (`fetchTop(limit)`), un par source.

### Injection de dépendances
`MusicService` ne crée pas ses providers : il les **reçoit par son constructeur**.
C'est `server.js` (le point d'assemblage) qui crée les adaptateurs et les lui donne au démarrage :
```js
const musicService = new MusicService({
  apple: new AppleRSSProvider(),
  deezer: new DeezerProvider(),
});
```
`MusicService` ne connaît donc que le contrat `IMusicProvider`, jamais les classes concrètes.
Pour ajouter une source (ex. : Spotify), il suffit d'écrire un nouvel adaptateur
et de l'ajouter dans `server.js`, sans modifier `MusicService`.

## Diagrammes (PlantUML, dossier `docs/`)

### Diagramme de classes
L'injection des providers dans `MusicService` et l'héritage des adaptateurs
([source](docs/classes.puml)).

![Diagramme de classes](docs/classes.png)

### Diagramme de composants
Ce qui tourne dans le conteneur Docker et les sources externes, reliés par l'interface `IMusicProvider`
([source](docs/composants.puml)).

![Diagramme de composants](docs/composants.png)

### Diagramme de séquence
Le démarrage (injection), puis une requête `GET /?provider=nom` avec le cache,
le secours et les erreurs 404 / 502 ([source](docs/sequence.puml)).

![Diagramme de séquence](docs/sequence.png)

### Régénérer les images
```bash
docker run --rm -v "${PWD}/docs:/data" plantuml/plantuml -tpng /data
```

## Structure du projet
```
top10-music-docker/
├── Dockerfile                  Recette de construction de l'image Docker
├── .dockerignore               Fichiers à ne pas copier dans l'image
├── .gitignore                  Fichiers à ne pas envoyer sur GitHub
├── package.json                Informations du projet et dépendances (Express)
├── server.js                   Serveur Express : assemble l'application (injection), routes / et /api/songs
├── services/
│   └── MusicService.js         Logique métier : choix du provider, toujours le top 10
├── providers/
│   ├── IMusicProvider.js       Contrat commun des providers (cache 10 min, secours)
│   ├── AppleRSSProvider.js     Adaptateur Apple Music (flux RSS JSON)
│   ├── DeezerProvider.js       Adaptateur Deezer (API chart)
│   └── Song.js                 Modèle d'une chanson (rang, titre, artiste, image)
└── docs/
    ├── classes.puml / .png     Diagramme de classes (PlantUML + image)
    ├── composants.puml / .png  Diagramme de composants (PlantUML + image)
    └── sequence.puml / .png    Diagramme de séquence (PlantUML + image)
```

## Lancer le projet

### Prérequis
- Docker Desktop installé et démarré

### 1. Récupérer le projet
```bash
git clone https://github.com/rafaabenn/top10-music-docker.git
cd top10-music-docker
```

### 2. Construire l'image
```bash
docker build -t top10-music .
```

### 3. Lancer le conteneur
```bash
docker run -d -p 3000:3000 --name top10 top10-music
```

### 4. Ouvrir l'application
- Page web (Apple par défaut) : http://localhost:3000
- Page web Deezer : http://localhost:3000/?provider=deezer
- Données JSON : http://localhost:3000/api/songs?provider=apple (ou `deezer`)

En cas de problème, la page affiche « Chansons indisponibles » :
- **404** si le provider demandé n'existe pas ;
- **502** si la source ne répond pas et qu'aucune liste n'est en cache.

### Voir les logs / arrêter
```bash
docker logs top10      # messages du serveur (cache, erreurs…)
docker rm -f top10     # arrêter et supprimer le conteneur
```
