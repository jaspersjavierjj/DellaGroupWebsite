const VERSION = "della-v5";

const STATIC_CACHE = `della-static-${VERSION}`;
const PAGE_CACHE = `della-pages-${VERSION}`;

/*
=====================================================
CORE FILES
Downloaded when the service worker installs
=====================================================
*/

// Only published static pages may enter the offline navigation cache.
const PUBLIC_PAGES = new Set([
    "/",
    "/index.html",
    "/pages/About.html",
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
]);

function publicPage(url) {
    if (!PUBLIC_PAGES.has(url.pathname)) return false;
    return !url.search || (url.pathname === "/pages/Big_One.html" &&
        /^\?article=(big-one|army-quartermaster|army-artillery)$/.test(url.search));
}

function publicResponse(response, expected) {
    if (!response || response.status !== 200 || response.redirected ||
        response.type !== "basic" || new URL(response.url).origin !== self.location.origin) return false;
    const headers = response.headers;
    return !/private|no-store/i.test(headers.get("cache-control") || "") &&
        !/cookie|authorization|\*/i.test(headers.get("vary") || "") &&
        expected.test(headers.get("content-type") || "");
}

const CORE_FILES = [
    "/",
    "/index.html",
    "/assets/images/img/favicon.webp"
];


/*
=====================================================
INSTALL
=====================================================

Download fresh copies of the core files.

cache: "reload"
= bypass normal browser HTTP cache during installation.
*/

self.addEventListener("install", event => {

    event.waitUntil(
        (async () => {

            const cache = await caches.open(STATIC_CACHE);

            for (const url of CORE_FILES) {

                try {

                    const response = await fetch(url, {
                        cache: "reload"
                    });

                    if (publicResponse(response, url.endsWith(".webp") ? /^image\/webp\b/i : /^text\/html\b/i)) {
                        await cache.put(
                            url,
                            response.clone()
                        );
                    }

                } catch (error) {

                    console.warn(
                        "Core file could not be cached:",
                        url
                    );

                }

            }

        })()
    );

    // Activate the new worker immediately
    self.skipWaiting();
});


/*
=====================================================
ACTIVATE
=====================================================

Delete old Della caches automatically.
=====================================================
*/

self.addEventListener("activate", event => {

    event.waitUntil(
        (async () => {

            const cacheNames = await caches.keys();

            await Promise.all(

                cacheNames.map(cacheName => {

                    const isDellaCache =
                        cacheName.startsWith("della-");

                    const isCurrentCache =
                        cacheName === STATIC_CACHE ||
                        cacheName === PAGE_CACHE;

                    if (
                        isDellaCache &&
                        !isCurrentCache
                    ) {
                        return caches.delete(cacheName);
                    }

                })

            );

            await self.clients.claim();

        })()
    );

});


/*
=====================================================
FETCH
=====================================================
*/

self.addEventListener("fetch", event => {

    const request = event.request;
    const url = new URL(request.url);


    /*
    -------------------------------------------------
    ONLY GET REQUESTS
    -------------------------------------------------
    */

    if (request.method !== "GET") {
        return;
    }


    /*
    -------------------------------------------------
    ONLY DELLA WEBSITE FILES
    -------------------------------------------------
    */

    if (url.origin !== self.location.origin || request.headers.has("Authorization") || request.headers.has("Range")) {
        return;
    }


    /*
    =================================================
    HTML PAGES
    NETWORK FIRST
    =================================================

    Always check Bluehost first.

    If internet/server is unavailable,
    use cached page.
    =================================================
    */

    if (request.mode === "navigate") {
        if (!publicPage(url)) return;

        event.respondWith(

            (async () => {

                try {

                    /*
                    Force browser to revalidate the page
                    with the server.
                    */

                    const networkResponse =
                        await fetch(request, {
                            cache: "no-cache"
                        });


                    if (
                        publicResponse(networkResponse, /^text\/html\b/i)
                    ) {

                        const cache =
                            await caches.open(PAGE_CACHE);

                        await cache.put(
                            request,
                            networkResponse.clone()
                        );

                    }


                    return networkResponse;


                } catch (error) {

                    /*
                    Offline/server failure:
                    use cached page.
                    */

                    const cachedPage =
                        await caches.match(request, { cacheName: PAGE_CACHE }) ||
                        await caches.match(request, { cacheName: STATIC_CACHE });

                    if (cachedPage) {
                        return cachedPage;
                    }


                    /*
                    Final offline fallback
                    */

                    const homePage =
                        await caches.match("/index.html", { cacheName: STATIC_CACHE });

                    if (homePage) {
                        return homePage;
                    }


                    return Response.error();

                }

            })()

        );

        return;
    }


    /*
    =================================================
    STATIC FILES
    NETWORK FIRST
    =================================================

    Check with the server on each request so updated
    files appear immediately. Keep successful responses
    in Cache Storage for offline fallback.
    =================================================
    */

    if (!url.pathname.startsWith("/assets/") || (url.search && !/^\?v=[a-z0-9._-]+$/i.test(url.search))) return;
    const expected = {
        style: /^text\/css\b/i,
        script: /^(text|application)\/javascript\b/i,
        image: /^image\/(webp|jpeg|png)\b/i,
        font: /^font\//i
    };
    const CACHEABLE_TYPES = [
        "style",
        "script",
        "image",
        "font"
    ];


    if (
        CACHEABLE_TYPES.includes(
            request.destination
        )
    ) {

        event.respondWith(
            (async () => {
                try {
                    const networkResponse = await fetch(request, {
                        cache: "no-cache"
                    });

                    if (publicResponse(networkResponse, expected[request.destination])) {
                        const cache = await caches.open(STATIC_CACHE);

                        event.waitUntil(
                            cache.put(request, networkResponse.clone())
                                .catch(error => {
                                    console.warn(
                                        "Static file could not be cached:",
                                        url.pathname,
                                        error
                                    );
                                })
                        );
                    }

                    return networkResponse;
                } catch (error) {
                    const cachedResponse =
                        await caches.match(request, { cacheName: STATIC_CACHE });

                    if (cachedResponse) {
                        return cachedResponse;
                    }

                    console.warn(
                        "Static file is unavailable online and in cache:",
                        url.pathname,
                        error
                    );

                    return Response.error();
                }
            })()
        );

    }

});