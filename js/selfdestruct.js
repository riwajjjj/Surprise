/* self-destruct: counts down to a deadline, then the whole site is gone.
   Turn it on/off and set the time in config.js → selfDestruct.
   Loaded right after config.js, in <head>, so once the deadline has passed nothing else ever loads.
   Test it without waiting:  index.html?boom=15   (blows up in 15 seconds, only for that visit) */
(() => {
    const SD = (window.CONFIG && window.CONFIG.selfDestruct) || null;
    if (!SD || !SD.on) return;                       // switched off in config.js
    const DEADLINE = new Date(SD.at).getTime();
    let test = NaN;
    try {
        test = parseInt(new URLSearchParams(location.search).get("boom"), 10);
    } catch (e) {
    }
    if (isNaN(DEADLINE) && !(test > 0)) return;      // no date (or a bad one) in config → stay safe, do nothing
    const end = test > 0 ? Date.now() + test * 1000 : DEADLINE;

    const GONE = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<title>​</title><meta name="theme-color" content="#ffffff"></head>' +
        '<body style="margin:0;background:#fff"></body>';

    const wipe = () => {
        try {
            document.querySelectorAll("audio, video").forEach(m => {
                m.pause();
                m.src = "";
            });
        } catch (e) {
        }
        try {
            localStorage.clear();
            sessionStorage.clear();
        } catch (e) {
        }
        try {
            if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k)));
        } catch (e) {
        }
        try {
            window.stop();
        } catch (e) {
        }
        const root = document.documentElement;
        [...root.attributes].forEach(a => {
            if (a.name !== "lang") root.removeAttribute(a.name);
        });
        root.innerHTML = GONE;
        // kill every timer and animation the site had running
        try {
            let id = setTimeout(() => {
            }, 0);
            while (id--) {
                clearTimeout(id);
                clearInterval(id);
            }
        } catch (e) {
        }
        try {
            let id = requestAnimationFrame(() => {
            });
            while (id--) cancelAnimationFrame(id);
        } catch (e) {
        }
        try {
            history.replaceState(null, "", location.pathname);
        } catch (e) {
        }
    };

    // already past midnight → the site never appears
    // (<plaintext> turns the rest of index.html into dead text, so no other script, photo or song loads)
    if (Date.now() >= end) {
        if (document.readyState === "loading") {
            document.write('<plaintext style="display:none">');
            document.addEventListener("DOMContentLoaded", wipe);
        } else wipe();
        return;
    }

    const css = document.createElement("style");
    css.textContent = `
        #sdClock{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483647;
            font:700 13px/1 "Courier Prime","Courier New",monospace;letter-spacing:.08em;color:#8a1c2e;background:#f3ece1;
            border:1.5px solid #8a1c2e;border-radius:999px;padding:8px 13px;box-shadow:0 3px 10px rgba(0,0,0,.18);
            pointer-events:none;font-variant-numeric:tabular-nums;transition:transform .3s}
        #sdClock.last{color:#f3ece1;background:#8a1c2e;animation:sdPulse 1s infinite}
        @keyframes sdPulse{50%{transform:scale(1.08)}}
        html.sdFade body{transition:opacity 1.6s,filter 1.6s;opacity:0;filter:blur(6px)}`;
    document.head.appendChild(css);

    const clock = document.createElement("div");
    clock.id = "sdClock";
    clock.setAttribute("aria-live", "off");
    const pad = n => String(n).padStart(2, "0");

    let fading = false;
    const tick = () => {
        const left = end - Date.now();
        if (left <= 0) {
            if (fading) return;
            fading = true;
            clock.textContent = "00:00:00";
            document.documentElement.classList.add("sdFade");
            setTimeout(wipe, 1700);
            return;
        }
        const s = Math.ceil(left / 1000);
        clock.textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
        clock.classList.toggle("last", s <= 60);
        setTimeout(tick, (left % 1000) || 1000);
    };

    const mount = () => {
        document.body.appendChild(clock);
        tick();
    };
    if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

    // catches phones that slept through midnight: check again whenever she comes back to the tab
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && Date.now() >= end) wipe();
    });
})();