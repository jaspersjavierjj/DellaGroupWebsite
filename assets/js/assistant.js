(() => {
    if (document.getElementById("della-help")) return;
    const siteRoot = new URL("../../", document.currentScript.src);
    const root = document.createElement("aside");
    root.id = "della-help";
    root.hidden = true;
    root.setAttribute("aria-label", "DELLA Assistant");
    root.dataset.i18nAriaLabel = "assistant.label";
    root.innerHTML = `
        <button type="button" class="help-launch" aria-expanded="false" aria-controls="help-panel">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
                <path d="M2 4h16l4 4v9H11l-6 5v-5H2Z"/>
                <path d="m7 13 2-5m2 5 2-5m2 5 2-5"/>
            </svg>
            <span class="help-label">Ask DELLA</span>
        </button>
        <section id="help-panel" aria-labelledby="help-title" hidden>
            <header>
                <div>
                    <h2 id="help-title">Ask DELLA</h2>
                    <small data-i18n="assistant.type">Automated FAQ</small>
                </div>
                <button type="button" class="help-close" aria-label="Minimize chat">−</button>
            </header>
            <div class="help-scroll" tabindex="0" aria-label="Conversation">
                <div role="log" aria-label="Messages">
                    <p data-i18n="assistant.welcome">Welcome to DELLA Group. How can we help you today?</p>
                </div>
                <p class="help-typing" role="status" aria-label="Preparing response" hidden>
                    <span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
                </p>
                <div class="help-options"></div>
            </div>
            <form>
                <input type="text" maxlength="1200" autocomplete="off" required pattern=".*\\S.*" title="Enter a question or product name" enterkeyhint="send" aria-label="Ask a question" placeholder="Type a question…">
                <button type="submit" aria-label="Send question">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>
                </button>
            </form>
        </section>
    `;
    for (const [selector, key] of Object.entries({
        ".help-close": "minimize", ".help-scroll": "log", "[role=log]": "messages",
        ".help-typing": "typing", "input": "ask", "[type=submit]": "send"
    })) root.querySelector(selector).dataset.i18nAriaLabel = "assistant." + key;
    Object.assign(root.querySelector("input").dataset, {
        i18nTitle: "assistant.prompt", i18nPlaceholder: "assistant.placeholder"
    });
    document.body.append(root);
    window.dellaI18n?.applyTranslations(root);
    const panel = root.querySelector("#help-panel");
    const launch = root.querySelector(".help-launch");
    const close = panel.querySelector(".help-close");
    const log = panel.querySelector('[role="log"]');
    const scroll = panel.querySelector(".help-scroll");
    const options = panel.querySelector(".help-options");
    const form = panel.querySelector("form");
    const input = form.querySelector("input");
    const send = form.querySelector("button");
    const typing = panel.querySelector(".help-typing");
    const resetCommand = /^(all topics|new (chat|conversation)|start over|reset|restart|menu)$/;
    let responseTimer = null;
    let unreadReply = null;

    // Only predefined destinations can become links. Typed questions stay on this page.
    const contact = ["Contact Us", "Contact"];
    const email = address => [address, "mailto:" + address];
    const topics = {
        europe: ["Europe", /\b(europe|european|thomas|walch)\b/,
            "Thomas Walch handles international business development in Europe.",
            [email("thomas@della-group.com"), contact]],
        india: ["India", /\b(india|indian|saira|budhrani)\b/,
            "Saira Budhrani handles international business development in India.",
            [email("Sairabudhrani@della-group.com"), contact]],
        location: ["Where is your office?", /\b(address|office|located|location|headquarters|where are you)\b/,
            "Our Contact Us page lists the 1st Floor of Vista Mall, Santa Rosa-Tagaytay Road, Don Jose, City of Santa Rosa, Laguna 4026, Philippines. Please confirm the venue before visiting.", [contact]],
        philippines: ["Philippines", /\b(philippines|filipino|founder|founded|jose|romero)\b/,
            "Jose Luis Romero Salguero is the founder of DELLA Group and the contact for the Philippines.",
            [email("mrk@della-group.com"), contact]],
        quote: ["Request a quotation", /\b(quotations?|quotes?|pricing|prices?|costs?|how much|buy|order|purchase|rfq)\b/,
            "Email our team with the product or service, quantity, delivery location and preferred date. They can confirm pricing and availability.",
            [["Email a quotation request", "mailto:mrk@della-group.com?subject=Quotation%20request"], contact]],
        contact: ["Contact our team", /\b(contact|call|phone|email|reach|representatives?|talk|human|support|agent|speak)\b/,
            "Call or email our team, or choose a region for a direct contact.",
            [["+63 926 035 5668", "tel:+639260355668"], email("mrk@della-group.com"), contact],
            ["philippines", "europe", "india", "location"]],
        engagement: ["Strategic engagement", /\b(engagements?|partnerships?|partners?|collaborate)\b/,
            "Explore DELLA Group’s strategic engagements or contact the team to discuss a partnership.",
            [["Strategic Engagement", "Engagement"], contact]],
        projects: ["Future projects", /\b(projects?|future)\b/,
            "See what DELLA Group is planning next.", [["Future Projects", "FutureProjects"]]],
        clients: ["Who works with DELLA?", /\b(trusted|clients?|customers?)\b/,
            "See the organizations featured on our Trusted By page.", [["Trusted By", "TrustedBy"]]],
        solutions: ["DELLA Solutions", /\b(della ?group|della) solutions?\b/,
            "DELLA Solutions covers industrial equipment, healthcare supplies and infrastructure projects. Which division would you like to explore?", [], ["industrial", "healthcare", "infrastructure"]],
        industrial: ["Industrial", /\b(industrial|construction|drilling|tools?|machinery)\b/,
            "Explore construction equipment, site solutions, drilling tools and machinery.", [["Industrial", "Industrial"]]],
        healthcare: ["Healthcare", /\b(healthcare|health care|medical|patient|hospital|diagnostic)\b/,
            "Explore medical training, patient mobility, diagnostic tools and safety equipment.", [["Healthcare", "Healthcare"]]],
        infrastructure: ["Infrastructure", /\b(infrastructure|mobility|road|traffic|deployment)\b/,
            "Explore smart mobility, road safety and field deployment services.", [["Infrastructure", "Infrastructure"]]],
        parking: ["Parking", /\bparking\b/, "Visit our parking solutions page for an overview.", [["Parking", "Parking"]]],
        water: ["Water treatment", /^(water|need water|water solutions|aquapure)$/, "Explore water treatment solutions from Aquapure.", [["Aquapure", "Aquapure"]], ["Aquapure", "storage", "Healthcare#water-sanitation-system"]],
        defense: ["DELLA Defense", /\b(defen[cs]e|military|tiers?)\b/,
            "Visit the DELLA Defense overview or contact our team for business inquiries.", [["DELLA Defense", "Defense"], contact]],
        products: ["Explore our products", /\b(products?|services?|divisions?|sectors?|solutions?|catalogue|catalog|offer|what do you do)\b/,
            "Which business division would you like to explore?", [], ["industrial", "healthcare", "infrastructure", "defense"]],
        about: ["About DELLA Group", /\b(about|company|who are you|what is della|who is della|della group)\b/,
            "DELLAGROUP Corporation provides industrial, healthcare and infrastructure solutions for public and private organizations. Della Defense Corporation is a separate entity with its own defense range.",
            [["About DELLA Group", "About"]], ["engagement", "projects", "clients"]],
        home: ["All topics", /^(hi|hello|hey|help|start|menu|all topics)\b/,
            "Choose a topic or type a question about DELLA Group."],
        unknown: ["", null, "Thank you for your interest in DELLAGROUP Corporation. For further inquiries, specific requirements, or additional clarifications, please visit our Contact Us page. Our team will be happy to assist you and provide accurate, relevant, and up-to-date information.", [contact]]
    };
    const starters = ["products", "about", "quote", "contact", "faq"];

    const localized = text => window.dellaI18n?.localize(text) || text;
    window.addEventListener("della:translationsready", () => {
        for (const button of options.querySelectorAll("[data-option-source]")) {
            button.textContent = localized(button.dataset.optionSource);
        }
    });

    function showOptions(keys, confirmation = false) {
        options.replaceChildren();
        options.classList.toggle("help-confirm", confirmation);
        for (const key of keys) {
            if (!confirmation && !Object.hasOwn(topics, key)) continue;
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = confirmation ? key : topics[key][0];
            if (confirmation || starters.includes(key) || key === "home") {
                button.dataset.i18n = "assistant." + key.toLowerCase();
                window.dellaI18n?.applyTranslations(button);
            } else {
                button.dataset.optionSource = topics[key][0];
                button.textContent = localized(topics[key][0]);
            }
            button.addEventListener("click", event => {
                if (responseTimer !== null || !button.isConnected || event.detail > 1) return;
                respond(button.textContent, confirmation ? null : key, confirmation ? key : null);
            });
            options.append(button);
        }
    }

    function normalize(value) {
        return value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()
            .replace(/^(?:please )?tell me about (?:the )?/, "")
            .replace(/\br f q\b/g, "rfq").replace(/\bdella group\b/g, "dellagroup");
    }

    const pages = new Map();
    const entries = [];
    for (const [parent, name, page, summary, aliases] of window.dellaReplies) {
        const id = parent === page.toLowerCase() ? parent : page;
        const children = [];
        const title = page.includes("#") ? "View " + name : "Visit " + name;
        const topic = [name, topics[id]?.[1], summary, [[title, page]], children];
        topics[id] = topic;
        pages.set("/pages/" + page.replace(/#|$/, ".html$&"), id);
        if (page === "SupportEquipment#poseidon-diving") pages.set("/pages/Poseidon.html", id);
        if (parent !== id) topics[parent][4].push(id);
        entries.push({ id, name, terms: [name, ...aliases].map(normalize) });
    }
    for (const { id, name } of entries) {
        const topic = topics[id];
        topic[5] = topic[4].length ? "Which option would you like to explore?"
            : "Would you like to visit the " + name + (id.includes("#") ? " section?" : " product page?");
    }

    // The existing five-column product catalog remains the source of product copy.
    const products = new Set(entries.map(entry => entry.id));
    const questions = new Map();
    const exactProducts = new Map();
    const phrases = [];
    const groups = [];
    const categoryById = new Map();
    const questionButtons = new Map();
    const related = {
        storage: ["Healthcare#water-sanitation-system"], temporary: ["Infrastructure#field-deployment", "Rdss"],
        facilities: ["Tier1", "Tier2"], entity: ["about", "defense"],
        catalog: ["industrial", "healthcare", "infrastructure", "defense"],
        sectors: ["products"], fda: ["healthcare"], procurement: ["official", "compliance"]
    };
    const noise = new Set(("a an the i we you your our my me can could do does how is are it for of to and or " +
        "what which where when that there with have get need want would like about please tell provide offer supply " +
        "products product equipment solutions solution services service request dellagroup corporation").split(" "));
    function stem(word) {
        if (word.endsWith("ies") && word.length > 5) return word.slice(0, -3) + "y";
        return word.length > 4 && /[^su]s$/.test(word) ? word.slice(0, -1) : word;
    }
    function tokens(words) {
        return [...new Set(words.split(" ").filter(w => w && !noise.has(w)).map(stem))];
    }
    function indexPhrase(id, phrase, question = false) {
        const term = normalize(phrase);
        if (term) phrases.push({ id, term, parts: tokens(term), question });
    }
    for (const { id, name, terms } of entries) {
        exactProducts.set(normalize(name), id);
        for (const term of terms) indexPhrase(id, term);
    }
    for (const [category, rows] of window.dellaQuestions || []) {
        const group = "category-" + groups.length;
        groups.push(group);
        const buttons = [];
        topics[group] = [category, null, "Which question would you like to ask?", [], buttons];
        for (const [id, question, aliases] of rows) {
            if (!categoryById.has(id)) categoryById.set(id, category);
            if (!topics[id]) {
                const text = window.dellaInquiryAnswers[id];
                topics[id] = [question, null, text, [contact], related[id] || [],
                    related[id] ? "Which related topic would you like to explore?" : "Would you like to contact our team?"];
            }
            // Keep each question browsable even where several share one answer.
            const button = group + "-" + buttons.length;
            questionButtons.set(button, id);
            topics[button] = [question, null, ...topics[id].slice(2)];
            buttons.push(button);
            questions.set(normalize(question), id);
            indexPhrase(id, question, true);
            for (const alias of aliases) indexPhrase(id, alias);
        }
    }
    // Preserve exact product and alias matches when a category has the same title.
    for (const group of groups) {
        const name = normalize(topics[group][0]);
        if (!phrases.some(entry => entry.term === name)) questions.set(name, group);
    }
    topics.faq = ["Browse FAQs", /^(faq|faqs|browse faqs|frequently asked questions)$/, "Which category would you like to explore?", [], groups];

    // The homepage loads search.js after this script. Index its titles on first use.
    let indexed = false;
    function indexSearch() {
        if (indexed || !window.dellaSearchIndex) return;
        for (const item of window.dellaSearchIndex) {
            const id = pages.get(item.url);
            if (!id) continue;
            for (const label of [item.title, item.code].filter(Boolean)) {
                exactProducts.set(normalize(label), id);
                indexPhrase(id, label);
            }
        }
        indexed = true;
    }

    // At most one insertion, deletion, substitution or adjacent transposition.
    function similar(a, b) {
        if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
        if (Math.min(a.length, b.length) <= 6 && a.slice(0, 3) !== b.slice(0, 3) &&
            [...a].sort().join("") !== [...b].sort().join("")) return false;
        if (a.length > b.length) return similar(b, a);
        let i = 0;
        while (i < a.length && a[i] === b[i]) i++;
        if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
        return a.slice(i + 1) === b.slice(i + 1) ||
            (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    }

    function rank(words) {
        const query = " " + words + " ";
        const terms = tokens(words);
        const scores = new Map();
        for (const { id, term, parts, question } of phrases) {
            let score = 0;
            const size = Math.min(parts.length, 6);
            if (!question && words === term) score = 1000;
            else if (query.includes(" " + term + " ")) score = 600 + size * 35 + Math.min(term.length, 30);
            else if (size) {
                const hits = parts.filter(part => terms.includes(part)).length;
                if (hits === parts.length && (hits > 1 || !question && !term.includes(" "))) score = 420 + size * 20;
                else if (hits >= 2 && hits / parts.length >= 0.7) score = 320 + size;
                else if (!question && hits === parts.length - 1 && (size > 1 ||
                    !term.includes(" ") && (terms.length === 1 || parts[0].length >= 6)) &&
                    parts.every(part => terms.includes(part) || terms.some(t => similar(part, t)))) score = 180 + size;
            }
            // Generic verbs should not obscure a specific return, claim or tracking request.
            if (id === "order" && term === "order" && words !== term) score *= 0.7;
            if (score) scores.set(id, Math.max(score, scores.get(id) || 0));
        }
        return [...scores].sort((a, b) => b[1] - a[1]);
    }

    function choose(ranked) {
        const options = ranked.filter(([, score]) => ranked[0][1] - score <= 6).slice(0, 4);
        if (options.length > 1) return ["", null, "Which of these topics did you mean?", [], options.map(([id]) => id)];
        return topics[ranked[0][0]];
    }

    const websiteLookup = window.createDellaLookup?.({ normalize, similar, topics, pages, contact });
    function resolve(words) {
        if (!words) return topics.unknown;
        indexSearch();
        const exact = questions.get(words) || exactProducts.get(words);
        if (exact) {
            if (state.product && ["warranty", "install", "spec", "standards"].includes(exact)) {
                const published = websiteLookup?.(words, [], state.product);
                if (published) return published;
            }
            return topics[exact];
        }
        if (topics.faq[1].test(words)) return topics.faq;
        if (/^(dellagroup|della) solutions?$/.test(words)) return topics.solutions;
        const ranked = rank(words);
        if (ranked[0]?.[1] === 1000 && products.has(ranked[0][0])) return choose(ranked);
        const published = websiteLookup?.(words, ranked, state.product);
        if (published) return published;
        if (ranked[0]?.[1] === 1000) return choose(ranked);
        const catalog = ranked.filter(([id]) => products.has(id));
        const intents = ranked.filter(([id]) => !products.has(id));
        if (catalog.length && intents.length && words.includes(" or ") &&
            Math.abs(catalog[0][1] - intents[0][1]) <= 6) return choose(ranked);
        // A commercial question about a model needs both the policy reply and the model link.
        if (intents.length && catalog.length && intents[0][1] < 1000) {
            const [id, confidence] = intents[0];
            const [item, relevance] = catalog[0];
            if ((id === "about" || id === "products" || id === "entity" && !words.includes("corporation") ||
                id === "maintenance" && words.includes("road maintenance")) ||
                (confidence < 300 && relevance >= 600 && !/warr|quot|pric/.test(words))) return choose(catalog);
            if (intents.length > 1 && confidence - intents[1][1] <= 6) return choose(intents);
            if (relevance >= 420 && (contextual.has(id) ||
                (!topics[item][4].length && Object.hasOwn(window.dellaInquiryAnswers, id)))) {
                return { id, product: item };
            }
        }
        if (intents.length) return choose(intents);
        if (catalog.length) return choose(catalog);
        return fallback(words);
    }

    // Keep only normalized static catalog data, never the user's messages.
    const fallbackTerms = new WeakMap();
    function matchesKeyword(item, words) {
        if (!fallbackTerms.has(item)) fallbackTerms.set(item, new Set(item.keywords.map(normalize)));
        return fallbackTerms.get(item).has(words);
    }

    function fallback(words) {
        const ids = new Set();
        for (const item of window.dellaSearchIndex || []) {
            const id = pages.get(item.url);
            if (id && matchesKeyword(item, words)) ids.add(id);
            if (!id && !item.code && item.url.startsWith("/pages/") && normalize(item.title) === words)
                return [item.title, null, item.description, [["Visit " + item.title, item.url.slice(1)]], [], "Would you like to open this page?"];
        }
        if (ids.size) return choose([...ids].map(id => [id, 1]));
        const key = Object.keys(topics).find(id => topics[id][1]?.test(words));
        if (key && !["about", "products", "clients", "projects", "home"].includes(key)) return topics[key];
        if (/^(hi|hello|hello there|hey|help|(?:hello )?(?:i )?need help|start|menu|all topics)$/.test(words)) return topics.home;
        if (/^(about|about us|your company|company|della|dellagroup|who are you|what is della|who is della)$/.test(words)) return topics.about;
        if (/^(products?|services?|divisions?|sectors?|solutions?|what do you do)$/.test(words)) return topics.products;
        if (/^(future )?projects?$/.test(words)) return topics.projects;
        if (/^(trusted by|clients?|customers?|who works with della)$/.test(words)) return topics.clients;
        return topics.unknown;
    }

    // Only the current page owns this state. A pending action is consumed once.
    const state = { topic: null, product: null, pending: null };
    const topicIds = new Map(Object.entries(topics).map(([id, topic]) => [topic, id]));
    const yes = /^(yes|y|yeah|yep|sure|of course|okay|ok|yes please|certainly|go ahead|please do|proceed)$/;
    const no = /^(no|n|nope|no thanks|no thank you|not now|not interested|maybe later|no need)$/;
    const declines = ["No problem. How else may I assist you today?", "Of course. Feel free to ask about another product or service."];
    let declineIndex = 0;
    const contextual = new Set(("quote stock spec custom origin sample demo standards install parts fda calibration training " +
        "priceList vat bulk minimum quoteTime valid revise charges rfqs order payment deposit terms credit " +
        "coverage delivery freight forwarder pickup international warranty claim support maintenance manual onsite returns defect").split(" "));
    const contactBranches = {
        "Pricing and Quotations": ["Would you like to contact our sales team?", "Share your requirements with sales to confirm pricing and quotation terms.", "Contact Our Sales Team"],
        "Delivery and Logistics": ["Would you like to confirm delivery arrangements with our team?", "Include your destination and requested delivery date when you contact the team.", "Discuss Delivery"],
        "Warranty and After-Sales Support": ["Would you like to request technical assistance?", "Contact support with the model and your purchase reference so the team can review your request.", "Request Technical Assistance"],
        "Government and Corporate Procurement": ["Would you like to discuss your procurement requirements with our team?", "Share the procurement reference, scope and deadline with our team.", "Discuss Procurement"],
        "Business Partnerships and Distributorship": ["Would you like to contact our team about a partnership?", "Introduce your organization and outline the proposed collaboration.", "Discuss a Partnership"]
    };
    const specificBranches = {
        stock: ["Would you like to contact sales to confirm availability?", "Ask sales to check the quantity you need and your preferred delivery date.", "Contact Our Sales Team"],
        warranty: ["Would you like to contact our team for warranty clarification?", "Ask for written warranty terms for your model and purchase date.", "Contact Support"],
        order: ["Would you like to contact sales about your order?", "Contact sales with the quantity and delivery destination to confirm ordering arrangements.", "Contact Our Sales Team"]
    };

    function destinationFor(target) {
        if (typeof target !== "string" || !target.trim()) return null;
        const [page, fragment] = target.split("#");
        const path = target.includes(":") || target.startsWith("pages/") || page === "index.html" ? target
            : "pages/" + page + ".html" + (fragment ? "#" + fragment : "");
        try {
            const url = new URL(path, siteRoot);
            if (url.protocol === "mailto:") {
                return /^(thomas|sairabudhrani|mrk)@della-group\.com$/i.test(url.pathname) &&
                    (!url.search || url.search === "?subject=Quotation%20request") && !url.hash ? url.href : null;
            }
            if (url.protocol === "tel:") return url.href === "tel:+639260355668" ? url.href : null;
            return url.href.startsWith(siteRoot.href + "pages/") ||
                url.href.split("#")[0] === siteRoot.href + "index.html"
                ? url.href : null;
        } catch {
            return null;
        }
    }

    function continuation(id, topic) {
        const [, , , links = [], next = [], follow] = topic;
        if (next.length) return null;
        if (id === "about-vision") return { question: "Would you like to learn about our Mission?", action: "mission" };
        if (id === "about-mission") return { question: "Would you like to learn more about our company?", action: "about" };
        if (id === "Rdss" || id === "rdss-rapid-deployment-shelter-system") return { question: "Would you like to know how to request a quotation for RDSS?", action: "quote" };
        if ((products.has(id) || id === "page") && destinationFor(links[0]?.[1]) && follow) {
            return { question: follow, action: "page", name: topic[0], target: links[0][1] };
        }
        if (id === "location") return { question: "Would you like to know how to contact our team?", action: "contact" };
        if (id !== "quote" && !Object.hasOwn(window.dellaInquiryAnswers || {}, id)) return null;
        const branch = specificBranches[id] || contactBranches[categoryById.get(id)] ||
            [follow, "Use the contact details below to discuss your inquiry with our team.", "Contact Us"];
        if (branch.length !== 3 || !branch.every(value => typeof value === "string" && value.trim())) return null;
        const [question, message, label] = branch;
        return { question, action: "referral", message, label };
    }

    function reset(question, text) {
        state.topic = state.product = state.pending = null;
        answer(question, ["", null, text], true);
    }

    function confirm(question, pending) {
        state.pending = null;
        if (pending.action === "mission") return present(question, resolve("mission"));
        if (pending.action === "about") return present(question, topics.about);
        const product = state.product && topics[state.product];
        if (pending.action === "quote" && state.product === "Rdss") {
            state.topic = "quote";
            state.pending = continuation("quote", topics.quote);
            return answer(question, ["", null, "To request a quotation for the Rapid Deployment Shelter System (RDSS), provide the quantity, configuration, delivery location and preferred delivery date.", topics.quote[3]]);
        }
        if (pending.action === "contact") return present(question, topics.contact);
        if (pending.action === "page" && destinationFor(pending.target)) {
            state.topic = "page";
            return answer(question, ["", null, "You can explore " + pending.name + " using the link below.",
                [["View " + pending.name, pending.target]]], true);
        }
        if (pending.action === "referral" && pending.message) {
            state.topic = "contact";
            return answer(question, ["", null, (product ? product[0] + " — " : "") + pending.message,
                [[pending.label, contact[1]]]], true);
        }
        reset(question, "What else would you like to know?");
    }

    function present(question, result) {
        const combined = !Array.isArray(result);
        const id = combined ? result.id : topicIds.get(result) || (result[4]?.length ? "selection" : "page");
        let topic = combined ? result.topic || topics[id] : result;
        const previous = state.product;
        const product = combined ? result.product : products.has(id) ? id : contextual.has(id) ? previous : null;
        if (!result.topic && product && product !== id && products.has(product)) {
            const item = topics[product];
            topic = [...topic];
            topic[2] = item[0] + " — " + topic[2];
            topic[3] = [...(topic[3] || []), item[3][0]];
        }
        const pending = continuation(id, topic);
        const repeated = pending && state.topic === id && previous === product && state.pending?.question === pending.question;
        state.topic = id;
        state.product = product;
        state.pending = repeated ? null : pending;
        answer(question, topic, repeated);
    }

    function respond(question, key, choice) {
        const canonical = window.dellaI18n?.canonicalQuery(question) || question;
        const words = normalize(canonical);
        const confirmation = (choice || canonical).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        if (key === "home" || resetCommand.test(words))
            return reset(question, topics.home[2]);
        if (!key && (yes.test(confirmation) || no.test(confirmation))) {
            if (!state.pending) return reset(question, "What topic or product would you like to ask about?");
            if (no.test(confirmation)) return reset(question, declines[declineIndex++ % declines.length]);
            return confirm(question, state.pending);
        }
        if (state.pending && /^(maybe|not sure|unsure|perhaps|hmm|i don t know)$/.test(words))
            return answer(question, ["", null, "You can choose Yes or No, or ask a different question."]);
        if (key) return present(question, topics[questionButtons.get(key) || key]);
        if (state.product && /^(where can i find (it|this|this product)|show me (it|the page)|product page)$/.test(words))
            return confirm(question, { action: "page", name: topics[state.product][0], target: topics[state.product][3][0][1] });
        if (state.product && /^(can you send |show me |send me )?(more )?(details|information)( about it)?$/.test(words))
            return present(question, topics.spec);
        present(question, resolve(words));
    }

    function revealReply() {
        if (!unreadReply || panel.hidden) return;
        scroll.scrollTop += unreadReply.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 14;
        unreadReply = null;
    }

    // One timer for the whole conversation, independent of panel visibility.
    function prepareResponse(render) {
        options.replaceChildren();
        send.disabled = true;
        typing.hidden = false;
        scroll.scrollTop = scroll.scrollHeight;
        const delay = Math.ceil(1500 + Math.random() * 1500);
        responseTimer = window.setTimeout(() => {
            responseTimer = null;
            typing.hidden = true;
            try {
                render();
            } finally {
                send.disabled = false;
            }
        }, delay);
    }

    function answer(question, topic, terminal = false) {
        const prompt = document.createElement("p");
        prompt.className = "help-question";
        prompt.lang = window.dellaI18n?.getCurrentLanguage() || "en";
        prompt.textContent = question;
        log.append(prompt);
        if (document.activeElement !== input) scroll.focus({ preventScroll: true });
        prepareResponse(() => renderAnswer(topic, terminal));
    }

    function renderAnswer(topic, terminal) {
        const [, , text, links = [], next = [], followUp] = topic;
        const reply = document.createElement("p");
        reply.lang = window.dellaI18n?.getCurrentLanguage() || "en";
        reply.textContent = localized(text);
        if (reply.textContent === text) reply.lang = "en";
        for (const [label, target] of links) {
            const link = document.createElement("a");
            link.textContent = localized(label);
            link.lang = window.dellaI18n?.getCurrentLanguage() || "en";
            const destination = destinationFor(target);
            if (!destination) continue;
            link.href = destination;
            reply.append(link);
        }
        if (!terminal && !text.endsWith("?")) {
            const closing = document.createElement("span");
            closing.className = "help-follow-up";
            closing.lang = window.dellaI18n?.getCurrentLanguage() || "en";
            closing.textContent = localized(state.pending?.question || (next.length ? followUp || "Which option would you like to explore?" :
                "What else would you like to know?"));
            reply.append(closing);
        }
        log.append(reply);
        if (state.pending) showOptions(["Yes", "No"], true);
        else showOptions(next.length ? [...next, "home"] : starters);
        unreadReply = reply;
        revealReply();
    }

    // A disabled submit button suppresses native Enter. Allow an explicit reset only.
    input.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.isComposing || responseTimer === null) return;
        event.preventDefault();
        if (input.value.length <= 1200 && resetCommand.test(normalize(input.value))) form.requestSubmit();
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (input.value.length > 1200) return;
        const question = input.value.trim();
        if (!question) return;
        if (responseTimer !== null) {
            if (!resetCommand.test(normalize(question))) return;
            window.clearTimeout(responseTimer);
            responseTimer = null;
        }
        input.value = "";
        respond(question);
    });

    function setOpen(open) {
        if (open) root.classList.add("help-visited");
        launch.hidden = open;
        panel.hidden = !open;
        launch.setAttribute("aria-expanded", String(open));
        (open ? close : launch).focus({ preventScroll: true });
        if (open) {
            if (responseTimer !== null) scroll.scrollTop = scroll.scrollHeight;
            else revealReply();
        }
    }

    launch.addEventListener("click", () => setOpen(true));
    close.addEventListener("click", () => setOpen(false));
    root.addEventListener("keydown", event => {
        if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
    showOptions(starters);
    function syncLauncher() {
        launch.classList.toggle("is-compact", window.scrollY > 0);
    }

    window.addEventListener("scroll", syncLauncher, { passive: true });
    window.addEventListener("pageshow", syncLauncher);
    syncLauncher();
    root.hidden = false;
})();
