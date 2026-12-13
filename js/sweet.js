/* sweet.js: tiny sweet things:
   - a handwritten hello in the hero that knows what time it is (config.js → greetings)
   - double-tap any photo to "like" it: a big heart pops, a little buzz on her phone, and a tiny heart stays in the corner
     (single taps still open the photo big, see lightbox.js)
   - a trail of little hearts behind her mouse in the daytime (at night the moon cursor takes over)
   - shy photos: rest the mouse on a photo for a few seconds and it turns away, blushing
   - shake her phone and hearts rain down the screen
   - "welcome back, it's been 3 days" in the hello when she comes back
   - the tab icon turns into a beating heart while she's on another tab
   config.js: greeting, welcomeBack, doubleTapLove, heartTrail, shyPhotos, shakeHearts, tabHeart.
   Testing: ?hour=2 shows the greeting for 2am, ?away=3 pretends she was last here 3 days ago, ?shake drops hearts once. */

(() => {
    const heartPath = `<path d="M12 21C7 17 2 13.5 2 8.6 2 5.5 4.4 3.2 7.3 3.2c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 2.9 0 5.3 2.3 5.3 5.4 0 4.9-5 8.4-10 12.4z"/>`;

    /* ---------- a hello that knows the time (and says welcome back if she's been away) ---------- */
    (function greeting() {
        if (C.greeting === false) return;
        const text = $(".hero-text");
        if (!text) return;
        const G = Object.assign({
            late: "why are you awake… go sleep ♡",       // 00:00 – 04:59
            morning: "good morning, sleepyhead ☀",           // 05:00 – 11:59
            afternoon: "hi you. did you eat yet? ♡",           // 12:00 – 16:59
            evening: "hi pretty, how was your day? ♡",       // 17:00 – 19:59
            night: "hello, night owl ☾"                    // 20:00 – 23:59
        }, C.greetings || {});
        const pick = () => {
            const h = TEST.has("hour") ? +TEST.get("hour") % 24 : wallOf(Date.now()).h;
            return h < 5 ? G.late : h < 12 ? G.morning : h < 17 ? G.afternoon : h < 20 ? G.evening : G.night;
        };
        const p = document.createElement("p");
        p.className = "hand hello-note";
        p.setAttribute("aria-live", "polite");
        p.innerHTML = `<span class="hello-tape" aria-hidden="true"></span><span class="hello-words"></span>`;
        const words = p.querySelector(".hello-words");
        let holding = false;                          // true while the welcome-back line is showing
        const set = () => {
            if (holding) return;
            const t = pick();
            if (words.textContent !== t) words.textContent = t;
        };
        const welcome = welcomeBack();
        if (welcome) {
            holding = true;
            words.textContent = welcome;
        } else set();
        setInterval(set, 60000);
        text.insertBefore(p, text.firstChild);
        p.addEventListener("click", () => {           // tap it and it waves back
            p.classList.remove("wave");
            void p.offsetWidth;
            p.classList.add("wave");
            popHearts(p, 6, {x: 50, y: [30, 80], size: [10, 18]});
        });

        // after she's had time to read the welcome back, it turns into the normal hello
        if (welcome) whenOpen(() => setTimeout(() => {
            p.classList.add("swap");
            setTimeout(() => {
                holding = false;
                set();
                p.classList.remove("swap");
            }, 450);
        }, (C.welcomeFor || 8) * 1000));
    })();

    // "welcome back, it's been 3 days": counts calendar days (Kathmandu time) since her last visit, remembered on her phone.
    // Testing: ?away=3 pretends she was last here 3 days ago, ?away=0 earlier today.
    function welcomeBack() {
        if (C.welcomeBack === false) return "";
        const KEY = "lastVisit", now = Date.now();
        if (TEST.has("reset")) try {
            localStorage.removeItem(KEY);
        } catch (e) {
        }
        let last = 0;
        try {
            last = +localStorage.getItem(KEY) || 0;
        } catch (e) {
        }
        if (TEST.has("away")) last = now - (+TEST.get("away") || 0) * 864e5 - 2 * 36e5;
        try {
            localStorage.setItem(KEY, String(now));
        } catch (e) {
        }
        if (!last) return "";                                           // her very first visit: just the normal hello
        const W = Object.assign({
            sameDay: "back already? :)",                              // she was here earlier today
            yesterday: "welcome back, missed you since yesterday ♡",
            days: "welcome back, it's been {n} days ♡",            // {n} becomes the number of days
            long: "finally!! it's been {n} days, i was waiting ♡"  // a week or more
        }, C.welcomeLines || {});
        const a = wallOf(last), b = wallOf(now);
        const n = dayNum(b.y, b.mo, b.d) - dayNum(a.y, a.mo, a.d);
        if (n <= 0) return now - last > 30 * 6e4 ? W.sameDay : "";      // a quick reload doesn't count as coming back
        return (n === 1 ? W.yesterday : n >= 7 ? W.long : W.days).replace("{n}", n);
    }

    // runs fn once the lock and cover are gone (right away if they already are)
    function whenOpen(fn) {
        const html = document.documentElement;
        if (!html.classList.contains("locked")) return fn();
        const mo = new MutationObserver(() => {
            if (!html.classList.contains("locked")) {
                mo.disconnect();
                fn();
            }
        });
        mo.observe(html, {attributes: true, attributeFilter: ["class"]});
    }

    /* ---------- the tab icon turns into a beating heart while she's away ---------- */
    (function tabHeart() {
        if (C.tabHeart === false) return;
        const link = document.querySelector('link[rel="icon"]');
        if (!link) return;
        const tulip = link.href;
        const heart = scale => "data:image/svg+xml," + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g transform="translate(12 12) scale(${scale}) translate(-12 -12.5)">` +
            `<path fill="#8a1c2e" d="M12 21C7 17 2 13.5 2 8.6 2 5.5 4.4 3.2 7.3 3.2c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 2.9 0 5.3 2.3 5.3 5.4 0 4.9-5 8.4-10 12.4z"/></g></svg>`);
        const big = heart(1.08), small = heart(.8);
        let t = 0, beat = 0;
        document.addEventListener("visibilitychange", () => {
            clearInterval(t);
            if (document.hidden) {
                beat = 0;
                link.href = big;
                t = setInterval(() => {
                    link.href = ++beat % 2 ? small : big;
                }, 1000);   // browsers only let hidden tabs tick about once a second
            } else link.href = tulip;
        });
    })();

    /* ---------- double-tap a photo to like it ---------- */
    (function doubleTapLove() {
        if (C.doubleTapLove === false) return;
        const KEY = "liked";
        if (TEST.has("reset")) try {
            localStorage.removeItem(KEY);
        } catch (e) {
        }
        let liked = [];
        try {
            liked = JSON.parse(localStorage.getItem(KEY) || "[]");
        } catch (e) {
        }
        const idOf = ph => {
            const img = ph.querySelector("img");
            return img ? img.getAttribute("src") : null;
        };
        const mark = ph => {
            if (ph.querySelector(".liked-badge")) return;
            const b = document.createElement("span");
            b.className = "liked-badge";
            b.setAttribute("aria-hidden", "true");
            b.innerHTML = `<svg viewBox="0 0 24 24">${heartPath}</svg>`;
            ph.appendChild(b);
        };
        // photos are drawn by other scripts, so mark the ones she already liked once everything's on the page
        const markAll = () => document.querySelectorAll(".ph").forEach(ph => {
            const id = idOf(ph);
            if (id && liked.includes(id)) mark(ph);
        });
        if (document.readyState === "complete") markAll(); else addEventListener("load", markAll);

        // lightbox.js calls this on a double tap
        loveTap = ph => {
            const big = document.createElement("span");
            big.className = "love-pop";
            big.setAttribute("aria-hidden", "true");
            big.innerHTML = `<svg viewBox="0 0 24 24">${heartPath}</svg>`;
            big.addEventListener("animationend", () => big.remove());
            ph.appendChild(big);
            if (navigator.vibrate) try {
                navigator.vibrate(30);
            } catch (e) {
            }
            const id = idOf(ph);
            if (id && !liked.includes(id)) {
                liked.push(id);
                try {
                    localStorage.setItem(KEY, JSON.stringify(liked));
                } catch (e) {
                }
            }
            setTimeout(() => mark(ph), 450);
        };
    })();

    /* ---------- a trail of little hearts behind her mouse (daytime only) ---------- */
    (function heartTrail() {
        if (C.heartTrail === false || reduceMotion) return;
        if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        const night = () => C.moonCursor !== false && document.documentElement.classList.contains("night");
        let lx = -99, ly = -99, last = 0, live = 0, i = 0;
        addEventListener("pointermove", e => {
            if (e.pointerType !== "mouse" || night()) return;
            const now = performance.now();
            if (now - last < 45 || Math.hypot(e.clientX - lx, e.clientY - ly) < 16 || live > 18) return;
            last = now;
            lx = e.clientX;
            ly = e.clientY;
            const h = document.createElement("span");
            h.className = "trail-heart";
            h.textContent = "♥";
            h.setAttribute("aria-hidden", "true");
            h.style.cssText = `left:${e.clientX + between(-6, 6)}px;top:${e.clientY + 10}px;--tc:${HEARTS[i++ % 4]};--tx:${between(-14, 14).toFixed(0)}px;--tr:${between(-25, 25).toFixed(0)}deg;font-size:${between(9, 15).toFixed(0)}px`;
            live++;
            h.addEventListener("animationend", () => {
                h.remove();
                live--;
            });
            document.body.appendChild(h);
        }, {passive: true});
    })();
    /* ---------- shy photos: look at one too long (mouse resting on it) and it turns away, blushing ---------- */
    (function shyPhotos() {
        if (C.shyPhotos === false || reduceMotion) return;
        if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        const lines = C.shyLines || ["stop staring ♡", "hehe", "you're making me blush", "ok that's enough looking", ">///<"];
        let t = 0, cur = null, n = 0;
        const calm = () => {
            clearTimeout(t);
            if (cur) {
                cur.classList.remove("shy");
                const note = cur.querySelector(".shy-note");
                if (note) setTimeout(() => note.remove(), 400);
            }
            cur = null;
        };
        document.addEventListener("pointerover", e => {
            if (e.pointerType !== "mouse") return;
            const card = e.target.closest(".polaroid, .print");
            if (card === cur) return;
            calm();
            if (!card || !card.querySelector(".ph")) return;
            cur = card;
            t = setTimeout(() => {
                if (!card.querySelector(".shy-blush")) {
                    const b = document.createElement("span");
                    b.className = "shy-blush";
                    b.setAttribute("aria-hidden", "true");
                    card.querySelector(".ph").appendChild(b);
                }
                const note = document.createElement("span");
                note.className = "hand shy-note";
                note.setAttribute("aria-hidden", "true");
                note.textContent = lines[n++ % lines.length];
                card.appendChild(note);
                const side = Math.random() < .5 ? -1 : 1;
                card.style.setProperty("--shy", side * 5 + "deg");
                card.style.setProperty("--shy-x", side * 10 + "px");
                card.classList.add("shy");
            }, (C.shyAfter || 2.5) * 1000);
        });
        document.addEventListener("pointerout", e => {
            if (cur && !cur.contains(e.relatedTarget)) calm();
        });
    })();

    /* ---------- shake her phone and hearts fall down the screen ---------- */
    (function shakeHearts() {
        if (C.shakeHearts === false || reduceMotion || !("DeviceMotionEvent" in window)) return;
        listen();
        // iPhones only send motion after she allows it, and only when asked during a tap, so ask on her first tap (the lock or the cover)
        if (typeof DeviceMotionEvent.requestPermission === "function")
            document.addEventListener("click", () => {
                DeviceMotionEvent.requestPermission().catch(() => {
                });
            }, {once: true});

        function listen() {
            let px = null, py = null, pz = null, power = 0, lastRain = 0;
            addEventListener("devicemotion", e => {
                const a = e.accelerationIncludingGravity;
                if (!a || a.x == null) return;
                if (px !== null) {
                    const jolt = Math.abs(a.x - px) + Math.abs(a.y - py) + Math.abs(a.z - pz);
                    power = power * .8 + (jolt > 14 ? jolt : 0);     // a few hard jolts in a row = a shake, a bump isn't
                    const now = Date.now();
                    if (power > 40 && now - lastRain > 2500 && !document.hidden) {
                        lastRain = now;
                        power = 0;
                        rain();
                    }
                }
                px = a.x;
                py = a.y;
                pz = a.z;
            });
        }
    })();

    // also usable by other bits: rain() drops hearts down the whole screen
    function rain(n = 28) {
        if (navigator.vibrate) try {
            navigator.vibrate([20, 40, 20]);
        } catch (e) {
        }
        const night = document.documentElement.classList.contains("night");
        for (let i = 0; i < n; i++) {
            const h = document.createElement("span");
            h.className = "rain-heart";
            h.textContent = "♥";
            h.setAttribute("aria-hidden", "true");
            h.style.cssText = `left:${between(2, 96).toFixed(1)}vw;--rc:${night ? ["#f2b8c4", "#ebc3cb", "#fbefb8"][i % 3] : HEARTS[i % 4]};` +
                `--rd:${between(2.2, 4).toFixed(2)}s;--rw:${between(0, .9).toFixed(2)}s;--rs:${between(-40, 40).toFixed(0)}px;--rr:${between(-60, 60).toFixed(0)}deg;font-size:${between(14, 30).toFixed(0)}px`;
            h.addEventListener("animationend", () => h.remove());
            document.body.appendChild(h);
        }
    }

    if (TEST.has("shake")) setTimeout(rain, 1500);   // testing: ?shake drops hearts once
})();