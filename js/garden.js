/* garden.js: our little garden: a new tulip every month */

(() => {
    /* ---------- our little garden: a new tulip is planted every month and blooms on the next monthly anniversary ---------- */
    (function garden() {
        const sec = $("#garden"), svg = $("#gardenSvg"), card = $("#gardenCard");
        const m = String(C.since || "").match(/(\d{1,2})\D+(\d{1,2})\D+(\d{4})/);
        if (!sec || C.garden === false || !m) {
            if (sec) sec.hidden = true;
            return;
        }
        const startDay = dayNum(+m[3], +m[2] - 1, +m[1]);
        const POT = 7, SD = +m[1], SM = +m[2] - 1, SY = +m[3];
        // tulip k is planted on month-anniversary k and blooms on the next one (the 7th of every month)
        const monthStart = k => {
            const f = new Date(Date.UTC(SY, SM + k, 1)), y = f.getUTCFullYear(), mo = f.getUTCMonth();
            return dayNum(y, mo, Math.min(SD, new Date(Date.UTC(y, mo + 1, 0)).getUTCDate()));
        };
        const planted = T => {
            let n = 1;
            while (monthStart(n) <= T) n++;
            return n;
        };          // how many tulips have been planted so far
        // a tulip grows all month but stays a closed bud (.74); it only opens (to 1) at the moment it blooms
        const grow = (i, T) => {
            const g = clamp((T - monthStart(i)) / (monthStart(i + 1) - monthStart(i)));
            return g >= 1 ? 1 : .74 * g;
        };
        const ddmm = k => {
            const f = new Date(monthStart(k) * 864e5);
            return `${pad(f.getUTCDate())}.${pad(f.getUTCMonth() + 1)}`;
        };
        const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
        const ease = t => {
            t = clamp(t);
            return t * t * (3 - 2 * t);
        };
        // time runs from the exact minute you got together (since + sinceTime), so every tulip opens at that minute, e.g. 00:55 on the 7th
        const [hh, mm] = String(C.sinceTime || "").split(":").map(Number);
        const startMs = instantOf(SY, SM, SD, hh || 0, mm || 0);
        const realT = () => startDay + (Date.now() - startMs) / 864e5;
        const testDays = TEST.has("days") ? parseInt(TEST.get("days"), 10) : NaN;
        // test mode: ?bloomin=20 pretends the next tulip opens in 20 seconds, so you can watch the whole reveal. ?bloom replays the last one.
        const bloomIn = TEST.has("bloomin") ? parseFloat(TEST.get("bloomin")) : NaN;
        let shift = 0;
        if (!isNaN(bloomIn)) {
            const r = realT();
            shift = monthStart(planted(r)) - bloomIn / 86400 - r;
        }
        const testing = !isNaN(testDays) || !isNaN(bloomIn) || TEST.has("bloom");
        const nowT = () => !isNaN(testDays) ? startDay + testDays : realT() + shift;
        const days = () => nowT() - startDay;
        const f = n => n.toFixed(2);

        // petal colours: [deep base, body, tip, rim light]. Index 5 is the green of a young bud.
        const PAL = [
            ["#4a0a16", "#8a1c2e", "#c4475f", "#f08fa2"],   // burgundy
            ["#a1455d", "#d47a90", "#f3bcca", "#fff0f3"],   // lily pink
            ["#560b19", "#a2203a", "#de566e", "#ffa3b2"],   // tulip red
            ["#a8691a", "#e3a23a", "#f7d58a", "#fff3cf"],   // butter
            ["#6e2443", "#ae4a71", "#e08aab", "#fbd0df"],   // plum rose
            ["#2c5a40", "#4f8f6c", "#8cc29f", "#cdeed7"]    // bud green
        ];
        // [x, lean°, colour] for each tulip, centre first
        const SLOTS = [[150, -2, 0, 1], [128, -10, 1, .9], [172, 9, 2, .94], [110, -16, 3, .8], [190, 15, 4, .84], [140, -5, 2, .74], [161, 5, 1, .78]];   // x, lean°, colour, height

        const grads = PAL.map((p, i) => `
          <linearGradient id="gp${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p[0]}"/><stop offset=".42" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>
          <linearGradient id="gb${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient>`).join("");

        // one tulip head, base of the flower at 0,0, pointing up. o = how open (0 bud, 1 full bloom)
        function head(pi, o) {
            const p = PAL[pi], side = -4 + 19 * o, back = 8 + 9 * o;
            return `
              <path transform="rotate(${f(-back)})" d="M-12-5C-18-27-11-53 0-65C11-53 18-27 12-5Z" fill="url(#gb${pi})"/>
              <path transform="rotate(${f(back)})" d="M-12-5C-18-27-11-53 0-65C11-53 18-27 12-5Z" fill="url(#gb${pi})"/>
              <g transform="rotate(${f(-side)})"><path d="M-1 0C-17-1-26-20-25-36C-24-48-18-57-12-63C-9-46-5-26 3-5Z" fill="url(#gp${pi})"/>
                <path d="M-1 0C-17-1-26-20-25-36C-24-48-18-57-12-63C-9-46-5-26 3-5Z" fill="#2a0008" opacity=".14"/>
                <path d="M-12-62C-20-52-24-40-23-30" fill="none" stroke="${p[3]}" stroke-width=".9" stroke-linecap="round" opacity=".55"/></g>
              <g transform="rotate(${f(side)})"><path d="M1 0C17-1 26-20 25-36C24-48 18-57 12-63C9-46 5-26-3-5Z" fill="url(#gp${pi})"/>
                <path d="M1 0C17-1 26-20 25-36C24-48 18-57 12-63C9-46 5-26-3-5Z" fill="#2a0008" opacity=".2"/></g>
              <g transform="scale(${f(.86 + .16 * o)} 1)">
                <path d="M0 2C-14 1-19-18-17-36C-15-50-8-59 0-64C8-59 15-50 17-36C19-18 14 1 0 2Z" fill="url(#gp${pi})"/>
                <path d="M0 2C-14 1-19-18-17-36C-15-50-8-59 0-64C8-59 15-50 17-36C19-18 14 1 0 2Z" fill="url(#gShade)"/>
                <path d="M0-3C-1-23-1-42 0-58M-7-5C-10-23-10-40-6-52M7-5C10-23 10-40 6-52" fill="none" stroke="${p[0]}" stroke-width=".7" stroke-linecap="round" opacity=".35"/>
                <path d="M-10-14C-12-30-10-45-4-56" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>
                <path d="M0-64C8-59 15-50 17-36" fill="none" stroke="${p[3]}" stroke-width="1" stroke-linecap="round" opacity=".6"/>
              </g>
              <ellipse cx="0" cy="1" rx="5.5" ry="3.2" fill="#3f7a58"/>`;
        }

        // a leaf with a fold down the middle (dark half + light half), base at 0,0
        const LEAF = `<path d="M0 0C-16-18-24-50-18-78C-15-90-10-98-4-104C-7-80-6-48 2-2Z" fill="#3a7353"/>
              <path d="M2-2C-6-48-7-80-4-104C3-86 8-60 7-36C6-20 5-9 2-2Z" fill="#6aa883"/>
              <path d="M1-2C-5-44-6-78-4-104" fill="none" stroke="#d6f0de" stroke-width=".8" opacity=".45"/>`;

        function tulip(i, s, wob = 0) {
            if (s < 0) return "";                                       // not planted yet (during the reveal)
            const [x, lean, pi, tall] = SLOTS[i % POT], B = 210;
            const H = (14 + 104 * ease(s / .55)) * tall, L = ease((s - .03) / .32);
            let g = `<g class="sway" style="--sd:${(i % POT * -1.3).toFixed(1)}s;transform-origin:${x}px ${B}px"><g transform="translate(${x} ${B}) rotate(${lean})">`;
            if (L > 0) {   // leaves unfurl first
                g += `<g transform="translate(-1 -4) rotate(-13) scale(${f((.45 + .55 * L) * .9)} ${f(L * .9)})">${LEAF}</g>`;
                g += `<g transform="translate(1 -6) rotate(15) scale(${f(-(.45 + .55 * L) * .72)} ${f(L * .72)})">${LEAF}</g>`;
                g += `<g transform="translate(-1 -2) rotate(-46) scale(${f((.45 + .55 * L) * .48)} ${f(L * .48)})">${LEAF}</g>`;
            }
            // tapered stem with a soft curve
            g += `<path d="M-2.4 0C-.4${f(-H * .35)} -4.9${f(-H * .7)} -1.5${f(-H)}L1.5${f(-H)}C-1.1${f(-H * .7)} 3.9${f(-H * .35)} 2.4 0Z" fill="url(#gStem)"/>`;
            if (s >= .26) {
                const o = ease((s - .74) / .26), k = s < .74 ? .3 + .48 * clamp((s - .26) / .48) : .78 + .06 * o;
                const colour = clamp((s - .4) / .24), nod = -lean * .25 + wob;
                const at = `translate(0 ${f(-H + 2)}) rotate(${f(nod)}) scale(${f(k)})`;
                if (colour < 1) g += `<g transform="${at}">${head(5, o)}</g>`;            // a young bud starts green
                if (colour > 0) g += `<g transform="${at}" opacity="${f(colour)}">${head(pi, o)}</g>`;
            }
            return g + `</g></g>`;
        }

        svg.innerHTML = `<defs>${grads}
            <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop class="sky0" offset="0" stop-color="#cfe2ec"/><stop class="sky1" offset=".75" stop-color="#eef0e4"/><stop class="sky2" offset="1" stop-color="#f7ecd6"/></linearGradient>
            <linearGradient id="gStem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#285c41"/><stop offset=".5" stop-color="#5f9c76"/><stop offset="1" stop-color="#2c6247"/></linearGradient>
            <radialGradient id="gHalo"><stop offset="0" stop-color="#fffbe9" stop-opacity=".95"/><stop offset=".35" stop-color="#ffe3a1" stop-opacity=".55"/><stop offset=".7" stop-color="#ffb3c2" stop-opacity=".18"/><stop offset="1" stop-color="#ffb3c2" stop-opacity="0"/></radialGradient>
            <linearGradient id="gRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6" stop-opacity="0"/><stop offset="1" stop-color="#fff6d6" stop-opacity=".9"/></linearGradient>
            <radialGradient id="gShade" cx=".5" cy="1" r=".85"><stop offset="0" stop-color="#1a0005" stop-opacity=".42"/><stop offset=".6" stop-color="#1a0005" stop-opacity="0"/></radialGradient>
            <linearGradient id="gPot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a65536"/><stop offset=".4" stop-color="#d98a64"/><stop offset=".7" stop-color="#c9724d"/><stop offset="1" stop-color="#9c4d31"/></linearGradient>
            <linearGradient id="gRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaa483"/><stop offset=".35" stop-color="#d4825f"/><stop offset="1" stop-color="#b7643f"/></linearGradient>
            <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c49a6a"/><stop offset="1" stop-color="#a87e52"/></linearGradient>
            <pattern id="gWall" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#f1e6d2"/><circle cx="4" cy="4" r="1.1" fill="#e2cfb3"/><circle cx="13" cy="13" r="1.1" fill="#e2cfb3"/></pattern>
          </defs>
          <rect width="300" height="300" fill="url(#gWall)"/>
          <rect x="38" y="18" width="224" height="244" rx="3" fill="url(#gSky)"/>
          <g class="g-day"><circle cx="222" cy="60" r="15" fill="#fff4c9"/><circle cx="222" cy="60" r="24" fill="#fff4c9" opacity=".35"/>
            <g fill="#fff" opacity=".8"><ellipse cx="88" cy="58" rx="20" ry="7"/><ellipse cx="102" cy="52" rx="13" ry="8"/><ellipse cx="190" cy="104" rx="16" ry="5"/><ellipse cx="200" cy="100" rx="10" ry="6"/></g></g>
          <g class="g-night"><circle cx="222" cy="60" r="14" fill="#f6efd2"/><circle cx="228" cy="55" r="12" fill="#232a5a"/>
            <g fill="#fff6dc"><circle cx="70" cy="44" r="1.3"/><circle cx="120" cy="80" r="1"/><circle cx="96" cy="120" r="1.4"/><circle cx="182" cy="40" r="1"/><circle cx="244" cy="118" r="1.2"/><circle cx="60" cy="160" r="1"/><circle cx="238" cy="190" r="1"/></g></g>
          <clipPath id="gWin"><rect x="38" y="18" width="224" height="244" rx="3"/></clipPath>
          <g id="gWeather" clip-path="url(#gWin)"></g>
          <path d="M150 18v244M38 138h224" stroke="#fbf8f2" stroke-width="6"/>
          <rect x="38" y="18" width="224" height="244" rx="3" fill="none" stroke="#fbf8f2" stroke-width="9"/>
          <path d="M43 24h214" stroke="#d9cdb8" stroke-width="2" opacity=".6"/>
          <path d="M22 10h44c-4 30 3 58-2 92-4 28-14 52-30 66H22z" fill="#ebc3cb"/><path d="M38 14c2 34-2 72-8 106M52 14c2 30 0 58-6 88" stroke="#d29aa6" stroke-width="2" fill="none" opacity=".7"/>
          <path d="M278 10h-44c4 30-3 58 2 92 4 28 14 52 30 66h12z" fill="#ebc3cb"/><path d="M262 14c-2 34 2 72 8 106M248 14c-2 30 0 58 6 88" stroke="#d29aa6" stroke-width="2" fill="none" opacity=".7"/>
          <path d="M16 8h268" stroke="#9a7350" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="150" cy="264" rx="60" ry="5" fill="#5b3b22" opacity=".25"/>
          <ellipse cx="150" cy="206" rx="47" ry="7.5" fill="#3e2a1f"/><ellipse cx="146" cy="205" rx="32" ry="4" fill="#5a3d2c"/>
          <g fill="#7a5640"><circle cx="128" cy="206" r="1.3"/><circle cx="168" cy="204" r="1.1"/><circle cx="182" cy="207" r="1"/><circle cx="118" cy="205" r=".9"/></g>
          <g id="gGlow"></g><g id="gTulips"></g><g id="gSpark"></g>
          <path d="M104 212h92l-10 50h-72z" fill="url(#gPot)"/><path d="M104 212h92l-1.6 8h-88.8z" fill="#7d3a22" opacity=".35"/>
          <rect x="95" y="197" width="110" height="17" rx="3" fill="url(#gRim)"/><path d="M99 200h102" stroke="#f6c3a8" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
          <path d="M150 248c-6-4-12-8-12-14 0-4 3-6 6-6 3 0 5 2 6 4 1-2 3-4 6-4 3 0 6 2 6 6 0 6-6 10-12 14z" fill="#f6dccd" opacity=".9"/>
          <path d="M114 222l3 36" stroke="#f0b394" stroke-width="2" stroke-linecap="round" opacity=".45"/>
          <rect x="10" y="262" width="280" height="12" rx="2" fill="url(#gWood)"/><rect x="10" y="272" width="280" height="12" fill="#8f6743"/>
          <path d="M14 266h272" stroke="#d8b386" stroke-width="1.2" opacity=".7"/>`;
        const layer = svg.querySelector("#gTulips"), glowL = svg.querySelector("#gGlow"),
            sparkL = svg.querySelector("#gSpark");

        /* ---------- the bloom: state ---------- */
        const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
        const noteFor = k => (C.bloomNotes && C.bloomNotes[k - 1]) || `${WORDS[k] || k} month${k === 1 ? "" : "s"} of us ♡`;
        const store = {
            get: () => {
                try {
                    return +localStorage.getItem("bloomSeen") || 0;
                } catch (e) {
                    return 0;
                }
            },
            set: k => {
                if (testing) return;
                try {
                    localStorage.setItem("bloomSeen", k);
                } catch (e) {
                }
            }
        };
        let hold = -1;          // index of a tulip waiting for its reveal: drawn as a closed bud
        let ov = null;          // during the reveal: { i: s } overrides, and a wobble
        let wobI = -1, wobA = 0;
        let fx = null;          // glow behind a head: { i, r, a, rays, rot }
        let lastN = planted(nowT());

        // where a fully grown tulip's head sits, in the svg
        function headAt(i) {
            const [x, lean, , tall] = SLOTS[i % POT], r = 118 * tall + 26, a = lean * Math.PI / 180;
            return [x + r * Math.sin(a), 210 - r * Math.cos(a)];
        }

        function glow() {
            if (!fx) {
                glowL.innerHTML = "";
                return;
            }
            const [hx, hy] = headAt(fx.i);
            let g = `<g transform="translate(${f(hx)} ${f(hy)})">`;
            if (fx.rays > 0) {
                g += `<g transform="rotate(${f(fx.rot)})" opacity="${f(fx.rays)}">`;
                for (let k = 0; k < 12; k++) g += `<path transform="rotate(${k * 30})" d="M-3.5-${f(fx.r * 1.5)}L3.5-${f(fx.r * 1.5)}L0 0Z" fill="url(#gRay)"/>`;
                g += `</g>`;
            }
            glowL.innerHTML = g + `<circle r="${f(fx.r)}" fill="url(#gHalo)" opacity="${f(fx.a)}"/></g>`;
        }

        // little twinkling stars around a fresh bloom
        function sparkles(i) {
            if (i < 0) {
                sparkL.innerHTML = "";
                return;
            }
            const [hx, hy] = headAt(i),
                P = [[-34, -18], [30, -30], [40, 8], [-42, 14], [-12, -46], [16, 30], [-26, 38], [48, -12]];
            sparkL.innerHTML = P.map(([dx, dy], k) => `<path class="g-tw" style="--d:${(k * .37).toFixed(2)}s" transform="translate(${f(hx + dx)} ${f(hy + dy)}) scale(${(.6 + (k % 3) * .25).toFixed(2)})" d="M0-6L1.3-1.3 6 0 1.3 1.3 0 6-1.3 1.3-6 0-1.3-1.3Z" fill="#fff6d6"/>`).join("");
        }

        // the tulip that opened in the last 24 hours (index), or -1
        function freshBloom(T) {
            const n = planted(T), k = n - 1;
            return k >= 1 && T - monthStart(k) < 1 ? k - 1 : -1;
        }

        // 7 tulips fill a pot, then the next one starts a new pot. The window shows the pot where something is happening:
        // the tulip that's opening (or opened today), otherwise the one that's growing
        let opening = -1;       // the tulip being revealed right now
        function potNow(T) {
            const fb = freshBloom(T);
            return Math.floor((opening >= 0 ? opening : hold >= 0 ? hold : fb >= 0 ? fb : planted(T) - 1) / POT);
        }

        function draw(p) {
            const T = nowT(), n = planted(T), first = potNow(T) * POT;
            let t = "";
            for (let i = first; i < Math.min(n, first + POT); i++) {     // oldest first, so the newest one is in front
                let s = grow(i, T);
                if (i === hold) s = .74;                                  // a closed, coloured bud, waiting
                if (ov && ov[i] != null) s = ov[i];
                t += tulip(i, s < 0 ? -1 : s * p, i === wobI ? wobA : 0);
            }
            layer.innerHTML = t;
            if (!ov) {                                                    // on the day itself: a soft glow and twinkles stay around the new bloom
                const fb = hold < 0 && p >= 1 ? freshBloom(T) : -1;
                fx = fb >= 0 && !reduceMotion ? {i: fb, r: 46, a: .5, rays: 0, rot: 0} : null;
                glow();
                sparkles(fb);
            }
        }

        const left = ms => {
            const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60,
                sc = t % 60;
            return h ? `${h}h ${pad(m)}m ${pad(sc)}s` : m ? `${m}m ${pad(sc)}s` : `${sc}s`;
        };

        function countdown() {
            const T = nowT(), n = planted(T), ms = (monthStart(n) - T) * 864e5;
            if (ms > 864e5 || hold >= 0 || freshBloom(T) >= 0) return false;
            $("#gardenSub").textContent = ms < 60000 ? `tulip no. ${n} is opening… ${left(ms)} ♡` : `tulip no. ${n} blooms in ${left(ms)} ♡`;
            return true;
        }

        function caption() {
            const d = days();
            if (d < 0) {
                sec.hidden = true;
                return;
            }
            const T = startDay + d, n = planted(T), s = grow(n - 1, T), fb = freshBloom(T);
            const stage = s < .26 ? "just a little sprout" : s < .45 ? "a tiny green bud" : s < .66 ? "a bud getting its colour" : "almost blooming";
            if (hold >= 0) {
                $("#gardenCap").textContent = `tulip no. ${hold + 1} is opening…`;
                $("#gardenSub").textContent = `tap to watch ♡`;
            } else if (fb >= 0) {
                $("#gardenCap").textContent = `tulip no. ${fb + 1} bloomed today ♡`;
                $("#gardenSub").textContent = noteFor(fb + 1);
            } else {
                $("#gardenCap").textContent = n === 1 ? "our first tulip" : n > POT ? `${n - 1} tulips so far · pot no. ${potNow(T) + 1}` : `${n - 1} in bloom · one for every month`;
                $("#gardenSub").textContent = n === 1 ? `${stage} · it blooms on ${ddmm(1)} ♡` : `tulip no. ${n} is ${stage} · it blooms on ${ddmm(n)} ♡`;
            }
            countdown();
            svg.setAttribute("aria-label", $("#gardenCap").textContent);
            // the planting diary beside the window: the last few tulips, and the one that's coming
            const tag = (label, text) => `<div class="m m-tag"><span class="hole"></span><span class="lbl">${label}</span><span class="val">${text}</span></div>`;
            let diary = "";
            for (let i = Math.max(1, n - 2); i <= n; i++)
                diary += tag(`tulip no. ${i}`, i < n ? `planted ${ddmm(i - 1)} · bloomed ${ddmm(i)} ♡` : `planted ${ddmm(i - 1)} · blooms ${ddmm(i)}`);
            $("#gardenLog").innerHTML = `<p class="hand garden-log-title">planting diary</p>${diary}${tag("next seed", `no. ${n + 1} goes in on ${ddmm(n)}`)}`;
        }

        /* ---------- the reveal: the whole screen goes dark, the bud trembles, opens in a burst of light and petals ---------- */
        function chime() {
            try {
                const A = window.AudioContext || window.webkitAudioContext;
                if (!A) return;
                const a = new A();
                if (a.state === "suspended" && a.resume) a.resume();
                [1318.5, 1568, 1975.5, 2637, 3136].forEach((hz, k) => {
                    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + .05 + k * .13;
                    o.type = "sine";
                    o.frequency.value = hz;
                    g.gain.setValueAtTime(0, t);
                    g.gain.linearRampToValueAtTime(.06, t + .015);
                    g.gain.exponentialRampToValueAtTime(.0001, t + 2.4);
                    o.connect(g);
                    g.connect(a.destination);
                    o.start(t);
                    o.stop(t + 2.5);
                });
                setTimeout(() => a.close && a.close(), 4000);
            } catch (e) {
            }
        }

        let running = false, cueTimer = 0;

        function reveal() {
            if (hold < 0 || running) return;
            const bi = hold, k = bi + 1, pi = SLOTS[bi % POT][2];
            running = true;
            clearTimeout(cueTimer);
            card.classList.remove("ready");
            const T = nowT(), n = planted(T), seed = k < n ? k : -1,
                seedS = seed >= 0 ? grow(seed, T) : 0;
            if (reduceMotion) {
                hold = -1;
                running = false;
                draw(1);
                caption();
                return;
            }

            // the stage, with the real garden card lifted into it
            const st = document.createElement("div");
            st.className = "bloom-stage";
            st.setAttribute("role", "dialog");
            st.setAttribute("aria-label", `tulip no. ${k} is blooming`);
            st.innerHTML = `<div class="bloom-sky" aria-hidden="true">${Array.from({length: 34}, () => `<i style="left:${between(2, 98).toFixed(1)}%;top:${between(2, 96).toFixed(1)}%;--d:${between(0, 4).toFixed(2)}s;--z:${between(1, 3).toFixed(1)}px"></i>`).join("")}</div>
                <p class="type bloom-kicker">${ddmm(k)}${C.sinceTime ? ` · ${esc(C.sinceTime)}` : ""}</p>
                <p class="hand bloom-hush">shh… look</p>
                <div class="bloom-slot"></div>
                <h3 class="hand bloom-title">tulip no. ${k}</h3>
                <p class="hand bloom-note">${esc(noteFor(k))}</p>
                <p class="type small bloom-seed">${seed >= 0 ? `and a new seed goes in${k % POT ? "" : " a new pot"}: tulip no. ${k + 1}, blooms ${ddmm(k + 1)}` : ""}</p>
                <button type="button" class="hand bloom-close">keep it ♡</button>
                <div class="bloom-burst"></div>`;
            const ph = document.createElement("div");
            ph.style.cssText = `width:${card.offsetWidth}px;height:${card.offsetHeight}px;margin:0 auto`;
            card.parentNode.insertBefore(ph, card);
            st.querySelector(".bloom-slot").appendChild(card);
            card.classList.add("live");
            document.body.appendChild(st);
            document.documentElement.classList.add("bloom-open");
            requestAnimationFrame(() => st.classList.add("on"));

            hold = -1;
            opening = bi;
            ov = {[bi]: .74};
            if (seed >= 0) ov[seed] = -1;
            fx = {i: bi, r: 8, a: 0, rays: 0, rot: 0};
            sparkles(-1);
            draw(1);
            glow();
            const sm = u => {
                u = clamp(u);
                return u * u * (3 - 2 * u);
            };
            let t0 = 0, burst = false, closable = false, alive = true;

            function frame(now) {
                if (!alive) return;
                if (!t0) t0 = now;
                const t = (now - t0) / 1000;
                // 1. the bud trembles
                const env = clamp((t - 1) / .5) * (1 - clamp((t - 2.6) / .5));
                wobI = bi;
                wobA = Math.sin(t * 23) * 3.2 * env + Math.sin(t * 9) * 1.2 * env;
                // 2. it opens, slowly, with light gathering behind it
                const u = sm((t - 2.8) / 4.2);
                ov[bi] = .74 + .26 * u;
                const pulse = burst ? Math.sin(t * 2.2) * 4 : 0;
                fx.r = 8 + 64 * sm((t - 1.2) / 5.6) + pulse;
                fx.a = .15 + .8 * sm((t - 1.2) / 5) - (burst ? .25 * sm((t - 7) / 2) : 0);
                fx.rays = .7 * sm((t - 3.4) / 3) - (burst ? .35 * sm((t - 7.5) / 2) : 0);
                fx.rot = t * 7;
                // 3. full bloom: a burst of petals and hearts, and a little chime
                if (!burst && t >= 7) {
                    burst = true;
                    store.set(k);
                    st.classList.add("open");
                    sparkles(bi);
                    chime();
                    const P = PAL[pi];
                    popHearts(st.querySelector(".bloom-burst"), 46, {
                        x: 220, y: [60, 330], spin: 120, step: .018, size: [14, 30],
                        petal: q => q % 3 !== 0, colors: [P[1], P[2], P[3], "#ebc3cb", "#e07a8f", P[2]]
                    });
                }
                // 4. and a new seed sprouts in the soil
                if (seed >= 0) ov[seed] = t < 8.6 ? -1 : seedS * sm((t - 8.6) / 1.6);
                if (!closable && t >= 9.6) {
                    closable = true;
                    st.classList.add("done");
                }
                draw(1);
                glow();
                requestAnimationFrame(frame);
            }

            requestAnimationFrame(frame);

            function close() {
                if (!closable || !alive) return;
                st.classList.remove("on");
                setTimeout(() => {
                    alive = false;
                    running = false;
                    ov = null;
                    opening = -1;
                    wobI = -1;
                    removeEventListener("keydown", onKey);
                    ph.parentNode.insertBefore(card, ph);
                    ph.remove();
                    st.remove();
                    document.documentElement.classList.remove("bloom-open");
                    draw(1);
                    caption();
                }, 700);
            }

            st.addEventListener("click", close);
            const onKey = e => {
                if (e.key === "Escape") close();
            };
            addEventListener("keydown", onKey);
        }

        // the moment it happens with the site open somewhere else: a little note to come and see
        function nudge() {
            if (document.querySelector(".bloom-toast") || document.documentElement.classList.contains("locked")) return;
            const b = document.createElement("button");
            b.type = "button";
            b.className = "bloom-toast hand";
            b.innerHTML = `psst… something just bloomed in our garden <span aria-hidden="true">↓</span>`;
            b.addEventListener("click", () => {
                b.remove();
                sec.scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block: "center"});
            });
            document.body.appendChild(b);
            requestAnimationFrame(() => b.classList.add("on"));
        }

        let visible = false;

        function cue() {   // the bud is ready: glow on the card, and the reveal starts by itself if she just stays and looks
            if (hold < 0 || running) return;
            card.classList.add("ready");
            clearTimeout(cueTimer);
            if (visible) cueTimer = setTimeout(reveal, 2200);
        }

        card.addEventListener("click", () => {
            if (hold >= 0) reveal();
        });

        // a tulip that opened while she was away (in the last week) and she hasn't watched yet, or ?bloom to replay
        {
            const T = nowT(), n = planted(T), k = n - 1;
            if (k >= 1 && (TEST.has("bloom") || (store.get() < k && T - monthStart(k) < 7))) hold = k - 1;
        }

        let grown = reduceMotion || hold >= 0;
        caption();
        draw(grown ? 1 : 0);
        setInterval(() => {
            if (!running) {
                caption();
                if (grown) draw(1);
            }
        }, 600000);
        // every second: the countdown, and the moment itself
        setInterval(() => {
            if (running) return;
            const n = planted(nowT());
            if (n !== lastN) {
                const k = n - 1;
                lastN = n;
                if (k >= 1) {
                    hold = k - 1;
                    grown = true;
                    caption();
                    draw(1);
                    cue();
                    if (!visible) nudge();
                } else {
                    caption();
                    draw(1);
                }
            } else countdown();
        }, 1000);
        if (!("IntersectionObserver" in window)) {
            grown = true;
            draw(1);
            return;
        }
        new IntersectionObserver(es => {
            const vis = es[0].isIntersecting;
            visible = vis;
            if (running) return;
            card.classList.toggle("live", vis);
            if (vis) {
                const t = document.querySelector(".bloom-toast");
                if (t) t.remove();
            }
            if (vis && hold >= 0) cue(); else clearTimeout(cueTimer);
            if (vis && !grown) {
                grown = true;
                const t0 = performance.now(), dur = 2800;
                const step = t => {
                    const k = clamp((t - t0) / dur);
                    draw(1 - Math.pow(1 - k, 3));
                    if (k < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
            }
        }, {threshold: .55}).observe(card);
    })();
})();