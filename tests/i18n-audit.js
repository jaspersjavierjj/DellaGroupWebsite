// Development only. Keep this list in sync with public pages as they are published.
const publicPages = [
    "/index.html",
    "/pages/About.html",
    "/pages/alt.html",
    "/pages/Aquapure.html",
    "/pages/Argus.html",
    "/pages/Atlas.html",
    "/pages/Big_One.html",
    "/pages/Contact.html",
    "/pages/Defense.html",
    "/pages/Dfhs.html",
    "/pages/Dfsu.html",
    "/pages/Dwps.html",
    "/pages/EHRT.html",
    "/pages/Engagement.html",
    "/pages/F10.html",
    "/pages/F20.html",
    "/pages/F40.html",
    "/pages/F5.html",
    "/pages/F8.html",
    "/pages/FES.html",
    "/pages/Fortis.html",
    "/pages/FutureProjects.html",
    "/pages/Geo.html",
    "/pages/GunFlash.html",
    "/pages/Healthcare.html",
    "/pages/Ifss.html",
    "/pages/Ifus.html",
    "/pages/Industrial.html",
    "/pages/Infrastructure.html",
    "/pages/Meterx.html",
    "/pages/Mpps.html",
    "/pages/Ofrs.html",
    "/pages/Orion.html",
    "/pages/Parking.html",
    "/pages/Piac.html",
    "/pages/Poseidon.html",
    "/pages/Rdss.html",
    "/pages/Sentinel.html",
    "/pages/SupportEquipment.html",
    "/pages/TFAK.html",
    "/pages/Tier1.html",
    "/pages/Tier2.html",
    "/pages/Tier3.html",
    "/pages/TrustedBy.html",
    "/pages/Tsps.html",
    "/pages/Tuglv.html",
    "/pages/WARCOM.html"
];

async function auditTranslations() {
    const issues = new Set(), used = new Set(), pending = new Map();
    const read = async path => {
        const response = await fetch(path, { cache: "no-store" });
        if (!response.ok) throw Error("Unavailable " + path);
        return response.text();
    };
    const source = await read("/assets/js/language.js");
    const languages = [...source.matchAll(/\bid:\s*"([a-z-]+)"/g)].map(m => m[1]);
    const dictionaries = {};
    for (const id of languages) {
        const raw = await read("/assets/languages/" + id + ".json");
        const json = JSON.parse(raw);
        // JSON.parse silently accepts duplicate properties. Check keys within each object.
        const stack = [];
        for (const [token] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
            if (token.endsWith(":")) {
                const name = JSON.parse(token.slice(0,-1));
                if (stack.at(-1).has(name)) issues.add(id + " duplicate " + name);
                stack.at(-1).add(name);
            }
            if (token === "{") stack.push(new Set());
            if (token === "}") stack.pop();
        }
        const paths = {};
        for (const [group, fields] of Object.entries(json)) {
            if (!fields || typeof fields !== "object" || Array.isArray(fields)) throw Error(group);
            for (const [name, value] of Object.entries(fields)) {
                const key = group + "." + name;
                if (typeof value !== "string" || !value.trim()) issues.add(id + " blank " + key);
                else paths[key] = value;
            }
        }
        dictionaries[id] = paths;
    }
    const en = dictionaries.en;
    const placeholders = text => (text.match(/\{\w+\}/g) || []).sort().join();
    const stats = [];
    for (const [id, entries] of Object.entries(dictionaries)) {
        let count = 0;
        for (const [key, value] of Object.entries(en)) {
            if (!entries[key]) issues.add(id + " missing " + key);
            else {
                count++;
                if (placeholders(value) !== placeholders(entries[key])) issues.add(id + " parameters " + key);
            }
        }
        for (const key of Object.keys(entries)) if (!en[key]) issues.add(id + " extra " + key);
        stats.push(id + " " + count + "/" + Object.keys(en).length);
    }

    const clean = s => s.trim().replace(/\s+/g," ");
    for (const page of publicPages) {
        const template = document.createElement("template");
        template.innerHTML = await read(page); // Inert local source, never mounted.
        const inspect = (key, text, tag) => {
            const value = clean(text);
            if (key) {
                used.add(key);
                if (en[key] !== value) issues.add(page + " source changed or missing " + key);
            } else if (/[a-z]{3}/i.test(value) && !value.includes("@") && !/^https?:/.test(value)) {
                if (!pending.has(value)) pending.set(value, new Set());
                pending.get(value).add(page + " " + tag);
            }
        };
        for (const el of template.content.querySelectorAll("*")) {
            if (el.closest("script,style,svg,title,noscript,.material-icons,.material-symbols-outlined,[translate=no]")) continue;
            const slots = (el.dataset.i18n || "").split(";");
            let index = 0;
            for (const n of el.childNodes) {
                if (n.nodeType === 3 && n.data.trim()) inspect(slots[index++], n.data, el.localName);
            }
            if (el.dataset.i18n && index !== slots.length) issues.add(page + " slots " + el.dataset.i18n);
            for (const attr of ["aria-label","alt","placeholder","title"]) {
                if (el.hasAttribute(attr)) inspect(el.getAttribute("data-i18n-" + attr),el.getAttribute(attr),attr);
            }
        }
    }
    const scripts = [source];
    for (const name of ["index","assistant","engagement","search"]) scripts.push(await read("/assets/js/" + name + ".js"));
    for (const key of Object.keys(en)) {
        if (!used.has(key) && !scripts.some(js => js.includes(key)) && !key.startsWith("assistant.")) {
            issues.add("Unused " + key);
        }
    }
    // Compare the source and target as multisets so languages may reorder measurements.
    const protectedTokens = text => (text.match(/[+−±]?\d+(?:[.,]\d+)*|°[FC]|[≤≥%×±]|\b(?:[A-Z]+\d+[\w-]*|[A-Z]+-[A-Z]*\d[\w-]*|DELLA(?:GROUP)?|MeterX|Aquapure|GEO|Orion|Atlas|Argus|Fortis|Poseidon|RDSS|PIAC|DWPS|DFHS|DFSU|MPPS|IFSS|TUGLV|TFAK|WARCOM|NIJ|MIL-STD|MOLLE|NATO|FDA|DOH|ISR|UAV|GSM|PhilGEPS|TORO|Azelane|RFQ|LTE|Wi-Fi|LoRa|kg|cm|mm|MHz|mAh|km|GHz|psi|lbs|ppm|mmHg)\b/g) || []).sort().join("|");
    const catalogs = new Map();
    const units = text => (text.match(/\b(?:kPa|MPa|Pa|mbar|atm|ft|lbs?|cm|mm|kg|mg|mAh|Ah|RPM|rpm|GHz|MHz|kHz|Hz|dB|dBm|lux|lm|kW|kWh|Wh|psi|ppm|Nm|N·m|m\/s|km\/h|m²|m³|VDC|L\/min)\b|(?<=\d\s?)(?:m|g|W|V|A|L|N|H|bar)\b|(?:−|\+|±|–|-)(?=\d)/g) || []).sort().join("|");
    for (const id of languages.filter(id => id !== "en")) {
        const {rows,terms} = JSON.parse(await read("/assets/languages/" + id + ".content.json"));
        const catalog = new Map(rows);
        catalogs.set(id, catalog);
        stats.push(id + " content " + catalog.size);
        if (catalog.size !== rows.length || !terms.length) issues.add(id + " invalid catalog");
        for (const [s,t] of rows) {
            if (!s || !t || protectedTokens(s) !== protectedTokens(t) || units(s) !== units(t)) issues.add(id + " check " + s);
        }
    }
    const inventory = Array.from(pending, ([english, locations]) => ({english, locations:[...locations],
        missing:[...catalogs].filter(([,catalog]) => !catalog.has(english)).map(([id]) => id)
    })).filter(item => item.missing.length);
    console.table(stats);
    console.table(inventory);
    return { stats, issues:[...issues], inventory };
}
