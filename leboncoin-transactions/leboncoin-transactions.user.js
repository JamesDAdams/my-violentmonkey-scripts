// ==UserScript==
// @name         Leboncoin — Export completed purchases
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Scrolls the completed-purchases page to load every transaction, then copies them to the clipboard as JSON.
// @icon         https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/leboncoin-transactions/icon.png
// @match        https://www.leboncoin.fr/compte/part/mes-transactions*
// @grant        GM_setClipboard
// ==/UserScript==

(function () {
    'use strict';

    // Interface : français si le navigateur est en français, anglais sinon.
    const LANG = String(navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    const TEXT = {
        fr: {
            ready: '📋 Tout charger & Copier JSON',
            loading: n => `⏳ Chargement… (${n} éléments vus)`,
            copied: n => `✅ ${n} achats copiés !`,
            none: 'Aucune transaction « Terminée » trouvée.',
            failed: 'Copie impossible : le presse-papier est bloqué.'
        },
        en: {
            ready: '📋 Load all & copy JSON',
            loading: n => `⏳ Loading… (${n} items seen)`,
            copied: n => `✅ ${n} purchases copied!`,
            none: 'No “Completed” transaction found.',
            failed: 'Copy failed: the clipboard is blocked.'
        }
    }[LANG];

    const CARD_SELECTOR = 'div.border-sm.border-outline.rounded-md';
    const STATUS_COMPLETED = 'Terminée';   // libellé affiché par leboncoin.fr
    const COLOURS = { ready: '#ec5a13', hover: '#d14d0c', busy: '#6c757d', ok: '#198754' };
    const MAX_ROUNDS = 120;                // garde-fou : ~2 minutes de défilement maximum

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = TEXT.ready;
    btn.title = LANG === 'fr'
        ? 'Charge toutes les transactions puis copie les achats terminés en JSON'
        : 'Loads every transaction, then copies the completed purchases as JSON';
    Object.assign(btn.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '9999',
        backgroundColor: COLOURS.ready,
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        padding: '12px 18px',
        fontSize: '14px',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        transition: 'background-color 0.2s ease'
    });
    document.body.appendChild(btn);

    const paint = (label, colour) => {
        btn.textContent = label;
        btn.style.backgroundColor = colour;
    };

    btn.addEventListener('mouseover', () => {
        if (!btn.disabled) btn.style.backgroundColor = COLOURS.hover;
    });
    btn.addEventListener('mouseout', () => {
        if (!btn.disabled) btn.style.backgroundColor = COLOURS.ready;
    });

    // Défile jusqu'en bas, clique sur « Voir plus » si présent, jusqu'à stabilisation du DOM.
    async function loadAll() {
        let unchangedRounds = 0;
        let previousCardCount = 0;
        let rounds = 0;

        while (unchangedRounds < 3 && rounds < MAX_ROUNDS) {
            rounds++;
            const seen = document.querySelectorAll(CARD_SELECTOR).length;
            paint(TEXT.loading(seen), COLOURS.busy);

            const buttons = Array.from(document.querySelectorAll('button'));
            const loadMoreBtn = buttons.find(b =>
                b !== btn && /voir plus|afficher plus|charger plus/i.test(b.textContent)
            );
            if (loadMoreBtn) loadMoreBtn.click();

            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
            await sleep(1200);

            const cardCount = document.querySelectorAll(CARD_SELECTOR).length;
            if (cardCount === previousCardCount) {
                unchangedRounds++;
            } else {
                unchangedRounds = 0;
                previousCardCount = cardCount;
            }
        }
    }

    function parsePrice(text) {
        if (!text) return null;
        const cleaned = text.replace(/[^\d,.-]/g, '').replace(',', '.');
        const value = Number.parseFloat(cleaned);
        return Number.isFinite(value) ? value : null;
    }

    function extractCompletedPurchases() {
        const rows = [];

        document.querySelectorAll(CARD_SELECTOR).forEach(card => {
            const statusEl = card.querySelector('[data-spark-component="tag"]');
            const status = statusEl ? statusEl.textContent.trim() : '';
            if (status !== STATUS_COMPLETED) return;

            const dateEl = card.querySelector('.text-caption.text-neutral span[aria-hidden="true"]');
            const titleEl = card.querySelector('.text-subhead.truncate');
            const priceEl = card.querySelector('.text-subhead.text-main-variant');
            const imgEl = card.querySelector('picture img');
            const linkEl = card.closest('a') || card.querySelector('a[href]');

            const priceText = priceEl
                ? priceEl.textContent.replace(/\u00a0/g, ' ').trim()
                : null;

            rows.push({
                date: dateEl ? dateEl.textContent.trim() : null,
                titre: titleEl ? titleEl.textContent.trim() : null,
                prix: parsePrice(priceText),
                prix_texte: priceText,
                statut: status,
                image: imgEl ? imgEl.src : null,
                url: linkEl ? linkEl.href : null
            });
        });

        return rows;
    }

    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            /* on essaie le presse-papier du gestionnaire de userscripts */
        }
        try {
            if (typeof GM_setClipboard === 'function') {
                GM_setClipboard(text, 'text');
                return true;
            }
        } catch (e) {
            /* presse-papier indisponible */
        }
        return false;
    }

    btn.addEventListener('click', async () => {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.style.cursor = 'wait';

        try {
            await loadAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });

            const purchases = extractCompletedPurchases();
            if (purchases.length === 0) {
                alert(TEXT.none);
                return;
            }

            const copied = await copyToClipboard(JSON.stringify(purchases, null, 2));
            if (!copied) {
                alert(TEXT.failed);
                return;
            }

            paint(TEXT.copied(purchases.length), COLOURS.ok);
            await sleep(3000);
        } finally {
            btn.disabled = false;
            btn.style.cursor = 'pointer';
            paint(TEXT.ready, COLOURS.ready);
        }
    });

    console.info('[leboncoin-transactions] ready · language=' + LANG + ' · status=' + STATUS_COMPLETED);
})();
