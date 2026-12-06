// ==UserScript==
// @name         Amazon — Order history → JSON
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  Loads every year and page of your Amazon order history and copies every order to the clipboard as JSON.
// @icon         https://raw.githubusercontent.com/JamesDAdams/my-violentmonkey-scripts/main/amazon-orders/icon.png
// @match        https://www.amazon.fr/gp/css/order-history*
// @match        https://www.amazon.fr/gp/your-account/order-history*
// @match        https://www.amazon.fr/your-orders/orders*
// @match        https://www.amazon.com/gp/css/order-history*
// @match        https://www.amazon.com/gp/your-account/order-history*
// @match        https://www.amazon.com/your-orders/orders*
// @grant        GM_setClipboard
// ==/UserScript==

(function () {
    'use strict';

    if (!/\/(?:gp\/(?:css|your-account)\/order-history|your-orders\/orders)/.test(location.pathname)) return;

    // Interface : français si le navigateur est en français, anglais sinon.
    const LANG = String(navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    const TEXT = {
        fr: {
            ready: '📦 Charger & copier les commandes',
            loading: (year, page, count) => `⏳ ${year} · page ${page} · ${count} commandes`,
            copied: n => n === 1 ? '✅ 1 commande copiée !' : `✅ ${n} commandes copiées !`,
            none: 'Aucune commande trouvée.',
            current: 'vue actuelle',
            copiedStopped: n => n === 1 ? '⏹ 1 commande copiée (arrêt manuel)' : `⏹ ${n} commandes copiées (arrêt manuel)`,
            stoppedEmpty: 'Arrêté : aucune commande collectée.',
            failed: 'Copie impossible : le presse-papier est bloqué.',
            login: 'Session Amazon expirée : reconnectez-vous puis réessayez.',
            captcha: 'Amazon demande une vérification : ouvrez la page, validez le captcha puis réessayez.',
            http: status => `Lecture impossible (HTTP ${status}).`,
            error: 'Lecture des commandes impossible. Réessayez.'
        },
        en: {
            ready: '📦 Load & copy orders',
            loading: (year, page, count) => `⏳ ${year} · page ${page} · ${count} orders`,
            copied: n => n === 1 ? '✅ 1 order copied!' : `✅ ${n} orders copied!`,
            none: 'No order found.',
            current: 'current view',
            copiedStopped: n => n === 1 ? '⏹ 1 order copied (stopped)' : `⏹ ${n} orders copied (stopped)`,
            stoppedEmpty: 'Stopped: no order collected.',
            failed: 'Copy failed: the clipboard is blocked.',
            login: 'Amazon session expired: sign in again and retry.',
            captcha: 'Amazon asks for a check: open the page, pass the captcha, then retry.',
            http: status => `Could not read the orders (HTTP ${status}).`,
            error: 'Could not read the orders. Please retry.'
        }
    }[LANG];

    const CARD_SELECTORS = ['.order-card', '[data-component="orderCard"]', '.js-order-card'];
    const STATUS_SELECTOR = '.delivery-box__primary-text, .yohtmlc-shipment-status-primaryText, .od-status-message, .a-size-medium.a-color-base.a-text-bold';
    const ITEM_SELECTOR = [
        '[data-component="purchasedItems"] .a-fixed-left-grid',
        '.item-box',
        '.yohtmlc-item',
        '.yo-enhanced-flex-card',
        '.yo-enhanced-card',
        '.yo-enhanced-grid-cell'
    ].join(', ');
    // L'ID est collé au libellé dans textContent (« commande403-… ») : pas de \b ici.
    const ORDER_ID_RE = /(?:^|[^\d])((?:\d{3}|D\d{2})-\d{7}-\d{7})(?!\d)/;
    // Livré / remis / retiré / arrivé, ou delivered / arrived / collected (accents et majuscules compris).
    const DELIVERED_RE = /(?:^|[^\p{L}])(livr[eé]e?s?|remis[e]?|retir[eé]e?s?|arriv[eé]e?s?|delivered|arrived|collected)(?![\p{L}])/iu;
    const COLOURS = { ready: '#ff9900', hover: '#e88a00', busy: '#6c757d', ok: '#198754', ink: '#111111', light: '#ffffff' };
    const DELAY = 700;          // pause entre deux pages, pour ne pas marteler Amazon
    const MAX_PAGES = 60;       // 10 commandes par page, garde-fou
    const MAX_YEARS = 30;

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    const statusLabel = word => word.charAt(0).toUpperCase() + word.slice(1);

    const clean = value => String(value || '')
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const abs = value => {
        if (!value) return null;
        try { return new URL(value, location.href).href; } catch (e) { return null; }
    };

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = TEXT.ready;
    btn.title = LANG === 'fr'
        ? 'Charge tout l’historique et copie toutes les commandes en JSON'
        : 'Loads the whole order history and copies every order as JSON';
    Object.assign(btn.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '9999',
        backgroundColor: COLOURS.ready,
        color: COLOURS.ink,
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

    let stopped = false;
    let hideTimer = null;

    const panel = document.createElement('div');
    Object.assign(panel.style, {
        position: 'fixed',
        right: '20px',
        bottom: '76px',
        zIndex: '9999',
        width: '260px',
        padding: '10px 12px',
        background: '#131921',
        color: '#ffffff',
        border: '1px solid #37475a',
        borderRadius: '8px',
        boxShadow: '0 6px 18px rgba(0,0,0,0.28)',
        font: '12px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif',
        display: 'none'
    });
    const panelTitle = document.createElement('div');
    panelTitle.textContent = LANG === 'fr' ? 'Export Amazon — arrière-plan' : 'Amazon export — background';
    Object.assign(panelTitle.style, { fontWeight: '700', color: '#ff9900', marginBottom: '4px' });
    const panelCount = document.createElement('div');
    Object.assign(panelCount.style, { fontWeight: '700', fontSize: '13px' });
    const panelLine = document.createElement('div');
    Object.assign(panelLine.style, { color: '#c9d1d9', marginTop: '2px' });
    const panelCards = document.createElement('div');
    Object.assign(panelCards.style, { color: '#8b949e', marginTop: '2px', fontSize: '11px' });
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.textContent = LANG === 'fr' ? 'Arrêter' : 'Stop';
    Object.assign(stopBtn.style, {
        marginTop: '8px', padding: '4px 8px', border: '1px solid #6e7681',
        borderRadius: '6px', background: 'transparent', color: '#ffffff',
        fontSize: '11px', cursor: 'pointer'
    });
    stopBtn.addEventListener('click', () => {
        stopped = true;
        stopBtn.disabled = true;
        stopBtn.textContent = LANG === 'fr' ? 'Arrêt…' : 'Stopping…';
    });
    panel.append(panelTitle, panelCount, panelLine, panelCards, stopBtn);
    document.body.appendChild(panel);

    const showPanel = () => {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
        panel.style.display = 'block';
        stopBtn.style.display = '';
        stopBtn.disabled = false;
        stopBtn.textContent = LANG === 'fr' ? 'Arrêter' : 'Stop';
    };

    const updatePanel = (year, page, count, cards) => {
        panelCount.textContent = LANG === 'fr'
            ? `${count} commande${count > 1 ? 's' : ''} collectée${count > 1 ? 's' : ''}`
            : `${count} order${count === 1 ? '' : 's'} collected`;
        panelLine.textContent = year
            ? `${year} · page ${page}`
            : (LANG === 'fr' ? 'Lecture de la vue affichée…' : 'Reading the current view…');
        panelCards.textContent = cards == null
            ? ''
            : LANG === 'fr'
                ? `${cards} carte${cards > 1 ? 's' : ''} sur cette page`
                : `${cards} card${cards === 1 ? '' : 's'} on this page`;
    };

    const finishPanel = message => {
        panelCount.textContent = message;
        panelLine.textContent = '';
        panelCards.textContent = '';
        stopBtn.style.display = 'none';
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => { panel.style.display = 'none'; }, 8000);
    };

    const paint = (label, background, colour) => {
        btn.textContent = label;
        btn.style.backgroundColor = background;
        btn.style.color = colour;
    };

    btn.addEventListener('mouseover', () => {
        if (!btn.disabled) btn.style.backgroundColor = COLOURS.hover;
    });
    btn.addEventListener('mouseout', () => {
        if (!btn.disabled) btn.style.backgroundColor = COLOURS.ready;
    });

    /* ---------- extraction d'une carte ---------- */

    function orderCards(root) {
        const seen = new Set();
        const cards = [];
        for (const selector of CARD_SELECTORS) {
            for (const card of root.querySelectorAll(selector)) {
                if (seen.has(card)) continue;
                seen.add(card);
                cards.push(card);
            }
        }
        return cards;
    }

    function shipmentBoxes(card) {
        for (const selector of ['.shipment', '[data-component="shipments"] .a-box', '.delivery-box']) {
            const boxes = Array.from(card.querySelectorAll(selector));
            if (!boxes.length) continue;
            // Ne garde que les boîtes les plus externes (évite les doublons imbriqués).
            return boxes.filter(box => !boxes.some(other => other !== box && other.contains(box)));
        }
        return [];
    }

    function statusText(scope) {
        const el = scope.matches(STATUS_SELECTOR) ? scope : scope.querySelector(STATUS_SELECTOR);
        return clean(el ? el.textContent : '');
    }

    function deliveredMatch(text) {
        const match = text.match(DELIVERED_RE);
        if (!match) return null;
        const start = match.index + match[0].lastIndexOf(match[1]);
        const prefix = text.slice(0, start).trim().toLowerCase();
        if (/\b(?:non|not|pas|jamais|never)\b/.test(prefix)) return null;

        const after = text.slice(start + match[1].length);
        // « Arrivée prévue / estimée » est une prévision, pas une livraison.
        if (/^\s*(?:pr[ée]vu(?:e|s|es)?|estim[ée]e?s?|attendue?s?|expected|estimated)\b/i.test(after)) return null;
        // « Remis au transporteur / à la poste » est une expédition, pas une remise au destinataire.
        if (/^\s*(?:au|à la|a|to the)\s+(?:transporteur|carrier|poste|la poste|exp[ée]diteur)\b/i.test(after)) return null;

        return { word: match[1], start };
    }

    function deliveryDate(text, start, word) {
        const rest = text
            .slice(start + word.length)
            .replace(/^\s*(?:(?:le|la|les|on|the|:|-|,)\s*)+/i, '')
            .trim();
        return rest || null;
    }

    function extractItems(scope) {
        const items = [];
        const seen = new Set();

        for (const node of scope.querySelectorAll(ITEM_SELECTOR)) {
            const candidates = Array.from(node.querySelectorAll(
                '[data-component="itemTitle"], .yohtmlc-product-title, a[href*="/dp/"], a[href*="/gp/product/"]'
            ));
            const titleEl = candidates.find(el => clean(el.textContent)) || candidates[0];
            let title = clean(titleEl ? titleEl.textContent : '');
            const image = node.querySelector('.product-image img, img.product-image, a[href*="/dp/"] img, img');
            if (!title && image) title = clean(image.getAttribute('alt'));
            if (!title || /^(?:and|et)\s+\d+\s+more$/i.test(title)) continue;

            const linkEl = node.querySelector('a[href*="/dp/"], a[href*="/gp/product/"]');
            const quantityEl = node.querySelector('.od-item-view-qty, .item-view-qty, .product-image__qty, .quantity');
            const quantity = quantityEl
                ? (parseInt(quantityEl.textContent.replace(/\D+/g, ''), 10) || 1)
                : 1;
            const priceEl = node.querySelector('[data-component="unitPrice"] .a-text-price :not(.a-offscreen), [data-component="unitPrice"]');

            const key = title + '|' + (linkEl ? linkEl.getAttribute('href') : '');
            if (seen.has(key)) continue;
            seen.add(key);

            items.push({
                titre: title,
                quantite: quantity,
                prix: clean(priceEl ? priceEl.textContent : '') || null,
                image: image ? abs(image.getAttribute('src')) : null,
                url: linkEl ? abs(linkEl.getAttribute('href')) : null
            });
        }

        return items;
    }

    function headerValue(card, labels) {
        for (const item of card.querySelectorAll('.order-header__header-list-item')) {
            const labelEl = item.querySelector('.a-text-caps, .a-size-mini');
            const label = clean(labelEl ? labelEl.textContent : item.textContent).toLowerCase();
            if (!labels.some(value => label.includes(value))) continue;

            const valueEl = item.querySelector('.aok-break-word, .value, .a-size-base.a-color-secondary, .a-size-base');
            if (valueEl && clean(valueEl.textContent)) return clean(valueEl.textContent);

            const clone = item.cloneNode(true);
            const removable = clone.querySelector('.a-text-caps, .a-size-mini');
            if (removable) removable.remove();
            const value = clean(clone.textContent);
            if (value) return value;
        }
        return null;
    }

    function firstHeaderValue(card) {
        const item = card.querySelector('.order-header__header-list-item');
        if (!item) return null;
        const valueEl = item.querySelector('.aok-break-word, .value, .a-size-base.a-color-secondary, .a-size-base');
        return valueEl ? clean(valueEl.textContent) || null : null;
    }

    function statusInfo(text) {
        const delivered = deliveredMatch(text);
        return {
            livre: !!delivered,
            statut: delivered ? statusLabel(delivered.word) : (clean(text) || null),
            date: delivered ? deliveryDate(text, delivered.start, delivered.word) : null,
            texte: clean(text) || null
        };
    }

    function extractOrder(card) {
        const cardText = clean(card.textContent);
        const idMatch = cardText.match(ORDER_ID_RE);
        if (!idMatch) return null;   // publicité ou bloc sans commande

        const numero = idMatch[1];
        const dateCommande = headerValue(card, [
            'commande passée', 'commande effectuée', 'date de la commande',
            'order placed', 'order date', 'date'
        ]) || firstHeaderValue(card);
        const total = headerValue(card, ['total']) || clean(
            (card.querySelector('.yohtmlc-order-total .value, .yohtmlc-order-total .a-size-base') || {}).textContent
        ) || null;

        const boxes = shipmentBoxes(card);
        const livraisons = [];

        if (boxes.length) {
            for (const box of boxes) {
                const text = statusText(box);
                let articles = extractItems(box);
                if (!articles.length && boxes.length === 1) articles = extractItems(card);
                livraisons.push({ ...statusInfo(text), articles });
            }
        } else {
            livraisons.push({ ...statusInfo(statusText(card)), articles: extractItems(card) });
        }

        const articles = [];
        const seen = new Set();
        for (const livraison of livraisons) {
            for (const article of livraison.articles) {
                const key = article.titre + '|' + (article.url || '');
                if (seen.has(key)) continue;
                seen.add(key);
                articles.push(article);
            }
        }

        const details = card.querySelector('a.yohtmlc-order-details-link, a[href*="order-details"], a[href*="orderID="]');
        const url = details
            ? abs(details.getAttribute('href'))
            : `https://${location.host}/gp/order-details?orderID=${encodeURIComponent(numero)}`;

        return {
            numero_commande: numero,
            date_commande: dateCommande,
            total,
            statut: (livraisons.find(livraison => livraison.statut) || {}).statut || null,
            livre: livraisons.length > 0 && livraisons.every(livraison => livraison.livre),
            livraisons,
            articles,
            url
        };
    }

    /* ---------- chargement de tout l'historique ---------- */

    function nextPageUrl(doc) {
        const link = doc.querySelector(
            '.a-pagination li.a-last:not(.a-disabled) a, .a-pagination .a-last:not(.a-disabled) a, .a-pagination a[aria-label*="Next"], .a-pagination a[aria-label*="Suivant"]'
        );
        return link ? abs(link.getAttribute('href')) : null;
    }

    function availableYearFilters(doc) {
        const filters = new Map();
        const remember = (year, filter) => {
            if (!year || !filter) return;
            const value = Number(year);
            if (value < 2006 || value > new Date().getFullYear() + 1) return;
            if (!filters.has(value)) filters.set(value, filter);
        };
        const take = (value, text) => {
            const raw = String(value || '').trim();
            const label = String(text || '').trim();
            const yearMatch = raw.match(/(?:19|20)\d{2}/) || label.match(/(?:19|20)\d{2}/);
            if (!yearMatch) return;
            const year = yearMatch[0];
            remember(year, /year-/.test(raw) ? raw : `year-${year}`);
        };

        const current = new URL(location.href).searchParams.get('timeFilter');
        if (current) take(current, '');

        doc.querySelectorAll('select[name="timeFilter"] option, #time-filter option, #orderFilter option, select[name="orderFilter"] option')
            .forEach(option => take(option.value, option.textContent));

        doc.querySelectorAll('a[href*="timeFilter"]').forEach(link => {
            const href = link.getAttribute('href') || '';
            const match = href.match(/[?&]timeFilter=([^&]+)/);
            if (match) take(decodeURIComponent(match[1]), link.textContent);
            else take(href, link.textContent);
        });

        doc.querySelectorAll('[data-value]').forEach(el => {
            const value = el.getAttribute('data-value') || '';
            if (/(?:19|20)\d{2}/.test(value) || /year-/.test(value)) take(value, el.textContent);
        });

        doc.querySelectorAll('option').forEach(option => {
            const text = clean(option.textContent);
            if (/^(?:en\s+)?(?:19|20)\d{2}$/i.test(text)) take(option.value, text);
        });

        return Array.from(filters.entries())
            .map(([year, filter]) => ({ year: String(year), filter }))
            .sort((a, b) => Number(b.year) - Number(a.year))
            .slice(0, MAX_YEARS);
    }

    function fallbackYearFilters() {
        const current = new Date().getFullYear();
        const oldest = Math.max(2006, current - MAX_YEARS + 1);
        const list = [];
        for (let year = current; year >= oldest; year--) {
            list.push({ year: String(year), filter: `year-${year}` });
        }
        return list;
    }

    function buildYearUrl(filter) {
        const url = new URL(location.href);
        url.hash = '';
        url.searchParams.delete('disableCsd');
        url.searchParams.delete('startIndex');
        url.searchParams.set('timeFilter', filter);
        return url.toString();
    }

    async function fetchDocument(url) {
        const target = new URL(url, location.href);
        target.searchParams.set('disableCsd', 'true');

        const response = await fetch(target.toString(), {
            credentials: 'include',
            headers: { Accept: 'text/html,application/xhtml+xml' }
        });
        if (!response.ok) {
            const error = new Error('HTTP ' + response.status);
            error.status = response.status;
            throw error;
        }

        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (doc.querySelector('form[name="signIn"], #ap_email, #authportal-main-section')) {
            const error = new Error('LOGIN');
            error.code = 'LOGIN';
            throw error;
        }
        if (doc.querySelector('form[action*="validateCaptcha"], #captchacharacters') || /robot check|captcha/i.test(doc.title || '')) {
            const error = new Error('CAPTCHA');
            error.code = 'CAPTCHA';
            throw error;
        }
        return doc;
    }

    async function collectDocument(doc, out, seen, label) {
        let page = 1;
        let current = doc;
        let next = nextPageUrl(current);

        while (page <= MAX_PAGES && !stopped) {
            const cards = orderCards(current);
            for (const card of cards) {
                const order = extractOrder(card);
                if (order && !seen.has(order.numero_commande)) {
                    seen.add(order.numero_commande);
                    out.push(order);
                }
            }

            paint(TEXT.loading(label, page, out.length), COLOURS.busy, COLOURS.light);
            updatePanel(label === TEXT.current ? null : label, page, out.length, cards.length);
            if (!next || stopped) break;

            await sleep(DELAY);
            if (stopped) break;
            current = await fetchDocument(next);
            next = nextPageUrl(current);
            page++;
        }
    }

    async function collectAll(out, seen) {
        // Toujours lire la vue affichée, même filtrée, avant de parcourir les années.
        await collectDocument(document, out, seen, TEXT.current);

        // Les années listées par le filtre ; 2006 → aujourd'hui s'il n'est pas lisible.
        const years = availableYearFilters(document);
        const list = years.length ? years : fallbackYearFilters();

        for (let index = 0; index < list.length; index++) {
            if (stopped) break;
            const { year, filter } = list[index];
            if (index > 0) await sleep(DELAY);
            if (stopped) break;
            paint(TEXT.loading(year, 1, out.length), COLOURS.busy, COLOURS.light);
            updatePanel(year, 1, out.length, null);
            const doc = await fetchDocument(buildYearUrl(filter));
            await collectDocument(doc, out, seen, year);
        }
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
        stopped = false;
        showPanel();

        try {
            const orders = [];
            const seen = new Set();
            await collectAll(orders, seen);

            window.scrollTo({ top: 0, behavior: 'smooth' });

            if (!orders.length) {
                const message = stopped ? TEXT.stoppedEmpty : TEXT.none;
                finishPanel(message);
                alert(message);
                return;
            }

            const copied = await copyToClipboard(JSON.stringify(orders, null, 2));
            if (!copied) {
                finishPanel(TEXT.failed);
                alert(TEXT.failed);
                return;
            }

            const label = stopped ? TEXT.copiedStopped(orders.length) : TEXT.copied(orders.length);
            paint(label, COLOURS.ok, COLOURS.light);
            finishPanel(label);
            await sleep(3000);
        } catch (e) {
            let message = TEXT.error;
            if (e.code === 'LOGIN') message = TEXT.login;
            else if (e.code === 'CAPTCHA') message = TEXT.captcha;
            else if (e.status) message = TEXT.http(e.status);
            finishPanel(message);
            alert(message);
        } finally {
            stopped = false;
            btn.disabled = false;
            btn.style.cursor = 'pointer';
            paint(TEXT.ready, COLOURS.ready, COLOURS.ink);
        }
    });

    console.info('[amazon-orders] ready · language=' + LANG + ' · cards=' + orderCards(document).length);
})();
