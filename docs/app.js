/* Page statique : menu latéral, bascule FR/EN, version lue dans le script. */
(() => {
  'use strict';
  if (window.__mvReady) return;   // évite une double initialisation
  window.__mvReady = true;

  const I18N = {
    en: {
      title: 'My Violentmonkey scripts',
      subtitle: 'Userscripts for Steam, Discord and the web, installed in one click.',
      'steam.name': 'AI disclosure',
      'steam.navDesc': 'Steam store',
      'steam.desc': 'Steam requires developers to disclose generative-AI use. This script brings that disclosure where you actually look: on the game page, and on every thumbnail across the store.',
      'steam.f1': 'An “AI” row in the glance box of each game page, with one tag per declared use (graphics, voices, translation, code, in-game AI…).',
      'steam.f2': 'An “AI” badge on thumbnails in search, home, tags and sales; declared uses appear in the tooltip.',
      'steam.f3': 'Classification and 30-day cache run locally — no account, no third-party service.',
      install: 'Install',
      details: 'Details',
      'steam.meta': 'French / English interface',
      'discord.name': 'Invite → open tab',
      'discord.navDesc': 'Discord web',
      'discord.desc': 'On a Discord invite page, the usual flow loads Discord in the current tab — login screen included. This script adds a button that sends the invite straight to the Discord tab you already have open, already logged in.',
      'discord.f1': 'A “Send to my Discord tab” button under “Create Account”, on discord.com/invite/… and discord.gg/…',
      'discord.f2': 'The invite code travels through the userscript storage, then your Discord tab opens the invite and takes focus.',
      'discord.f3': 'No network request and no analytics: everything stays between your two tabs.',
      'discord.meta': 'Requires an open Discord tab',
      'discord.alt': 'Discord invite page with the green “Send to my Discord tab” button',
      'region.name': 'Region + key price',
      'region.navDesc': 'Steam store',
      'region.desc': 'Two badges on the purchase box: the Steam price of the country you pick, and the cheapest key price on GG.deals. DLC rows get them too.',
      'region.f1': 'Choose any country for the Steam price — Argentina, Turkey, the US… — and any region for key prices.',
      'region.f2': 'The key price comes from GG.deals with your own free API key; badges link straight to SteamDB and GG.deals.',
      'region.f3': 'Your key and your regions stay inside the script, on your computer.',
      'region.configure': 'Install',
      'region.meta': 'GG.deals API key required for key prices',
      'lbc.name': 'Completed purchases → JSON',
      'lbc.navName': 'Purchases → JSON',
      'lbc.navDesc': 'Leboncoin',
      'lbc.desc': 'On your Leboncoin purchase history, one click loads the whole list and copies the completed purchases as JSON — ready for a spreadsheet or a script.',
      'lbc.f1': 'Scrolls to the bottom and clicks “See more” until the list stops growing, so every transaction is loaded.',
      'lbc.f2': 'Keeps only the rows tagged “Terminée” and copies title, price, date, image and URL as JSON.',
      'lbc.f3': 'Runs entirely in the page: no server, no account, nothing leaves your browser.',
      'lbc.meta': 'Logged-in purchase history',
      'lbc.alt': 'Illustration of the Leboncoin completed purchases page with the export button',
      'amz.name': 'Order history → JSON',
      'amz.navName': 'Orders → JSON',
      'amz.navDesc': 'Amazon',
      'amz.desc': 'On your Amazon order history, one click walks every year and every page and copies every order as JSON — delivered, in progress or cancelled.',
      'amz.f1': 'Reads the current view and the year filter, follows pagination, and falls back to 2006 → now if the filter cannot be read; a progress panel shows the count and lets you stop.',
      'amz.f2': 'Exporte toutes les commandes, pas seulement les livrées ; chacune garde les statuts de ses expéditions et un indicateur livre.',
      'amz.f3': 'Runs in your own session: same-origin Amazon pages only, no server, nothing stored.',
      'amz.meta': 'Logged-in order history',
      'amz.alt': 'Illustration of the Amazon order history page with the export button',
      'cfg.onSteam': 'Steam price',
      'cfg.onKeys': 'GG.deals key price',
      'cfg.oneRequired': 'Keep at least one of the two sections enabled.',
      'cfg.title': 'Configure the script',
      'cfg.sub': 'Three values, then the script is generated for you.',
      'cfg.key': 'GG.deals API key',
      'cfg.keyHint': 'Required to show the key price.',
      'cfg.keyLink': 'Generate a free key on GG.deals',
      'cfg.keyRequired': 'Enter an API key: it is required to show the key price.',
      'cfg.showKey': 'Show the key',
      'cfg.hideKey': 'Hide the key',
      'cfg.keyOpt': 'optional, the key badge will ask for one',
      'cfg.region': 'GG.deals region (key prices)',
      'cfg.steam': 'Steam region (store price)',
      'cfg.privacy': 'Nothing is stored by this site: no server, no database, no cookie. The script is generated in your browser and downloaded to your computer — your key never leaves it.',
      'cfg.cancel': 'Cancel',
      'cfg.generate': 'Generate the script',
      'cfg.copy': 'Copy the code',
      'cfg.close': 'Close',
      'cfg.search': 'Search a country…',
      'cfg.installing': 'Opening the install page… After installing, open a Steam game page: the script reads the values from the install URL, and if they did not survive, a settings panel opens so you can paste your key once. Everything stays on your machine.',
      'cfg.installFallback': 'Values not applied? Click the ⚙ badge on a Steam game page to set them, open the install page manually, or download a copy:',
      'cfg.openInstall': 'Open the install page',
      'cfg.download': 'Download a copy',
      'cfg.copied': 'Code copied to the clipboard.',
      'cfg.copyFailed': 'Copy failed — select the code manually.',
      'cfg.error': 'Could not download the template. Check your connection and try again.',
      'cfg.selected': 'Selected',
      'help.title': 'No userscript manager yet?',
      'help.text': 'The Install button opens the script file. Violentmonkey or Tampermonkey catches it and offers to install — without one, the browser simply displays the code.',
      'help.btn': 'Get Violentmonkey',
      footer: 'Source code, changelog and detailed README on GitHub.'
    },
    fr: {
      title: 'Mes scripts Violentmonkey',
      subtitle: 'Userscripts pour Steam, Discord et le web, installés en un clic.',
      'steam.name': 'Déclaration IA',
      'steam.navDesc': 'Magasin Steam',
      'steam.desc': 'Steam impose aux développeurs de déclarer l’usage d’IA générative. Ce script ramène cette déclaration là où vous regardez vraiment : sur la fiche du jeu, et sur chaque vignette du magasin.',
      'steam.f1': 'Une ligne « IA » dans l’encart glance de chaque fiche, avec un tag par usage déclaré (graphismes, voix, traduction, code, IA en jeu…).',
      'steam.f2': 'Un bandeau « IA » sur les vignettes des recherches, de l’accueil, des tags et des promotions ; les usages s’affichent en infobulle.',
      'steam.f3': 'Classification et cache de 30 jours en local — pas de compte, pas de service tiers.',
      install: 'Installer',
      details: 'Détails',
      'steam.meta': 'Interface français / anglais',
      'discord.name': 'Invitation → onglet',
      'discord.navDesc': 'Discord web',
      'discord.desc': 'Sur une page d’invitation Discord, le parcours classique charge Discord dans l’onglet courant — écran de connexion compris. Ce script ajoute un bouton qui envoie l’invitation directement à l’onglet Discord déjà ouvert, déjà connecté.',
      'discord.f1': 'Un bouton « Envoyer vers mon onglet Discord » sous « Create Account », sur discord.com/invite/… et discord.gg/…',
      'discord.f2': 'Le code d’invitation transite par le stockage du gestionnaire de userscripts, puis l’onglet Discord ouvre l’invitation et reprend le focus.',
      'discord.f3': 'Aucune requête réseau, aucune analyse : tout reste entre vos deux onglets.',
      'discord.meta': 'Nécessite un onglet Discord ouvert',
      'discord.alt': 'Page d’invitation Discord avec le bouton vert « Envoyer vers mon onglet Discord »',
      'region.name': 'Prix région + clé',
      'region.navDesc': 'Boutique Steam',
      'region.desc': 'Deux badges sur l’encart d’achat : le prix Steam du pays choisi, et le prix clé le moins cher sur GG.deals. Les lignes de DLC en profitent aussi.',
      'region.f1': 'Choisissez n’importe quel pays pour le prix Steam — Argentine, Turquie, États-Unis… — et n’importe quelle région pour les prix des clés.',
      'region.f2': 'Le prix des clés vient de GG.deals avec votre propre clé API gratuite ; les badges renvoient vers SteamDB et GG.deals.',
      'region.f3': 'Votre clé et vos régions restent dans le script, sur votre ordinateur.',
      'region.configure': 'Installer',
      'region.meta': 'Clé API GG.deals requise pour les prix des clés',
      'lbc.name': 'Achats terminés → JSON',
      'lbc.navName': 'Achats → JSON',
      'lbc.navDesc': 'Leboncoin',
      'lbc.desc': 'Sur l’historique de vos achats leboncoin, un clic charge toute la liste et copie les achats terminés en JSON — prêt pour un tableur ou un script.',
      'lbc.f1': 'Défile jusqu’en bas et clique sur « Voir plus » tant que la liste grandit, pour charger toutes les transactions.',
      'lbc.f2': 'Ne garde que les lignes marquées « Terminée » et copie le titre, le prix, la date, l’image et l’URL en JSON.',
      'lbc.f3': 'Tout se passe dans la page : aucun serveur, aucun compte, rien ne quitte votre navigateur.',
      'lbc.meta': 'Historique d’achats connecté',
      'lbc.alt': 'Illustration de la page des achats terminés de leboncoin avec le bouton d’export',
      'amz.name': 'Historique des commandes → JSON',
      'amz.navName': 'Commandes → JSON',
      'amz.navDesc': 'Amazon',
      'amz.desc': 'Sur l’historique de vos commandes Amazon, un clic parcourt toutes les années et toutes les pages et copie toutes les commandes en JSON — livrées, en cours ou annulées.',
      'amz.f1': 'Lit la vue affichée et le filtre par année, suit la pagination, et retombe sur 2006 → aujourd’hui si le filtre n’est pas lisible ; un panneau de progression affiche le compteur et permet d’arrêter.',
      'amz.f2': 'Exporte toutes les commandes, pas seulement les livrées ; chacune garde les statuts de ses expéditions et un indicateur livre.',
      'amz.f3': 'Tout se passe dans votre session : uniquement les pages Amazon de votre historique, aucun serveur, rien d’enregistré.',
      'amz.meta': 'Historique de commandes connecté',
      'amz.alt': 'Illustration de la page Vos commandes d’Amazon avec le bouton d’export',
      'cfg.onSteam': 'Prix Steam',
      'cfg.onKeys': 'Prix des clés GG.deals',
      'cfg.oneRequired': 'Gardez au moins une des deux parties active.',
      'cfg.title': 'Configurer le script',
      'cfg.sub': 'Trois valeurs, puis le script est généré pour vous.',
      'cfg.key': 'Clé API GG.deals',
      'cfg.keyHint': 'Obligatoire pour afficher le prix des clés.',
      'cfg.keyLink': 'Générer une clé gratuite sur GG.deals',
      'cfg.keyRequired': 'Renseignez une clé API : elle est obligatoire pour afficher le prix des clés.',
      'cfg.showKey': 'Afficher la clé',
      'cfg.hideKey': 'Masquer la clé',
      'cfg.keyOpt': 'facultatif : le badge clé vous la demandera',
      'cfg.region': 'Région GG.deals (prix des clés)',
      'cfg.steam': 'Région Steam (prix boutique)',
      'cfg.privacy': 'Aucune valeur n’est enregistrée par ce site : pas de serveur, pas de base, pas de cookie. Le script est fabriqué dans votre navigateur et téléchargé sur votre ordinateur — votre clé ne le quitte jamais.',
      'cfg.cancel': 'Annuler',
      'cfg.generate': 'Générer le script',
      'cfg.copy': 'Copier le code',
      'cfg.close': 'Fermer',
      'cfg.search': 'Rechercher un pays…',
      'cfg.installing': 'Ouverture de la page d’installation… Après l’installation, ouvrez une fiche Steam : le script lit les valeurs dans l’URL d’installation et, si elles n’ont pas suivi, un panneau de réglages s’ouvre pour coller votre clé une fois. Tout reste sur votre machine.',
      'cfg.installFallback': 'Valeurs non appliquées ? Cliquez sur le badge ⚙ d’une fiche Steam pour les régler, ouvrez la page d’installation à la main, ou téléchargez une copie :',
      'cfg.openInstall': 'Ouvrir la page d’installation',
      'cfg.download': 'Télécharger une copie',
      'cfg.copied': 'Code copié dans le presse-papiers.',
      'cfg.copyFailed': 'Copie impossible — sélectionnez le code à la main.',
      'cfg.error': 'Téléchargement du modèle impossible. Vérifiez la connexion et réessayez.',
      'cfg.selected': 'Sélectionné',
      'help.title': 'Pas encore de gestionnaire de userscripts ?',
      'help.text': 'Le bouton Installer ouvre le fichier du script. Violentmonkey ou Tampermonkey l’intercepte et propose l’installation — sans gestionnaire, le navigateur affiche simplement le code.',
      'help.btn': 'Installer Violentmonkey',
      footer: 'Code source, changelog et README détaillé sur GitHub.'
    }
  };

  const HERO = {
    en: { src: 'assets/vignette-ia.png', alt: 'AI badge on a Steam game thumbnail' },
    fr: { src: 'assets/vignette-ia.png', alt: 'Bandeau IA sur une vignette de jeu Steam' }
  };

  const STORAGE_KEY = 'mv-scripts-lang';

  /* ---------- langue ---------- */

  const stored = (() => {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  })();
  let lang = stored === 'fr' || stored === 'en'
    ? stored
    : (String(navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en');

  const langHooks = [];

  const applyLang = next => {
    lang = I18N[next] ? next : 'en';
    document.documentElement.lang = lang;
    for (const el of document.querySelectorAll('[data-i18n]')) {
      const text = I18N[lang][el.dataset.i18n];
      if (text != null) el.textContent = text;
    }
    for (const btn of document.querySelectorAll('[data-lang]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    }
    document.title = I18N[lang].title;
    const hero = document.getElementById('hero');
    if (hero && HERO[lang]) { hero.src = HERO[lang].src; hero.alt = HERO[lang].alt; }
    for (const el of document.querySelectorAll('[data-i18n-alt]')) {
      const text = I18N[lang][el.dataset.i18nAlt];
      if (text != null) el.alt = text;
    }
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* stockage bloqué */ }
    for (const fn of langHooks) fn();
  };

  for (const btn of document.querySelectorAll('[data-lang]')) {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  }

  applyLang(lang);

  /* ---------- sélection du script ---------- */

  const select = (id, updateHash) => {
    const panels = [...document.querySelectorAll('.panel')];
    if (!panels.length) return;
    if (!panels.some(p => p.id === 'panel-' + id)) id = panels[0].id.replace(/^panel-/, '');
    for (const p of panels) p.hidden = p.id !== 'panel-' + id;
    for (const b of document.querySelectorAll('.nav-item')) {
      const on = b.dataset.panel === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    }
    if (updateHash) {
      try { history.replaceState(null, '', '#' + id); } catch { /* file:// */ }
    }
  };

  // délégation : tout nouvel item ajouté dans .nav fonctionne
  document.querySelector('.nav')?.addEventListener('click', e => {
    const b = e.target.closest('.nav-item');
    if (!b) return;
    select(b.dataset.panel, true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  addEventListener('hashchange', () => select((location.hash || '').slice(1), false));

  select((location.hash || '').slice(1) || document.querySelector('.nav-item')?.dataset.panel, false);

  /* ---------- version réelle du script ---------- */

  for (const el of document.querySelectorAll('[data-version-src]')) {
    fetch(el.dataset.versionSrc, { cache: 'no-store' })
      .then(r => (r.ok ? r.text() : null))
      .then(txt => {
        const m = txt && txt.match(/^\/\/\s*@version\s+(\S+)/m);
        if (m) el.textContent = 'v' + m[1];
      })
      .catch(() => { /* hors ligne : version statique */ });
  }
})();
