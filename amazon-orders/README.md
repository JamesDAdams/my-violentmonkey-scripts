**English** · [Français](README.fr.md)

# Amazon — Delivered orders → JSON

One button on your Amazon order history: it walks every year and every page, keeps the orders whose shipment is marked delivered, and copies them to the clipboard as JSON.

![Illustration of the Amazon order history page with the export button](screenshots/orders.png)

*Illustration: the sample orders are fictional.*

## Install

[<img src="https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/assets/install-en.svg" width="96" height="28" alt="Install Amazon — Delivered orders → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/amazon-orders/amazon-orders.user.js)

## What it does

1. **Walks the whole history.** Reads the year filter, fetches each year page by page (10 orders per page) and stops when the “Next” link disappears.
2. **Keeps delivered orders.** A shipment counts when its status says `Livré`, `Remis`, `Retiré`, `Arrivé` (or `Delivered`, `Arrived`, `Collected`). In a split order, only the delivered shipments are kept.
3. **Copies JSON.** Writes an array to the clipboard and shows the number of orders copied in the button.

The button stays in the bottom-right corner. While it loads, it shows the current year, page and number of delivered orders. Each page is fetched with your Amazon session (`credentials: 'include'`) and `disableCsd=true`, the parameter that makes Amazon return the order data unencrypted.

## Output

Each order is an object with these keys:

| Key | Type | Example |
| --- | --- | --- |
| `numero_commande` | string | `403-1234567-1234567` |
| `date_commande` | string \| null | `12 novembre 2026` |
| `total` | string \| null | `149,90 €` |
| `statut` | string | `Livré` |
| `livraisons` | array | one entry per delivered shipment: `statut`, `date`, `texte`, `articles` |
| `articles` | array | all delivered items, flattened from `livraisons` |
| `url` | string | `https://www.amazon.fr/gp/order-details?orderID=…` |

Each item has `titre`, `quantite`, `prix`, `image` and `url`. The order history page rarely shows per-item prices, so `prix` is often `null`; `total` is the order total.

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

## Settings

There is nothing to configure: no API key, no account, no stored value. The script adds one button to the Amazon order history page.

## Limits

- The page must be your own order history, logged in; the script does not sign in.
- Amazon changes its order page often. The selectors cover the current `.order-card` layout with fallbacks, but a redesign can break the extraction.
- The year filter only lists the years Amazon exposes (often the last 10–15). Older years are not fetched unless they appear in the filter.
- If the year filter cannot be read, the script only follows the pagination of the current view.
- `total` is the whole order total, including any shipment that is not delivered yet.
- Digital orders without a delivery status are skipped.
- If Amazon answers with a login or captcha page while fetching a year, the script stops and asks you to retry.
- Long histories mean many requests: the script waits 700 ms between pages and caps each year at 60 pages.

## Privacy

The only network requests are the Amazon order-history pages of your own account, same-origin, with your session cookie. Nothing is sent to another server, nothing is stored, and the JSON stays in your clipboard until you paste it.

[Back to the site](https://script.jamesserver.fr/#amazon-orders)
