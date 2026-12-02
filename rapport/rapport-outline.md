# Rapport de Projet — Plan détaillé (outline)

**Projet :** Terre & Troupeau — Regenerative Farm Steward  
**Auteur :** Ahmed TRABELSI (solo)  
**Cours :** Human–AI Co-development — ENSIM / Le Mans Université (2026)  
**Sujet :** Agriculture et élevage  
**Format attendu :** PDF, 2–3 pages, fichier `rapport/rapport.pdf`  
**Langue :** Français

Ce document est l'**outline détaillé** du rapport. Chaque section indique le contenu à rédiger et l'espace approximatif alloué dans le PDF de 2–3 pages. Une fois rédigé, ce plan sert de base à la génération du PDF final.

---

## Vidéo de démonstration (URI en tête de rapport)

> L'URI de la vidéo (90–120 s, explications audio obligatoires) doit être indiquée **au début** du rapport, per l'énoncé.

- **URI vidéo :** (à remplir une fois la vidéo hébergée en ligne, ex. YouTube / Vimeo / lien dépôt)
- **Durée :** 90–120 secondes
- **Contenu :** mécanismes d'interaction principaux (plantation, avance du jour, récolte) + explications orales des 4 scores
- **Fichier associé :** `/rapport/video-script-outline.md` (script détaillé)

---

## Page 1 — Présentation, vidéo et règles du jeu (~1 page)

### 1.1 Titre et contexte
- Nom du jeu : **Terre & Troupeau — Regenerative Farm Steward**
- Thème : *Agriculture et élevage* (serious game de simulation et de gestion)
- Plateforme : webapp dockerisée (Next.js + React, HTML5 Canvas, Docker)
- Objectif pédagogique : faire expérimenter les arbitrages réels de l'exploitation agricole (rentabilité court terme vs santé des sols long terme, production intensive vs biodiversité)

### 1.2 Lien vers la démo vidéo
- URI cliquable en début de rapport
- Durée 90–120 s, audio explicatif

### 1.3 Règles du jeu
- **But du joueur :** gérer une ferme sur plusieurs saisons en maintenant les quatre scores au-dessus des seuils critiques.
- **Boucle de jeu :** choisir une action (planter, récolter, avancer le jour, acheter du matériel), observer l'impact sur les scores et l'état des champs, adapter sa stratégie.
- **Saisons :** printemps, été, automne, hiver (30 jours chacune) ; chaque variété de culture a une fenêtre de semis compatible.
- **Condition de victoire :** survivre N saisons (défaut : 8 ans / 32 saisons) avec les quatre scores > 60 et une trésorerie positive.
- **Conditions de défaite (Game Over) :**
  - Trésorerie sous seuil critique pendant 3 saisons consécutives (faillite)
  - Santé des sols moyenne < 20 pendant 2 saisons consécutives (terre improductive)
  - Biodiversité < 10 (effondrement écosystémique, perte des pollinisateurs)

### 1.4 Éléments de fantaisie (limités)
- Banque de graines d'héritage (variétés anciennes avec traits agronomiques réels : tolérance sécheresse, cycle court, fixation azotée, tolérance gel) — seuls éléments non strictement réalistes.

---

## Page 2 — Contrôles, modélisation du domaine et système de score (~1 page)

### 2.1 Contrôles et mécanismes d'interaction
- **Interface :** vue 2D top-down sur HTML5 Canvas ; HUD en superposition (React) affichant les 4 scores, la trésorerie, l'année/saison/jour.
- **Actions disponibles (M1–M4 implémentées) :**
  - `Avancer le jour` : fait progresser le temps d'un jour, fait pousser les cultures, change de saison au bout de 30 jours.
  - `Planter` : choisir une variété (blé, maïs, légumineuse, colza) et un champ ; vérifie la compatibilité saisonnière et la disponibilité dans la banque de graines ; déduit le coût des semences.
  - `Récolter` : disponible quand une culture est mature (croissance à 100 %) ; génère un revenu et modifie l'azote/matière organique du sol.
  - Messages de retour en jeu (confirmation ou erreur).
- **Mécanismes d'interaction :** chaque action fait varier simultanément plusieurs scores → trade-offs explicites (ex. monoculture intensive rapporte à court terme mais dégrade sols et biodiversité).

### 2.2 Modélisation du domaine (entités et processus)
**Entités principales :**
- `Farm` : conteneur de haut niveau (trésorerie, saison, jour, année, champs, bétail, matériel, banque de graines).
- `Field` : parcelle avec état du sol indépendant (azote, matière organique, pH, compactation, humidité, carbone), culture en cours, indice de biodiversité.
- `SoilState` : chimie et physique du sol par parcelle.
- `CropInstance` / `CropVariety` : culture plantée avec variété définie (durée de croissance, besoins en azote/eau, tolérance gel/chaleur, rendement, prix, compatibilité saisonnière).
- `Animal` : bétail (espèce, effectif, santé, paddock actuel, jours dans le paddock).
- `Equipment` : tracteur, semeuse, irrigation (possession, consommation carburant, impact compactation, entretien).
- `WeatherEvent` : gel, canicule, forte pluie, sécheresse.

**Processus clés :**
- Croissance des cultures par jour (consommation d'azote, stress hydrique, santé).
- Cycle de l'azote (consommation par les cultures, fixation par légumineuses, lessivage par fortes pluies).
- Matière organique (résidus de récolte, cultures couvertes, labour qui l'oxyde).
- Pâturage rotatif (déplacement du bétail, risque de surpâturage, fumier).
- Effets météo selon la saison (canicule en été, fortes pluies en automne, gel en hiver).
- Dynamique biodiversité (monoculture pénalisante, rotation bénéfique).
- Séquestration carbone (cultures couvertes, réduction du labour, matière organique).

**Contraintes :** fenêtres de semis saisonnières, main-d'œuvre limitée, capital (trésorerie), matériel requis, limites du sol (pH 5.5–7.5), surpâturage, eau/irrigation.

---

## Page 3 — Système de score et co-développement (~1 page)

### 2.3 Système de score (4 scores, 0–100)
| Score | Ce qu'il mesure | Leviers principaux |
|-------|----------------|-------------------|
| **Profit** | Viabilité économique (trésorerie vs objectif) | Ventes récoltes, coûts semences/engrais/carburant/entretien |
| **Santé des sols** | Productivité à long terme du sol | Azote, matière organique, faible compactation, pH ~6.5 |
| **Biodiversité** | Résilience écosystémique | Diversité des cultures, rotation, haies, pollinisateurs |
| **Carbone** | Séquestration du carbone dans le sol | Cultures couvertes, réduit labour, matière organique |

- **Matrice des arbitrages :** aucune note ne peut être maximisée sans dégradation d'au moins une autre (ex. engrais chimiques ↑ profit court terme / ↓↓ biodiversité).
- **Missions / objectifs :** « Première récolte », « Constructeur de sols » (santé 70), « Gardien de la biodiversité » (70), « Agriculteur carbone » (70), « Maître régénératif » (les 4 > 60 = victoire).

### 2.4 Co-développement humain–IA (pratiques intégrées au dépôt)
- **Cycle spécification → implémentation :** PRD et modèle du domaine rédigés avant le code (spec-driven development).
- **Jalons (GitHub Milestones) :** M1 Fondation → M6 Rapport et vidéo ; chaque jalon = un commit git.
- **Équipe d'agents (séparation des responsabilités) :**
  - Lead : coordination, architecture, intégrité du dépôt, revues et fusions.
  - Domain Agent : moteur de simulation (sols, cultures, élevage, météo).
  - Frontend Agent : UI/rendu (Next.js, React, Canvas, HUD, contrôles).
  - QA Agent : tests (Vitest), CI (GitHub Actions), qualité.
  - Doc Agent : documentation (PRD, ADRs, scoring), rapport, script vidéo.
- **Architecture décisionnelle :** chaque choix significatif consigné dans `/docs/architecture-decisions.md` (ADR-001…ADR-007) — Next.js, HTML5 Canvas, Clean Architecture, Docker, état immuable, documentation durable.
- **Durabilité des connaissances :** toute l'information projet dans des fichiers markdown standards (`PRD.md`, `/docs/*`, `README.md`) — aucun fichier de configuration agent (`claude.md`) dans le dépôt, conformément à l'énoncé (OpenCode uniquement).
- **Qualité :** approche TDD, tests unitaires sur le moteur de simulation, CI automatisée.

### 2.5 Conclusion
- Résumé de l'état d'avancement (M1 achevé, M2–M6 en cours/prévus).
- Lien vers le dépôt GitHub et invitation de l'enseignant (`manumoi`, accès lecture).
- Remerciements / mention de la démarche co-développement.

---

## Notes pour la rédaction du PDF

- Respecter la limite **2–3 pages** (cet outline est dimensionné pour cela).
- Inclure **au moins une figure** suggérée : capture d'écran de l'interface (Canvas + HUD + contrôles) ou schéma des 4 scores avec leurs interdépendances.
- L'URI vidéo **doit apparaître en premier**, avant les règles du jeu.
- Sources à citer en bas de page : PRD (`/PRD.md`), modèle du domaine (`/docs/domain-model.md`), système de score (`/docs/scoring-system.md`), ADRs (`/docs/architecture-decisions.md`).
