// Run in a local QA page after the shared search and assistant scripts.
(() => {
    const failures = [];
    let checks = 0;
    function verify(condition, message) {
        checks++;
        if (!condition) failures.push(message);
    }
    const root = document.querySelector("#della-help");
    const panel = root.querySelector("#help-panel");
    const input = panel.querySelector("input");
    const form = input.form;
    const log = panel.querySelector('[role="log"]');
    const launch = root.querySelector(".help-launch");
    const buttons = () => [...panel.querySelectorAll(".help-options button")];
    const typing = panel.querySelector(".help-typing");
    const send = form.querySelector("button");
    // Simulate only the response timers in this synchronous regression fixture.
    const realTimeout = window.setTimeout;
    const realClear = window.clearTimeout;
    const timers = new Map();
    const delays = new Set();
    window.setTimeout = (callback, delay, ...args) => {
        if (delay < 1500 || delay > 3000) return realTimeout(callback, delay, ...args);
        timers.set(callback, delay);
        delays.add(delay);
        return callback;
    };
    window.clearTimeout = id => {
        if (!timers.delete(id)) realClear(id);
    };
    function finish() {
        verify(timers.size === 1 && send.disabled && !typing.hidden && !buttons().length, "pending");
        const callback = timers.keys().next().value;
        timers.delete(callback);
        callback?.();
        verify(typing.hidden && !send.disabled && buttons().length > 0, "ready");
    }
    function ask(question, independent = true) {
        if (independent) ask("All Topics", false);
        // Keep hundreds of independent test cases from accumulating in the layout.
        if (log.childElementCount > 16) log.replaceChildren();
        const before = log.childElementCount;
        input.value = question;
        form.requestSubmit();
        verify(log.childElementCount === before + 1 && log.lastElementChild.textContent === question, "immediate question");
        finish();
        verify(log.childElementCount === before + 2, "submit " + question);
        return log.lastElementChild;
    }
    function checkLayout() {
        const box = panel.getBoundingClientRect();
        verify(box.width > 0 && box.left >= 0 && box.right <= innerWidth &&
            box.top >= 0 && box.bottom <= innerHeight, "panel bounds " + JSON.stringify(box));
        for (const node of [panel, form, panel.querySelector(".help-scroll"), ...buttons()]) {
            verify(node.scrollWidth <= node.clientWidth + 1, "overflow " + node.className);
        }
    }
    launch.click();
    verify(!panel.hidden && launch.hidden, "open");
    verify(!typing.offsetHeight, "initially hidden");
    input.value = "RDSS";
    send.click();
    input.value = "next draft";
    send.click();
    form.requestSubmit();
    input.dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", bubbles:true, cancelable:true}));
    verify(log.childElementCount === 2 && typing.offsetHeight && typing.children.length === 3, "rapid submissions");
    verify(typing.getBoundingClientRect().bottom <= form.getBoundingClientRect().top + 1, "visible dots");
    checkLayout();
    const first = timers.keys().next().value;
    panel.querySelector(".help-close").click();
    launch.click();
    verify(timers.has(first), "resume same timer");
    finish();
    verify(input.value === "next draft" && !typing.offsetHeight, "draft preserved");
    input.value = "Yes";
    form.requestSubmit();
    const cancelled = timers.keys().next().value;
    input.value = "reset";
    input.dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", bubbles:true, cancelable:true}));
    verify(!timers.has(cancelled), "cancel on reset");
    panel.querySelector(".help-close").click();
    finish();
    launch.click();
    verify(log.lastElementChild.textContent.includes("Choose a topic"), "reset while minimized");
    for (const empty of ["", "   "]) {
        input.value = empty;
        verify(!input.checkValidity(), "empty input");
    }
    buttons().find(b => b.textContent === "Browse FAQs").click();
    finish();
    verify(buttons().length === 16, "categories");
    checkLayout();
    buttons()[0].click();
    finish();
    checkLayout();
    buttons()[0].click();
    finish();
    verify(log.lastElementChild.textContent.includes("DELLAGROUP Corporation"), "browse");
    const expected = new Map(Object.entries(window.dellaInquiryAnswers));
    for (const [parent, name, path, answer, aliases] of window.dellaReplies) {
        expected.set(parent === path.toLowerCase() ? parent : path, answer);
        for (const term of [name, ...aliases]) {
            const reply = ask("Tell me about " + term);
            verify(reply.firstChild.textContent === answer, term);
            const link = reply.querySelector("a");
            verify(link && link.href.endsWith("/pages/" + path.replace(/#|$/, ".html$&")), "link " + term);
        }
    }
    for (const [id, start] of Object.entries({
        about: "DELLAGROUP Corporation provides", products: "Which business division",
        contact: "Call or email", location: "Our Contact Us page", quote: "Email our team"
    })) expected.set(id, start);
    for (const [, rows] of window.dellaQuestions) {
        for (const [id, question, aliases] of rows) {
            for (const term of [question, ...aliases]) {
                const reply = ask(term);
                verify(expected.has(id) && reply.textContent.startsWith(expected.get(id)), term);
                const contacts = reply.querySelectorAll('a[href$="/pages/Contact.html"]');
                if (window.dellaInquiryAnswers[id]) verify(contacts.length === 1, "contact " + term);
                verify(contacts.length <= 1, "duplicate " + term);
                verify(reply.firstChild.textContent.endsWith("?") || reply.lastChild.textContent.endsWith("?"), "closing " + term);
            }
        }
    }
    for (const [term, fragment] of [
        ["How can I order an RDSS?", "RDSS — Send sales"], ["Water purification warranty", "Aquapure — Warranty"],
        ["do you have spare parts?", "part number"], ["Where is your office?", "Vista Mall"],
        ["What is your email address?", "mrk@della-group.com"], ["company contact details", "Call or email"],
        ["How do I order a replacement part?", "part number"], ["what products do you offer", "Which business division"],
        ["when will my order arrive", "order reference"], ["water testing", "Thank you for your interest"],
        ["HOW MUCH IS RDSS?", "RDSS — Email our team"], ["delivery and warranty for RDSS", "Which of these topics"],
        ["water storage", "water trailers"], ["Water purification", "Aquapure uses"],
        ["Can I get a quote?", "Email our team"], ["Request quotation", "Email our team"],
        ["R.F.Q.", "Email our team"], ["Request for quotation", "Email our team"],
        ["How much does this cost?", "Email our team"], ["Can you send me your pricing?", "Email our team"],
        ["Quotaton", "Email our team"], ["WARANTY", "Warranty availability"], ["oroin", "Orion PRS-1"],
        ["hello", "Choose a topic"], ["space pizza", "Thank you for your interest"],
        ["???", "Thank you for your interest"], ["X".repeat(1080) + " RDSS warranty", "RDSS — Warranty"]
    ]) verify(ask(term).textContent.includes(fragment), term.slice(-45));
    const say = question => ask(question, false);
    const choices = () => buttons().map(button => button.textContent).join("|");
    const starters = () => choices().startsWith("Explore our products|");
    const hasLink = (reply, page) => !!reply.querySelector('a[href$="/pages/' + page + '.html"]');
    const hit = label => {
        const button = buttons().find(item => item.textContent === label);
        verify(!!button, "button " + label);
        button?.click();
        finish();
        return log.lastElementChild;
    };
    for (const [, name, path] of window.dellaReplies) {
        const first = ask(name);
        if (choices() === "Yes|No" && path !== "Rdss") {
            const target = first.querySelector("a").href;
            verify(say("yes").querySelector("a")?.href === target && starters(), "page continuation " + name);
        }
    }
    for (const query of ["PhilGEPS", "business partner", "delivery", "warranty", "availability", "quotation"]) {
        ask(query);
        verify(choices() === "Yes|No" && hasLink(say("yes"), "Contact") && starters(), "contact continuation " + query);
    }
    ask("What is MeterX?");
    verify(choices() === "Yes|No", "product confirmation");
    checkLayout();
    panel.querySelector(".help-close").click();
    launch.click();
    verify(choices() === "Yes|No", "reopen");
    const oldButton = buttons()[0];
    verify(hasLink(hit("Yes"), "Meterx") && starters(), "click yes");
    const length = log.childElementCount;
    oldButton.click();
    verify(log.childElementCount === length && log.lastElementChild.previousElementSibling.textContent === "Yes", "stale button");
    verify(!hasLink(say("Yes"), "Meterx") && starters(), "no pending yes");
    ask("RDSS");
    verify(say("Yes, please.").textContent.includes("configuration") && choices() === "Yes|No", "quotation");
    verify(hasLink(say("Yes"), "Contact") && starters(), "sales");
    verify(!hasLink(say("yes"), "Contact"), "no loop");
    ask("MeterX");
    verify(say("How much is it?").textContent.startsWith("MeterX — Email"), "pricing context");
    verify(say("Does this product have no warranty?").textContent.startsWith("MeterX — Warranty"), "warranty context");
    verify(say("Is it available?").textContent.startsWith("MeterX — The catalog"), "stock context");
    verify(say("Can you send more details?").textContent.startsWith("MeterX — Check"), "details");
    verify(hasLink(say("Where can I find it?"), "Meterx"), "location of product");
    verify(hasLink(say("Do you provide installation?"), "Meterx"), "installation context");
    verify(hasLink(say("Do you deliver nationwide?"), "Meterx"), "delivery context");
    verify(say("Yes, but how much does delivery cost?").textContent.includes("freight estimate"), "new question");
    verify(hasLink(say("RDSS warranty"), "Rdss"), "combined switch");
    verify(say("yes").textContent.startsWith("RDSS — Ask"), "combined follow up");
    say("MeterX");
    verify(!hasLink(hit("No"), "Contact") && starters(), "click no");
    verify(!hasLink(say("warranty"), "Meterx"), "decline clears product");
    say("RDSS");
    verify(!hasLink(say("No, thank you."), "Contact") && starters(), "typed no");
    say("MeterX");
    say("Healthcare");
    verify(choices().includes("Medical training") && !choices().includes("Yes|No"), "selection");
    hit("All topics");
    verify(starters() && !hasLink(say("price"), "Meterx"), "all topics");
    say("MeterX");
    say("new conversation");
    verify(starters() && !hasLink(say("warranty"), "Meterx"), "new conversation");
    say("MeterX");
    say("maybe");
    verify(choices() === "Yes|No" && hasLink(say("OK!"), "Meterx"), "clarify");
    say("MeterX");
    say("Where is your office?");
    verify(!hasLink(say("price"), "Meterx"), "unrelated reset");
    for (const word of ["Yes", "Y", "Yeah", "Yep", "Sure", "Of course", "Okay", "OK", "Yes, please", "Certainly", "Go ahead", "Please do", "Proceed"]) {
        ask("MeterX");
        verify(hasLink(say(word + "!"), "Meterx") && starters(), word);
    }
    for (const word of ["No", "N", "Nope", "No, thanks", "No, thank you", "Not now", "Not interested", "Maybe later", "No need"]) {
        ask("RDSS");
        verify(!say(word).querySelector("a") && starters(), word);
    }
    const site = window.dellaWebsiteKnowledge;
    const official = id => site.rows.find(row => row[0] === "about-" + id)[4];
    for (const term of ["Vision","Your vision","Company vision","What is your vision?","What is DELLA Group's corporate vision?","Vision statement","Vison","vission"]) {
        const reply = ask(term);
        verify(reply.textContent.includes(official("vision")) && !reply.textContent.includes(official("mission")), term);
        verify(reply.querySelector('a[href$="About.html#vision"]') && choices()==="Yes|No", "Vision continuation");
    }
    verify(hit("Yes").textContent.includes(official("mission")), "vision to mission");
    verify(!hit("No").querySelector("a") && starters(), "decline after mission");
    for (const term of ["Mission","Your mission","Company mission","Mission statement","What is your mission?"]) {
        const reply = ask(term);
        verify(reply.textContent.includes(official("mission")) && !reply.textContent.includes(official("vision")),term);
    }
    verify(say("Yes").textContent.includes("DELLAGROUP Corporation"),"mission to company");
    const both = ask("Vision and Mission");
    verify(["vision","mission"].every(id=>both.textContent.includes(official(id))),"combined statements");
    checkLayout();
    for (const [question, snippet] of [
        ["Core values","couldn’t verify"],["Company history","Since 2010"],["Company background","Asia and Europe"],
        ["Leadership","JOSE LUIS ROMERO SALGUERO"],["Company location","Vista Mall"],["Contact details","mrk@della-group.com"],
        ["Business divisions","industrial"],["Computer vision","AI-assisted vision"],["Strategic engagements","Quartermaster"],
        ["Future projects","PROJECTS IN DEVELOPMENT"],["Published partnerships","formal partnership"],["Global presence","Germany"],
        ["Preparing for the Big One","NCRCOM"],["Client sectors","HEALTHCARE"],["MeterX features","MeterX"],
        ["GEO input voltage","AC 100"],["GEO Balder dimensions","couldn’t verify"],["Fortis F20 capacity","90 ATHLETES"],
        ["TFAK contents","Vinyl gloves × 1"],["Fortis F5 dimensions","Locker dimensions"],
        ["AQUAPURE tank capacity","0.3 tons"],["GEO energy savings","final adjustment"],
        ["Parking installation","complete-system installation"],["OFRS halal calories","2300.4"],
        ["RDSS specifications","6.0 m"],["RDSS applications","rapid deployment"],["RDSS generator warranty","700 hours"],
        ["AQUAPURE production rate","7.2 tons"],["Medical training","CPR"],["road safety","traffic cones"],
        ["Product dimensions","Which product"],["What DELLA delivers","Delivering solutions"]
    ]) verify(ask(question).textContent.includes(snippet), question);
    verify(ask("What is RDSS?").textContent.includes("High Impermeability"),"RDSS overview");
    const dimensions = say("What are its dimensions?");
    verify(dimensions.textContent.includes("5.48 m") && !dimensions.textContent.includes("950 ×"),"shelter scope");
    verify(say("What material is it made of?").textContent.includes("green PVC"), "material carryover");
    verify(!say("Does it have a warranty?").textContent.includes("700 hours"), "generator warranty isolation");
    verify(say("What are MeterX dimensions?").textContent.includes("couldn’t verify"),"unknown spec");
    verify(hasLink(say("How much is it?"),"Meterx"),"context after missing field");
    const special = ask('<img src=x onerror="alert(1)">');
    verify(!log.querySelector("img") && special.textContent.includes("Thank you for your interest"), "literal text");
    checkLayout();
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    verify(panel.hidden && !launch.hidden, "escape");
    window.setTimeout = realTimeout;
    window.clearTimeout = realClear;
    verify(delays.size > 1 && !timers.size, "randomized delays and no pending timers");
    document.title = JSON.stringify({width: innerWidth, height: innerHeight, checks, failures: failures.slice(0, 20), count: failures.length});
})();
