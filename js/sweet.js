/* sweet.js: tiny sweet things:
   - a handwritten hello in the hero that knows what time it is (config.js → greetings)
   - double-tap any photo to "like" it: a big heart pops, a little buzz on her phone, and a tiny heart stays in the corner
     (single taps still open the photo big, see lightbox.js)
   - a trail of little hearts behind her mouse in the daytime (at night the moon cursor takes over)
   config.js: greeting, doubleTapLove, heartTrail. Testing: ?hour=2 shows the greeting for 2am. */

(() => {
    const heartPath = `<path d="M12 21C7 17 2 13.5 2 8.6 2 5.5 4.4 3.2 7.3 3.2c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 2.9 0 5.3 2.3 5.3 5.4 0 4.9-5 8.4-10 12.4z"/>`;

    /* ---------- a hello that knows the time ---------- */
    (function greeting() {
        if (C.greeting === false) return;
        const text = $(".hero-text"); if (!text) return;
        const G = Object.assign({
            late:      "why are you awake… go sleep ♡",       // 00:00 – 04:59
            morning:   "good morning, sleepyhead ☀",           // 05:00 – 11:59
            afternoon: "hi you. did you eat yet? ♡",           // 12:00 – 16:59
            evening:   "hi pretty, how was your day? ♡",       // 17:00 – 19:59
            night:     "hello, night owl ☾"                    // 20:00 – 23:59
        }, C.greetings || {});
        const pick = () => {
            const h = TEST.has("hour") ? +TEST.get("hour") % 24 : wallOf(Date.now()).h;
            return h < 5 ? G.late : h < 12 ? G.morning : h < 17 ? G.afternoon : h < 20 ? G.evening : G.night;
        };
        const p = document.createElement("p");
        p.className = "hand hello-note"; p.setAttribute("aria-live", "polite");
        p.innerHTML = `<span class="hello-tape" aria-hidden="true"></span><span class="hello-words"></span>`;
        const words = p.querySelector(".hello-words");
        const set = () => { const t = pick(); if (words.textContent !== t) words.textContent = t; };
        set(); setInterval(set, 60000);
        text.insertBefore(p, text.firstChild);
        p.addEventListener("click", () => {           // tap it and it waves back
            p.classList.remove("wave"); void p.offsetWidth; p.classList.add("wave");
            popHearts(p, 6, { x: 50, y: [30, 80], size: [10, 18] });
        });
    })();

    /* ---------- double-tap a photo to like it ---------- */
    (function doubleTapLove() {
        if (C.doubleTapLove === false) return;
        const KEY = "liked";
        if (TEST.has("reset")) try { localStorage.removeItem(KEY); } catch (e) {}
        let liked = [];
        try { liked = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
        const idOf = ph => { const img = ph.querySelector("img"); return img ? img.getAttribute("src") : null; };
        const mark = ph => {
            if (ph.querySelector(".liked-badge")) return;
            const b = document.createElement("span");
            b.className = "liked-badge"; b.setAttribute("aria-hidden", "true");
            b.innerHTML = `<svg viewBox="0 0 24 24">${heartPath}</svg>`;
            ph.appendChild(b);
        };
        // photos are drawn by other scripts, so mark the ones she already liked once everything's on the page
        const markAll = () => document.querySelectorAll(".ph").forEach(ph => { const id = idOf(ph); if (id && liked.includes(id)) mark(ph); });
        if (document.readyState === "complete") markAll(); else addEventListener("load", markAll);

        // lightbox.js calls this on a double tap
        loveTap = ph => {
            const big = document.createElement("span");
            big.className = "love-pop"; big.setAttribute("aria-hidden", "true");
            big.innerHTML = `<svg viewBox="0 0 24 24">${heartPath}</svg>`;
            big.addEventListener("animationend", () => big.remove());
            ph.appendChild(big);
            if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
            const id = idOf(ph);
            if (id && !liked.includes(id)) { liked.push(id); try { localStorage.setItem(KEY, JSON.stringify(liked)); } catch (e) {} }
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
            last = now; lx = e.clientX; ly = e.clientY;
            const h = document.createElement("span");
            h.className = "trail-heart"; h.textContent = "♥"; h.setAttribute("aria-hidden", "true");
            h.style.cssText = `left:${e.clientX + between(-6, 6)}px;top:${e.clientY + 10}px;--tc:${HEARTS[i++ % 4]};--tx:${between(-14, 14).toFixed(0)}px;--tr:${between(-25, 25).toFixed(0)}deg;font-size:${between(9, 15).toFixed(0)}px`;
            live++;
            h.addEventListener("animationend", () => { h.remove(); live--; });
            document.body.appendChild(h);
        }, { passive: true });
    })();
})();