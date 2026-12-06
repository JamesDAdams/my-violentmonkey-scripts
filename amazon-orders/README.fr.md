[English](README.md) · **Français**

# Amazon — Commandes livrées → JSON

Un bouton sur l'historique de vos commandes Amazon : il parcourt toutes les années et toutes les pages, ne garde que les commandes dont l'expédition est marquée livrée et les copie dans le presse-papier au format JSON.

![Illustration de la page Vos commandes d'Amazon avec le bouton d'export](screenshots/orders.png)

*Illustration : les commandes de l'exemple sont fictives.*

## Installation

[<img src="https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/assets/install-fr.svg" width="96" height="28" alt="Installer Amazon — Commandes livrées → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/amazon-orders/amazon-orders.user.js)

## Ce que fait le script

1. **Parcourt tout l'historique.** Lit le filtre par année, récupère chaque année page par page (10 commandes par page) et s'arrête quand le lien « Suivant » disparaît.
2. **Garde les commandes livrées.** Une expédition compte quand son statut dit `Livré`, `Remis`, `Retiré`, `Arrivé` (ou `Delivered`, `Arrived`, `Collected`). Dans une commande scindée, seules les expéditions livrées sont conservées.
3. **Copie le JSON.** Écrit un tableau dans le presse-papier et affiche le nombre de commandes copiées dans le bouton.

Le bouton reste en bas à droite. Pendant le chargement, il affiche l'année, la page et le nombre de commandes livrées. Chaque page est récupérée avec votre session Amazon (`credentials: 'include'`) et `disableCsd=true`, le paramètre qui fait renvoyer par Amazon les données de commande non chiffrées.

## Sortie

Chaque commande est un objet avec ces clés :

| Clé | Type | Exemple |
| --- | --- | --- |
| `numero_commande` | chaîne | `403-1234567-1234567` |
| `date_commande` | chaîne \| null | `12 novembre 2026` |
| `total` | chaîne \| null | `149,90 €` |
| `statut` | chaîne | `Livré` |
| `livraisons` | tableau | une entrée par expédition livrée : `statut`, `date`, `texte`, `articles` |
| `articles` | tableau | tous les articles livrés, aplatis depuis `livraisons` |
| `url` | chaîne | `https://www.amazon.fr/gp/order-details?orderID=…` |

Chaque article a `titre`, `quantite`, `prix`, `image` et `url`. La page d'historique affiche rarement le prix par article, donc `prix` vaut souvent `null` ; `total` est le total de la commande.

```json
[
  {
    "numero_commande": "403-1234567-1234567",
    "date_commande": "12 novembre 2026",
    "total": "149,90 €",
    "statut": "Livré",
    "livraisons": [
      {
        "statut": "Livré",
        "date": "14 novembre 2026",
        "texte": "Livré le 14 novembre 2026",
        "articles": [
          {
            "titre": "Vélo de ville 26 pouces — cadre aluminium",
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
        "titre": "Vélo de ville 26 pouces — cadre aluminium",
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

## Réglages

Il n'y a rien à régler : pas de clé API, pas de compte, aucune valeur enregistrée. Le script ajoute un seul bouton sur la page d'historique des commandes Amazon.

## Limites

- La page doit être votre propre historique, connecté ; le script ne se connecte pas à votre place.
- Amazon change souvent sa page de commandes. Les sélecteurs couvrent la structure actuelle `.order-card` avec des replis, mais un redesign peut casser l'extraction.
- Le filtre par année ne liste que les années exposées par Amazon (souvent les 10 à 15 dernières). Les années plus anciennes ne sont pas récupérées si elles n'apparaissent pas dans le filtre.
- Si le filtre par année n'est pas lisible, le script ne suit que la pagination de la vue courante.
- `total` est le total de la commande entière, y compris une expédition qui n'est pas encore livrée.
- Les commandes numériques sans statut de livraison sont ignorées.
- Si Amazon répond par une page de connexion ou un captcha pendant la récupération d'une année, le script s'arrête et vous demande de réessayer.
- Un historique long implique beaucoup de requêtes : le script attend 700 ms entre deux pages et plafonne chaque année à 60 pages.

## Vie privée

Les seules requêtes réseau sont les pages d'historique de votre propre compte Amazon, sur la même origine, avec votre cookie de session. Rien n'est envoyé à un autre serveur, rien n'est enregistré, et le JSON reste dans votre presse-papier jusqu'à ce que vous le colliez.

[Retour au site](https://script.jamesserver.fr/#amazon-orders)
