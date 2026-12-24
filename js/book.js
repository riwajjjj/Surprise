/* book.js: the finishing touches that make it look like a real book lying on a desk (config.js → bookLook)
   1. sunlight: the soft shadow of a window and leaves falls across the page, and moves with the real time of day (gone at night)
   2. gold foil: the cover title, the ticket and the end shine like foil stamping; tilt the phone (or move the mouse) and the light moves
   3. torn edges: every section is a torn piece of paper, laid on the page
   4. index tabs: coloured paper tabs on the right edge; tap one to flip to that part of the book
   5. depth: the scrapbook's photos and mementos float at slightly different heights as she scrolls or tilts her phone
   6. page numbers: a handwritten "p. 3" in the corner of every part, and "the end (for now)" on the last page
   Loaded last, after every other part of the book has been drawn. */

(() => {
    const L = Object.assign({
        sunlight: true,
        foil: true,
        tornEdges: true,
        tabs: true,
        depth: true,
        pageNumbers: true
    }, C.bookLook || {});
    if (C.bookLook === false) return;
    const root = document.documentElement;
    const svgData = s => "data:image/svg+xml," + encodeURIComponent(s), svgUrl = s => `url("${svgData(s)}")`;

    // the phone's tilt, shared by the foil and the depth (iPhones only send it once she has allowed motion, e.g. for the shaking hearts)
    const tilt = {x: 0, y: 0, live: false};
    addEventListener("deviceorientation", e => {
        if (e.gamma == null) return;
        tilt.live = true;
        tilt.x = Math.max(-1, Math.min(1, e.gamma / 35));
        tilt.y = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 35));
    });

    /* ---------- 1. sunlight through a window ----------
       Drawn once into a single small picture (the light is soft anyway, so half resolution looks the same) and
       redrawn every few minutes as the sun moves: one layer over the page instead of several keeps scrolling smooth. */
    if (L.sunlight) {
        const sun = document.createElement("div");
        sun.id = "sunlight";
        sun.setAttribute("aria-hidden", "true");
        document.body.appendChild(sun);
        let leaves = "";                                                   // a branch of leaves just outside the window
        for (let k = 0; k < 16; k++) {
            const t = k / 15, x = 560 + t * 420 + Math.sin(k * 2.3) * 30,
                y = 200 + Math.sin(t * 3.1) * 70 + t * 60 + (k % 2 ? 30 : -24);
            leaves += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(34 + (k % 3) * 9)}" ry="15" transform="rotate(${(k % 2 ? 35 : -40) + k * 4} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
        }
        // the leaves get their own small layer in the top corner, so only that patch sways (cheap), not the whole page
        const leafBox = document.createElement("div");
        leafBox.className = "sun-leaves";
        sun.appendChild(leafBox);
        // the sway pauses while she scrolls (the leaves just hold still) and picks up again when she stops, so scrolling stays smooth
        // (while she scrolls, the leaves freeze where they are and become part of the light again; then they carry on from the same spot)
        let swayT = 0, sway = null, swayAt = 0;
        const SWAY = [{transform: "rotate(-1.4deg) translate(-.6%,0)"}, {transform: "rotate(1.6deg) translate(.8%,.6%)"}];
        const lit = () => !root.classList.contains("night") && !root.classList.contains("locked") && +sun.style.getPropertyValue("--sun-a") > 0 && !document.hidden;
        const swayOn = () => {
            if (reduceMotion || sway || !leafBox.animate || swayT || !lit()) return;
            leafBox.style.transform = "";
            sway = leafBox.animate(SWAY, {
                duration: 6500,
                iterations: Infinity,
                direction: "alternate",
                easing: "ease-in-out"
            });
            sway.currentTime = swayAt;
        };
        const swayOff = () => {
            if (!sway) return;
            swayAt = sway.currentTime || 0;
            leafBox.style.transform = getComputedStyle(leafBox).transform;
            sway.cancel();
            sway = null;
        };
        addEventListener("scroll", () => {
            if (!swayT) swayOff();
            clearTimeout(swayT);
            swayT = setTimeout(() => {
                swayT = 0;
                swayOn();
            }, 350);
        }, {passive: true});
        document.addEventListener("visibilitychange", () => document.hidden ? swayOff() : swayOn());
        setInterval(() => lit() ? swayOn() : swayOff(), 2000);           // starts once the book is open in daylight, stops at night
        const LX = .3, LY = .55;                                           // the leaf patch: the right 70% and top 55% of the screen
        let urls = {}, key = "";
        const paint = (svg, W, H, el, crop) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const c = document.createElement("canvas"), cw = crop ? Math.round(W * (1 - LX)) : W,
                        ch = crop ? Math.round(H * LY) : H;
                    c.width = cw;
                    c.height = ch;
                    c.getContext("2d").drawImage(img, crop ? -Math.round(W * LX) : 0, 0, W, H);
                    c.toBlob(b => {
                        if (!b) return;
                        const u = URL.createObjectURL(b), k = crop ? "l" : "f";
                        el.style.backgroundImage = `url(${u})`;
                        if (urls[k]) URL.revokeObjectURL(urls[k]);
                        urls[k] = u;
                    }, "image/png");
                } catch (e) {
                    el.style.backgroundImage = svgUrl(svg);
                }
            };
            img.src = svgData(svg);
        };

        function draw(day, up) {
            const W = Math.max(320, Math.round(innerWidth / 2)), H = Math.max(320, Math.round(innerHeight / 2));
            const skew = ((day - .5) * 44).toFixed(1), shift = ((day - .5) * -180).toFixed(0),
                warm = Math.max(0, 1 - up * 1.4), right = day >= .5;
            const k2 = `${W}x${H}|${skew}|${warm.toFixed(2)}`;
            if (k2 === key) return;
            key = k2;
            const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">`;
            const tilt = `<g transform="translate(${shift} 0) translate(500 0) skewX(${skew}) translate(-500 0)">`;
            const frame = `${head}<defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
                <radialGradient id="w" cx="${right ? .85 : .15}" cy=".2" r=".6"><stop offset="0" stop-color="rgb(255,${right ? 170 : 196},${right ? 90 : 120})" stop-opacity="${(.17 * warm).toFixed(3)}"/><stop offset="1" stop-color="rgb(255,190,110)" stop-opacity="0"/></radialGradient></defs>
                <rect x="-100" y="-100" width="1200" height="1200" fill="url(#w)"/>${tilt}
                  <g filter="url(#b)"><path fill="rgb(70,45,20)" fill-opacity=".09" fill-rule="evenodd" d="M-400-200H1400V1200H-400Z M170 90H830V860H170Z"/>
                    <rect x="485" y="90" width="30" height="770" fill="rgb(60,38,18)" fill-opacity=".17"/><rect x="170" y="452" width="660" height="30" fill="rgb(60,38,18)" fill-opacity=".17"/></g></g></svg>`;
            const leaf = `${head}<defs><filter id="c" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter></defs>${tilt}
                  <g filter="url(#c)" fill="rgb(55,40,20)" fill-opacity=".14"><path d="M1040 190C900 230 760 220 560 300" fill="none" stroke="rgb(55,40,20)" stroke-opacity=".15" stroke-width="10"/>${leaves}</g></g></svg>`;
            paint(frame, W, H, sun, false);
            paint(leaf, W, H, leafBox, true);
        }

        // where the sun is: low from the left in the morning, high at noon, low and golden from the right in the evening (Kathmandu time)
        function light() {
            const w = wallOf(Date.now()), h = TEST.has("sun") ? +TEST.get("sun") : w.h + w.mi / 60;   // test: ?sun=8 (8am light)
            const day = (h - 5.5) / 13;                                    // 0 at 5:30am, 1 at 6:30pm
            const up = day > 0 && day < 1 ? Math.sin(Math.PI * day) : 0;   // how high the sun is
            sun.style.setProperty("--sun-a", (Math.min(1, up * 2.2)).toFixed(2));              // fades in at dawn, out at dusk
            if (up > 0) draw(Math.max(0, Math.min(1, day)), up);
        }

        light();
        setInterval(light, 5 * 6e4);
        let rw = innerWidth;
        addEventListener("resize", () => {
            if (Math.abs(innerWidth - rw) > 80) {
                rw = innerWidth;
                key = "";
                light();
            }
        });
    }

    /* ---------- 2. gold foil that catches the light ---------- */
    if (L.foil) {
        // gold lettering on the cover, the ticket and the end; a glossy shine on the label tapes and the wax seals
        [".plate-title", ".ticket b", ".end-title em", ".bp-name"].forEach(s => document.querySelectorAll(s).forEach(el => el.classList.add("foil-text")));
        [".label-tape", ".wax", ".seal-btn"].forEach(s => document.querySelectorAll(s).forEach(el => el.classList.add("foil-shine")));
        // only the shiny pieces get the light's position (setting it on the whole page would make the browser recheck every element, every frame)
        const shiny = [...document.querySelectorAll(".foil-text,.foil-shine")], onScreen = new Set();
        const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target))) : null;
        if (io) shiny.forEach(el => io.observe(el)); else shiny.forEach(el => onScreen.add(el));
        let mouse = null, last = -1, t0 = performance.now(), lastT = 0, raf = 0;
        addEventListener("pointermove", e => {
            if (e.pointerType === "mouse") mouse = e.clientX / innerWidth;
        }, {passive: true});

        const next = () => {                                               // only ever one loop, however often she comes back to the tab
            cancelAnimationFrame(raf);
            raf = document.hidden ? 0 : requestAnimationFrame(shine);
        };

        function shine(now) {
            if (now - lastT < 33) {
                next();
                return;
            }   // 30 times a second is plenty for a shine
            lastT = now;
            let x;
            if (mouse != null) x = mouse;                                  // computer: the light follows the mouse
            else if (tilt.live) x = .5 + tilt.x * .55;                     // phone: tilt it and the light moves
            else x = .5 + Math.sin((now - t0) / 2600) * .38 + (scrollY / innerHeight % 2 - 1) * .08;   // otherwise it drifts, and moves as she scrolls
            x = Math.max(0, Math.min(1, x));
            if (Math.abs(x - last) > .004 && onScreen.size) {
                last = x;
                const v = (x * 100).toFixed(1) + "%";
                onScreen.forEach(el => el.style.setProperty("--foil", v));
            }
            next();
        }

        if (reduceMotion) shiny.forEach(el => el.style.setProperty("--foil", "50%"));
        else {
            next();
            document.addEventListener("visibilitychange", next);
        }
    }

    /* ---------- 3. torn edges: every section is a torn piece of paper ---------- */
    if (L.tornEdges) {
        // a ragged edge, drawn once: small tears with the odd bigger bite out of it
        const W = 640, H = 18;
        let top = `M0 ${H}`, y = 7;
        for (let x = 0; x <= W; x += 6 + Math.random() * 9) {
            y = Math.max(1.5, Math.min(12, y + (Math.random() - .5) * 6 + (Math.random() < .06 ? 5 : 0)));
            top += `L${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        top += `L${W} 7L${W} ${H}Z`;
        const edge = flip => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${top}"${flip ? ` transform="matrix(1 0 0 -1 0 ${H})"` : ""}/></svg>`);
        root.style.setProperty("--tear-top", edge(false));
        root.style.setProperty("--tear-bot", edge(true));
        document.querySelectorAll(".band").forEach((b, i) => {
            b.classList.add("torn-band");
            b.style.setProperty("--tear-x", (i * 211 % W) + "px");
            b.insertAdjacentHTML("afterbegin", `<span class="tear t" aria-hidden="true"></span><span class="tear b" aria-hidden="true"></span>`);
        });
    }

    // the parts of the book, in order (only the ones that are switched on)
    const PARTS = [
        ["scrapbook", "the scrapbook", "✿"], ["sky", "that night", "✦"], ["birthsky", "your sky", "☾"], ["roll", "the last roll", "▣"],
        ["reasons", "why it's you", "♡"], ["garden", "our garden", "❀"], ["letters", "open when…", "✉"], ["jar", "a jar of us", "★"],
        ["jukebox", "our jukebox", "♪"], ["someday", "someday", "✎"], ["final", "p.s.", "p.s."]
    ];
    const shown = el => el && !el.hidden && el.offsetParent !== null;

    /* ---------- 4. index tabs on the right edge ---------- */
    if (L.tabs) {
        const COLS = ["#ebc3cb", "#c9d8e4", "#d9c4e6", "#e8d3b2", "#f6e7a8", "#c8dcc2", "#e8a0ae", "#f3d2a8", "#c9d8e4", "#c8dcc2", "#ebc3cb"];
        const list = PARTS.map((p, i) => [...p, COLS[i]]).filter(([id]) => shown(document.getElementById(id)));
        const nav = document.createElement("nav");
        nav.className = "book-tabs";
        nav.setAttribute("aria-label", "Parts of the book");
        nav.innerHTML = list.map(([id, label, icon, col]) =>
            `<a href="#${id}" class="bt" data-id="${id}" style="--tc:${col}"><span class="bt-i" aria-hidden="true">${icon}</span><span class="bt-l hand">${esc(label)}</span></a>`).join("");
        document.body.appendChild(nav);
        // tap a tab: flip there (parts above can change height as they come into view, so check where we landed and nudge again)
        nav.addEventListener("click", e => {
            const a = e.target.closest(".bt");
            if (!a) return;
            e.preventDefault();
            const sec = document.getElementById(a.dataset.id);
            if (!sec) return;
            const opt = {behavior: reduceMotion ? "auto" : "smooth", block: "start"};
            sec.scrollIntoView(opt);
            let n = 0;
            const fix = () => {
                if (Math.abs(sec.getBoundingClientRect().top) > 10 && n++ < 3) {
                    sec.scrollIntoView(opt);
                    setTimeout(fix, 700);
                }
            };
            setTimeout(fix, 900);
        });
        // the tab of the part she's reading sticks out a little further
        const tabs = [...nav.querySelectorAll(".bt")];
        if ("IntersectionObserver" in window) {
            const io = new IntersectionObserver(es => es.forEach(e => {
                if (!e.isIntersecting) return;
                tabs.forEach(t => t.classList.toggle("on", t.dataset.id === e.target.id));
            }), {rootMargin: "-48% 0px -48% 0px"});
            list.forEach(([id]) => io.observe(document.getElementById(id)));
        }
    }

    /* ---------- 5. depth: the scrapbook's pieces float at different heights ---------- */
    if (L.depth && !reduceMotion) {
        const pieces = [...document.querySelectorAll(".collage.free > *")].map((el, k) => {
            const isMemo = el.classList.contains("m");
            // mementos sit higher off the page than the photos, so they move more
            return {el, d: (isMemo ? .05 : .025) + ((k * 37) % 10) / 400, spread: el.closest(".spread")};
        });
        let on = false, raf = 0;
        const frame = () => {
            raf = 0;
            if (!on) return;
            const mid = innerHeight / 2, rects = new Map();
            pieces.forEach(p => {
                let r = rects.get(p.spread);
                if (!r) {
                    r = p.spread.getBoundingClientRect();
                    rects.set(p.spread, r);
                }
                if (r.bottom < -200 || r.top > innerHeight + 200) return;
                const dy = Math.max(-26, Math.min(26, (r.top + r.height / 2 - mid) * -p.d)),
                    dx = tilt.live ? tilt.x * p.d * 160 : 0;
                p.el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
            });
            if (tilt.live) raf = requestAnimationFrame(frame);           // with tilt, keep following the phone
        };
        const kick = () => {
            if (on && !raf) raf = requestAnimationFrame(frame);
        };
        addEventListener("scroll", kick, {passive: true});
        addEventListener("deviceorientation", kick);
        const sb = $("#scrapbook");
        if (sb && "IntersectionObserver" in window) new IntersectionObserver(es => {
            on = es[0].isIntersecting;
            kick();
        }, {rootMargin: "200px"}).observe(sb);
    }

    /* ---------- 6. handwritten page numbers ---------- */
    if (L.pageNumbers) {
        const pages = [$(".hero"), ...PARTS.map(([id]) => document.getElementById(id)), $("#mysky")].filter(shown);
        pages.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
        pages.forEach((el, i) => {
            const n = document.createElement("span");
            n.className = "page-no hand" + (i % 2 ? " even" : "");
            n.setAttribute("aria-hidden", "true");
            n.textContent = `p. ${i + 1}`;
            el.classList.add("has-page-no");
            el.appendChild(n);
        });
        const foot = $("footer");
        if (foot) {
            const n = document.createElement("span");
            n.className = "page-no hand last";
            n.setAttribute("aria-hidden", "true");
            n.textContent = `p. ${pages.length + 1} · the end (for now)`;
            foot.classList.add("has-page-no");
            foot.appendChild(n);
        }
    }
})();