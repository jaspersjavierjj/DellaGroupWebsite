/* =========================================================
   ALWAYS START PAGE AT TOP
   - Disable browser scroll restoration
   - Refresh/reload always starts at top
   - Back/forward cache also returns to top
========================================================= */

/* =========================================================
   DESKTOP NAVIGATION
========================================================= */

const navbar = document.querySelector(".navbar");
const pageContent = document.querySelector(".page-content");

if (navbar) {
    const menu = navbar.querySelector(".nav-menu");
    let current = null;
    let closeTimer;

    function closeDropdown() {
        clearTimeout(closeTimer);
        if (!current) return;
        current.classList.remove("dropdown-open");
        current = null;
        navbar.classList.remove("dropdown-active", "dropdown-switch");
        pageContent?.classList.remove("blur");
    }

    function openDropdown(item) {
        clearTimeout(closeTimer);
        if (current === item || document.body.classList.contains("site-search-open")) return;
        navbar.classList.toggle("dropdown-switch", !!current);
        current?.classList.remove("dropdown-open");
        current = item;
        current.classList.add("dropdown-open");
        navbar.classList.add("dropdown-active");
        pageContent?.classList.add("blur");
    }

    navbar.querySelectorAll(".nav-item").forEach((item) => {
        const dropdown = item.querySelector(".nav-dropdown");
        if (!dropdown) return;
        item.addEventListener("mouseenter", () => openDropdown(item));
        item.addEventListener("mouseleave", () => {
            if (current === item) {
                clearTimeout(closeTimer);
                closeTimer = setTimeout(closeDropdown, 150);
            }
        });
        item.addEventListener("focusin", (event) => {
            if (event.target.matches(":focus-visible")) openDropdown(item);
        });
        item.addEventListener("focusout", (event) => {
            if (current === item && !item.contains(event.relatedTarget) && !item.matches(":hover")) {
                closeDropdown();
            }
        });
    });

    navbar.classList.add("dropdown-managed");
    navbar.addEventListener("della:language-open", closeDropdown);
    navbar.querySelector(".search-link")?.addEventListener("click", closeDropdown);
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !current) return;
        if (current.contains(document.activeElement)) current.querySelector("a")?.focus();
        closeDropdown();
    });
    window.addEventListener("blur", closeDropdown);
    window.addEventListener("pagehide", closeDropdown);
    window.addEventListener("resize", () => {
        if (current && !menu?.getClientRects().length) closeDropdown();
    });
}


/* =========================================================
   NAVBAR SCROLL HIDE / SHOW
========================================================= */

function getNavbarScrollTop() {
    const scrollingElement = document.scrollingElement || document.documentElement;
    const maxScrollTop = Math.max(0, scrollingElement.scrollHeight - scrollingElement.clientHeight);

    return Math.min(Math.max(0, window.scrollY), maxScrollTop);
}

let lastScrollTop = getNavbarScrollTop();

function handleNavbarScroll() {
    if (!navbar || document.body.style.position === "fixed") return;

    const currentScroll = getNavbarScrollTop();

    if (navbar.classList.contains("dropdown-active") || currentScroll <= 100 || currentScroll < lastScrollTop) {
        navbar.classList.remove("nav-hidden");
    } else if (currentScroll > lastScrollTop) {
        navbar.classList.add("nav-hidden");
    }

    lastScrollTop = currentScroll;
}

window.addEventListener(
    "scroll",
    handleNavbarScroll,
    { passive: true }
);


/* =========================================================
   MOBILE MENU
========================================================= */

const mobileMenuBtn =
    document.querySelector(".mobile-menu-btn");

const mobileMenuPanel =
    document.querySelector(".mobile-menu-panel");

let savedScrollPosition = 0;

function lockPageScroll() {

    savedScrollPosition = window.scrollY;

    document.body.style.position = "fixed";
    document.body.style.top =
        `-${savedScrollPosition}px`;

    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
}

function unlockPageScroll() {

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    document.body.style.overflow = "";

    /*
       Restore the position from before the
       mobile menu was opened.
    */
    window.scrollTo({
        top: savedScrollPosition,
        left: 0,
        behavior: "instant"
    });
    lastScrollTop = getNavbarScrollTop();
}

if (mobileMenuBtn && mobileMenuPanel) {
    const company = mobileMenuPanel.querySelector(".mobile-company");

    function syncMobileMenu() {
        const open = mobileMenuPanel.classList.contains("active");
        mobileMenuBtn.setAttribute("aria-expanded", String(open));
        mobileMenuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        mobileMenuBtn.dataset.i18nAriaLabel = open ? "nav.closeMenu" : "nav.openMenu";
        window.dellaI18n?.applyTranslations(mobileMenuBtn);
        mobileMenuPanel.inert = !open;
        mobileMenuPanel.setAttribute("aria-hidden", String(!open));
        if (company && !open) company.open = false;
        if (company && open) {
            const link = mobileMenuPanel.querySelector("a:not(.active)");
            const style = getComputedStyle(link);
            company.style.color = style.color;
            company.querySelector("summary").style.fontSize = style.fontSize;
        }
    }

    syncMobileMenu();
    new MutationObserver(syncMobileMenu).observe(mobileMenuPanel, {
        attributes: true,
        attributeFilter: ["class"]
    });

    mobileMenuBtn.addEventListener(
        "click",
        () => {

            const icon =
                mobileMenuBtn.querySelector(
                    ".material-icons"
                );

            const isOpening =
                !mobileMenuPanel.classList.contains(
                    "active"
                );

            mobileMenuPanel.classList.toggle(
                "active"
            );

            if (isOpening) {

                if (icon) {
                    icon.textContent = "close";
                }

                lockPageScroll();

            } else {

                if (icon) {
                    icon.textContent = "menu";
                }

                unlockPageScroll();
            }
        }
    );


    mobileMenuPanel
        .querySelectorAll("a")
        .forEach((link) => {

            link.addEventListener(
                "click",
                () => {

                    mobileMenuPanel.classList.remove(
                        "active"
                    );

                    const icon =
                        mobileMenuBtn.querySelector(
                            ".material-icons"
                        );

                    if (icon) {
                        icon.textContent = "menu";
                    }

                    unlockPageScroll();
                }
            );
        });
}


/* =========================================================
   MOBILE FOOTER ACCORDION
========================================================= */

const footerToggles =
    document.querySelectorAll(".footer-toggle");

footerToggles.forEach((toggle) => {

    toggle.addEventListener(
        "click",
        () => {

            const footerCol =
                toggle.closest(".footer-col");

            const footerIcon =
                toggle.querySelector(
                    ".footer-icon"
                );

            if (!footerCol) return;

            footerCol.classList.toggle(
                "active"
            );

            if (!footerIcon) return;

            footerIcon.textContent =
                footerCol.classList.contains(
                    "active"
                )
                    ? "−"
                    : "+";
        }
    );
});


/* =========================================================
   HOMEPAGE SCROLL REVEAL — FIXED
   - Strong visible entrance animation
   - Separate from common.js .is-visible
   - Two animation frames are used so the browser paints
     the hidden state BEFORE reveal-active is applied
   - Reveal happens only once
========================================================= */

function initializeHomepageReveal() {

    const revealItems =
        document.querySelectorAll(".scroll-reveal");

    if (!revealItems.length) return;

    /*
       Establish the hidden CSS state.

       Your CSS uses:
       html.reveal-ready .scroll-reveal
    */
    document.documentElement.classList.add(
        "reveal-ready"
    );

    /*
       Make sure every reveal element starts
       without the visible class.
    */
    revealItems.forEach((item) => {
        item.classList.remove("reveal-active");
    });

    /*
       Wait two animation frames.

       This gives the browser enough time to render
       the hidden position first.

       Without this, items already close to the viewport
       can instantly become visible without showing
       the actual entrance animation.
    */
    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            /*
               Fallback for older browsers that do not
               support IntersectionObserver.
            */
            if (!("IntersectionObserver" in window)) {

                revealItems.forEach((item) => {
                    item.classList.add(
                        "reveal-active"
                    );
                });

                return;
            }


            const revealObserver =
                new IntersectionObserver(
                    (entries, observer) => {

                        entries.forEach((entry) => {

                            /*
                               Do nothing until the element
                               enters the visible viewport.
                            */
                            if (!entry.isIntersecting) {
                                return;
                            }


                            /*
                               Start reveal animation.
                            */
                            entry.target.classList.add(
                                "reveal-active"
                            );


                            /*
                               IMPORTANT:

                               Stop observing after the
                               animation happens once.

                               This means:
                               - scroll down = reveal
                               - scroll back up = remains visible
                               - scroll down again = does NOT replay
                            */
                            observer.unobserve(
                                entry.target
                            );
                        });
                    },

                    {
                        /*
                           The animation starts when roughly
                           12% of the element enters the viewport.
                        */
                        threshold: 0.12,

                        /*
                           Prevent the animation from triggering
                           too early near the bottom of the screen.
                        */
                        rootMargin:
                            "0px 0px -10% 0px"
                    }
                );


            /*
               Observe every element containing
               the .scroll-reveal class.
            */
            revealItems.forEach((item) => {

                revealObserver.observe(
                    item
                );

            });

        });

    });

}


/* =========================================================
   INITIALIZE SCROLL REVEAL
========================================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeHomepageReveal,
        {
            once: true
        }
    );

} else {

    initializeHomepageReveal();

}
