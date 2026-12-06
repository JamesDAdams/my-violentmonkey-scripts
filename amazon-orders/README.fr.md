[English](README.md) · **Français**

# Amazon — Historique des commandes → JSON

Un bouton sur l'historique de vos commandes Amazon : il parcourt toutes les années et toutes les pages et copie toutes les commandes dans le presse-papier au format JSON — livrées, en cours ou annulées.

![Illustration de la page Vos commandes d'Amazon avec le bouton d'export](screenshots/orders.png)

*Illustration : les commandes de l'exemple sont fictives.*

## Installation

[<img src="https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/assets/install-fr.svg" width="96" height="28" alt="Installer Amazon — Historique des commandes → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/amazon-orders/amazon-orders.user.js)

## Ce que fait le script

1. **Parcourt tout l'historique.** Lit la vue affichée, le filtre par année et la pagination, puis récupère chaque année listée par le filtre, page par page (10 commandes par page). Si le filtre n'est pas lisible, il essaie toutes les années de 2006 à l'année courante.
2. **Exporte toutes les commandes.** Aucun filtre de statut : livrées, en cours, annulées, retournées et numériques sont toutes conservées. Chaque commande garde les statuts de ses expéditions et un indicateur `livre`, vrai seulement si toutes les expéditions sont livrées.
3. **Copie le JSON.** Écrit un tableau dans le presse-papier et affiche le nombre de commandes copiées dans le bouton.

Le bouton reste en bas à droite et affiche l'année, la page et le nombre de commandes pendant le chargement. Un panneau au-dessus indique les commandes collectées, l'année/page, le nombre de cartes lues sur la page et un bouton **Arrêter**. La page ne défile pas : les pages sont récupérées en arrière-plan (`fetch`), donc votre position et votre filtre ne bougent pas. Chaque page est récupérée avec votre session Amazon (`credentials: 'include'`) et `disableCsd=true`.

## Sortie

Chaque commande est un objet avec ces clés :

| Clé | Type | Exemple |
| --- | --- | --- |
| `numero_commande` | chaîne | `403-1234567-1234567` |
| `date_commande` | chaîne \| null | `13 octobre 2021` |
| `total` | chaîne \| null | `45,90 €` |
| `statut` | chaîne \| null | statut de la première expédition : `Livré`, `En cours de livraison`, `Annulé`… |
| `livre` | booléen | `true` seulement si toutes les expéditions sont livrées |
| `livraisons` | tableau | toutes les expéditions : `statut`, `livre`, `date`, `texte`, `articles` |
| `articles` | tableau | tous les articles, aplatis depuis `livraisons` |
| `url` | chaîne | `https://www.amazon.fr/gp/order-details?orderID=…` |

Chaque article a `titre`, `quantite`, `prix`, `image` et `url`. La page d'historique affiche rarement le prix par article, donc `prix` vaut souvent `null` ; `total` est le total de la commande.

```json
[
  {
    "numero_commande": "403-1234567-1234567",
    "date_commande": "13 octobre 2021",
    "total": "45,90 €",
    "statut": "Livré",
    "livre": true,
    "livraisons": [
      {
        "statut": "Livré",
        "livre": true,
        "date": "15 octobre 2021",
        "texte": "Livré le 15 octobre 2021",
        "articles": [
          {
            "titre": "Étagère métallique 4 niveaux",
            "quantite": 1,
            "prix": null,
            "image": "https://m.media-amazon.com/images/I/…jpg",
            "url": "https://www.amazon.fr/dp/B0…"
          }
        ]
      }
    ],
    "articles": [
      {
        "titre": "Étagère métallique 4 niveaux",
        "quantite": 1,
        "prix": null,
        "image": "https://m.media-amazon.com/images/I/…jpg",
        "url": "https://www.amazon.fr/dp/B0…"
      }
    ],
    "url": "https://www.amazon.fr/gp/order-details?orderID=403-1234567-1234567"
  }
]
```

Une commande en cours a `"livre": false` et un `statut` comme `"En cours de livraison"` ; son expédition garde le même statut avec `"livre": false`. Une commande scindée garde une entrée `livraisons` par expédition et passe à `"livre": false` dès qu'une expédition n'est pas livrée.

## Réglages

Il n'y a rien à régler : pas de clé API, pas de compte, aucune valeur enregistrée. Le script ajoute un seul bouton sur la page d'historique des commandes Amazon.

## Limites

- La page doit être votre propre historique, connecté ; le script ne se connecte pas à votre place.
- Amazon change souvent sa page de commandes. Les sélecteurs couvrent la structure actuelle `.order-card` avec des replis, mais un redesign peut casser l'extraction.
- Le filtre par année liste normalement toutes les années avec des commandes. S'il n'est pas lisible, le script essaie toutes les années de 2006 à l'année courante.
- `total` est le total de la commande entière ; il n'est pas réparti par expédition.
- Le prix par article est souvent absent de la page d'historique ; `prix` vaut alors `null`.
- Les commandes numériques sont conservées quand leur carte a un numéro de commande ; leur tableau `articles` peut être vide.
- Si Amazon répond par une page de connexion ou un captcha pendant la récupération d'une année, le script s'arrête et vous demande de réessayer.
- Un historique long implique beaucoup de requêtes : le script attend 700 ms entre deux pages et plafonne chaque année à 60 pages.

## Vie privée

Les seules requêtes réseau sont les pages d'historique de votre propre compte Amazon, sur la même origine, avec votre cookie de session. Rien n'est envoyé à un autre serveur, rien n'est enregistré, et le JSON reste dans votre presse-papier jusqu'à ce que vous le colliez.

[Retour au site](https://script.jamesserver.fr/#amazon-orders)
