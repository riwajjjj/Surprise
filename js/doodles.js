/* doodles.js: hand-drawn doodles in the margins of every section + a soft film grain over the whole book.
   Load this BEFORE touches.js: touches.js finds every svg.doodle and draws them in as they scroll into view.
   Turn things off in config.js:  doodles: false   /   filmGrain: false */

(() => {
    const C = window.CONFIG || {};

    /* ---------- the doodle shapes (viewBox, inner svg) ---------- */
    const S = {
        heart: ["0 0 60 56", `<path d="M30 50C18 41 5 32 5 19 5 10 12 5 19 6c6 1 9 6 11 10 2-5 6-10 13-10 8 0 13 7 11 15-2 12-14 21-24 29"/>`],
        hearts: ["0 0 70 44", `<path d="M20 38C12 32 4 26 4 17 4 11 9 7 14 8c3 1 5 3 6 6 1-3 4-6 8-6 5 0 8 5 7 10-1 8-9 14-15 20"/><path d="M52 24c-5-4-9-7-9-12 0-3 3-5 5-4 2 0 3 2 4 3 1-2 2-3 4-3 3 0 5 3 4 6-1 4-5 7-8 10"/>`],
        sparkle: ["0 0 24 24", `<path d="M12 2c1 6 3 8 10 10-7 2-9 4-10 10-1-6-3-8-10-10 7-2 9-4 10-10z"/>`],
        star: ["0 0 50 50", `<path d="M25 5l5.5 13.5 14.5 1-11 9.5 3.5 14.5L25 36l-12.5 7.5L16 29 5 19.5l14.5-1z"/>`],
        moon: ["0 0 50 50", `<path d="M30 6a18 18 0 1 0 14 28A14 14 0 1 1 30 6z"/>`],
        swirl: ["0 0 50 50", `<path d="M25 25c0-3 4-3 4 0 0 5-8 6-9 0-1-8 11-10 14-1 3 10-10 16-17 8-8-9 2-24 15-22 9 1 15 8 14 17"/>`],
        squiggle: ["0 0 84 20", `<path d="M3 12c6-8 10-8 14 0s8 8 14 0 10-8 14 0 8 8 14 0 9-8 15-1 8 6 11 1"/>`],
        tulip: ["0 0 40 50", `<path class="g" d="M20 47V27"/><path d="M20 27c-7 0-10-6-10-15l5 4 5-7 5 7 5-4c0 9-3 15-10 15z"/><path class="g" d="M20 41c-4-1-7-4-8-9 4 0 7 3 8 9z"/>`],
        daisy: ["0 0 50 54", `<circle cx="25" cy="20" r="4"/><path d="M25 16c-3-7 0-12 3-11 3 2 1 7-3 11M29 20c6-3 11-1 11 2-1 4-6 3-11-2M25 24c2 6 1 11-2 11-3-1-2-6 2-11M21 20c-6 2-11 0-11-3 1-3 6-2 11 3"/><path class="g" d="M25 35c0 6-1 11-3 16"/>`],
        xo: ["0 0 64 26", `<path d="M5 6l10 14M15 6L5 20"/><circle cx="32" cy="13" r="7"/><path d="M49 6l10 14M59 6L49 20"/>`],
        smile: ["0 0 50 50", `<path d="M25 6c11 0 19 8 19 19s-8 19-19 19S6 36 6 25c0-9 6-17 14-19"/><path d="M19 19v3M31 19v3"/><path d="M17 30c4 5 12 5 16 0"/>`],
        arrow: ["0 0 70 40", `<path d="M4 8c18-6 40 0 54 22"/><path d="M47 27l12 5 1-13"/>`],
        loop: ["0 0 90 34", `<path d="M3 26c14 2 22-4 26-12 3-7-6-10-8-3-3 9 10 14 20 9 9-5 12-14 18-12 6 3-2 12 4 15 7 3 14-4 24-6"/>`],
        plane: ["0 0 60 40", `<path d="M4 20L56 4 36 36l-8-12z"/><path d="M28 24L56 4"/><path d="M4 30c6 4 12 6 18 4" stroke-dasharray="2 5"/>`]
    };

    /* ---------- where they go: per section, [shape, side, top, width(px), rotation] ----------
       side "l"/"r" = left/right margin. top = how far down the section. On phones only the first one shows. */
    const PLAN = {
        scrapbook: [["hearts", "r", "40px", 64, 8], ["swirl", "l", "48%", 46, -10], ["sparkle", "r", "82%", 30, 0]],
        sky: [["moon", "l", "44px", 44, -14], ["star", "r", "55%", 34, 12], ["sparkle", "l", "85%", 24, 0]],
        birthsky: [["sparkle", "r", "44px", 28, 0], ["star", "l", "60%", 32, -8]],
        mysky: [["star", "r", "44px", 32, 10], ["sparkle", "l", "60%", 26, 0]],
        roll: [["arrow", "l", "40px", 58, -6], ["xo", "r", "70%", 60, -6]],
        reasons: [["heart", "l", "36px", 46, -12], ["squiggle", "r", "52%", 74, 6], ["sparkle", "l", "84%", 26, 0]],
        garden: [["daisy", "r", "40px", 42, 10], ["tulip", "l", "70%", 34, -8]],
        letters: [["plane", "r", "40px", 58, -8], ["loop", "l", "62%", 80, 4]],
        jar: [["star", "l", "40px", 34, -10], ["hearts", "r", "58%", 60, 8]],
        jukebox: [["sparkle", "l", "40px", 28, 0], ["squiggle", "r", "64%", 70, -4]],
        someday: [["star", "l", "30px", 34, -10], ["smile", "r", "58%", 40, 8]],
        final: [["heart", "r", "30px", 42, 14], ["swirl", "l", "60%", 42, 6]]
    };

    function svg(name, cls) {
        const [vb, inner] = S[name];
        return `<svg class="doodle m-doodle ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
    }

    if (C.doodles !== false) {
        Object.entries(PLAN).forEach(([id, list]) => {
            const sec = document.getElementById(id);
            if (!sec) return;
            sec.classList.add("has-doodles");
            const box = document.createElement("div");
            box.className = "m-doodles";
            box.setAttribute("aria-hidden", "true");
            box.innerHTML = list.map(([name, side, top, w, r], i) =>
                svg(name, `side-${side} md-${name}${i ? " extra" : ""}`)
                    .replace("<svg ", `<svg style="--md-top:${top};--md-w:${w}px;--md-r:${r}deg" `)).join("");
            sec.prepend(box);
        });
    }

    /* ---------- film grain over everything ---------- */
    if (C.filmGrain !== false) {
        const c = document.createElement("canvas");
        c.width = c.height = 200;
        const x = c.getContext("2d"), d = x.createImageData(200, 200);
        for (let i = 0; i < d.data.length; i += 4) {
            const dark = Math.random() < .5, v = dark ? 40 + Math.random() * 40 : 210 + Math.random() * 45;
            d.data[i] = v;
            d.data[i + 1] = v * .96;
            d.data[i + 2] = v * .9;
            d.data[i + 3] = Math.random() < .55 ? 10 + Math.random() * 26 : 0;
        }
        x.putImageData(d, 0, 0);
        const g = document.createElement("div");
        g.className = "film-grain";
        g.setAttribute("aria-hidden", "true");
        g.style.setProperty("--fg", `url(${c.toDataURL()})`);
        document.body.appendChild(g);
    }
})();