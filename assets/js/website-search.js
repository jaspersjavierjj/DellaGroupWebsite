// Optional build-time index. The FAQ remains usable if the file is missing.
window.createDellaLookup = function ({ normalize, similar, topics, pages, contact }) {
    const data = window.dellaWebsiteKnowledge;
    if (!data?.rows?.length) return () => null;
    const byId = new Map(), byPage = new Map(), aliases = new Map();
    const docs = data.rows.map(([id, page, section, topic, answer, kind, terms]) => {
        const file = data.pages[page].file;
        const source = file + (section.startsWith("?") ? section : section ? "#" + section : "");
        const doc = { id, file, section, topic, answer, kind, source, title: normalize(topic), body: normalize(answer) };
        byId.set(id, doc);
        if (!byPage.has(file)) byPage.set(file, []);
        byPage.get(file).push(doc);
        for (const term of terms) aliases.set(normalize(term), doc);
        return doc;
    });
    const company = id => byId.get(id);
    const pageRows = name => byPage.get("pages/" + name + ".html") || [];
    const link = doc => ["View " + (doc.file === "index.html" ? "DELLA Group" : doc.file.slice(6, -5)), doc.source];
    const missing = (name, product = null) => ({
        id: "unpublished", product, topic: ["", null, "I couldn’t verify " + name + " in the published information. Please contact our team to confirm the details.", [contact]]
    });
    function reply(rows, label, product = null, next = [], note = "") {
        rows = rows.filter(Boolean);
        if (!rows.length) return missing("that information", product);
        const links = [...new Map(rows.map(row => [row.file, link(row)])).values()];
        if (note) links.push(contact);
        const text = rows.map(row => row.answer).join("\n\n");
        return { id: rows[0].id, product, topic: [label, null,
            [label, text, note].filter(Boolean).join("\n\n"), links, next] };
    }

    const vision = company("about-vision"), mission = company("about-mission");
    const people = pageRows("Contact").filter(row => row.section === "international-heading");
    const articles = pageRows("Big_One");
    for (const doc of articles) topics[doc.id] = [doc.topic, null, doc.answer, [[doc.topic, doc.source]]];
    function corporate(words) {
        if (/\b(computer|machine|artificial|ai assisted|night) vision\b/.test(words)) {
            const row = pageRows("Argus").find(r => r.body.includes("ai assisted vision"));
            if (!row) return missing("computer vision technology");
            return { id: "vision-technology", product: "Argus", topic: ["", null,
                "The Argus AISR-2 page lists AI-assisted vision.", [link(row)]] };
        }
        // Match only corporate phrasing, never a stray "mission" in a product question.
        const intent = words.split(" ").filter(w => !/^(what|s|is|are|the|your|our|della|dellagroup|corporation|corporate|company|and|or|statement|statements|of|both|can|you|share|please|me|tell|about|give|show|us|for|its|current|official|could|explain|state)$/.test(w));
        if (intent.length && intent.every(t => similar(t,"vision") || similar(t,"mission"))) {
            // "vission" is one edit from both words. Keep the initial when breaking a tie.
            const meanings = intent.map(t => similar(t,"vision") &&
                (!similar(t,"mission") || t.startsWith("v")) ? "vision" : "mission");
            const v = meanings.includes("vision"), m = meanings.includes("mission");
            if (v && m && vision && mission) return { id:"purpose", product:null, topic:["",null,
                "Our Vision\n" + vision.answer + "\n\nOur Mission\n" + mission.answer,
                [["View Vision and Mission","About#direction"]]] };
            const doc = v ? vision : mission;
            return doc ? reply([doc],doc.topic) : missing("the company statement");
        }
        if (/\b(core values|company values|corporate values|your values|values)\b/.test(words))
            return missing("a formal list of corporate core values");
        if (intent.length === 1 && /^(objectives?|goals?|purpose)$/.test(intent[0]) && words !== "purpose") return reply([vision],"Our Vision");
        if (/\b(global presence|international presence|which countries|what countries|countries served)\b/.test(words))
            return reply([company("trustedby-presence")],"Global presence");
        if (/\b(leadership|management team|directors|executives|company leaders)\b/.test(words))
            return reply(people,"Published company representatives");
        if (/\b(founder|founded by|who founded|jose luis|romero|salguero)\b/.test(words))
            return reply([people[0]],"Founder");
        if (/\b(when was|what year|date of)\b.*\b(founded|incorporated|established)\b/.test(words))
            return reply([company("about-history")],"Company history",null,[],"The profile gives an operating history. Please confirm the legal incorporation date with our team.");
        if (/\b(history|background|since when|how long has della|when did dellagroup)\b/.test(words) && !/\b(order|payment|purchase)\b/.test(words))
            return reply([company("about-history")],"Company history");
        if (/\b(headquarters|silang|cavite|taguig|operating locations)\b/.test(words))
            return reply([company("about-operations"),company("contact-address")],"Company profile and contact address",null,[],
                "The profile and contact page describe different locations. Please confirm the correct venue before visiting.");
        if (/^(contact details|contact information|company contacts|business contacts|customer service)$/.test(words)) return topics.contact;
        if (/^(company name|about della|about dellagroup|who is dellagroup|what is the company name)$/.test(words)) return topics.about;
        if (/\b(ceo|chief executive officer|president|board of directors)\b/.test(words)) return missing("that leadership title");
        if (/\border history\b/.test(words)) return topics.status;
        if (/\b(business divisions|divisions of dellagroup|lines of business)\b/.test(words)) return topics.solutions;
        if (/\b(future projects?|upcoming projects?|latest projects?|project pipeline)\b/.test(words))
            return reply([company("futureprojects-pipeline")],"Project pipeline",null,[],"Please contact the team for confirmed project names and schedules.");
        if (/\b(published partnerships|current partners|who are your (business )?partners|partnerships)\b/.test(words) && !/strategic partnerships|become|apply/.test(words))
            return reply([company("engagement-archive")],"Published engagements",null,articles.map(d=>d.id),
                "These events do not establish a formal partnership. Please confirm partnership status with our team.");
        if (/\b(strategic engagements?|engagements|engagement archive)\b/.test(words) && !/quartermaster|big one|artillery/.test(words))
            return reply([company("engagement-archive")],"Strategic engagements",null,articles.map(d=>d.id));
        if (/^(client sectors|clients|trusted by|customers|who are your clients|who are your customers|who works with della)$/.test(words))
            return reply([company("trustedby-sectors")],"Published client sectors",null,[],"Contact our team for approved client references.");
        if (/^(what della delivers|operational system|what does dellagroup deliver)$/.test(words))
            return reply(docs.filter(d=>d.file==="index.html" && d.title.includes("operational system")),"What DELLA delivers");
        if (/\b(fda lto|license to operate|licence to operate)\b/.test(words))
            return reply(pageRows("Healthcare").filter(d=>d.body.includes("fda lto")),"Healthcare distribution",null,[],"Please confirm current licensing and individual device registrations with our team.");
        if (/^(philippines|india)$/.test(words)) return null;
        const alias = aliases.get(words);
        if (alias && !["vision","mission","founded"].includes(words)) return reply([alias],alias.topic);
        for (const [term, doc] of aliases) {
            if (doc.kind === "article" && (" "+words+" ").includes(" "+term+" ")) return reply([doc],doc.topic);
        }
        return null;
    }

    const productFiles = new Map([...pages].map(([path,id]) => [id,path.slice(1)]));
    const codes = docs.filter(row => row.kind === "model");
    const featureTitles = docs.filter(r=>r.kind==="feature" && r.title.includes(" ") && r.title.length>10);
    const fields = [
        [/\b(inflate|inflation|inflate time)\b/, /inflation time/],
        [/\b(water storage|tank size)\b/, /tank water storage/],
        [/\b(production rate|water output|how much water)\b/, /production rate/],
        [/\b(dimensions?|dims|size|measurements?|how big|how large|height|width|length)\b/, /dimension|size|height|width|length/],
        [/\b(materials?|made (of|from)|fabric|composition)\b/, /material|outer cover|air column$|floor covering|outer tent|foot floor|fabric/],
        [/\b(weight|weighs?|heavy|mass)\b/, /weight/],
        [/\b(capacity|output|how many|how much water|production rate)\b/, /capacity|production rate|storage|output/],
        [/\b(accessories|contents|included components|what s included|what comes with)\b/, /accessor|component|included|contents/],
        [/\b(model|model number|product code|model code)\b/, /model|product code/],
        [/\b(certifications?|certified)\b/, /certificat/],
        [/\b(warranty|guarantee)\b/, /warranty/],
        [/\b(install|installation)\b/, /installation service|installation method/],
        [/\b(operating temperature|temperature range)\b/, /temperature|applicable environment/],
        [/\b(voltage|power supply)\b/, /voltage|power supply|input range/],
        [/\b(colou?r)\b/, /colou?r/],
        [/\b(calories|nutrition|nutritional)\b/, /totals/]
    ];
    const features = /\b(features?|benefits?|advantages?|capabilities|functions?|what does it do|how does it work)\b/;
    const uses = /\b(applications?|uses?|use cases?|used for|purpose|where can i use|what is it for)\b/;
    const specs = /\b(specs?|specifications?|technical data|technical details|datasheet|data sheet)\b/;
    const general = /\b(description|overview|describe|tell me more|configurations?|variants?|models|options|limitations?|restrictions?|battery life|speed|range|durability|rating|lifespan|service life|related products)\b/;
    const wordsOf = words => words.split(" ").filter(w=>w.length>=3 && !/^(and|the|this|its|for|with|that|what|which|does|can|how|are|your|you|product|system|please|tell|about|have|technical|general|della|dellagroup|support|provide|offer|equipment|more|information|details)$/.test(w));
    // Require every distinctive term. Do not turn isolated common words into product claims.
    function keywordHits(rows, words) {
        const terms = wordsOf(words);
        if (!terms.length || terms.length > 6) return [];
        const candidates = rows.filter(row => ["list","feature","spec"].includes(row.kind) &&
            terms.every(term => (" "+row.title+" "+row.body+" ").includes(" "+term+" ")));
        if (terms.length === 1 && (terms[0].length < 5 || candidates.length !== 1)) return [];
        return candidates.length <= 4 ? candidates : [];
    }
    function matchTitle(rows, words) {
        const q = " "+words+" ";
        return rows.filter(r => r.title.length>=4 && q.includes(" "+r.title+" ")).sort((a,b)=>b.title.length-a.title.length);
    }
    function facts(words, ranked, active) {
        const explicit = ranked.find(([id, score]) => productFiles.has(id) && score >= 180)?.[0];
        const code = codes.find(row => (" "+words+" ").includes(" "+row.body+" ") &&
            (!explicit || productFiles.get(explicit) === row.file));
        let id = code ? pages.get("/"+code.file) : explicit || active;
        if (/\b(aq r3|aquapure)\b/.test(words) && !words.includes("dwps")) id="Aquapure";
        if (/\b(balder|saturn)\b/.test(words)) id="Geo";
        if (/\brdss\b/.test(words)) id="Rdss";
        const q = words.replace(/\b[a-z]{7,}\b/g, term => ["dimensions","material","features","specifications"].find(t=>similar(t,term)) || term);
        const field = fields.find(([pattern])=>pattern.test(q));
        const requested = field || features.test(q) || uses.test(q) || specs.test(q) || general.test(q);
        if (!explicit && !code && !ranked.length) {
            const hits = matchTitle(featureTitles,words);
            if (hits.length===1) return reply(hits,hits[0].topic,pages.get("/"+hits[0].file));
        }
        if (!id) {
            if (/^(what are (its|the) )?(product )?(dimensions|materials|features|capacity|weight|size)$/.test(q))
                return {id:"clarify",product:null,topic:["",null,"Which product do you mean? Enter its name or choose a division.",[],topics.products[4]]};
            if (!ranked.length) {
                const matches = keywordHits(docs,words);
                const choices = [...new Set(matches.map(row=>pages.get("/"+row.source) || pages.get("/"+row.file)).filter(Boolean))];
                if (choices.length > 1) return {id:"clarify",product:null,topic:["",null,"Which product would you like to explore?",[],choices]};
                if (choices.length === 1) return reply(matches.slice(0,2),matches[0].topic,choices[0]);
            }
            return null;
        }
        const item = topics[id], name = item[0];
        const [file,section] = productFiles.get(id).split("#");
        let rows = byPage.get(file) || [];
        if (section) rows = rows.filter(r=>r.section===section);
        if (id==="Rdss") {
            const part = /\bgenerator\b/.test(q) ? "generator" : /air con|aircon|air conditioning|cooling unit/.test(q) ? "aircon" : "";
            rows = rows.filter(r=>part ? r.section.includes(part) : !/generator|aircon/.test(r.section));
        }
        if (id==="Geo" && q.includes("balder")) rows = rows.filter(r=>r.body.includes("balder"));
        if (id==="Geo" && /\b(energy savings?|power savings?|save energy|energy efficiency)\b/.test(q))
            return reply(rows.filter(r=>r.title==="power saving" || r.answer.startsWith("*The percentage")),"GEO energy savings",id);
        if (id==="Parking" && /\b(installation|training|maintenance|after sales|delivery)\b/.test(q) &&
            !/\b(price|cost|how much|fee|charge|when|nationwide)\b/.test(q)) {
            const service = /maintenance|after sales/.test(q) ? "support after sales" :
                q.includes("delivery") ? "transport and delivery" : "installation and training";
            return reply(rows.filter(r=>r.title===service),name,id,[],"Please confirm the scope for your site with our team.");
        }
        if (id==="Ofrs" && q.includes("halal")) rows = rows.filter(r=>r.body.startsWith(q.includes("non halal")?"non halal":"halal"));
        const table = rows.filter(r=>r.kind==="spec" || r.kind==="model");
        const direct = matchTitle(table, q);
        const titles = matchTitle(rows.filter(r=>r.kind==="feature"),q);
        if (explicit && /^(what is|describe) (the )?rdss$/.test(q))
            return reply(rows.filter(r=>r.kind==="overview"),"RDSS",id);
        if (!requested && !direct.length && !titles.length && !code) {
            if (!ranked.length || ranked.every(([key])=>productFiles.has(key))) {
                const terms = q.replace(normalize(name),"").trim();
                const matches = /^(mission|vision|features|options)$/.test(terms) ? [] : keywordHits(rows,terms);
                if (matches.length) return reply(matches.slice(0,2),name,id);
            }
            return null;
        }
        if (!explicit && !code && ranked[0]?.[1]===1000 && !["stock","warranty","install","spec","standards"].includes(ranked[0][0])) return null;
        if (!explicit && !code && ranked.some(([key,score])=>score>=400 && ["about","location","contact","hours","partner","procurement","projects"].includes(key))) return null;
        if (/\b(price|pricing|quotation|quote|cost|order|buy|delivery|ship|payment|warranty claim|spare parts)\b/.test(q)) return null;
        let found = [];
        if (direct.length && (!field || direct[0].title.split(" ").length>1))
            found = direct.filter(r=>r.title===direct[0].title);
        else if (field) {
            found = table.filter(r=>field[1].test(r.title));
            if (/tank capacity|storage capacity/.test(q)) found=found.filter(r=>/tank water storage|storage capacity/.test(r.title));
            if (id==="Rdss" && /dimension|size/.test(q) && !/generator|aircon|air conditioning|window|entrance|packaging/.test(q))
                found = found.filter(r=>/internal|projection/.test(r.title));
            if (id==="Geo" && /dimensions?|weight/.test(q) && found.length) return reply(found,"GEO Saturn 150W",id);
            if (id==="Geo" && q.includes("balder") && !found.length) return missing("the requested Balder specification",id);
            if (/^F\d+$/.test(id) && /capacity|how many/.test(q)) found=pageRows("Fortis").filter(r=>r.title.startsWith(id.toLowerCase()+" "));
            if (/warranty|certification|install/.test(q) && !found.length) return null;
        } else if (specs.test(q)) found = table;
        else if (titles.length) found = titles;
        else if (features.test(q)) {
            found = rows.filter(r=>["feature","list","category"].includes(r.kind));
            if (!found.length) found = rows.filter(r=>r.kind==="overview");
        }
        else if (uses.test(q)) {
            found = rows.filter(r=>/application|use case/.test(r.title));
            if (!found.length) found = rows.filter(r=>r.kind==="overview");
        } else if (/\b(variants?|models|configurations?|options)\b/.test(q)) {
            found = table.filter(r=>/model|capacity/.test(r.title));
            if (!found.length && item[4]?.length) return item;
        } else if (q.includes("related products")) {
            const parent = [...productFiles.keys()].find(k=>topics[k][4]?.includes(id));
            if (parent) return topics[parent];
        } else if (code || /description|overview|describe|tell me more/.test(q)) found = rows.filter(r=>r.kind==="overview");
        if (!found.length && specs.test(q) && !explicit) return null;
        if (!found.length && !requested) return null;
        if (!found.length) return missing("the requested details for "+name,id);
        const note = /\b(warranty|certification|install)\b/.test(q) ? "Confirm current terms and applicability with our team." : "";
        const picked = found.slice(0,3);
        const label = /warranty/.test(q) ? "Warranty" : picked.length===1 && picked[0].kind==="feature" ? picked[0].topic : "Published details";
        return reply(picked,name+" — "+label,id,[],note);
    }
    return (words, ranked, product) => corporate(words) || facts(words, ranked, product);
};
