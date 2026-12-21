/* touches.js: little touches: doodles draw themselves, photos develop, the tab misses her, the xoxo sticker, gentle reveals */

(() => {
    /* ---------- life: doodles draw themselves, polaroids develop ---------- */
    (function life() {
        if (reduceMotion || !("IntersectionObserver" in window)) return;
        const GEO = "path,ellipse,circle,line,polyline,polygon";
        const doodles = [...document.querySelectorAll("svg.doodle")].filter(svg => {
            let ok = false;
            svg.querySelectorAll(GEO).forEach(g => {
                let L = 0;
                try {
                    L = g.getTotalLength();
                } catch (e) {
                }
                if (!L) return;
                ok = true;
                g.dataset.len = L;
                g.style.strokeDasharray = L + 2;
                g.style.strokeDashoffset = L + 2;
            });
            return ok;
        });
        const devs = C.developPhotos === false ? [] : [...document.querySelectorAll(".hero-collage .ph, .collage .ph, .clip-pol .ph, .keep .ph")].filter(ph => !ph.classList.contains("shot-ph"));   // screenshots don't "develop"
        devs.forEach(ph => ph.classList.add("undev"));
        // developing, like a real instant photo: it starts almost black, the picture slowly rises out of the dark,
        // the colour comes in last, then the date stamp. Tapping one while it develops shakes it and hurries it along.
        const DEV = Math.max(2, +C.developSeconds || 7) * 1000;
        const pseudoOK = (() => {
            try {
                document.createElement("div").animate({opacity: [0, 1]}, {
                    duration: 1,
                    pseudoElement: "::before"
                }).cancel();
                return true;
            } catch (e) {
                return false;
            }
        })();

        function develop(ph) {
            const img = ph.querySelector("img");
            if (!pseudoOK || !img || !img.animate) {
                ph.classList.remove("undev");
                return;
            }   // older browsers: the simple fade
            if (!img.complete) {
                img.addEventListener("load", () => develop(ph), {once: true});
                img.addEventListener("error", () => ph.classList.remove("undev"), {once: true});
                return;
            }
            // a grey, soft copy of the photo sits on top and fades away, under the dark that fades first:
            // only fading (no animated filters), so phones can do it without redrawing the photo every frame
            const st = ph.querySelector(".date-stamp"), ghost = img.cloneNode();
            ghost.className = "dev-ghost";
            ghost.removeAttribute("loading");
            ghost.alt = "";
            ghost.setAttribute("aria-hidden", "true");
            ph.insertBefore(ghost, img.nextSibling);
            ph.classList.add("developing");
            ph.classList.remove("undev");
            const o = {duration: DEV, fill: "both"};
            const anims = [
                ph.animate([{opacity: 1}, {opacity: .96, offset: .15}, {opacity: 0}], {
                    ...o,
                    easing: "cubic-bezier(.4,0,.6,1)",
                    pseudoElement: "::before"
                }),
                ghost.animate([{opacity: 1}, {opacity: .9, offset: .35}, {opacity: 0}], {
                    ...o,
                    duration: DEV * 1.15,
                    easing: "cubic-bezier(.55,0,.45,1)"
                })
            ];
            if (st) anims.push(st.animate([{opacity: 0}, {opacity: 0, offset: .7}, {opacity: .92}], o));
            ph._dev = anims;
            Promise.all(anims.map(a => a.finished)).then(() => {
                ph.classList.remove("developing");
                anims.forEach(a => a.cancel());
                ghost.remove();
                ph._dev = null;
            }).catch(() => {
            });
        }

        hurryDevelop = ph => {
            if (!ph._dev) return false;
            ph._dev.forEach(a => {
                try {
                    a.updatePlaybackRate ? a.updatePlaybackRate(5) : (a.playbackRate = 5);
                } catch (e) {
                }
            });
            ph.animate([{transform: "none"}, {transform: "rotate(-3deg) translateX(-3px)"}, {transform: "rotate(3deg) translateX(3px)"},
                {transform: "rotate(-2deg)"}, {transform: "rotate(2deg)"}, {transform: "none"}], {
                duration: 520,
                easing: "ease-in-out"
            });
            return true;
        };

        function draw(svg) {
            let t = 0;
            svg.querySelectorAll(GEO).forEach(g => {
                const L = +g.dataset.len;
                if (!L) return;
                const d = Math.min(1.1, Math.max(.3, L / 240));
                g.style.transition = `stroke-dashoffset ${d.toFixed(2)}s cubic-bezier(.45,.05,.4,1) ${t.toFixed(2)}s`;
                g.style.strokeDashoffset = "0";
                t += d * .85;
            });
        }

        let started = false;
        startLife = () => {
            if (started) return;
            started = true;
            const io = new IntersectionObserver(es => es.forEach(e => {
                if (!e.isIntersecting) return;
                io.unobserve(e.target);
                if (e.target instanceof SVGElement) draw(e.target);
                else setTimeout(() => develop(e.target), 250 + Math.random() * 450);
            }), {threshold: .45});
            doodles.forEach(s => io.observe(s));
            devs.forEach(ph => io.observe(ph));
        };
    })();

    /* ---------- little touches ---------- */
    // the tab misses her when she looks away, and says hi when she comes back
    (function missYou() {
        const real = document.title, miss = ["come back ♡", "i miss you already", "you don't miss me?"];
        let away = 0, t = 0, back = 0;
        document.addEventListener("visibilitychange", () => {
            clearTimeout(back);
            clearInterval(t);
            if (document.hidden) {
                away = 0;
                document.title = miss[0];
                t = setInterval(() => {
                    document.title = miss[++away % miss.length];
                }, 2500);
            } else {
                document.title = "hi again :)";
                back = setTimeout(() => {
                    document.title = real;
                }, 1500);
            }
        });
    })();

    // the xoxo sticker: tap it for hearts
    (function xoxo() {
        const st = document.querySelector(".hero .sticker");
        if (!st) return;
        st.setAttribute("role", "button");
        st.tabIndex = 0;
        st.title = "tap me ♡";

        function hearts() {
            st.classList.remove("boop");
            void st.offsetWidth;
            st.classList.add("boop");
            popHearts(st, 12, {x: 80, y: [60, 150], step: .04, size: [14, 26]});
        }

        st.addEventListener("click", hearts);
        st.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                hearts();
            }
        });
    })();

    /* ---------- gentle reveal (only for things below the fold) ---------- */
    if ("IntersectionObserver" in window && !reduceMotion) {
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.remove("pre");
                io.unobserve(e.target);
            }
        }), {rootMargin: "0px 0px -6% 0px"});
        document.querySelectorAll(".rv").forEach(el => {
            if (el.getBoundingClientRect().top > innerHeight) {
                el.classList.add("pre");
                io.observe(el);
            }
        });
    }

    /* ---------- heart cursor (mouse only) ---------- */
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) document.documentElement.classList.add("heart-cursor");
})();