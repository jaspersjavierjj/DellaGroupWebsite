(() => {
    const manager = window.dellaLanguage;
    if (!manager || window.dellaI18n) return;
    const base = new URL("../languages/", document.currentScript.src);
    const cache = new Map();
    const contentCache = new Map();
    const sourceNodes = new WeakMap();
    let content = new Map(), aliases = new Map(), patterns = [];
    const clean = value => value.trim().replace(/\s+/g, " ");
    const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

    function loadContent(id) {
        if (!manager.getSupportedLanguages().some(item => item.id === id)) return Promise.reject(new Error("Unsupported locale"));
        if (id === "en") return Promise.resolve({ rows: [], terms: [] });
        if (!contentCache.has(id)) {
            contentCache.set(id, fetch(new URL(id + ".content.json", base)).then(async response => {
                if (!response.ok) throw Error("Missing content catalog");
                const result = await response.json();
                if (!Array.isArray(result.rows) || !Array.isArray(result.terms)) throw Error("Invalid content catalog");
                return result;
            }).catch(error => {
                contentCache.delete(id);
                throw error;
            }));
        }
        return contentCache.get(id);
    }

    const indexes = new WeakMap();
    function indexContent(catalog) {
        const saved = indexes.get(catalog);
        if (saved && saved.dictionary === dictionary && saved.english === english) {
            ({ content, aliases, patterns } = saved);
            return;
        }
        content = new Map();
        aliases = new Map();
        if (!catalog.rows.length) {
            patterns = [];
            return;
        }
        function add(source, target) {
            if (!source || !target) return;
            content.set(clean(source), target);
            const alias = target.length < 160 && fold(target);
            if (alias) aliases.set(alias, source);
        }
        for (const [group, entries] of Object.entries(english)) {
            for (const [name, source] of Object.entries(entries)) add(source, dictionary[group]?.[name]);
        }
        for (const [source, target] of catalog.rows) {
            if (!content.has(source)) add(source, target);
        }
        patterns = catalog.terms.map(([term, canonical]) => [new RegExp("\\b" + fold(term) + "\\b", "g"), canonical]);
        indexes.set(catalog, { content, aliases, patterns, dictionary, english });
    }

    // Convert localized terms to the existing English ranking vocabulary, never the displayed input.
    function canonicalQuery(input) {
        if (locale === "en") return input;
        const normalized = fold(input);
        if (aliases.has(normalized)) return aliases.get(normalized);
        let result = normalized;
        for (const [pattern, term] of patterns) result = result.replace(pattern, term);
        return clean(result) || input;
    }

    function localize(value) {
        if (!value || locale === "en") return value;
        const exact = content.get(clean(value));
        if (exact) return exact;
        if (value.includes("\n")) return value.split("\n").map(localize).join("\n");
        const split = value.indexOf(" — ");
        if (split > 0) return localize(value.slice(0, split)) + " — " + localize(value.slice(split + 3));
        for (const [pattern, template] of [
            [/^Would you like to visit the (.+) (?:section|product page)\?$/, "Explore {item}?"],
            [/^You can explore (.+) using the link below\.$/, "Explore {item} below."],
            [/^(?:View|Visit) (.+)$/, "View {item}"],
            [/^I couldn’t verify (.+) in the published information\./, "Unverified information"]
        ]) {
            const match = value.match(pattern);
            if (match && content.has(template)) return content.get(template).replace("{item}", () => localize(match[1]));
        }
        return value;
    }

    // Register only published page nodes. Never walk form values, chat history or search queries.
    function applyContent(container) {
        if (locale === "en" && !contentCache.size && !hasRenderedContent) return;
        for (const node of container.querySelectorAll(".hero-options button,.construction-label")) {
            if (!node.dataset.navigationText) node.dataset.navigationText = node.innerText;
            if (!node.dataset.navigationContent) node.dataset.navigationContent = node.textContent;
        }
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode, parent = node.parentElement;
            if (!node.data.trim() || parent.hasAttribute("data-i18n") ||
                parent.closest("script,style,svg,noscript,textarea,select,[translate=no],[contenteditable],.material-icons,.material-symbols-outlined,#della-help,#siteSearchPanel,.della-language")) continue;
            const source = sourceNodes.get(node) ?? node.data;
            const target = content.get(clean(source));
            if (!target && !sourceNodes.has(node)) continue;
            sourceNodes.set(node, source);
            const next = target && locale !== "en" ? source.replace(/\S[\s\S]*\S|\S/, () => target) : source;
            if (node.data !== next) node.data = next;
            if (parent.closest("main[lang=en]")) parent.lang = target ? locale : "en";
        }
        for (const node of container.querySelectorAll("[title],[alt],[placeholder],[aria-label]")) {
            if (node.closest("#della-help,#siteSearchPanel,.della-language,[translate=no]")) continue;
            for (const name of attributes) {
                const attr = node.getAttributeNode(name);
                if (!attr || node.hasAttribute("data-i18n-" + name)) continue;
                const source = sourceNodes.get(attr) ?? attr.value;
                sourceNodes.set(attr, source);
                const next = locale === "en" ? source : content.get(clean(source)) || source;
                if (attr.value !== next) attr.value = next;
            }
        }
    }
    let hasRenderedContent = false;
    const originals = new WeakMap();
    const attributes = ["placeholder", "title", "aria-label", "alt"];
    const selector = ["[data-i18n]", ...attributes.map(name => "[data-i18n-" + name + "]")].join(",");
    let locale = "en", dictionary = {}, english = {}, revision = 0;

    function loadTranslations(id) {
        if (!manager.getSupportedLanguages().some(item => item.id === id)) {
            return Promise.reject(new Error("Unsupported locale"));
        }
        if (!cache.has(id)) {
            const request = fetch(new URL(id + ".json", base)).then(async response => {
                if (!response.ok) throw new Error("Translation resource unavailable");
                const data = await response.json();
                if (typeof data?.nav?.search !== "string") throw new Error("Invalid dictionary");
                return data;
            }).catch(error => {
                cache.delete(id);
                throw error;
            });
            cache.set(id, request);
        }
        return cache.get(id);
    }

    function translate(key, parameters = {}, fallback = "") {
        const [group, name] = key.split(".");
        const read = data => {
            const value = data[group]?.[name];
            return typeof value === "string" && value.trim() ? value : "";
        };
        return (read(dictionary) || read(english) || fallback || key)
            .replace(/\{(\w+)\}/g, (token, id) => Object.hasOwn(parameters, id) ? parameters[id] : token);
    }

    function render(element) {
        const data = element.dataset;
        if (element.closest("main[lang=en]")) element.lang = locale;
        for (const name of attributes) {
            const key = element.getAttribute("data-i18n-" + name);
            if (!key) continue;
            const value = translate(key, {}, element.getAttribute(name));
            if (element.getAttribute(name) !== value) element.setAttribute(name, value);
        }
        if (!data.i18n) return;
        // The scramble effect replaces its text node on every frame.
        if (data.text && !data.i18n.includes(";") && !element.children.length) {
            clearInterval(element.scrambleInterval);
            if (!originals.has(element)) originals.set(element, data.text);
            const label = locale === "en" ? originals.get(element)
                : translate(data.i18n, {}, originals.get(element));
            data.text = label;
            if (element.textContent.trim() !== label) element.textContent = label;
            return;
        }
        // Each slot addresses one nonblank direct text node. Nested links and icons stay intact.
        const keys = data.i18n.split(";");
        let slot = 0;
        for (const node of element.childNodes) {
            if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) continue;
            const key = keys[slot++];
            if (!key) continue;
            if (!originals.has(node)) originals.set(node, node.data);
            const source = originals.get(node);
            const next = locale === "en" ? source : source.replace(/\S[\s\S]*\S|\S/, original =>
                translate(key, data, original));
            if (node.data !== next) node.data = next;
        }
    }

    function applyTranslations(container = document) {
        if (container.matches?.(selector)) render(container);
        container.querySelectorAll(selector).forEach(render);
    }

    async function refresh() {
        const ticket = ++revision;
        const id = manager.getLanguage();
        let active = id;
        try {
            const results = await Promise.all([loadTranslations("en"), loadTranslations(id), loadContent(id)]);
            if (ticket !== revision) return;
            [english, dictionary] = results;
            indexContent(results[2]);
        } catch {
            if (ticket !== revision) return;
            active = "en";
            dictionary = english;
            indexContent({rows: [], terms: []});
        }
        locale = active;
        document.documentElement.lang = locale;
        applyTranslations();
        applyContent(document.body);
        applyContent(document.querySelector("title") || document.createElement("title"));
        hasRenderedContent = locale !== "en";
        manager.update();
        window.dispatchEvent(new CustomEvent("della:translationsready", {
            detail: { language: locale, preference: id }
        }));
    }

    window.dellaI18n = Object.freeze({
        loadTranslations, translate, applyTranslations, refresh, localize, canonicalQuery, applyContent,
        getCurrentLanguage: () => locale,
        setLanguage: manager.setLanguage
    });
    window.addEventListener("della:languagechange", refresh);
    const sync = () => { if (manager.getLanguage() !== locale) refresh(); };
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    refresh();
})();
