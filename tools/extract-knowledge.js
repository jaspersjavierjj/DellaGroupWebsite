// Build only. The template never enters the live document. No site script is executed.
function extract(files) {
    const pages = [], rows = [], ids = new Set();
    const clean = s => s.replace(/\s+/g, " ").replace(/^•\s*/, "").trim();
    const text = el => clean(el?.textContent || "");
    const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const unique = new Set();
    const required = (node, field) => {
        if (!node) throw Error("Missing public field " + field);
        return node;
    };
    for (const [file, html] of Object.entries(files)) {
        if (!file.endsWith(".html")) continue;
        const name = file.split("/").pop().slice(0, -5);
        const template = document.createElement("template");
        template.innerHTML = html;
        const doc = template.content;
        doc.querySelectorAll('nav,script,style,iframe,template,noscript,footer,form,button,.navbar,.footer,[hidden],[inert],[aria-hidden="true"],.material-icons,.material-symbols-outlined,.mobile-menu-panel,.nav-dropdown,.construction-btn').forEach(el => el.remove());
        doc.querySelectorAll("[style]").forEach(el => {
            if (el.style.display === "none" || el.style.visibility === "hidden" || el.matches(".hidden,.d-none,.private,[data-private],[data-draft]")) el.remove();
        });
        doc.querySelectorAll("br").forEach(el => el.replaceWith(" "));
        const page = pages.length;
        const category = /^(index|About|Contact|TrustedBy|FutureProjects|Engagement|Big_One)$/.test(name) ? "Company" :
            /^(Industrial|Geo|Aquapure|Meterx|Parking)$/.test(name) ? "Industrial" :
            /^(Infrastructure|Healthcare)$/.test(name) ? name : "Defense";
        const record = {file, category, count: 0};
        pages.push(record);
        // Tuple schema: stable local ID, source page index, section, topic, answer, kind, aliases.
        function add(key, topic, answer, section = "", kind = "info", aliases = []) {
            answer = clean(answer);
            topic = clean(topic);
            if (!answer || !topic || /placeholder|temporary project profile|to be confirmed|\bTBC\b|inserted here|spec \d detail|lorem ipsum/i.test(answer)) return;
            if (section && !section.startsWith("?") && !doc.getElementById(section)) throw Error(file + "#" + section);
            const signature = file + topic + answer;
            if (unique.has(signature)) return;
            unique.add(signature);
            let id = slug(name + "-" + key);
            if (ids.has(id)) {
                let hash = 0;
                for (const char of signature) hash = Math.imul(31, hash) + char.charCodeAt(0) | 0;
                id += "-" + (hash >>> 0).toString(36);
            }
            if (ids.has(id)) throw Error("Duplicate " + id);
            ids.add(id);
            rows.push([id, page, section, topic, answer, kind, aliases]);
            record.count++;
        }
        if (name === "About") {
            for (const id of ["vision","mission"]) {
                const card = required(doc.getElementById(id), id);
                add(id, "Our " + id[0].toUpperCase() + id.slice(1), text(card.querySelector("h3")) + " " +
                    required(text(card.querySelector("h3 + p")), id), id, "official", [id, id + " statement","corporate " + id]);
            }
            const paragraphs = [...doc.querySelectorAll("#about p")].map(text);
            add("history","Company history",required(paragraphs.find(s => s.includes("Since 2010")), "history"),"about","official",["history","background","since when","how long has della","founded","established"]);
            add("operations","Operations and locations",required(paragraphs.find(s => s.includes("Silang")), "locations"),"about","official",["silang","cavite","taguig","operating locations"]);
            add("statement","Corporate statement",text(doc.querySelector(".about-company__statement")),"about","official",["corporate statement"]);
        } else if (name === "Contact") {
            for (const card of doc.querySelectorAll(".contact-regional-card"))
                add(text(card.querySelector("h3")),text(card.querySelector("h3")),text(card),"international-heading","contact");
            for (const a of doc.querySelectorAll('.contact-main a[href^="mailto:"],.contact-main a[href^="tel:"]'))
                add(a.protocol, "Contact Us", text(a), "", "contact");
            add("address","Office address",text([...doc.querySelectorAll(".contact-main p")].find(x=>text(x).includes("Vista Mall"))),"","contact");
        } else if (name === "TrustedBy") {
            add("sectors","Client sectors", [...doc.querySelectorAll("h3")].map(text).filter(s=>s!=="GLOBAL PRESENCE").join(", "), "trustedby-sectors-title","official",["client sectors","customers","who do you work with","trusted by"]);
            const map = files["assets/js/globaltest.js"].match(/const locations = \[([\s\S]*?)\];/)[1];
            const places = [...map.matchAll(/name:\s*"([^"]+)"/g)].map(m=>m[1]);
            add("presence","Locations shown on the global map",places.join(", "),"trustedby-reach-title","official",["global presence","international presence","countries",...places]);
        } else if (name === "FutureProjects") {
            add("pipeline","Future projects",required(text(doc.querySelector("h1")),"projects") + " — " + text([...doc.querySelectorAll("h2")].find(n=>/in development/i.test(text(n)))),"","status",["future projects","upcoming projects","project pipeline"]);
        } else if (name === "Engagement") {
            add("archive","Strategic engagements",[...doc.querySelectorAll(".engagement-date")].map(p=>text(p)+" — "+text(p.parentElement.querySelector("h3"))).join(" • "),"","official",["strategic engagement","engagements","published partnerships"]);
        } else if (name === "Big_One") {
            const articles = files["assets/js/big_one.js"];
            for (const [,key,title,date,body] of articles.matchAll(/"(big-one|army-quartermaster|army-artillery)":\s*\{\s*title:\s*"([^"]+)",\s*date:\s*"([^"]+)"[\s\S]*?paragraphs:\s*\[([\s\S]*?)\]/g)) {
                if (!files["pages/Engagement.html"].includes("?article="+key)) continue;
                const intro = required(body.match(/\x60([^\x60]+)\x60/)?.[1],title);
                add(key,title,date+" — "+intro,"?article="+key,"article",[title,key.replaceAll("-"," "),...(key==="big-one"?["mdss","ncrcom","earthquake"]:[])]);
            }
        } else {
            const root = doc.querySelector("main") || doc;
            let heading = "", section = "", sub = "", owner = "";
            const overviewOnly = /^(Orion|Argus|Atlas|Sentinel|Mpps|WARCOM)$/.test(name);
            const sectionOf = el => section || el.closest("[id]")?.id || "";
            if (name === "TFAK") {
                const items = [...root.querySelectorAll(".tfak-contents-list > div")];
                add("contents","Contents",items.map(el=>text(el.firstElementChild)+" × "+text(el.lastElementChild)).join(", "),root.querySelector("h2[id*='spec']")?.id,"spec");
            }
            if (/^F\d+$/.test(name)) {
                for (const strip of root.querySelectorAll("[class*='-dimension-strip'],[class*='-reference-dimensions']")) {
                    const label = strip.className.includes("reference") ? "Training rig dimensions" : "Locker dimensions";
                    add(label,label,label+" — "+[...strip.children].map(text).join(", "),strip.closest("section")?.querySelector("h2")?.id,"spec");
                }
            }
            if (name === "Fortis") for (const card of root.querySelectorAll(".product-card")) {
                const code = text(card.querySelector("h3"));
                add(code,code+" capacity",code+" — "+text(card.querySelector("li")), "", "spec");
            }
            for (const el of root.querySelectorAll("h1,h2,h3,h4,p,dt,tr,li,[class$='-spec-row'],.construction-code,[class$='__eyebrow']")) {
                if (!el.closest("main,section,article") || el.closest(".product-grid-section, .dropdown-categories")) continue;
                const value = text(el);
                if (!value || /^(discover|learn more|view engagement|arrow_|keyboard_)/i.test(value)) continue;
                if (/^H[12]$/.test(el.tagName)) {
                    heading = value; sub = "";
                    section = el.id || el.closest("[id]")?.id || el.closest(".construction-top")?.querySelector(".construction-label")?.id || "";
                    if (name === "Defense") add("principle","DELLA Defense",value,section,"overview");
                    continue;
                }
                if (/^H[34]$/.test(el.tagName)) {
                    sub = value;
                    if (el.id) section = el.id;
                    if (name === "Defense" || name === "index") add(value,el.closest(".sector-grid") ? "Business divisions" : heading || name,value,section,"category");
                    continue;
                }
                if (/^(Tier1|Tier2|Tier3|SupportEquipment)$/.test(name) && heading && el.closest(".construction-top")) {
                    add(heading, "Product range", heading,section,"category");
                    continue;
                }
                if (overviewOnly && record.count > 1) break;
                if (el.matches("dt,[class$='-spec-row']") && !overviewOnly) {
                    if (el.matches("div") && el.querySelector("dt")) continue;
                    const label = el.matches("dt") ? value : text(el.firstElementChild);
                    const data = el.matches("dt") ? el.nextElementSibling : el.lastElementChild;
                    if (!label || !data || (el.matches("dt") && !data.matches("dd"))) continue;
                    const context = name === "Rdss" && /generator|aircon/.test(section) ? heading : sub || heading;
                    const spec = data.querySelector("li") ? [...data.querySelectorAll("li")].map(text).join(" • ") :
                        clean([...data.childNodes].map(n=>n.textContent).join(" "));
                    add(context+"-"+label,label,context ? context+" — "+label+": "+spec : label+": "+spec,sectionOf(el),"spec");
                } else if (el.matches("tr") && !overviewOnly) {
                    const cols = [...el.cells].map(text);
                    const table = el.closest("table");
                    const names = [...table.rows[0].cells].map(text);
                    if (!el.querySelector("td") || names.length!==cols.length) continue;
                    const prefix = text(table.querySelector("caption")) || sub || heading;
                    add(prefix+"-"+cols[0],cols[0],prefix+" — "+cols.map((v,i)=>v && names[i]+": "+v).filter(Boolean).join(", "),sectionOf(el),"spec");
                } else if (el.matches("li") && !el.closest("dd,table") && !overviewOnly) {
                    if (el !== el.parentElement.firstElementChild || el.closest("ul,ol")?.querySelector("a")) continue;
                    add(heading+"-list",sub || heading,[...el.parentElement.children].map(text).join(", "),sectionOf(el),"list");
                } else if (el.matches("p,.construction-code,[class$='__eyebrow']")) {
                    if (/^[a-z0-9]+[-–](T[123]|SE)[-–]/i.test(value)) {
                        if (name !== "Fortis" && !value.includes(" / ")) add("model","Model",value,sectionOf(el),"model");
                    } else if (value.length >= 40 && !el.closest("dl,table") && !/^(0\d\s*\/|technical configuration|dimensional, material)/i.test(value)) {
                        const kind = owner ? "feature" : "overview";
                        const title = sub || heading || name;
                        if (overviewOnly && owner) break;
                        add(title,title,value,sectionOf(el),kind);
                        owner = title;
                    }
                }
            }
        }
        if (!record.count) throw Error("No reviewed content for " + file);
        if (name === "Big_One" && record.count !== 3) throw Error("Review changed engagement article data");
    }
    return {pages,rows};
}
let output;
try {
    const files = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload),c=>c.charCodeAt(0))));
    output = extract(files);
} catch (error) { output = {error: String(error)}; }
const pre = document.createElement("pre");
const bytes = new TextEncoder().encode(JSON.stringify(output));
let binary = "";
for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
pre.textContent = btoa(binary);
document.body.replaceChildren(pre);
