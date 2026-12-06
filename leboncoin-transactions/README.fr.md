[English](README.md) · **Français**

# Leboncoin — Achats terminés → JSON

Un bouton sur l'historique de vos achats leboncoin : il charge toute la liste, ne garde que les transactions marquées **Terminée** et les copie dans le presse-papier au format JSON.

![Illustration de la page Mes transactions de leboncoin avec le bouton d'export](screenshots/transactions.png)

*Illustration : les transactions de l'exemple sont fictives.*

## Installation

[<img src="https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/assets/install-fr.svg" width="96" height="28" alt="Installer Leboncoin — Achats terminés → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/leboncoin-transactions/leboncoin-transactions.user.js)

## Ce que fait le script

1. **Charge tout.** Défile jusqu'en bas de la liste et clique sur « Voir plus » tant que le nombre de cartes de transaction change (trois tours stables d'affilée).
2. **Garde les achats terminés.** Lit chaque carte et ne conserve que celles dont le tag de statut vaut `Terminée`, le libellé affiché par le site français.
3. **Copie le JSON.** Écrit un tableau dans le presse-papier et affiche le nombre d'achats copiés dans le bouton.

Le bouton reste en bas à droite de la page. Il passe en gris pendant le chargement, en vert avec le compteur quand le JSON est copié, puis revient à l'orange au bout de trois secondes.

## Sortie

Chaque transaction est un objet avec ces clés :

| Clé | Type | Exemple |
| --- | --- | --- |
| `date` | chaîne \| null | `28 nov. 2026` |
| `titre` | chaîne \| null | `Vélo de ville 26 pouces` |
| `prix` | nombre \| null | `120` |
| `prix_texte` | chaîne \| null | `120 €` |
| `statut` | chaîne | `Terminée` |
| `image` | chaîne \| null | `https://…` |
| `url` | chaîne \| null | `https://www.leboncoin.fr/…` |

```json
[
  {
    "date": "28 nov. 2026",
    "titre": "Vélo de ville 26 pouces",
    "prix": 120,
    "prix_texte": "120 €",
    "statut": "Terminée",
    "image": "https://…",
    "url": "https://www.leboncoin.fr/…"
  }
]
```

## Réglages

Il n'y a rien à régler : pas de clé API, pas de compte, aucune valeur enregistrée. Le script ajoute un seul bouton sur `/compte/part/mes-transactions`.

## Limites

- La page doit être l'onglet **Achats** de votre propre compte ; le script ne se connecte pas à votre place.
- Le statut est lu comme `Terminée` ; si leboncoin le renomme, modifiez `STATUS_COMPLETED` dans le fichier.
- Les sélecteurs de cartes sont ceux du site au moment de l'écriture ; un redesign peut casser l'extraction.
- L'accès au presse-papier demande que la page ait le focus ; le script se rabat sur `GM_setClipboard`.
- La liste doit être un DOM normal, non virtualisé : le script remonte en haut de la page avant d'extraire.

## Vie privée

Tout se passe dans votre navigateur. Le script ne fait aucune requête réseau de son propre chef, n'enregistre rien et n'envoie rien nulle part ; le JSON reste dans votre presse-papier jusqu'à ce que vous le colliez.

[Retour au site](https://script.jamesserver.fr/#leboncoin-transactions)
