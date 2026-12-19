
import * as THREE from
    "https://cdn.jsdelivr.net/npm/three@0.185.0/build/three.module.js";


/* =====================================================
   THREE.JS COMPATIBILITY CHECK
===================================================== */

console.log(
    "[DELLA] Three.js revision:",
    THREE.REVISION
);

console.log(
    "[DELLA] Matrix compatibility:",
    typeof THREE.Matrix4.prototype.determinantAffine
);


/* =====================================================
   DELLA GLOBAL INTERACTIVE SYSTEM
   VERSION 2.2.1 — SATELLITE CLOUDS
===================================================== */

(() => {

    "use strict";

    /* =================================================
       DOM ELEMENTS
    ================================================= */

    const container =
        document.getElementById("dg-globe");

    const loading =
        document.getElementById("dg-loading");

    const locationsPanel =
        document.getElementById("dg-locations");

    const detailsPanel =
        document.getElementById("dg-details");

    const coordinateDisplay =
        document.getElementById("dg-coordinates");

    const rotationButton =
        document.getElementById("dg-rotation");

    const resetButton =
        document.getElementById("dg-reset");


    if (!container) return;


    /* =================================================
       CONFIGURATION
    ================================================= */

    
    const CONFIG = {

        globeColor: "#14271a",

        atmosphereColor: "#8ba96b",

        landColor: "#a3bd88",

        markerColor: "#d4f5b0",

        activeColor: "#ffffff",

        rotationSpeed: 0.25,

        initialView: {

            lat: 15,

            lng: 110,

            altitude: 1.85

        }

    };



    /* =====================================================
    ATMOSPHERIC RADAR CONFIGURATION
    ===================================================== */
    
    const RADAR_CONFIG = {

        enabled: true,

        sizeMultiplier: 1.07,

        minimumSize: 40,

        updateThreshold: 0.5

    };


    /* =====================================================
    ADVANCED LOCATION BEAM CONFIGURATION
    ===================================================== */

    const BEAM_CONFIG = {

        enabled: true,

        height: 0.28,

        width: 0.012,

        glowWidth: 0.035,

        color: "#b6e58e",

        activeColor: "#ffffff",

        opacity: 0.85,

        activeOpacity: 1.0,

        glowOpacity: 0.22,

        activeGlowOpacity: 0.38,

        segments: 12

    };

    const locationBeams = new Map();


    const radarSystem =

        document.getElementById("dg-radar-system");

    let lastRadarSize = 0;

    let radarResizeObserver = null;

    let radarVisibilityObserver = null;


    /* =====================================================
    V1.4 — GEOGRAPHICAL OUTLINE CONFIGURATION
    ===================================================== */

    const OUTLINE_CONFIG = {

        enabled: true,

        coastlineColor: "rgba(163, 189, 136, 0.65)",

        boundaryColor: "rgba(138, 148, 96, 0.30)",

        altitude: 0.008,

        resolution: 2,

        stroke: null

    };


    /* =====================================================
    V2.0 — VISUALIZATION MODE CONFIGURATION
    ===================================================== */

    const VIEW_CONFIG = {

        tactical: {

            id: "01",

            name: "TACTICAL",

            enabled: true

        },

        terrain: {

            id: "02",

            name: "TERRAIN",

            enabled: false

        },

        satellite: {

            id: "03",

            name: "SATELLITE",

            enabled: true,

            texture: "/assets/images/globe/earth-satellite.jpg"

        },

        night: {

            id: "04",

            name: "NIGHT",

            enabled: true,

            texture:
                "/assets/images/globe/earth-night.jpg",

            atmosphereColor: "#496b9b",

            atmosphereAltitude: 0.12

        }

    };

    
    /* =====================================================
    V2.1.1 — ADAPTIVE VISUALIZATION COLOR SYSTEM
    ===================================================== */

    const VIEW_COLORS = {

        tactical: {

            beamColor: "#b6e58e",

            activeBeamColor: "#ffffff",

            pulseColor: "184, 231, 143",

            atmosphereColor: "#8ba96b",

            atmosphereAltitude: 0.16

        },

        terrain: {

            beamColor: "#c3b47c",

            activeBeamColor: "#ffffff",

            pulseColor: "195, 180, 124",

            atmosphereColor: "#857a4e",

            atmosphereAltitude: 0.14

        },

        satellite: {

            beamColor: "#86caff",

            activeBeamColor: "#ffffff",

            pulseColor: "134, 202, 255",

            atmosphereColor: "#79bfff",

            atmosphereAltitude: 0.10

        },

        night: {

            beamColor: "#a8deff",

            activeBeamColor: "#ffffff",

            pulseColor: "168, 222, 255",

            atmosphereColor: "#365b91",

            atmosphereAltitude: 0.07

        }

    };


/* =====================================================
   V2.2.1 — SATELLITE CLOUD CONFIGURATION
===================================================== */

const CLOUD_CONFIG = {

    enabled: true,

    texture: "/assets/images/globe/earth-clouds.png",

    altitude: 0.004,

    opacity: 0.65,

    rotationSpeed: 0.35,

    widthSegments: 96,

    heightSegments: 64

};


/* =====================================================
   CLOUD SYSTEM STATE
===================================================== */

let cloudMesh = null;

let cloudLoadPromise = null;

let cloudAnimationFrame = null;

let cloudLastFrame = null;

let cloudInViewport = false;

let cloudVisibilityObserver = null;



    /* =====================================================
    VISUALIZATION MODE STATE
    ===================================================== */

    const viewButtons = document.querySelectorAll(

        "#della-global-system .dg-view-button"

    );

    const viewLabel =

        document.getElementById("dg-view-label");


    let currentView = "tactical";

    let requestedView = "tactical";

    let tacticalMaterial = null;

    let nightMaterial = null;

    let nightMaterialPromise = null;

    let satelliteMaterialPromise = null;

    let tacticalHexData = [];

    let tacticalOutlineData = [];




    /* =================================================
    GEOGRAPHICAL LOCATIONS
    DELLA GROUP GLOBAL NETWORK / 06

    Coordinates are approximate.
    Countries without confirmed addresses use
    representative geographical coordinates.
    ================================================= */

    const locations = [

        {
            id: "germany",

            name: "Germany",

            region: "CENTRAL EUROPE",

            lat: 49.27,

            lng: 8.70,

            address:
                "Hauptstraße 61-63\n" +
                "D-69231 Rauenberg"
        },

        {
            id: "united-kingdom",

            name: "United Kingdom",

            region: "NORTHERN EUROPE",

            lat: 54.00,

            lng: -2.00,

            address:
                "Part of DELLA Group's global network."
        },

        {
            id: "sweden",

            name: "Sweden",

            region: "NORTHERN EUROPE",

            lat: 62.00,

            lng: 15.00,

            address:
                "Part of DELLA Group's global network."
        },

        {
            id: "bosnia-and-herzegovina",

            name: "Bosnia and Herzegovina",

            region: "SOUTHEAST EUROPE",

            lat: 44.17,

            lng: 17.79,

            address:
                "Part of DELLA Group's global network."
        },

        {
            id: "philippines",

            name: "Philippines",

            region: "SOUTHEAST ASIA",

            lat: 14.25,

            lng: 121.06,

            address:
                "1st Floor Vista Mall Santa Rosa-Tagaytay Road\n" +
                "Don Jose, City of Santa Rosa,\n" +
                "Laguna, Region IV-A (CALABARZON), 4026"
        },

        {
            id: "india",

            name: "India",

            region: "SOUTH ASIA",

            lat: 22.00,

            lng: 79.00,

            address:
                "Part of DELLA Group's global network."
        }

    ];


    /* =================================================
       SYSTEM STATE
    ================================================= */

    let globe;

    let controls;

    let activeLocation = null;

    let clickPulses = [];

    let globeReady = false;

    let autoRotate = !window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* =================================================
       CREATE LOCATION DIRECTORY
    ================================================= */

    function createLocationDirectory() {

        locationsPanel.innerHTML = "";

        const directoryTitle = document.querySelector(
            "#della-global-system .dg-sidebar-title"
        );

        if (directoryTitle) {
            directoryTitle.textContent =
                `NETWORK LOCATIONS / ${
                    String(locations.length).padStart(2, "0")
                }`;
        }

        locations.forEach(location => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "dg-location";

            button.dataset.location = location.id;

            button.setAttribute("aria-pressed", "false");

            const name =
                document.createElement("strong");

            name.textContent = location.name;

            const region =
                document.createElement("small");

            region.textContent = location.region;

            button.append(name, region);

            button.addEventListener("click", () => {

                selectLocation(location);

            });

            locationsPanel.appendChild(button);

        });

    }


    /* =================================================
       FORMAT GEOGRAPHIC COORDINATES
    ================================================= */

    function formatCoordinates(lat, lng) {

        const latitude =
            Math.abs(lat).toFixed(2);

        const longitude =
            Math.abs(lng).toFixed(2);

        const latDirection =
            lat >= 0 ? "N" : "S";

        const lngDirection =
            lng >= 0 ? "E" : "W";

        return (

            `${latitude}° ${latDirection} / ` +
            `${longitude}° ${lngDirection}`

        );

    }


    /* =================================================
       UPDATE LOCATION INFORMATION
    ================================================= */

    function updateLocationDetails(location) {

        detailsPanel.replaceChildren();

        const title =
            document.createElement("h2");

        title.textContent = location.name;

        const address =
            document.createElement("p");

        address.className = "dg-detail-address";

        address.textContent = location.address;

        const coordinates =
            document.createElement("p");

        coordinates.className =
            "dg-detail-coordinate";

        coordinates.textContent =
            formatCoordinates(
                location.lat,
                location.lng
            );

        detailsPanel.append(

            title,
            address,
            coordinates

        );

    }


    /* =================================================
       SELECT LOCATION
    ================================================= */

    function selectLocation(location) {

        activeLocation = location.id;

        autoRotate = false;

        if (controls) {

            controls.autoRotate = false;

        }

        updateRotationButton();

        document.querySelectorAll(
            "#dg-locations .dg-location"
        ).forEach(button => {

            const selected =

                button.dataset.location === location.id;

            button.classList.toggle(
                "active",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });


        container.querySelectorAll(
            ".dg-marker"
        ).forEach(marker => {

            marker.classList.toggle(

                "active",

                marker.dataset.location === location.id

            );

        });

        updateLocationDetails(location);

        coordinateDisplay.textContent =

            formatCoordinates(

                location.lat,

                location.lng

            );


        if (!globeReady) return;


        /* Smooth camera transition */

        globe.pointOfView({

            lat: location.lat,

            lng: location.lng,

            altitude: 1.65

        }, 1400);


        /* Create radar pulse */

        createPulse(

            location.lat,

            location.lng

        );


        /* Refresh marker colors */

       /* Update advanced light beam illumination */

        updateLocationBeams();

    }


    /* =================================================
       RADAR RING DATA
    ================================================= */

    function updateRings() {

        if (!globeReady) return;

        const permanentRings = locations.map(location => ({

            lat: location.lat,

            lng: location.lng,

            maxRadius: 3.5,

            speed: 2.2,

            repeat: 1800,

            permanent: true

        }));


        globe.ringsData([

            ...permanentRings,

            ...clickPulses

        ]);

    }


    /* =================================================
       CLICK GENERATED PULSE
    ================================================= */

    function createPulse(lat, lng) {

        const pulse = {

            lat,

            lng,

            maxRadius: 18,

            speed: 7,

            repeat: 4000,

            permanent: false

        };

        clickPulses.push(pulse);


        /* Limit excessive click-generated effects */

        if (clickPulses.length > 12) {

            clickPulses.shift();

        }

        updateRings();


        /* Remove expired waves */

        setTimeout(() => {

            clickPulses = clickPulses.filter(

                item => item !== pulse

            );

            updateRings();

        }, 3500);

    }


    /* =================================================
       CREATE HTML GLOBE MARKERS
    ================================================= */

    function createMarker(location) {

        const marker =
            document.createElement("button");

        marker.type = "button";

        marker.className = "dg-marker";

        marker.dataset.location = location.id;

        marker.setAttribute(

            "aria-label",

            `Select ${location.name}`

        );


        if (location.id === activeLocation) {

            marker.classList.add("active");

        }


        const core =
            document.createElement("span");

        core.className = "dg-marker-core";


        const ring =
            document.createElement("span");

        ring.className = "dg-marker-ring";


        const name =
            document.createElement("span");

        name.className = "dg-marker-name";

        name.textContent =
            location.name.toUpperCase();


        marker.append(

            core,

            ring,

            name

        );


        marker.addEventListener("pointerdown", event => {

            event.stopPropagation();

        });


        marker.addEventListener("click", event => {

            event.stopPropagation();

            selectLocation(location);

        });


        return marker;

    }


    /* =================================================
       ROTATION CONTROLS
    ================================================= */

    function updateRotationButton() {

        rotationButton.textContent = autoRotate

            ? "Pause rotation"

            : "Resume rotation";

        rotationButton.setAttribute(

            "aria-pressed",

            String(!autoRotate)

        );

    }


    rotationButton.addEventListener("click", () => {

        autoRotate = !autoRotate;

        if (controls) {

            controls.autoRotate = autoRotate;

        }

        updateRotationButton();

    });


    /* =================================================
       RESET SYSTEM
    ================================================= */

    resetButton.addEventListener("click", () => {

        activeLocation = null;

        clickPulses = [];

        autoRotate = !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


        if (controls) {

            controls.autoRotate = autoRotate;

        }


        if (globeReady) {

            globe.pointOfView(

                CONFIG.initialView,

                1200

            );

            updateLocationBeams();

        }


        document.querySelectorAll(

            "#dg-locations .dg-location"

        ).forEach(button => {

            button.classList.remove("active");

            button.setAttribute("aria-pressed", "false");

        });


        container.querySelectorAll(

            ".dg-marker"

        ).forEach(marker => {

            marker.classList.remove("active");

        });


        detailsPanel.textContent =

            "Select a location to explore the global network.";


        coordinateDisplay.textContent =

            "LAT -- / LNG --";


        updateRings();

        updateRotationButton();

    });

    
    /* =====================================================
    ATMOSPHERIC RADAR SYSTEM
    ===================================================== */

    function updateRadarSize() {

        if (

            !RADAR_CONFIG.enabled ||

            !radarSystem ||

            !globe

        ) return;


        const camera = globe.camera();

        const globeRadius = globe.getGlobeRadius();

        const viewportHeight = container.clientHeight;


        if (

            !camera ||

            !camera.isPerspectiveCamera ||

            viewportHeight <= 0

        ) return;


        /* Distance between camera and globe center */

        const cameraDistance =

            camera.position.length();


        if (cameraDistance <= globeRadius) return;


        /* Convert vertical field of view to radians */

        const effectiveFov =

            typeof camera.getEffectiveFOV === "function"

                ? camera.getEffectiveFOV()

                : camera.fov;


        const verticalFov =

            effectiveFov * Math.PI / 180;


        /* Calculate projected globe diameter */

        const projectedDiameter =

            viewportHeight * globeRadius /

            (

                Math.sqrt(

                    cameraDistance * cameraDistance -

                    globeRadius * globeRadius

                )

                * Math.tan(verticalFov / 2)

            );


        /* Position radar slightly outside Earth */

        const radarSize = Math.max(

            RADAR_CONFIG.minimumSize,

            projectedDiameter *

            RADAR_CONFIG.sizeMultiplier

        );


        /* Avoid unnecessary DOM updates */

        if (

            Math.abs(radarSize - lastRadarSize) <

            RADAR_CONFIG.updateThreshold

        ) return;


        lastRadarSize = radarSize;


        radarSystem.style.setProperty(

            "--dg-radar-size",

            `${radarSize.toFixed(2)}px`

        );

    }


    /* =====================================================
    INITIALIZE ATMOSPHERIC RADAR
    ===================================================== */

    function initializeRadarSystem() {

        if (

            !RADAR_CONFIG.enabled ||

            !radarSystem ||

            !globe ||

            !controls

        ) return;


        /* Synchronize with zoom and camera movement */

        controls.addEventListener(

            "change",

            updateRadarSize

        );


        /* Synchronize with viewport resizing */

        radarResizeObserver =

            new ResizeObserver(() => {

                requestAnimationFrame(

                    updateRadarSize

                );

            });

        radarResizeObserver.observe(container);


        /* Suspend CSS animations outside viewport */

        if ("IntersectionObserver" in window) {

            radarVisibilityObserver =

                new IntersectionObserver(

                    entries => {

                        entries.forEach(entry => {

                            radarSystem.classList.toggle(

                                "is-suspended",

                                !entry.isIntersecting

                            );

                        });

                    },

                    {

                        threshold: 0.05

                    }

                );

            radarVisibilityObserver.observe(

                container

            );

        }


        /* First radar size calculation */

        requestAnimationFrame(() => {

            updateRadarSize();

            radarSystem.classList.add(

                "is-ready"

            );

        });


        console.log(

            "[DELLA] Atmospheric Radar System initialized."

        );

    }


    /* =====================================================
    V1.3 — ADVANCED LOCATION LIGHT BEAMS
    ===================================================== */


    /* =====================================================
    CREATE GRADIENT BEAM MATERIAL
    ===================================================== */

    function createBeamMaterial(color, opacity) {

        return new THREE.ShaderMaterial({

            uniforms: {

                uColor: {

                    value: new THREE.Color(color)

                },

                uOpacity: {

                    value: opacity

                }

            },


            vertexShader: `

                varying vec2 vUv;

                void main() {

                    vUv = uv;

                    gl_Position =

                        projectionMatrix *

                        modelViewMatrix *

                        vec4(position, 1.0);

                }

            `,


            fragmentShader: `

                uniform vec3 uColor;

                uniform float uOpacity;

                varying vec2 vUv;

                void main() {

                    float gradient =

                        pow(

                            max(0.0, 1.0 - vUv.y),

                            2.0

                        );


                    float alpha =

                        gradient * uOpacity;


                    gl_FragColor = vec4(

                        uColor,

                        alpha

                    );

                }

            `,


            transparent: true,

            depthWrite: false,

            depthTest: true,

            blending: THREE.AdditiveBlending,

            side: THREE.DoubleSide,

            toneMapped: false

        });

    }


    /* =====================================================
    CREATE SINGLE LOCATION BEAM
    ===================================================== */

    function createLocationBeam(location) {

        const globeRadius = globe.getGlobeRadius();


        /* Convert configuration to world units */

        const beamHeight =

            globeRadius * BEAM_CONFIG.height;

        const beamWidth =

            globeRadius * BEAM_CONFIG.width;

        const glowWidth =

            globeRadius * BEAM_CONFIG.glowWidth;


        /* Create parent beam group */

        const group = new THREE.Group();


        /* =============================================
        INNER LIGHT SHAFT
        ============================================= */

        const coreGeometry =

            new THREE.CylinderGeometry(

                beamWidth * 0.12,

                beamWidth,

                beamHeight,

                BEAM_CONFIG.segments,

                1,

                true

            );


        coreGeometry.translate(

            0,

            beamHeight / 2,

            0

        );


        const coreMaterial =

            createBeamMaterial(

                BEAM_CONFIG.color,

                BEAM_CONFIG.opacity

            );


        const coreBeam =

            new THREE.Mesh(

                coreGeometry,

                coreMaterial

            );


        /* =============================================
        OUTER DIFFUSED GLOW
        ============================================= */

        const glowGeometry =

            new THREE.CylinderGeometry(

                glowWidth * 0.15,

                glowWidth,

                beamHeight * 1.12,

                BEAM_CONFIG.segments,

                1,

                true

            );


        glowGeometry.translate(

            0,

            beamHeight * 1.12 / 2,

            0

        );


        const glowMaterial =

            createBeamMaterial(

                BEAM_CONFIG.color,

                BEAM_CONFIG.glowOpacity

            );


        const glowBeam =

            new THREE.Mesh(

                glowGeometry,

                glowMaterial

            );


        /* =============================================
        BEAM ORIGIN
        ============================================= */

        const originGeometry =

            new THREE.SphereGeometry(

                globeRadius * 0.009,

                12,

                8

            );


        const originMaterial =

            new THREE.MeshBasicMaterial({

                color: BEAM_CONFIG.color,

                transparent: true,

                opacity: 0.95,

                toneMapped: false

            });


        const origin =

            new THREE.Mesh(

                originGeometry,

                originMaterial

            );


        /* Assemble beam */

        group.add(

            glowBeam,

            coreBeam,

            origin

        );


        /* Decorative beams must not intercept clicks */

        group.traverse(object => {

            object.raycast = () => {};

        });


        /* Store references for future updates */

        locationBeams.set(location.id, {

            group,

            coreMaterial,

            glowMaterial,

            originMaterial

        });


        return group;

    }


    /* =====================================================
    POSITION BEAM ON EARTH SURFACE
    ===================================================== */

    function positionLocationBeam(group, location) {

        const coords = globe.getCoords(

            location.lat,

            location.lng,

            0.012

        );


        const position = new THREE.Vector3(

            coords.x,

            coords.y,

            coords.z

        );


        group.position.copy(position);


        /* Calculate outward surface direction */

        const outwardDirection =

            position.clone().normalize();


        /* Align the beam's vertical Y axis outward */

        group.quaternion.setFromUnitVectors(

            new THREE.Vector3(0, 1, 0),

            outwardDirection

        );

    }



/* =====================================================
   UPDATE ADAPTIVE LOCATION BEAMS
===================================================== */

function updateLocationBeams() {

    const palette =

        VIEW_COLORS[currentView] ||

        VIEW_COLORS.tactical;


    locationBeams.forEach((beam, id) => {

        const selected =

            id === activeLocation;


        const color = selected

            ? palette.activeBeamColor

            : palette.beamColor;


        /* Update concentrated beam core */

        beam.coreMaterial.uniforms

            .uColor.value.set(color);


        beam.coreMaterial.uniforms

            .uOpacity.value = selected

                ? BEAM_CONFIG.activeOpacity

                : BEAM_CONFIG.opacity;


        /* Update surrounding beam glow */

        beam.glowMaterial.uniforms

            .uColor.value.set(color);


        beam.glowMaterial.uniforms

            .uOpacity.value = selected

                ? BEAM_CONFIG.activeGlowOpacity

                : BEAM_CONFIG.glowOpacity;


        /* Update luminous origin */

        beam.originMaterial.color.set(color);

    });

}


    /* =====================================================
    INITIALIZE ADVANCED LOCATION BEAMS
    ===================================================== */

    function initializeLocationBeams() {

        if (

            !BEAM_CONFIG.enabled ||

            !globe

        ) return;


        globe

            .customThreeObject(location => {

                const beam =

                    createLocationBeam(location);

                positionLocationBeam(

                    beam,

                    location

                );

                return beam;

            })


            .customThreeObjectUpdate(

                (beam, location) => {

                    positionLocationBeam(

                        beam,

                        location

                    );

                }

            )


            .customLayerData(locations);


        console.log(

            "[DELLA] Advanced Location Beams initialized."

        );

    }

/* =====================================================
   V1.4 — ILLUMINATED GEOGRAPHICAL OUTLINES
===================================================== */


/* =====================================================
   NORMALIZE GEOGRAPHICAL COORDINATES
===================================================== */

function outlineCoordinateKey(coordinate) {

    let lng = Number(coordinate[0]);

    const lat = Number(coordinate[1]);

    /* Normalize the international date line */

    if (lng === 180) {

        lng = -180;

    }

    return (

        `${lng.toFixed(5)},${lat.toFixed(5)}`

    );

}


/* =====================================================
   EXTRACT GEOGRAPHICAL OUTLINE SEGMENTS
===================================================== */

function extractGeographicalOutlines(features) {

    const edgeMap = new Map();

    const outlinePaths = [];


    /* Register individual geographical edges */

    function registerRing(ring) {

        if (!Array.isArray(ring)) return;

        for (let i = 0; i < ring.length - 1; i++) {

            const start = ring[i];

            const end = ring[i + 1];


            const startKey =

                outlineCoordinateKey(start);

            const endKey =

                outlineCoordinateKey(end);


            if (startKey === endKey) continue;


            /* Create an order-independent edge key */

            const edgeKey =

                startKey < endKey

                    ? `${startKey}|${endKey}`

                    : `${endKey}|${startKey}`;


            if (edgeMap.has(edgeKey)) {

                edgeMap.get(edgeKey).count++;

            } else {

                edgeMap.set(edgeKey, {

                    count: 1

                });

            }

        }

    }


    /* Extract polygon rings */

    const allRings = [];

    features.forEach(feature => {

        const geometry = feature.geometry;

        if (!geometry) return;


        if (geometry.type === "Polygon") {

            geometry.coordinates.forEach(ring => {

                allRings.push(ring);

                registerRing(ring);

            });

        }


        if (geometry.type === "MultiPolygon") {

            geometry.coordinates.forEach(polygon => {

                polygon.forEach(ring => {

                    allRings.push(ring);

                    registerRing(ring);

                });

            });

        }

    });


    /* =============================================
       CLASSIFY COASTLINES AND SHARED BOUNDARIES
    ============================================= */

    const processedEdges = new Set();

    allRings.forEach(ring => {

        let currentPath = [];

        let currentType = null;


        function savePath() {

            if (currentPath.length > 1) {

                outlinePaths.push({

                    type: currentType,

                    points: currentPath

                });

            }

            currentPath = [];

        }


        for (let i = 0; i < ring.length - 1; i++) {

            const start = ring[i];

            const end = ring[i + 1];


            const startKey =

                outlineCoordinateKey(start);

            const endKey =

                outlineCoordinateKey(end);


            if (startKey === endKey) continue;


            const edgeKey =

                startKey < endKey

                    ? `${startKey}|${endKey}`

                    : `${endKey}|${startKey}`;


            /* Avoid rendering duplicate borders */

            if (processedEdges.has(edgeKey)) {

                savePath();

                currentType = null;

                continue;

            }

            processedEdges.add(edgeKey);


            const edge = edgeMap.get(edgeKey);

            const type = edge.count > 1

                ? "boundary"

                : "coastline";


            /* Start a new path when type changes */

            if (type !== currentType) {

                savePath();

                currentType = type;

            }


            if (currentPath.length === 0) {

                currentPath.push(start);

            }

            currentPath.push(end);

        }


        savePath();

    });


    return outlinePaths;

}


/* =====================================================
   INITIALIZE GEOGRAPHICAL OUTLINES
===================================================== */

function initializeGeographicalOutlines(features) {

    if (

        !OUTLINE_CONFIG.enabled ||

        !globe ||

        !Array.isArray(features)

    ) return;


    console.time(

        "[DELLA] Geographical Outlines"

    );


    const geographicalPaths =

        extractGeographicalOutlines(features);


    /* =============================================
       CONFIGURE GLOBE PATH LAYER
    ============================================= */

    globe

        .pathPoints(path => path.points)

        .pathPointLat(point => point[1])

        .pathPointLng(point => point[0])

        .pathPointAlt(OUTLINE_CONFIG.altitude)

        .pathColor(path =>

            path.type === "boundary"

                ? OUTLINE_CONFIG.boundaryColor

                : OUTLINE_CONFIG.coastlineColor

        )

        .pathStroke(OUTLINE_CONFIG.stroke)

        .pathResolution(OUTLINE_CONFIG.resolution)

        .pathTransitionDuration(0)

        .pathsData(geographicalPaths);


    console.timeEnd(

        "[DELLA] Geographical Outlines"

    );


    console.log(

        "[DELLA] Geographical Outlines initialized:",

        geographicalPaths.length,

        "paths"

    );

}

    
        /* =====================================================
        V2.0 — VISUALIZATION MODE CONTROLLER
        ===================================================== */


        /* =====================================================
        UPDATE VISUALIZATION BUTTONS
        ===================================================== */

        function updateViewInterface() {

            viewButtons.forEach(button => {

                const mode = button.dataset.view;

                const selected = mode === currentView;

                const loadingView =

                    mode === requestedView &&

                    requestedView !== currentView;

                button.classList.toggle(

                    "active",

                    selected

                );

                button.classList.toggle(

                    "is-loading",

                    loadingView

                );

                button.setAttribute(

                    "aria-pressed",

                    String(selected)

                );

                button.setAttribute(

                    "aria-busy",

                    String(loadingView)

                );

            });


            if (viewLabel) {

                viewLabel.textContent =

                    `GLOBAL VIEW / ${VIEW_CONFIG[currentView].id}`;

            }


            const system =

                container.closest(".dg-system");


            if (system) {

                system.dataset.view = currentView;

            }

        }


        /* =====================================================
        LOAD NIGHT EARTH MATERIAL
        ===================================================== */

        async function loadNightMaterial() {

            if (nightMaterial) {

                return nightMaterial;

            }


            if (!nightMaterialPromise) {

                const loader = new THREE.TextureLoader();


                nightMaterialPromise = loader

                    .loadAsync(VIEW_CONFIG.night.texture)

                    .then(texture => {

                        /* Correct color interpretation */

                        texture.colorSpace =

                            THREE.SRGBColorSpace;


                        /* Improve texture clarity */

                        texture.anisotropy = Math.min(

                            4,

                            globe.renderer()
                                .capabilities
                                .getMaxAnisotropy()

                        );


                        /* Unlit nighttime Earth material */

                        nightMaterial =

                            new THREE.MeshBasicMaterial({

                                map: texture,

                                color: "#ffffff",

                                toneMapped: false

                            });


                        return nightMaterial;

                    })

                    .catch(error => {

                        nightMaterialPromise = null;

                        throw error;

                    });

            }


            return nightMaterialPromise;

        }


        /* =====================================================
        APPLY TACTICAL VIEW
        ===================================================== */

        // V2.2 — Satellite texture, loaded once on demand.
        function loadSatelliteMaterial() {
            if (!satelliteMaterialPromise) {
                satelliteMaterialPromise = new THREE.TextureLoader()
                    .loadAsync(VIEW_CONFIG.satellite.texture)
                    .then(texture => {
                        texture.colorSpace = THREE.SRGBColorSpace;
                        texture.anisotropy = Math.min(4,
                            globe.renderer().capabilities.getMaxAnisotropy());
                        return new THREE.MeshPhongMaterial({
                            map: texture,
                            color: "#ffffff",
                            emissive: "#ffffff",
                            emissiveMap: texture,
                            emissiveIntensity: 0.18,
                            specular: "#182432",
                            shininess: 18,
                            toneMapped: false
                        });
                    })
                    .catch(error => {
                        satelliteMaterialPromise = null;
                        throw error;
                    });
            }
            return satelliteMaterialPromise;
        }

        function applySatelliteView(material) {
            globe.globeMaterial(material);
            globe.hexPolygonsData([]);
            globe.pathsData([]);
            globe.showGraticules(false);
        }

        function applyTacticalView() {

            globe.globeMaterial(tacticalMaterial);


            /* Restore digital continents */

            globe.hexPolygonsData(

                tacticalHexData

            );


            /* Restore geographical outlines */

            globe.pathsData(

                tacticalOutlineData

            );


            /* Restore tactical atmosphere */

            globe

                .showGraticules(true)

                .atmosphereColor(

                    CONFIG.atmosphereColor

                )

                .atmosphereAltitude(0.16);

        }


        /* =====================================================
        APPLY NIGHT VIEW
        ===================================================== */

        function applyNightView(material) {

            globe.globeMaterial(material);


            /* Remove tactical geographical dots */

            globe.hexPolygonsData([]);


            /* Hide illuminated geographical outlines */

            globe.pathsData([]);


            /* Hide geographical grid */

            globe.showGraticules(false);


            /* Configure nighttime atmosphere */

            globe

                .atmosphereColor(

                    VIEW_CONFIG.night.atmosphereColor

                )

                .atmosphereAltitude(

                    VIEW_CONFIG.night.atmosphereAltitude

                );

        }


/* =====================================================
   V2.1.1 — APPLY ADAPTIVE VISUALIZATION COLORS
===================================================== */

function applyViewColors() {

    if (!globe) return;


    const palette =

        VIEW_COLORS[currentView] ||

        VIEW_COLORS.tactical;


    /* =============================================
       UPDATE ATMOSPHERIC ILLUMINATION
    ============================================= */

    globe

        .showAtmosphere(true)

        .atmosphereColor(

            palette.atmosphereColor

        )

        .atmosphereAltitude(

            palette.atmosphereAltitude

        );


    /* =============================================
       UPDATE LOCATION BEAMS
    ============================================= */

    updateLocationBeams();


    /* =============================================
       UPDATE GEOGRAPHICAL RADAR WAVES
    ============================================= */

    globe.ringColor(() => progress =>

        `rgba(${palette.pulseColor}, ${
            Math.max(0, 1 - progress)
        })`

    );


    /* Refresh existing geographical radar rings */

    updateRings();


    console.log(

        `[DELLA] Adaptive colors applied: ${currentView}`

    );

}


/* =====================================================
   V2.2.1 — SATELLITE CLOUD ENGINE
===================================================== */


/* =====================================================
   LOAD CLOUD TEXTURE AND CREATE SPHERE
===================================================== */

async function loadSatelliteClouds() {

    if (!CLOUD_CONFIG.enabled || !globe) {

        return null;

    }

    if (cloudMesh) {

        return cloudMesh;

    }

    if (!cloudLoadPromise) {

        const loader = new THREE.TextureLoader();

        cloudLoadPromise = loader

            .loadAsync(CLOUD_CONFIG.texture)

            .then(texture => {

                texture.colorSpace = THREE.SRGBColorSpace;

                texture.anisotropy = Math.min(

                    4,

                    globe.renderer()
                        .capabilities
                        .getMaxAnisotropy()

                );


                /* Cloud altitude above Earth */

                const radius =

                    globe.getGlobeRadius() *

                    (1 + CLOUD_CONFIG.altitude);


                /* Create spherical cloud layer */

                const geometry = new THREE.SphereGeometry(

                    radius,

                    CLOUD_CONFIG.widthSegments,

                    CLOUD_CONFIG.heightSegments

                );


                /* Transparent cloud material */

                const material = new THREE.MeshPhongMaterial({

                    map: texture,

                    color: "#ffffff",

                    transparent: true,

                    opacity: CLOUD_CONFIG.opacity,

                    alphaTest: 0.02,

                    depthWrite: false,

                    depthTest: true,

                    side: THREE.FrontSide,

                    emissive: "#ffffff",

                    emissiveMap: texture,

                    emissiveIntensity: 0.12,

                    specular: "#000000",

                    shininess: 0,

                    toneMapped: false

                });


                cloudMesh = new THREE.Mesh(

                    geometry,

                    material

                );


                cloudMesh.name = "DELLA_Satellite_Clouds";


                /* Prevent clouds from intercepting clicks */

                cloudMesh.raycast = () => {};


                /* Initially hidden */

                cloudMesh.visible = false;


                /* Add to existing globe scene */

                globe.scene().add(cloudMesh);


                console.log(

                    "[DELLA] Satellite cloud layer loaded."

                );


                return cloudMesh;

            })

            .catch(error => {

                cloudLoadPromise = null;

                throw error;

            });

    }

    return cloudLoadPromise;

}


/* =====================================================
   CLOUD ANIMATION
===================================================== */

function animateSatelliteClouds(timestamp) {

    cloudAnimationFrame = null;


    if (

        currentView !== "satellite" ||

        !cloudMesh ||

        !cloudMesh.visible ||

        !cloudInViewport ||

        document.hidden ||

        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches

    ) {

        cloudLastFrame = null;

        return;

    }


    if (cloudLastFrame === null) {

        cloudLastFrame = timestamp;

    }


    const deltaTime = Math.min(

        (timestamp - cloudLastFrame) / 1000,

        0.05

    );


    cloudLastFrame = timestamp;


    /* Independent atmospheric movement */

    cloudMesh.rotation.y +=

        CLOUD_CONFIG.rotationSpeed *

        Math.PI / 180 *

        deltaTime;


    cloudAnimationFrame = requestAnimationFrame(

        animateSatelliteClouds

    );

}


/* =====================================================
   START CLOUD ANIMATION
===================================================== */

function startSatelliteCloudAnimation() {

    if (

        currentView !== "satellite" ||

        !cloudMesh ||

        !cloudMesh.visible ||

        !cloudInViewport ||

        document.hidden ||

        cloudAnimationFrame !== null ||

        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches

    ) return;


    cloudLastFrame = null;


    cloudAnimationFrame = requestAnimationFrame(

        animateSatelliteClouds

    );

}


/* =====================================================
   STOP CLOUD ANIMATION
===================================================== */

function stopSatelliteCloudAnimation() {

    if (cloudAnimationFrame !== null) {

        cancelAnimationFrame(cloudAnimationFrame);

    }


    cloudAnimationFrame = null;

    cloudLastFrame = null;

}


/* =====================================================
   SYNCHRONIZE CLOUD VISIBILITY
===================================================== */

async function updateSatelliteClouds() {

    /* Hide clouds in all other visualization modes */

    if (

        !CLOUD_CONFIG.enabled ||

        currentView !== "satellite"

    ) {

        if (cloudMesh) {

            cloudMesh.visible = false;

        }

        stopSatelliteCloudAnimation();

        return;

    }


    try {

        const mesh = await loadSatelliteClouds();

        if (!mesh) return;


        /* Prevent delayed textures appearing in other modes */

        if (currentView !== "satellite") {

            return;

        }


        mesh.visible = true;

        startSatelliteCloudAnimation();

    } catch (error) {

        /* Satellite View still works without clouds */

        console.warn(

            "[DELLA] Cloud texture unavailable:",

            error

        );

    }

}


/* =====================================================
   CLOUD VISIBILITY OPTIMIZATION
===================================================== */

function initializeCloudSystem() {

    if (!CLOUD_CONFIG.enabled) return;


    if ("IntersectionObserver" in window) {

        cloudVisibilityObserver =

            new IntersectionObserver(entries => {

                entries.forEach(entry => {

                    cloudInViewport = entry.isIntersecting;

                    if (cloudInViewport) {

                        startSatelliteCloudAnimation();

                    } else {

                        stopSatelliteCloudAnimation();

                    }

                });

            }, {

                threshold: 0

            });


        cloudVisibilityObserver.observe(container);

    } else {

        cloudInViewport = true;

    }


    document.addEventListener(

        "visibilitychange",

        () => {

            if (document.hidden) {

                stopSatelliteCloudAnimation();

            } else {

                startSatelliteCloudAnimation();

            }

        }

    );


    console.log(

        "[DELLA] Cloud system initialized."

    );

}

        /* =====================================================
        SWITCH VISUALIZATION MODE
        ===================================================== */

        async function switchGlobeView(mode) {

            if (

                !globeReady ||

                !VIEW_CONFIG[mode] ||

                !VIEW_CONFIG[mode].enabled

            ) return;


            if (mode === currentView) {
                requestedView = mode;
                loading.hidden = true;
                updateViewInterface();
                updateSatelliteClouds();
                return;
            }
            if (mode === requestedView) return;

            requestedView = mode;
            loading.hidden = true;

            updateViewInterface();


            try {

                if (mode === "night") {

                    const material =

                        await loadNightMaterial();


                    /* Prevent stale asynchronous switches */

                    if (requestedView !== mode) return;


                    applyNightView(material);

                }


                if (mode === "satellite") {
                    const material = await loadSatelliteMaterial();
                    if (requestedView !== mode) return;
                    applySatelliteView(material);
                }

                if (mode === "tactical") {

                    applyTacticalView();

                }


                currentView = mode;


                /* APPLY ADAPTIVE COLORS */

                applyViewColors();

                /* SYNCHRONIZE CLOUD VISIBILITY */

                updateSatelliteClouds();


                console.log(

                    `[DELLA] Visualization mode: ${mode}`

                );


            } catch (error) {

                if (requestedView !== mode) return;


                console.error(

                    "[DELLA] Unable to switch globe view:",

                    error

                );


                requestedView = currentView;
                loading.textContent = `UNABLE TO LOAD ${VIEW_CONFIG[mode].name} VIEW`;
                loading.hidden = false;

            }


            updateViewInterface();

        }


        /* =====================================================
        INITIALIZE VISUALIZATION CONTROLLER
        ===================================================== */

        function initializeViewController() {

            /* Preserve the working tactical material */

            tacticalMaterial = globe.globeMaterial();


            /* Preserve the working geographical datasets */

            tacticalHexData = globe.hexPolygonsData();

            tacticalOutlineData = globe.pathsData();


            /* Register visualization controls */

            viewButtons.forEach(button => {

                button.addEventListener("click", () => {

                    switchGlobeView(

                        button.dataset.view

                    );

                });

            });


            updateViewInterface();


            /* INITIALIZE DEFAULT ADAPTIVE COLORS */

            applyViewColors();


            console.log(

                "[DELLA] Visualization Controller initialized."

            );

        }



    /* =================================================
       INITIALIZE 3D GLOBE
    ================================================= */

    async function initializeGlobe() {

        console.time("DELLA Globe Initialization");

        try {


            if (typeof Globe !== "function") {

                throw new Error(

                    "Globe.gl library was not loaded."

                );

            }


            /* Load geographic country data */

            const response = await fetch(

                "https://raw.githubusercontent.com/" +
                "datasets/geo-boundaries-world-110m/main/" +
                "countries.geojson"

            );


            if (!response.ok) {

                throw new Error(

                    "Geographical data could not be loaded."

                );

            }


            const countries = await response.json();


            /* =========================================
               CREATE WEBGL GLOBE
            ========================================= */

            globe = new Globe(container, {

                animateIn: false,

                rendererConfig: {

                    antialias: false,

                    alpha: true,

                    powerPreference: "high-performance"

                }

            });


            globe

                .width(container.clientWidth)

                .height(container.clientHeight)

                .backgroundColor(
                    "rgba(0,0,0,0)"
                )

                .showGlobe(true)

                .showAtmosphere(true)

                .atmosphereColor(
                    CONFIG.atmosphereColor
                )

                .atmosphereAltitude(0.16)

                .showGraticules(true);


            /* =========================================
               GLOBE MATERIAL
            ========================================= */

            
            /* =========================================
            ENHANCED TACTICAL GLOBE MATERIAL
            ========================================= */

            const material = globe.globeMaterial();

            material.color.set(
                CONFIG.globeColor
            );

            material.emissive.set("#102016");

            material.emissiveIntensity = 0.65;

            material.specular.set("#30452b");

            material.shininess = 18;



            
            /* =========================================
            OPTIMIZED DIGITAL CONTINENTS
            ========================================= */

            globe

                .hexPolygonResolution(3)

                .hexPolygonMargin(0.55)

                .hexPolygonUseDots(true)

                .hexPolygonColor(
                    () => CONFIG.landColor
                )

                .hexPolygonAltitude(0.005)

                .hexPolygonsData(
                    countries.features
                );

            /* =========================================
            V1.4 — GEOGRAPHICAL OUTLINES
            ========================================= */

            initializeGeographicalOutlines(

                countries.features

            );

            /* =========================================
               LOCATION LIGHT BEAMS
            ========================================= */


            /* =========================================
            V1.3 — ADVANCED LOCATION LIGHT BEAMS
            ========================================= */

            initializeLocationBeams();


            /* =========================================
               LOCATION LABELS
            ========================================= */

            globe

                .htmlElementsData(locations)

                .htmlLat("lat")

                .htmlLng("lng")

                .htmlAltitude(0.01)

                .htmlElement(createMarker);


            /* =========================================
               RADAR WAVE CONFIGURATION
            ========================================= */

            globe

                .ringLat("lat")

                .ringLng("lng")

                .ringMaxRadius("maxRadius")

                .ringPropagationSpeed("speed")

                .ringRepeatPeriod("repeat")

                .ringColor(() => progress =>

                    `rgba(184, 231, 143, ${Math.max(
                        0,
                        1 - progress
                    )})`

                );


            /* =========================================
               CAMERA CONTROLS
            ========================================= */

            controls = globe.controls();

            controls.autoRotate = autoRotate;

            controls.autoRotateSpeed =
                CONFIG.rotationSpeed;

            controls.enableDamping = true;

            controls.dampingFactor = 0.08;

            controls.enablePan = false;

            controls.enableZoom = true;

            controls.rotateSpeed = 0.6;

            controls.zoomSpeed = 0.8;

            controls.minDistance = 125;

            controls.maxDistance = 650;


            globe.pointOfView(

                CONFIG.initialView,

                0

            );


            /* =========================================
               CLICK ANYWHERE ON EARTH
            ========================================= */

            globe.onGlobeClick(({ lat, lng }) => {

                createPulse(lat, lng);

                coordinateDisplay.textContent =

                    formatCoordinates(lat, lng);

            });


            /* =========================================
               RESPONSIVE GLOBE
            ========================================= */

            const resizeObserver =
                new ResizeObserver(() => {

                    globe

                        .width(
                            container.clientWidth
                        )

                        .height(
                            container.clientHeight
                        );

                });

            resizeObserver.observe(container);


            /* =========================================
               OPTIMIZE GPU RENDERING
            ========================================= */

            const renderer = globe.renderer();

            renderer.setPixelRatio(

                Math.min(

                    window.devicePixelRatio || 1,

                    1.25

                )

            );


            /* =========================================
               SYSTEM READY
            ========================================= */

            
            globeReady = true;

            updateRings();

            updateRotationButton();


            /* INITIALIZE ATMOSPHERIC RADAR */

            initializeRadarSystem();


            /* V2.0 — VISUALIZATION CONTROLLER */

            initializeViewController();

            initializeCloudSystem();


            loading.hidden = true;


            console.timeEnd("DELLA Globe Initialization");


            if (activeLocation) {

                const location = locations.find(

                    item => item.id === activeLocation

                );

                if (location) {

                    selectLocation(location);

                }

            }


            console.log(

                "[DELLA] Global Interactive System V2.2.1 initialized."

            );


        } catch (error) {

            console.error(

                "[DELLA] Globe initialization error:",

                error

            );

            globeReady = false;
            loading.hidden = false;
            loading.textContent =

                "GLOBAL SYSTEM UNAVAILABLE — CHECK CONSOLE";

        }

    }


    /* =================================================
       START SYSTEM
    ================================================= */

    
/* =================================================
   AUTOMATIC GLOBAL SYSTEM INITIALIZATION
================================================= */

createLocationDirectory();

updateRotationButton();

let globeInitialized = false;


/* Initialize the globe only once */

function startGlobalSystem() {

    if (globeInitialized) return;

    globeInitialized = true;

    initializeGlobe();

}


/* Automatically load when approaching viewport */

const globeSystem = container.closest(".dg-system");

if (
    "IntersectionObserver" in window &&
    globeSystem
) {

    const initializationObserver =
        new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        startGlobalSystem();

                        initializationObserver.disconnect();

                    }

                });

            },

            {

                root: null,

                rootMargin: "1600px 0px",

                threshold: 0

            }

        );

    initializationObserver.observe(globeSystem);

} else {

    startGlobalSystem();

}



})();
