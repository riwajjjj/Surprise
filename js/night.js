/* night.js: night mode: after 8pm the page dims, stars come out, and once a night a little window opens:
   the Kathmandu night outside it (city lights, Swayambhu on its hill, prayer flags), the REAL moon for that moment
   (its phase and where it is in the sky, worked out with Astronomy Engine), and your goodnight note on the sill.
   config.js: nightMode (on/off), nightNote (the words), nightWindow: false = just the plain note instead of the window. */

(() => {
    (function night() {
        const sky = $("#night"), note = $("#nightNote");
        if (C.nightMode === false || !sky) return;
        sky.innerHTML = Array.from({ length: 34 }, () =>
            `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;--tw:${(2 + Math.random() * 3).toFixed(1)}s;--td:${(-Math.random() * 5).toFixed(1)}s;--ts:${(1.5 + Math.random() * 2).toFixed(1)}px"></i>`).join("");
        let on = null;
        const check = () => { const h = wallOf(Date.now()).h, n = TEST.has("night") || h >= 20 || h < 5; if (n !== on) { on = n; document.documentElement.classList.toggle("night", n); } };
        check(); setInterval(check, 60000);
        const words = C.nightNote || "it's late. go to sleep, i'll still be here tomorrow ♡";
        const useWindow = C.nightWindow !== false;

        if (!useWindow) note.querySelector("p").textContent = words;

        let hideT, built = false;
        const hide = () => {
            clearTimeout(hideT); note.classList.remove("in");
            setTimeout(() => { note.hidden = true; }, 700);
            document.removeEventListener("keydown", onKey);
        };
        const onKey = e => { if (e.key === "Escape") hide(); };
        if (!useWindow) note.querySelector("button").addEventListener("click", hide);

        showNightNote = () => {
            if (!on) return;
            const w = wallOf(Date.now() - 5 * 36e5), key = `${w.y}-${w.mo}-${w.d}`;   // one note per night (a night runs until 5am)
            let seen = ""; try { seen = localStorage.getItem("nightNote") || ""; } catch (e) {}
            if (seen === key && !TEST.has("night")) return;
            try { localStorage.setItem("nightNote", key); } catch (e) {}
            setTimeout(() => {
                if (useWindow && !built) { buildWindow(key); built = true; }
                note.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add("in")));
                if (useWindow) document.addEventListener("keydown", onKey);
                else hideT = setTimeout(hide, 15000);
            }, 2500);
        };

        /* ---------- the window ---------- */
        function buildWindow(key) {
            // the same city lights all night, different ones tomorrow
            let s = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 9);
            const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
            const f = n => n.toFixed(1);

            /* the real moon right now, from Kathmandu */
            const A = window.Astronomy, lat = 27.72, lon = 85.32;
            let moon = "", caption = "";
            const now = wallOf(Date.now()), hh = now.h % 12 || 12, clock = `${hh}:${String(now.mi).padStart(2, "0")} ${now.h < 12 ? "am" : "pm"}`;
            if (A) {
                try {
                    const t = A.MakeTime(new Date()), obs = new A.Observer(lat, lon, 1300);
                    const e = A.Equator(A.Body.Moon, t, obs, true, true), hz = A.Horizon(t, obs, e.ra, e.dec, "normal");
                    const ph = A.MoonPhase(t), lit = Math.round(A.Illumination(A.Body.Moon, t).phase_fraction * 100);
                    const name = lit >= 98 ? "full moon" : lit <= 2 ? "new moon" : `${ph < 180 ? "waxing" : "waning"} ${lit < 45 ? "crescent" : lit <= 55 ? "half moon" : "gibbous"}`;
                    if (hz.altitude > 1.5) {
                        const az = Math.max(60, Math.min(300, hz.azimuth)), mx = 22 + (az - 60) / 240 * 256, my = Math.max(26, 118 - hz.altitude * 1.45);
                        moon = moonSvg(mx, my, 14, ph);
                        caption = `${name}, ${lit}% lit`;
                    } else caption = lit <= 2 ? "new moon tonight, so the stars have the sky to themselves" : `${name} tonight, ${lit}% lit, but it's still below the hills`;
                } catch (err) { caption = ""; }
            }

            const stars = Array.from({ length: 30 }, () =>
                `<circle class="nw-star" cx="${f(rnd() * 300)}" cy="${f(4 + rnd() * 100)}" r="${f(.4 + rnd() * .9)}" style="--d:${f(-rnd() * 4)}s;--t:${f(2 + rnd() * 3)}s"/>`).join("");

            // houses: boxy Kathmandu buildings, water tanks on the roofs, some windows lit
            const town = (base, minH, maxH, fill, litP, dim) => {
                let x = -4, out = "";
                while (x < 304) {
                    const w = 13 + rnd() * 17, h = minH + rnd() * (maxH - minH), top = base - h;
                    out += `<rect x="${f(x)}" y="${f(top)}" width="${f(w + .6)}" height="${f(h + 2)}" fill="${fill}"/>`;
                    if (rnd() < .35) out += `<rect x="${f(x + 2 + rnd() * (w - 8))}" y="${f(top - 4)}" width="5" height="4" rx="1.2" fill="${fill}"/>`;
                    for (let wy = top + 4; wy < base - 5; wy += 7.5)
                        for (let wx = x + 3; wx < x + w - 4; wx += 6) {
                            if (rnd() > litP) continue;
                            const warm = rnd() < .82, cls = rnd() < .12 ? "nw-lit fl" : "nw-lit";
                            out += `<rect class="${cls}" x="${f(wx)}" y="${f(wy)}" width="2.6" height="3.4" fill="${warm ? "#ffd27a" : "#bcd6ff"}" opacity="${f(dim * (.55 + rnd() * .45))}" style="--d:${f(-rnd() * 9)}s"/>`;
                        }
                    x += w;
                }
                return out;
            };

            const flags = (x1, y1, x2, y2, sag, n, size) => {
                const cols = ["#3b6fd1", "#f3efe6", "#c8343c", "#3d9a5b", "#e8c13b"];
                let out = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="rgba(230,220,200,.35)" stroke-width=".5" fill="none"/>`;
                for (let i = 1; i < n; i++) {
                    const t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2,
                        y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag) + t * t * y2;
                    out += `<rect class="nw-flag" x="${f(x - size / 2)}" y="${f(y)}" width="${size}" height="${f(size * 1.1)}" fill="${cols[i % 5]}" style="--d:${f(-rnd() * 3)}s"/>`;
                }
                return out;
            };

            const scene = `
<svg class="nw-scene" viewBox="0 0 300 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="nwSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1031"/><stop offset=".5" stop-color="#18205a"/><stop offset=".78" stop-color="#3c3468"/><stop offset="1" stop-color="#8a5866"/>
    </linearGradient>
    <radialGradient id="nwGlow" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ffb16a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb16a" stop-opacity="0"/></radialGradient>
    <radialGradient id="nwMoonGlow"><stop offset="0" stop-color="#fff3c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient>
    <radialGradient id="nwStupaGlow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="300" height="230" fill="url(#nwSky)"/>
  ${stars}
  <path class="nw-shoot" d="M60 30 l-26 10" stroke="#fff8e0" stroke-width="1" stroke-linecap="round"/>
  ${moon}
  <path class="nw-cloud" d="M0 0c6-6 16-6 20 0 5-3 12-1 13 4H-6c-1-3 2-5 6-4z" fill="#c9c3e6" opacity=".13" transform="translate(40 60)"/>
  <!-- the Himalaya, far away -->
  <path d="M0 122L18 112 34 117 52 100 64 106 80 90 92 98 108 84 124 97 140 91 158 104 176 82 190 92 206 86 224 101 244 89 262 100 282 93 300 102V150H0Z" fill="#2a3066"/>
  <path d="M52 100l6 4M80 90l7 6M108 84l8 7M176 82l7 6M206 86l6 5M244 89l7 5" stroke="rgba(225,232,255,.28)" stroke-width="1.4" stroke-linecap="round"/>
  <rect y="120" width="300" height="110" fill="url(#nwGlow)"/>
  <!-- Swayambhu on its hill -->
  <path d="M150 168Q200 116 258 128Q284 134 300 148V230H150Z" fill="#1b2049"/>
  <!-- the stupa sits right on the summit of the hill (x 236), on a little whitewashed base -->
  ${flags(236, 99, 172, 150, 5, 10, 2.6)}${flags(236, 99, 292, 146, 5, 8, 2.6)}
  <g transform="translate(21 1)">
    <circle cx="215" cy="116" r="22" fill="url(#nwStupaGlow)"/>
    <path d="M195 125.5h40l-2 4h-36z" fill="#cfc6b3"/>
    <path d="M199 125a16 12 0 0 1 32 0z" fill="#ece5d4"/>
    <rect x="210.5" y="111" width="9" height="7" fill="#d9b35a"/>
    <path d="M212 115.5q1.4-1 2.6 0M216.4 115.5q1.4-1 2.6 0" stroke="#2b2240" stroke-width=".7" fill="none"/>
    <path d="M211.5 111L215 92 218.5 111z" fill="#d9b35a"/><path d="M212.5 93h5l-2.5-3z" fill="#e8c56c"/>
  </g>
  <!-- the town in the middle, and a pagoda -->
  ${town(200, 14, 34, "#171b3f", .16, .6)}
  <g fill="#14183a">
    <rect x="36" y="190" width="42" height="10"/><rect x="40" y="184" width="34" height="6"/>
    <rect x="45" y="172" width="24" height="12"/><path d="M30 174H84L71 163H43Z"/>
    <rect x="48" y="156" width="18" height="8"/><path d="M36 158H78L67 148H47Z"/>
    <rect x="51" y="142" width="12" height="7"/><path d="M41 144H73L63 134H51Z"/>
  </g>
  <path d="M55 134h4l-2-11z" fill="#d9b35a"/>
  <circle cx="31" cy="174" r=".9" fill="#ffd27a"/><circle cx="83" cy="174" r=".9" fill="#ffd27a"/><circle cx="37" cy="158" r=".8" fill="#ffd27a"/><circle cx="77" cy="158" r=".8" fill="#ffd27a"/>
  <!-- the street right outside -->
  ${town(232, 24, 64, "#0e1029", .3, 1)}
</svg>`;

            note.className = "night-note nw-on";
            note.setAttribute("role", "dialog");
            note.setAttribute("aria-label", "a goodnight note");
            note.innerHTML = `
<div class="nw-card">
  <button class="nw-x type" type="button" aria-label="Close the window">×</button>
  <div class="nw-window">
    ${scene}
    <span class="nw-glass" aria-hidden="true"></span>
    <span class="nw-bar v" aria-hidden="true"></span><span class="nw-bar h" aria-hidden="true"></span>
  </div>
  <div class="nw-sill">
    <div class="nw-candle" aria-hidden="true"><i></i></div>
    <div class="nw-note"><span class="washi" aria-hidden="true"></span><p class="hand"></p></div>
  </div>
  <p class="nw-cap type"></p>
</div>`;
            note.querySelector(".nw-note p").textContent = words;
            note.querySelector(".nw-cap").textContent = `kathmandu · ${clock}${caption ? " · " + caption : ""}`;
            note.querySelector(".nw-x").addEventListener("click", hide);
            note.addEventListener("click", e => { if (e.target === note) hide(); });
        }

        // the moon's lit shape for its phase (0 = new, 90 = first quarter, 180 = full, 270 = last quarter)
        function moonSvg(cx, cy, r, ph) {
            const waning = ph > 180, p = waning ? 360 - ph : ph;
            const rx = Math.abs(Math.cos(p * Math.PI / 180)) * r, gib = p > 90;
            const lit = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${gib ? 1 : 0} 0 ${-r}Z`;
            return `<g class="nw-moon" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})">
      <circle r="${r * 2.6}" fill="url(#nwMoonGlow)"/>
      <circle r="${r}" fill="#2c3466"/>
      <path d="${lit}" fill="#fbf3d6" transform="${waning ? "scale(-1 1)" : ""}"/>
      <circle cx="${-r * .3}" cy="${-r * .2}" r="${r * .18}" fill="#000" opacity=".06"/><circle cx="${r * .25}" cy="${r * .3}" r="${r * .13}" fill="#000" opacity=".06"/>
    </g>`;
        }
    })();
})();