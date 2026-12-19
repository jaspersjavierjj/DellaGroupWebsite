// Serve the project over HTTP. Run in an isolated test profile.
(async () => {
    const errors = new Set();
    let checks = 0;
    let context = "";
    const check = (ok, name) => {
        checks++;
        if (!ok) errors.add(context + " " + name);
    };
    const original = localStorage.getItem("della_language");
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    async function until(predicate) {
        for (let i = 0; i < 120; i++) {
            if (predicate()) return;
            await wait(50);
        }
        throw new Error("Timeout " + predicate);
    }
    try {
        const audit = await auditTranslations();
        for (const issue of audit.issues) errors.add(issue);
        const summary = document.createElement("p");
        summary.textContent = audit.stats.join(", ") + " · " + audit.inventory.length + " unmarked candidates";
        document.body.prepend(summary);
        const exportLink = document.createElement("a");
        exportLink.href = URL.createObjectURL(new Blob([JSON.stringify(audit.inventory, null, 2)], {type:"application/json"}));
        exportLink.download = "translation-review.json";
        exportLink.textContent = "Download unmarked English text for review";
        document.body.append(exportLink);
        const frame = document.createElement("iframe");
        frame.height = 800;
        document.body.append(frame);
        const load = async (page, options = "") => {
            const url = new URL(page, location.origin);
            const source = await (await fetch(url)).text();
            // Exercise real markup, local styles, scripts and JSON without external media.
            const html = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<link\b[^>]*>|<(?:img|source|video)\b[^>]*>/gi, tag => {
                if (/^<link/i.test(tag)) return /assets\/css\//.test(tag) ? tag : "";
                if (/^<script/i.test(tag)) return /\/(i18n|language|index|common|assistant|assistant-replies|search|website-search|website-knowledge)\.js/.test(tag) ? tag : "";
                return tag.replace(/\b(src|srcset|poster)=/gi, "data-$1=");
            });
            await new Promise(resolve => {
                frame.onload = resolve;
                frame.srcdoc = html.replace(/<head[^>]*>/i, head => head + '<base href="' + url + '">' +
                    '<script>window.errors=[];onerror=m=>errors.push(m);' + options + '<\/script>');
            });
            return frame.contentWindow;
        };
        const pages = publicPages.map(path => path.split("/").pop().split(".")[0]);
        for (const page of pages) {
            context = page;
            if (page === "index") localStorage.removeItem("della_language");
            const win = await load(page === "index" ? "/index.html" : "/pages/" + page + ".html");
            const doc = win.document;
            const get = s => doc.querySelector(s);
            const api = win.dellaI18n;
            check(!!api, "engine");
            await until(() => doc.documentElement.lang === (page === "index" ? "en" : "fil"));
            check(api.getCurrentLanguage() === (page === "index" ? "en" : "fil"), "persist");
            const en = await api.loadTranslations("en");
            for (const width of [320, 768, 1101, 1440]) {
                frame.width = width;
                const mobile = width <= 1100;
                const host = get((mobile ? ".mobile-menu-panel" : ".navbar") + " .della-language");
                if (mobile) get(".mobile-menu-btn").click();
                for (const id of ["en", "es", "de", "fil"]) {
                    context = [page, width, id].join("/");
                    host.querySelector(".language-trigger").click();
                    check(!host.querySelector(".language-list").hidden, "open");
                    host.querySelector('[value="' + id + '"]').click();
                    await until(() => doc.documentElement.lang === id);
                    const dict = await api.loadTranslations(id);
                    check(api.translate("missing.key", {}, "English") === "English", "fallback");
                    check(get(".search-link").textContent.includes(dict.nav.search), "search label");
                    check(get(".footer")?.textContent.includes(dict.footer.headquarters), "footer");
                    check(get("#della-help input")?.placeholder === dict.assistant.placeholder, "assistant");
                    check(doc.documentElement.scrollWidth <= win.innerWidth + 1, "overflow");
                    if (!mobile) {
                        const rect = s => get(s).getBoundingClientRect();
                        check(rect(".nav-menu").right <= rect(".nav-actions").left + 1, "overlap");
                        check(rect(".nav-actions").right <= win.innerWidth + 1, "bounds");
                    } else {
                        const menu = get(".mobile-menu-panel");
                        check(menu.scrollWidth <= menu.clientWidth + 1, "menu");
                    }
                    for (const node of doc.querySelectorAll("[data-i18n]")) {
                        const parts = [...node.childNodes].filter(n => n.nodeType === 3 && n.data.trim());
                        node.dataset.i18n.split(";").forEach((key, i) => {
                            if (!key || node.dataset.text) return;
                            const [g,k] = key.split(".");
                            const actual = parts[i]?.data.trim().replace(/\s+/g," ");
                            check(actual === dict[g]?.[k], key);
                        });
                    }
                }
                if (mobile) get(".mobile-menu-btn").click();
            }
            if (page === "index") {
                const german = await api.loadTranslations("de");
                const saved = german.nav.search;
                delete german.nav.search;
                api.setLanguage("de");
                await until(() => doc.documentElement.lang === "de");
                check(get(".search-link").textContent.includes("Search"), "missing entry");
                german.nav.search = saved;
                api.setLanguage("de"); api.setLanguage("es"); api.setLanguage("fil");
                await wait(100);
                check(api.getCurrentLanguage() === "fil", "rapid");
                const p = get("[data-text][data-i18n]");
                const card = p.closest(".unit-card,.sector");
                card.dispatchEvent(new win.MouseEvent("mouseenter"));
                await wait(150);
                card.dispatchEvent(new win.MouseEvent("mouseleave"));
                check(p.textContent.trim() === api.translate(p.dataset.i18n), "animation");
                get(".search-link").click();
                const input = get("#siteSearchInput");
                input.value = "RDSS";
                input.dispatchEvent(new win.Event("input"));
                await until(() => get(".site-search-result"));
                check(get(".site-search-status").textContent.includes("resulta"), "result");
                get(".site-search-close").click();
                get(".help-launch").click();
                get("#della-help input").value = "RDSS";
                get("#della-help form").requestSubmit();
                check(!get(".help-typing").hidden, "typing");
                await until(() => get(".help-confirm button"));
                check(get(".help-confirm button").textContent === "Oo", "yes");
                get(".help-confirm button").click();
                await until(() => get(".help-typing").hidden);
                check(get("[role=log]").lastElementChild.querySelector("a"), "continuation");
                check(en.nav.search === "Search", "English");
                for (const [id, vision, mission, water, price, yes, decline] of [
                    ["es","¿Cuál es su visión?","misión","purificación de agua","¿Cuánto cuesta?","Sí","No, gracias"],
                    ["de","Was ist Ihre Vision?","Mission","Wasseraufbereitung","Was kostet es?","Ja","Nein, danke"],
                    ["fil","Ano ang inyong bisyon?","misyon","paglilinis ng tubig","Magkano ito?","Opo","Hindi po"]
                ]) {
                    context = "Phase 3 " + id;
                    const history = get("[role=log]").lastElementChild;
                    const previous = history.textContent;
                    api.setLanguage(id);
                    await until(() => api.getCurrentLanguage() === id);
                    check(history.textContent === previous, "history");
                    const ask = async value => {
                        get("#della-help input").value = value;
                        get("#della-help form").requestSubmit();
                        await until(() => get(".help-typing").hidden);
                        const last = get("[role=log]").lastElementChild;
                        check(last.previousElementSibling.textContent === value, "user input");
                        check(last.lang === id, "reply language " + value);
                        return last;
                    };
                    const answer = await ask(vision);
                    check(answer.textContent.includes(api.translate("company.toBecomeATrustedSystemsIntegrator")), "official vision");
                    check(answer.textContent.toLowerCase().includes(mission.toLowerCase()), "vision prompt");
                    const statement = await ask(yes);
                    check(statement.textContent.includes(api.translate("company.dellaGroupDeliversIntegratedInfrastructureAnd")), "official mission");
                    check(statement.textContent.toLowerCase().includes(mission.toLowerCase()), "mission");
                    await ask(decline);
                    check(get(".help-options button")?.dataset.i18n === "assistant.products", "reset");
                    const rdss = await ask("RDSS");
                    check(rdss.textContent.includes("RDSS"), "product");
                    const quote = await ask(price);
                    check(quote.textContent.includes("RDSS") && quote.querySelector("a[href^='mailto:']"), "contextual pricing");
                    const unknown = await ask("zzqvx987z");
                    check(unknown.querySelector("a[href*='Contact.html']"), "fallback");
                    input.value = water;
                    input.dispatchEvent(new win.Event("input"));
                    check([...doc.querySelectorAll(".site-search-result")].some(a => /Aquapure|Dwps/i.test(a.href)), "localized search");
                    for (const row of win.dellaReplies) check(api.localize(row[3]) !== row[3], row[1]);
                    for (const text of Object.values(win.dellaInquiryAnswers)) check(api.localize(text) !== text, text);
                    for (const [, rows] of win.dellaQuestions) for (const [, question] of rows) {
                        const translated = api.localize(question);
                        check(translated !== question, question);
                    }
                }
                api.setLanguage("fil");
            }
            check(!win.errors.length, win.errors.join());
        }
        context = "fallback";
        const refreshed = await load(publicPages.at(-1));
        await until(() => refreshed.document.documentElement.lang === "fil");
        check(refreshed.dellaLanguage.getLanguage() === "fil", "reload");
        frame.setAttribute("sandbox", "allow-same-origin");
        const plain = await load("/index.html");
        check(!plain.dellaLanguage && plain.document.querySelector(".search-link").textContent.includes("Search"), "no JS");
        frame.removeAttribute("sandbox");
        localStorage.setItem("della_language","invalid");
        const test = await load("/index.html", "const realFetch=fetch;window.fetch=url=>String(url).endsWith('/de.json')?Promise.reject(Error('offline')):realFetch(url)");
        check(test.dellaLanguage.getLanguage() === "en", "invalid preference");
        test.dellaLanguage.setLanguage("es");
        await until(() => test.document.documentElement.lang === "es");
        test.dellaLanguage.setLanguage("de");
        await until(() => test.document.documentElement.lang === "en");
        check(test.document.querySelector(".search-link").textContent.includes("Search"), "offline");
        frame.remove();
    } catch (error) { errors.add(context + " " + error.stack); }
    finally {
        if (original === null) localStorage.removeItem("della_language");
        else localStorage.setItem("della_language", original);
        document.title = checks + " checks, " + errors.size + " failures";
        document.querySelector("#report").textContent = [...errors].join("\n") || "PASS";
    }
})();
