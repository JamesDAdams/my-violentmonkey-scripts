[English](README.md) · **Français**

# Mes scripts Violentmonkey

Collection personnelle de userscripts pour [Violentmonkey](https://violentmonkey.github.io/) (compatibles Tampermonkey). Un dossier par script, avec un README détaillé et des captures d'écran.

Site : **https://script.jamesserver.fr/**

## Scripts

| Script | En bref | Installation |
| --- | --- | --- |
| [**Steam — Déclaration IA**](steam-declaration-ia/) | Ajoute sur les fiches Steam une ligne « IA » listant les usages d'IA générative déclarés par le développeur (graphismes, voix, traduction, code, IA en jeu…). Sur le reste du magasin (accueil, recherche, tags, promotions), pose un bandeau **IA** sur les vignettes des jeux concernés, avec les usages en infobulle. Interface en français ou en anglais selon le navigateur.<br><br><img src="steam-declaration-ia/screenshots/fiche-fr.png" width="330" alt="Ligne IA sur une fiche Steam"> | [<img src="assets/install-fr.svg" width="96" height="28" alt="Installer Steam — Déclaration IA">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/steam-declaration-ia/steam-declaration-ia.user.js) |
| [**Discord — Invitation vers l'onglet ouvert**](discord-invite-tab/) | Sur une page d'invitation Discord, envoie l'invitation à l'onglet Discord déjà ouvert au lieu de charger Discord dans l'onglet courant : un bouton sous « Create Account », aucune requête réseau.<br><br><img src="discord-invite-tab/screenshots/invite.png" width="180" alt="Page d'invitation Discord avec le bouton Envoyer vers mon onglet Discord"> | [<img src="assets/install-fr.svg" width="96" height="28" alt="Installer Discord — Invitation vers l'onglet ouvert">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/discord-invite-tab/discord-web-invite.user.js) |
| [**Steam — Prix de la région + prix des clés**](steam-region-price/) | Deux badges sur l'encart d'achat Steam : le prix boutique du pays de votre choix, et le prix clé le moins cher sur GG.deals. La clé API et les deux régions se règlent une fois, dans une fenêtre sur le site.<br><br><img src="steam-region-price/screenshots/prix-cle.png" width="260" alt="Encart d'achat Steam avec le badge de prix des clés et le badge de prix régional"> | [<img src="assets/install-fr.svg" width="96" height="28" alt="Configurer Steam — Prix de la région + prix des clés">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/steam-region-price/steam-region-price.user.js) |
| [**Leboncoin — Achats terminés → JSON**](leboncoin-transactions/) | Charge tout l'historique d'achats et copie les transactions terminées dans le presse-papier en JSON : titre, prix, date, image et URL.<br><br><img src="leboncoin-transactions/screenshots/transactions.png" width="240" alt="Illustration de la page des achats terminés de leboncoin avec le bouton d'export"> | [<img src="assets/install-fr.svg" width="96" height="28" alt="Installer Leboncoin — Achats terminés → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/leboncoin-transactions/leboncoin-transactions.user.js) |
