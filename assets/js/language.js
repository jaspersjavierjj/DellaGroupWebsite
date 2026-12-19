(() => {
    if (window.dellaLanguage) return;
    const languages = Object.freeze([
        { id: "en", name: "English", code: "EN" },
        { id: "es", name: "Español", code: "ES" },
        { id: "de", name: "Deutsch", code: "DE" },
        { id: "fil", name: "Filipino", code: "FIL" }
    ].map(Object.freeze));
    const storageKey = "della_language";
    const find = id => languages.find(language => language.id === id);
    const navbar = document.querySelector(".navbar");
    const panel = document.querySelector(".mobile-menu-panel");
    const hamburger = navbar?.querySelector(".mobile-menu-btn");
    const views = [];
    let expanded = null;
    let current = languages[0];
    let memoryOnly = false;

    function restore() {
        if (memoryOnly) return;
        try {
            current = find(localStorage.getItem(storageKey)) || languages[0];
        } catch {
            memoryOnly = true;
        }
        update();
    }

    function update() {
        for (const view of views) {
            view.code.textContent = current.code;
            view.name.textContent = current.name;
            view.name.lang = current.id;
            view.trigger.setAttribute("aria-label", window.dellaI18n?.translate(
                "nav.preference", { name: current.name }, "Language preference, {name}"
            ) || "Language preference, " + current.name);
            for (const button of view.options) {
                button.setAttribute("aria-pressed", String(button.value === current.id));
            }
        }
    }

    function close(restoreFocus = false) {
        if (!expanded) return;
        const view = expanded;
        expanded = null;
        view.trigger.setAttribute("aria-expanded", "false");
        view.list.hidden = true;
        if (restoreFocus) view.trigger.focus({ preventScroll: true });
    }

    function open(layout = "desktop") {
        const view = views.find(item => item.layout === layout);
        if (!view?.trigger.getClientRects().length) return;
        if (layout === "mobile" && !panel.classList.contains("active")) return;
        close();
        navbar.dispatchEvent(new Event("della:language-open", { bubbles: true }));
        expanded = view;
        view.trigger.setAttribute("aria-expanded", "true");
        view.list.hidden = false;
        if (layout === "mobile") {
            const overflow = view.list.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom;
            const room = view.trigger.getBoundingClientRect().top - panel.getBoundingClientRect().top;
            if (overflow > 0) panel.scrollTop += Math.min(overflow + 12, Math.max(0, room));
        }
    }

    // Phase 2 may subscribe to window's "della:languagechange" event.
    // detail.language and detail.previousLanguage are preference IDs, not rendered locales.
    function setLanguage(id) {
        const next = find(id);
        if (!next) return false;
        const previousLanguage = current.id;
        current = next;
        try {
            localStorage.setItem(storageKey, id);
            memoryOnly = false;
        } catch {
            memoryOnly = true;
        }
        update();
        close(true);
        if (previousLanguage !== id) window.dispatchEvent(new CustomEvent("della:languagechange", {
            detail: { language: id, previousLanguage }
        }));
        else if (window.dellaI18n && window.dellaI18n.getCurrentLanguage() !== id) {
            window.dellaI18n.refresh();
        }
        return true;
    }

    function mount(layout, anchor) {
        if (!anchor) return;
        const root = document.createElement("div");
        root.className = "della-language";
        root.innerHTML = `
            <button type="button" class="language-trigger" aria-expanded="false">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">
                    <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/>
                    <path d="M2.5 12h19M4.6 6.1Q12 9 19.4 6.1M4.6 17.9Q12 15 19.4 17.9"/>
                </svg>
                <span class="language-name"></span><span class="language-code"></span>
                <svg class="language-chevron" width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>
            </button>
            <div class="language-list" role="group" data-i18n-aria-label="nav.choose" aria-label="Choose a language" hidden></div>`;
        const trigger = root.querySelector("button");
        const list = root.querySelector(".language-list");
        list.id = "della-languages-" + layout;
        trigger.setAttribute("aria-controls", list.id);
        const options = languages.map(language => {
            const button = document.createElement("button");
            button.type = "button";
            button.value = language.id;
            const name = document.createElement("span");
            name.lang = language.id;
            name.textContent = language.name;
            const code = document.createElement("span");
            code.textContent = language.code;
            code.setAttribute("aria-hidden", "true");
            button.append(name, code);
            button.addEventListener("click", () => setLanguage(language.id));
            list.append(button);
            return button;
        });
        const peer = layout === "mobile" ? panel.querySelector("a:not(.active)") : anchor;
        const view = { layout, root, trigger, list, options, peer: peer || anchor,
            code: root.querySelector(".language-code"), name: root.querySelector(".language-name") };
        views.push(view);
        anchor.after(root);
        trigger.addEventListener("click", () => expanded === view ? close() : open(layout));
        root.addEventListener("keydown", event => {
            if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            if (expanded !== view) open(layout);
            const index = options.indexOf(event.target);
            const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 :
                index < 0 ? options.findIndex(button => button.value === current.id) :
                (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
            options[next].focus();
        });
        root.addEventListener("focusout", event => {
            if (expanded === view && event.relatedTarget && !root.contains(event.relatedTarget)) close();
        });
    }

    // Match each page's navigation typography and light or dark menu background.
    function matchNavigation() {
        for (const { layout, peer, root, trigger } of views) {
            const style = getComputedStyle(peer);
            root.style.color = style.color;
            root.style.fontFamily = style.fontFamily;
            if (layout === "desktop") root.style.fontSize = style.fontSize;
            const darkText = parseInt(style.color.split("(")[1], 10) < 120;
            trigger.style.setProperty("--language-accent", darkText ? "#526232" : "#b1c486");
        }
    }

    mount("desktop", navbar?.querySelector(".nav-actions .search-link"));
    mount("mobile", panel?.querySelector('a[href$="Contact.html" i]'));
    matchNavigation();
    restore();
    window.dellaLanguage = Object.freeze({
        getSupportedLanguages: () => languages,
        getLanguage: () => current.id,
        setLanguage, update, open, close
    });

    document.addEventListener("click", event => {
        if (expanded && !expanded.root.contains(event.target)) close();
    }, true);
    document.addEventListener("keydown", event => {
        if (expanded && event.key === "Escape") {
            event.preventDefault();
            close(true);
        }
    });
    const desktop = matchMedia("(min-width: 1101px)");
    desktop.addEventListener("change", () => {
        close();
        matchNavigation();
        if (desktop.matches && panel?.classList.contains("active")) hamburger?.click();
    });
    const observer = new MutationObserver(() => {
        if (navbar?.classList.contains("dropdown-active") || navbar?.classList.contains("nav-hidden") ||
            document.body.classList.contains("site-search-open") ||
            (expanded?.layout === "mobile" && !panel.classList.contains("active"))) close();
    });
    for (const node of [navbar, panel, document.body]) {
        if (node) observer.observe(node, { attributeFilter: ["class"] });
    }
    window.addEventListener("pagehide", () => close());
    window.addEventListener("pageshow", restore);
    window.addEventListener("storage", event => {
        if (event.key === storageKey || event.key === null) restore();
    });
})();
