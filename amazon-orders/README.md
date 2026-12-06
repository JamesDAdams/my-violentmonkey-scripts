**English** · [Français](README.fr.md)

# Amazon — Order history → JSON

One button on your Amazon order history: it walks every year and every page and copies every order to the clipboard as JSON — delivered, in progress or cancelled.

![Illustration of the Amazon order history page with the export button](screenshots/orders.png)

*Illustration: the sample orders are fictional.*

## Install

[<img src="https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/assets/install-en.svg" width="96" height="28" alt="Install Amazon — Order history → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/amazon-orders/amazon-orders.user.js)

## What it does

1. **Walks the whole history.** Reads the current view, the year filter and the pagination, then fetches every year the filter lists page by page (10 orders per page). If the filter cannot be read, it tries every year from 2006 to the current one.
2. **Exports every order.** No status filter: delivered, in progress, cancelled, returned and digital orders are all kept. Each order keeps its shipment statuses and a `livre` flag, true only when every shipment is delivered.
3. **Copies JSON.** Writes an array to the clipboard and shows the number of orders copied in the button.

The button stays in the bottom-right corner and shows the year, page and number of orders while it loads. A panel above it shows the orders collected, the current year/page, the number of cards read on the page and a **Stop** button. The page itself does not scroll: pages are fetched in the background (`fetch`), so your position and filter stay put. Each page is fetched with your Amazon session (`credentials: 'include'`) and `disableCsd=true`.

## Output

Each order is an object with these keys:

| Key | Type | Example |
| --- | --- | --- |
| `numero_commande` | string | `403-1234567-1234567` |
| `date_commande` | string \| null | `13 octobre 2021` |
| `total` | string \| null | `45,90 €` |
| `statut` | string \| null | first shipment status: `Livré`, `En cours de livraison`, `Annulé`… |
| `livre` | boolean | `true` only if every shipment is delivered |
| `livraisons` | array | all shipments: `statut`, `livre`, `date`, `texte`, `articles` |
| `articles` | array | all items, flattened from `livraisons` |
| `url` | string | `https://www.amazon.fr/gp/order-details?orderID=…` |

Each item has `titre`, `quantite`, `prix`, `image` and `url`. The order history page rarely shows per-item prices, so `prix` is often `null`; `total` is the order total.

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

A pending order has `"livre": false` and a `statut` such as `"En cours de livraison"`; its shipment entry keeps the same status with `"livre": false`. A mixed order keeps one `livraisons` entry per shipment and `"livre": false` as soon as one shipment is not delivered.

## Settings

There is nothing to configure: no API key, no account, no stored value. The script adds one button to the Amazon order history page.

## Limits

- The page must be your own order history, logged in; the script does not sign in.
- Amazon changes its order page often. The selectors cover the current `.order-card` layout with fallbacks, but a redesign can break the extraction.
- The year filter usually lists every year with orders. If it cannot be read, the script tries every year from 2006 to the current one.
- `total` is the whole order total; it is not split per shipment.
- Per-item prices are often absent from the history page; `prix` is then `null`.
- Digital orders are kept when their card has an order ID; they can have an empty `articles` array.
- If Amazon answers with a login or captcha page while fetching a year, the script stops and asks you to retry.
- Long histories mean many requests: the script waits 700 ms between pages and caps each year at 60 pages.

## Privacy

The only network requests are the Amazon order-history pages of your own account, same-origin, with your session cookie. Nothing is sent to another server, nothing is stored, and the JSON stays in your clipboard until you paste it.

[Back to the site](https://script.jamesserver.fr/#amazon-orders)
