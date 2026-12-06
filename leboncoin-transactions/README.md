**English** · [Français](README.fr.md)

# Leboncoin — Completed purchases → JSON

One button on your Leboncoin purchase history: it loads the whole list, keeps the transactions marked **Terminée**, and copies them to the clipboard as JSON.

![Illustration of the Leboncoin transactions page with the export button](screenshots/transactions.png)

*Illustration: the sample transactions are fictional.*

## Install

[<img src="https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/assets/install-en.svg" width="96" height="28" alt="Install Leboncoin — Completed purchases → JSON">](https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/leboncoin-transactions/leboncoin-transactions.user.js)

## What it does

1. **Loads everything.** Scrolls to the bottom of the list and clicks “Voir plus” until the number of transaction cards stops changing (three stable rounds in a row).
2. **Keeps completed purchases.** Reads every card and keeps only those whose status tag is `Terminée`, the label used by the French site.
3. **Copies JSON.** Writes an array to the clipboard and shows the number of purchases copied in the button.

The button sits in the bottom-right corner of the page. It turns grey while loading, green with the count once the JSON is copied, then back to orange after three seconds.

## Output

Each transaction is an object with these keys:

| Key | Type | Example |
| --- | --- | --- |
| `date` | string \| null | `28 nov. 2026` |
| `titre` | string \| null | `Vélo de ville 26 pouces` |
| `prix` | number \| null | `120` |
| `prix_texte` | string \| null | `120 €` |
| `statut` | string | `Terminée` |
| `image` | string \| null | `https://…` |
| `url` | string \| null | `https://www.leboncoin.fr/…` |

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

## Settings

There is nothing to configure: no API key, no account, no stored value. The script adds a single button to `/compte/part/mes-transactions`.

## Limits

- The page must be the **Achats** tab of your own account; the script does not log in.
- The status label is read as `Terminée`; if Leboncoin renames it, update `STATUS_COMPLETED` in the file.
- The card selectors are the ones the site used at the time of writing; a redesign can break the extraction.
- Clipboard access requires the page to be focused; the script falls back to `GM_setClipboard`.
- The list must be a normal, non-virtualised DOM: the script scrolls back to the top before extracting.

## Privacy

Everything happens in your browser. The script makes no network request of its own, stores nothing and sends nothing anywhere; the JSON stays in your clipboard until you paste it.

[Back to the site](https://script.jamesserver.fr/#leboncoin-transactions)
