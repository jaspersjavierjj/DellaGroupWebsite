(() => {
    const bar = document.getElementById("page-loader");
    if (!bar || bar.dataset.started) return;
    bar.dataset.started = "true";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Object.assign(bar.style, {
        position: "fixed", top: "0", left: "0", width: "100%",
        height: "clamp(3px, 0.4vw, 4px)",
        background: "linear-gradient(90deg, #4b5320 0%, #6b8e23 45%, #b4ce62 85%, #d2e59b 100%)",
        boxShadow: "0 1px 2px rgba(35, 46, 15, 0.55)",
        zIndex: "2147483647", pointerEvents: "none", transformOrigin: "left",
        transition: "none", transform: reduced ? "none" : "scaleX(0.06)"
    });

    // Ease toward 92% while resources load. Only the load event completes the bar.
    const start = performance.now();
    let frame;
    function advance(now) {
        const progress = 0.92 - 0.86 / (1 + (now - start) / 540);
        bar.style.transform = "scaleX(" + progress + ")";
        frame = requestAnimationFrame(advance);
    }
    function finish() {
        cancelAnimationFrame(frame);
        if (reduced) {
            bar.remove();
            return;
        }
        const duration = Math.max(180, 380 - (performance.now() - start));
        // Establish the starting style even on a cached load before first paint.
        bar.getBoundingClientRect();
        bar.style.transition = "transform " + duration + "ms ease-out, opacity 300ms ease " + duration + "ms";
        bar.style.transform = "scaleX(1)";
        bar.style.opacity = "0";
        window.setTimeout(() => bar.remove(), duration + 320);
    }
    if (!reduced) frame = requestAnimationFrame(advance);
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
})();
