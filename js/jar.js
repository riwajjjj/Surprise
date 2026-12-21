/* jar.js: "a jar of us": a glass jar full of folded paper stars. She taps it, the jar shakes, one star jumps out
   and unfolds into a note: something you mean, an inside joke, or a little coupon she can cash in.
   She gets a different one every time until she's read them all, then the jar fills itself up again.
   Write them in config.js → jar.notes. A plain line is a note; { text: "...", kind: "joke" } or { text: "...", kind: "coupon" }
   gets a little stamp. Which ones she has read is remembered on her phone. */

(() => {
    const J = C.jar, sec = $("#jar");
    if (!sec) return;
    const notes = (J && Array.isArray(J.notes) ? J.notes : []).map(n => typeof n === "string" ? {text: n} : n || {}).filter(n => n.text);
    if (!notes.length) {
        sec.hidden = true;
        return;
    }
    const jarBtn = $("#jarBtn"), slip = $("#jarSlip"), hint = $("#jarHint");
    const KEY = "jarRead";
    let read = {};
    try {
        read = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
    } catch (e) {
    }
    const save = () => {
        try {
            localStorage.setItem(KEY, JSON.stringify(read));
        } catch (e) {
        }
    };
    const unread = () => notes.filter(n => !read[n.text]);

    /* ---------- the jar: glass, folded stars and hearts inside, a kraft-paper lid tied with string ---------- */
    let r = 11;
    const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;          // its own randomness, so it looks the same every visit
    const COLS = ["#f6e7a8", "#ebc3cb", "#c8dcc2", "#c9d8e4", "#e8a0ae", "#f3d2a8", "#d9c4e6"];
    const STAR = "M0-7.5L2.3-2.6 7.6-2.3 3.6 1.3 4.8 6.5 0 3.8-4.8 6.5-3.6 1.3-7.6-2.3-2.3-2.6Z";
    const HEART = "M0 5C-3.4 2.6-6 .6-6-2.1-6-4-4.5-5.3-2.9-5.3-1.6-5.3-.6-4.5 0-3.4.6-4.5 1.6-5.3 2.9-5.3 4.5-5.3 6-4 6-2.1 6 .6 3.4 2.6 0 5Z";
    const pile = [];                                       // bottom of the jar first
    for (let row = 0; row < 15; row++) for (let k = 0; k < 9; k++) {
        const x = 58 + k * 15.5 + (row % 2) * 7 + (rand() - .5) * 6, y = 272 - row * 11 + (rand() - .5) * 5;
        if (x > 186) continue;
        pile.push(`<path d="${rand() < .78 ? STAR : HEART}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rand() * 70 - 35).toFixed(0)}) scale(${(.95 + rand() * .3).toFixed(2)})" fill="${COLS[Math.floor(rand() * COLS.length)]}"/>`);
    }

    function drawJar() {
        const left = unread().length, level = .2 + .75 * (left / notes.length);   // the jar empties as she reads them
        const shown = pile.slice(0, Math.max(10, Math.round(pile.length * level)));
        jarBtn.querySelector(".jar-stars").innerHTML = shown.join("");
        jarBtn.setAttribute("aria-label", `A jar of notes, ${left} still folded. Tap to take one`);
    }

    jarBtn.querySelector(".jar-label text").textContent = J.label || "take one ♡";
    drawJar();

    /* ---------- taking one out ---------- */
    let n = 0, busy = false;
    const KICK = {joke: "an inside joke", coupon: "a coupon · no expiry date"};
    const STAMP = {joke: "you know why", coupon: "redeem anytime"};

    function pick() {
        if (busy) return;
        busy = true;
        let left = unread(), last = false;
        if (!left.length) {
            read = {};
            save();
            left = notes.slice();
        }          // she's read them all: the jar refills itself
        const note = left[Math.floor(Math.random() * left.length)];
        read[note.text] = 1;
        save();
        last = !unread().length;
        n++;
        jarBtn.classList.remove("shake");
        void jarBtn.offsetWidth;
        jarBtn.classList.add("shake");
        // one star jumps out of the jar
        if (!reduceMotion) {
            const fly = document.createElement("span");
            fly.className = "jar-fly";
            fly.setAttribute("aria-hidden", "true");
            fly.innerHTML = `<svg viewBox="-9 -9 18 18"><path d="${STAR}" fill="${COLS[n % COLS.length]}"/></svg>`;
            jarBtn.parentNode.appendChild(fly);
            fly.addEventListener("animationend", () => fly.remove());
        }
        setTimeout(() => {
            const k = note.kind && KICK[note.kind] ? note.kind : "";
            const done = Object.keys(read).length;
            slip.className = "jar-slip" + (k ? " " + k : "");
            slip.innerHTML = `<p class="type tiny js-kick">${k ? KICK[k] : "a little note"} · no. ${done} of ${notes.length}</p>
                <p class="hand js-text">${esc(note.text)}</p>
                ${k ? `<span class="js-stamp type">${STAMP[k]}</span>` : ""}
                ${last ? `<p class="hand js-last">that was the last one… the jar fills itself up again ♡</p>` : ""}
                <button type="button" class="hand js-again">another one ♡</button>`;
            slip.hidden = false;
            void slip.offsetWidth;
            slip.classList.add("open");
            slip.querySelector(".js-again").addEventListener("click", pick);
            hint.hidden = true;
            drawJar();
            if (last) popHearts(slip, 14, {x: 110, y: [40, 150], size: [12, 22]});
            busy = false;
        }, reduceMotion ? 0 : 650);
    }

    jarBtn.addEventListener("click", pick);
})();