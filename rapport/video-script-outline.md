# Script vidéo — Plan détaillé (outline)

**Projet :** Terre & Troupeau — Regenerative Farm Steward  
**Durée cible :** 90–120 secondes  
**Explications audio :** obligatoires (voix off tout au long)  
**Contenu :** mécanismes d'interaction principaux démontrés à l'écran  
**Fichier :** `/rapport/video-script-outline.md` (à conserver dans le dépôt ; l'URI de la vidéo finale sera indiquée dans `rapport.pdf`)

---

## Objectif de la vidéo

Démontrer le cœur du serious game : le joueur gère une ferme, pose des actions (planter, avancer le temps, récolter), et voit immédiatement l'impact sur les **quatre scores** (Profit, Sol, Biodiversité, Carbone). La voix off explique les arbitrages (trade-offs) à chaque étape.

---

## Découpage temporel et script

| Temps | Ce qui est montré à l'écran (visuel) | Audio (voix off) |
|-------|--------------------------------------|------------------|
| **0–10 s** | Titre "Terre & Troupeau", vue d'ensemble de la ferme (3 champs sur Canvas, HUD en haut à gauche avec les 4 scores + trésorerie + date). | "Bienvenue dans Terre & Troupeau, un serious game de simulation et de gestion sur le thème de l'agriculture et de l'élevage." |
| **10–25 s** | Zoom sur l'interface : le joueur clique sur un champ, sélectionne une variété (blé, maïs, légumineuse, colza) dans le panneau de contrôles, puis clique "Planter". Un cercle de culture apparaît sur le champ. | "Le joueur pilote sa ferme : il choisit une culture adaptée à la saison en cours, la plante sur un champ, et paie les semences. Chaque variété a des besoins réels en eau, azote et un cycle de croissance différent." |
| **25–45 s** | Le joueur clique "Avancer le jour" plusieurs fois : la date progresse, la barre de croissance de la culture se remplit, le sol se modifie (azote qui baisse), et les scores du HUD bougent en temps réel. Passage de saison au bout de 30 jours. | "En avançant le temps, les cultures poussent, consomment de l'azote et de l'eau. Les saisons se succèdent et influencent la croissance. Chaque jour compte." |
| **45–60 s** | Lorsque la culture est mûre (barre à 100 %), le joueur clique "Récolter" : le revenu s'ajoute à la trésorerie, le champ se libère, le sol reçoit des résidus. | "Une fois mature, la culture se récolte : cela génère un revenu et modifie la matière organique du sol. Mais attention — chaque action fait bouger plusieurs scores à la fois." |
| **60–80 s** | Le HUD est mis en avant : les 4 scores (Profit, Sol, Biodiversité, Carbone) changent de couleur/valeur selon les actions. On montre un contraste : culture intensive vs rotation. | "Le cœur du jeu, ce sont les arbitrages : produire en intensité booste le profit à court terme mais dégrade les sols et la biodiversité. La rotation et les cultures couvertes reconstruisent le sol et stockent du carbone." |
| **80–100 s** | Événement météo (ex. canicule en été ou gel en hiver) avec impact visuel sur une culture ; rappel des conditions de victoire (les 4 scores > 60 après N saisons). | "Météo, aléas climatiques et objectifs de victoire viennent completer la simulation. Gagner, c'est tenir sur le long terme avec une ferme rentable ET résiliente." |
| **100–120 s** | Récapitulatif rapide : vue d'ensemble de la ferme, HUD, URL du dépôt, mention du co-développement humain–IA. | "Terre & Troupeau — un serious game développé en co-développement humain–IA. Retrouvez le projet, le rapport et la démo en lien ci-dessous." |

---

## Contraintes de production

- **Durée totale :** entre 90 et 120 secondes (chronométrer à l'enregistrement).
- **Audio :** voix off claire et continue ; pas de musique qui couvre la parole.
- **Langue :** français (cohérence avec le rapport et le cours).
- **Résolution :** 1080p, enregistrement de l'écran (navigateur sur `localhost:3000` ou build Docker).
- **URI finale :** héberger la vidéo en ligne (YouTube, Vimeo, ou dépôt) et indiquer l'URI en début de `rapport.pdf`.

---

## Mécanismes d'interaction à montrer absolument (checklist)

- [ ] Sélection d'une variété de culture et plantation sur un champ
- [ ] Vérification de compatibilité saisonnière (blé en printemps/automne, maïs en printemps/été)
- [ ] Avancement du jour / changement de saison
- [ ] Croissance visuelle de la culture (barre de progression sur le Canvas)
- [ ] Récolte d'une culture mûre et génération de revenu
- [ ] HUD affichant les 4 scores en temps réel
- [ ] Message de retour en jeu (confirmation ou erreur)
- [ ] (Si possible) un événement météo et son impact
