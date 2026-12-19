// Run on a local navigation fixture with language.js, index.js and search.js.
window.addEventListener("load", async () => {
    const failed = [];
    const check = (condition, label) => { if (!condition) failed.push(label); };
    const get = selector => document.querySelector(selector);
    const rect = element => element.getBoundingClientRect();
    try {
        const api = window.dellaLanguage;
        const mobile = innerWidth <= 1100;
        const menu = get(".mobile-menu-panel");
        const hamburger = get(".mobile-menu-btn");
        const desktop = get(".nav-actions .della-language");
        const inside = get(".mobile-menu-panel .della-language");
        const host = mobile ? inside : desktop;
        const trigger = host.querySelector("button");
        const list = host.querySelector(".language-list");
        const search = get(".search-link");
        const company = get(".company-item");
        const isOpen = () => !list.hidden && trigger.getAttribute("aria-expanded") === "true";
        const keyboard = (el, key) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles:true }));
        check(desktop.previousElementSibling === search && desktop.nextElementSibling === company, "order");
        check(inside.previousElementSibling.textContent.trim().toLowerCase() === "contact us", "contact");
        check(!!desktop.offsetWidth !== mobile && !!hamburger.offsetWidth === mobile, "breakpoint");
        check(api.getSupportedLanguages().length === 4 && !api.setLanguage("xx"), "config");
        check(document.documentElement.lang === "en", "English");
        const changes = [];
        window.addEventListener("della:languagechange", e => changes.push(e.detail.language));
        api.setLanguage("en");
        changes.length = 0;
        if (mobile) {
            check(!rect(desktop).width && !menu.classList.contains("active"), "header");
            hamburger.click();
            await Promise.resolve();
            check(menu.classList.contains("active") && document.body.style.position === "fixed", "lock");
            // Measure the open panel after the slide-in, including when motion is disabled.
            await Promise.all(menu.getAnimations().filter(a => a.transitionProperty === "transform")
                .map(a => a.finished));
            get(".mobile-company").open = true;
        } else {
            check(!inside.offsetWidth, "mobile hidden");
            get(".nav-menu .nav-item").dispatchEvent(new MouseEvent("mouseenter"));
            check(!!get(".dropdown-open"), "product dropdown");
        }
        for (const id of ["es","de","en","fil"]) {
            trigger.click();
            check(isOpen() && !get(".dropdown-open"), "open");
            check(rect(list).left >= -1 && rect(list).right <= innerWidth+1, "list bounds");
            if (mobile) {
                menu.scrollTop = menu.scrollHeight;
                check(rect(list).bottom <= innerHeight+1 && menu.scrollWidth <= menu.clientWidth+1, "scroll");
                check(rect(list.querySelector("button")).height >= 44, "touch");
            } else {
                check(rect(list).top >= rect(trigger).bottom-1, "anchoring");
            }
            list.querySelector('[value="' + id + '"]').click();
            check(!isOpen() && list.hidden && api.getLanguage() === id, "selection");
            for (const view of [desktop,inside]) {
                check(view.querySelector(".language-code").textContent === id.toUpperCase(), "code");
                const selected = view.querySelectorAll('[aria-pressed="true"]');
                check(selected.length === 1 && selected[0].value === id, "selection indicator");
            }
        }
        check(changes.join() === "es,de,en,fil", "events");
        trigger.click();
        keyboard(trigger,"ArrowDown");
        check(document.activeElement.value === "fil", "keyboard selection");
        keyboard(document.activeElement,"Escape");
        check(!isOpen() && document.activeElement === trigger, "escape");
        trigger.click();
        trigger.click();
        check(!isOpen(), "toggle");
        trigger.click();
        document.body.click();
        check(!isOpen(), "outside");
        if (mobile) {
            trigger.click();
            hamburger.click();
            await Promise.resolve();
            check(!isOpen() && !document.body.style.position, "unlock");
        } else {
            const parts = [get(".nav-logo img"),...document.querySelectorAll(".nav-menu > .nav-item > a"),search,trigger,company].map(rect);
            check(parts.every((b,i)=>b.right<=innerWidth+1 && (!i || b.left>=parts[i-1].right-1)), "header spacing");
            trigger.click();
            company.dispatchEvent(new MouseEvent("mouseenter"));
            await Promise.resolve();
            check(company.classList.contains("dropdown-open") && !isOpen(), "company");
            trigger.click();
            search.click();
            await Promise.resolve();
            check(!isOpen() && document.body.classList.contains("site-search-open"), "search");
            trigger.click();
            check(isOpen() && !document.body.classList.contains("site-search-open"), "search dismissal");
            trigger.click();
        }
        check(document.documentElement.lang === "en", "unchanged language");
        check(document.documentElement.scrollWidth <= innerWidth + 1, "page overflow");
        check(!window.languageTestErrors?.length, "uncaught error");
    } catch (err) { failed.push(err.message); }
    document.title = JSON.stringify([...new Set(failed)]);
});
