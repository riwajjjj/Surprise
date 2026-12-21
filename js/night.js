/* night.js: night mode: after 8pm the page dims, stars come out, and once a night a little window opens:
   the Kathmandu night outside it (city lights, Swayambhu on its hill, prayer flags), the REAL moon for that moment
   (its phase and where it is in the sky, worked out with Astronomy Engine), and your goodnight note on the sill.
   As the night goes on the town's lights go out one by one, and near 4am the first blue shows over the Himalaya.
   Some nights a cat sits on the sill or walks along a rooftop. Catch a shooting star to make a wish (it's emailed to you
   with the jukebox's Web3Forms key). Tap the candle to blow it out and say goodnight.
   Also at night: fireflies over the garden, and a little moon that follows her cursor (or her finger).
   config.js: nightMode, nightNote, nightWindow (false = the plain note), nightCat, fireflies, moonCursor. */

(() => {
    (function night() {
        const sky = $("#night"), note = $("#nightNote");
        if (C.nightMode === false || !sky) return;
        // the stars sit in 3 groups that twinkle together: 3 animations instead of 34, so scrolling stays smooth on phones
        sky.innerHTML = [0, 1, 2].map(g => `<div class="ng ng${g}">${Array.from({length: 12}, () =>
            `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;--ts:${(1.5 + Math.random() * 2).toFixed(1)}px"></i>`).join("")}</div>`).join("");
        let on = null;
        // ?sun=9 (testing the sunlight) counts as daytime, so night mode stays off
        const check = () => {
            const h = wallOf(Date.now()).h, n = !TEST.has("sun") && (TEST.has("night") || h >= 20 || h < 5);
            if (n !== on) {
                on = n;
                document.documentElement.classList.toggle("night", n);
            }
        };
        check();
        setInterval(check, 60000);
        const words = C.nightNote || "it's late. go to sleep, i'll still be here tomorrow ♡";
        const useWindow = C.nightWindow !== false;

        if (!useWindow) note.querySelector("p").textContent = words;

        let hideT, wishT = null;
        const hide = () => {
            clearTimeout(hideT);
            clearTimeout(wishT);
            wishT = null;
            note.classList.remove("in");
            setTimeout(() => {
                note.hidden = true;
                note.classList.remove("bye");
            }, 700);
            document.removeEventListener("keydown", onKey);
        };
        const onKey = e => {
            if (e.key === "Escape" && !note.querySelector(".nw-wish.open")) hide();
        };
        if (!useWindow) note.querySelector("button").addEventListener("click", hide);
        const nightKey = () => {
            const w = wallOf(Date.now() - 5 * 36e5);
            return `${w.y}-${w.mo}-${w.d}`;
        };   // a night runs until 5am

        const open = () => {
            if (useWindow) buildWindow(nightKey());
            note.hidden = false;
            requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add("in")));
            if (useWindow) {
                document.addEventListener("keydown", onKey);
                startStars();
            } else hideT = setTimeout(hide, 15000);
        };
        showNightNote = () => {
            if (!on) return;
            const key = nightKey();
            let seen = "";
            try {
                seen = localStorage.getItem("nightNote") || "";
            } catch (e) {
            }
            if (seen === key && !TEST.has("night")) return;
            try {
                localStorage.setItem("nightNote", key);
            } catch (e) {
            }
            setTimeout(open, 2500);
        };

        // a little moon tab on the left edge at night, to open the window again
        if (useWindow) {
            const tab = document.createElement("button");
            tab.className = "nw-tab";
            tab.type = "button";
            tab.setAttribute("aria-label", "Open the night window");
            tab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a9 9 0 1 0 6 15A7 7 0 1 1 15 3z"/></svg>`;
            tab.addEventListener("click", () => {
                if (note.hidden) open();
            });
            document.body.appendChild(tab);
        }

        /* ---------- the window ---------- */
        function buildWindow(key) {
            // the same city lights all night, different ones tomorrow
            let s = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 9);
            const rnd = () => {
                s = (s + 0x6D2B79F5) >>> 0;
                let t = s;
                t = Math.imul(t ^ t >>> 15, t | 1);
                t ^= t + Math.imul(t ^ t >>> 7, t | 61);
                return ((t ^ t >>> 14) >>> 0) / 4294967296;
            };
            const f = n => n.toFixed(1);
            const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

            /* how late it is: 8pm = 0 … 4:30am = 1. The town's lights go out as it gets later, and from 3am the sky starts to turn blue */
            const nowW = wallOf(Date.now());
            let mins = ((nowW.h * 60 + nowW.mi) - 1200 + 1440) % 1440;
            if (TEST.has("hour")) mins = ((+TEST.get("hour") * 60) - 1200 + 1440) % 1440;   // ?night&hour=3 to try 3am
            else if (mins > 600) mins = 60;                                                    // daytime with ?night: pretend it's 9pm
            const late = cl(mins / 510), dawn = cl((mins - 420) / 90), lights = 1 - .85 * Math.pow(late, 1.3);

            /* some nights there's a cat: on the sill, or out on a rooftop */
            const catRoll = rnd();
            const cat = C.nightCat === false ? "" : TEST.get("cat") || (catRoll < .38 ? "sill" : catRoll < .72 ? "roof" : "");

            /* the real moon right now, from Kathmandu */
            const A = window.Astronomy, lat = 27.72, lon = 85.32;
            let moon = "", caption = "";
            const now = wallOf(Date.now()), hh = now.h % 12 || 12,
                clock = `${hh}:${String(now.mi).padStart(2, "0")} ${now.h < 12 ? "am" : "pm"}`;
            if (A) {
                try {
                    const t = A.MakeTime(new Date()), obs = new A.Observer(lat, lon, 1300);
                    const e = A.Equator(A.Body.Moon, t, obs, true, true), hz = A.Horizon(t, obs, e.ra, e.dec, "normal");
                    const ph = A.MoonPhase(t), lit = Math.round(A.Illumination(A.Body.Moon, t).phase_fraction * 100);
                    const name = lit >= 98 ? "full moon" : lit <= 2 ? "new moon" : `${ph < 180 ? "waxing" : "waning"} ${lit < 45 ? "crescent" : lit <= 55 ? "half moon" : "gibbous"}`;
                    if (hz.altitude > 1.5) {
                        const az = Math.max(60, Math.min(300, hz.azimuth)), mx = 22 + (az - 60) / 240 * 256,
                            my = Math.max(26, 118 - hz.altitude * 1.45);
                        moon = moonSvg(mx, my, 14, ph);
                        caption = `${name}, ${lit}% lit`;
                    } else caption = lit <= 2 ? "new moon tonight, so the stars have the sky to themselves" : `${name} tonight, ${lit}% lit, but it's still below the hills`;
                } catch (err) {
                    caption = "";
                }
            }

            const stars = Array.from({length: 30}, () =>
                `<circle class="nw-star" cx="${f(rnd() * 300)}" cy="${f(4 + rnd() * 100)}" r="${f(.4 + rnd() * .9)}" style="--d:${f(-rnd() * 4)}s;--t:${f(2 + rnd() * 3)}s"/>`).join("");

            // houses: boxy Kathmandu buildings, water tanks on the roofs, some windows lit
            const houses = [];
            const town = (base, minH, maxH, fill, litP, dim, keep) => {
                let x = -4, out = "";
                litP *= lights;
                while (x < 304) {
                    const w = 13 + rnd() * 17, h = minH + rnd() * (maxH - minH), top = base - h;
                    out += `<rect x="${f(x)}" y="${f(top)}" width="${f(w + .6)}" height="${f(h + 2)}" fill="${fill}"/>`;
                    if (keep) houses.push({x, w, top});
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

            // a cat walking along one of the rooftops on the right (the note covers the left)
            function roofCat() {
                if (cat !== "roof") return "";
                const h = houses.filter(o => o.x > 150 && o.x + o.w < 300 && o.w > 18).sort((a, b) => a.top - b.top)[0]
                    || houses.filter(o => o.x > 150).sort((a, b) => b.w - a.w)[0];
                if (!h) return "";
                const d = Math.max(4, (h.w - 18) / 1.5);
                return `<g transform="translate(${f(h.x + 2)} ${f(h.top)}) scale(1.5)"><g class="nw-rcat" style="--dx:${f(d)}px"><g class="nw-rcat-flip">
      <path d="M1 -3.2c0-1.6 1.6-2.6 4-2.6s3.6 1 4 2.4" fill="#07081a"/>
      <circle cx="9.4" cy="-5.2" r="1.7" fill="#07081a"/><path d="M8.4 -6.4l.3-1.6 1 1.1zM10 -6.6l.8-1.3.5 1.5z" fill="#07081a"/>
      <path class="nw-rcat-tail" d="M1.2 -4C-.4 -5 -1 -7 -.2 -8.6" stroke="#07081a" stroke-width=".9" fill="none" stroke-linecap="round"/>
      <path class="nw-leg a" d="M2.4 -2.4v2.4M7.4 -2.4v2.4" stroke="#07081a" stroke-width=".8"/>
      <path class="nw-leg b" d="M3.6 -2.4v2.4M6.2 -2.4v2.4" stroke="#07081a" stroke-width=".8"/>
      <circle cx="10.1" cy="-5.4" r=".35" fill="#ffe27a"/>
    </g></g></g>`;
            }

            const scene = `
<svg class="nw-scene" viewBox="0 0 300 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="nwSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1031"/><stop offset=".5" stop-color="#18205a"/><stop offset=".78" stop-color="#3c3468"/><stop offset="1" stop-color="#8a5866"/>
    </linearGradient>
    <linearGradient id="nwDawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d2d6b" stop-opacity=".2"/><stop offset=".55" stop-color="#4a6aa8" stop-opacity=".75"/><stop offset=".85" stop-color="#9fb4d8"/><stop offset="1" stop-color="#e9c9b4"/>
    </linearGradient>
    <radialGradient id="nwGlow" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ffb16a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb16a" stop-opacity="0"/></radialGradient>
    <linearGradient id="nwTail"><stop offset="0" stop-color="#fff8e0"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/></linearGradient>
    <radialGradient id="nwMoonGlow"><stop offset="0" stop-color="#fff3c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient>
    <radialGradient id="nwStupaGlow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="300" height="230" fill="url(#nwSky)"/>
  <rect width="300" height="230" fill="url(#nwDawn)" opacity="${f(dawn)}"/>
  <g opacity="${f(1 - dawn * .75)}">${stars}</g>
  <g class="nw-shooting"></g>
  ${moon}
  <path class="nw-cloud" d="M0 0c6-6 16-6 20 0 5-3 12-1 13 4H-6c-1-3 2-5 6-4z" fill="#c9c3e6" opacity=".13" transform="translate(40 60)"/>
  <!-- the Himalaya, far away -->
  <path d="M0 122L18 112 34 117 52 100 64 106 80 90 92 98 108 84 124 97 140 91 158 104 176 82 190 92 206 86 224 101 244 89 262 100 282 93 300 102V212H0Z" fill="#2a3066"/>
  <path d="M52 100l6 4M80 90l7 6M108 84l8 7M176 82l7 6M206 86l6 5M244 89l7 5" stroke="rgba(225,232,255,.28)" stroke-width="1.4" stroke-linecap="round"/>
  <rect y="120" width="300" height="110" fill="url(#nwGlow)" opacity="${f(1 - late * .6)}"/>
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
  ${town(232, 24, 64, "#0e1029", .3, 1, true)}
  ${roofCat()}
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
    ${cat === "sill" ? `<svg class="nw-scat" viewBox="0 0 40 46" aria-hidden="true">
      <path class="nw-scat-tail" d="M29 44c7 0 10-5 8-11" stroke="#141327" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M9 46c-2-13 2-24 11-24s13 11 11 24z" fill="#141327"/>
      <circle cx="20" cy="16" r="8.5" fill="#141327"/><path d="M12.6 12l-1-8.4 6.6 5zM27.4 12l1-8.4-6.6 5z" fill="#141327"/>
      <g class="nw-scat-eyes"><ellipse cx="16.6" cy="16" rx="1.7" ry="2.1" fill="#f1d66b"/><ellipse cx="23.4" cy="16" rx="1.7" ry="2.1" fill="#f1d66b"/></g>
    </svg>` : ""}
    <button class="nw-candle" type="button" aria-label="Blow out the candle and say goodnight"><i></i><b></b></button>
    <div class="nw-note"><span class="washi" aria-hidden="true"></span><p class="hand"></p></div>
  </div>
  <p class="nw-cap type"></p>
  <p class="nw-hint hand">catch a shooting star to make a wish ✦ blow out the candle to say goodnight</p>
  <form class="nw-wish" autocomplete="off">
    <p class="hand nw-wish-t">✦ make a wish</p>
    <textarea class="hand" rows="2" maxlength="300" placeholder="i wish…" aria-label="Your wish"></textarea>
    <div class="nw-wish-row"><button type="button" class="nw-wish-no type">never mind</button><button type="submit" class="nw-wish-go type">send it up ✦</button></div>
    <p class="nw-wish-s type" aria-live="polite"></p>
  </form>
</div>
<p class="nw-bye hand" aria-live="polite">goodnight ♡</p>`;
            note.querySelector(".nw-note p").textContent = words;
            const mood = dawn > .3 ? "almost morning. go to sleep!!" : late > .6 ? "the whole city's asleep" : late > .3 ? "the city's going to sleep" : "";
            note.querySelector(".nw-cap").textContent = `kathmandu · ${clock}${caption ? " · " + caption : ""}${mood ? " · " + mood : ""}`;
            note.querySelector(".nw-x").addEventListener("click", hide);
            note.onclick = e => {
                if (e.target === note) hide();
            };
            note.querySelector(".nw-candle").addEventListener("click", goodnight);
            setupWish();
            // as the night goes on, now and then one more light goes out
            const lit = [...note.querySelectorAll(".nw-lit")];
            if (late > .15 && !reduceMotion) (function dim() {
                if (note.hidden || !lit.length) return;
                const el = lit.splice(Math.floor(Math.random() * lit.length), 1)[0];
                el.classList.add("off");
                setTimeout(dim, 9000 - late * 5000 + Math.random() * 6000);
            })();
        }

        /* ---------- shooting stars you can catch ---------- */
        function startStars() {
            clearTimeout(wishT);
            const next = (first) => {
                wishT = setTimeout(() => {
                    shoot();
                    next();
                }, first ? 2500 : 6000 + Math.random() * 7000);
            };
            next(true);
        }

        function shoot() {
            const g = note.querySelector(".nw-shooting");
            if (!g || note.hidden || note.querySelector(".nw-wish.open")) return;
            const x = 60 + Math.random() * 200, y = 8 + Math.random() * 45, dx = -(60 + Math.random() * 40),
                dy = 22 + Math.random() * 16;
            const ang = Math.atan2(dy, dx) * 180 / Math.PI;
            const s = document.createElementNS("http://www.w3.org/2000/svg", "g");
            s.setAttribute("class", "nw-ss");
            s.innerHTML = `<g transform="rotate(${ang.toFixed(1)})"><path d="M0 0h18" stroke="url(#nwTail)" stroke-width="1.3" stroke-linecap="round" transform="scale(-1 1)"/></g>
                <circle r="1.4" fill="#fffbe8"/><circle class="nw-ss-hit" r="16" fill="transparent"/>`;
            g.appendChild(s);
            const anim = s.animate([{transform: `translate(${x}px,${y}px)`, opacity: 0}, {
                opacity: 1,
                offset: .12
            }, {opacity: 1, offset: .75},
                {transform: `translate(${x + dx}px,${y + dy}px)`, opacity: 0}], {
                duration: reduceMotion ? 3200 : 2300,
                easing: "cubic-bezier(.3,.2,.6,1)"
            });
            anim.onfinish = () => s.remove();
            s.querySelector(".nw-ss-hit").addEventListener("pointerdown", e => {
                e.stopPropagation();
                anim.pause();
                s.classList.add("caught");
                openWish();
                setTimeout(() => s.remove(), 900);
            });
        }

        function openWish() {
            const w = note.querySelector(".nw-wish");
            if (!w) return;
            w.classList.add("open");
            w.querySelector(".nw-wish-s").textContent = "";
            setTimeout(() => w.querySelector("textarea").focus(), 350);
        }

        function setupWish() {
            const w = note.querySelector(".nw-wish"), ta = w.querySelector("textarea"),
                st = w.querySelector(".nw-wish-s"), go = w.querySelector(".nw-wish-go");
            const close = () => {
                w.classList.remove("open");
                ta.value = "";
            };
            w.querySelector(".nw-wish-no").addEventListener("click", close);
            w.addEventListener("submit", async e => {
                e.preventDefault();
                const wish = ta.value.trim();
                if (!wish) {
                    ta.focus();
                    return;
                }
                const key = String((C.jukebox && C.jukebox.requestKey) || "").trim();
                go.disabled = true;
                st.textContent = "sending it up…";
                try {
                    if (key) {
                        const res = await fetch("https://api.web3forms.com/submit", {
                            method: "POST", headers: {"Content-Type": "application/json", Accept: "application/json"},
                            body: JSON.stringify({
                                access_key: key,
                                subject: "🌠 a wish on a shooting star",
                                from_name: C.to || "your favourite person",
                                message: `${C.to || "She"} caught a shooting star at ${wallOf(Date.now()).h}:${String(wallOf(Date.now()).mi).padStart(2, "0")} and wished:\n\n✦ ${wish}\n\n(sent from the night window in "${C.title || "our little book"}")`
                            })
                        });
                        const data = await res.json().catch(() => ({}));
                        if (!res.ok || data.success === false) throw new Error(data.message || res.status);
                    }
                    st.textContent = "it's up there now ♡";
                    if (typeof popHearts === "function") popHearts(w, 6, {x: 50, y: [10, 60], size: [10, 16]});
                    setTimeout(close, 2200);
                } catch (err) {
                    console.warn("wish failed:", err.message);
                    st.textContent = "the stars didn't catch it, try again?";
                }
                go.disabled = false;
            });
        }

        /* ---------- blow out the candle: goodnight ---------- */
        function goodnight() {
            const c = note.querySelector(".nw-candle");
            if (c.classList.contains("out")) return;
            c.classList.add("out");
            clearTimeout(wishT);
            note.querySelector(".nw-card").classList.add("dark");
            setTimeout(() => note.classList.add("bye"), 1400);
            setTimeout(hide, reduceMotion ? 2600 : 4600);
        }

        /* ---------- fireflies over the garden ---------- */
        const garden = $("#garden");
        if (garden && C.fireflies !== false) {
            garden.classList.add("ff-host");
            const ff = document.createElement("div");
            ff.className = "fireflies";
            ff.setAttribute("aria-hidden", "true");
            ff.innerHTML = Array.from({length: 22}, () => {
                const r = () => (Math.random() * 2 - 1);
                return `<i style="left:${(4 + Math.random() * 92).toFixed(1)}%;top:${(20 + Math.random() * 72).toFixed(1)}%;--x1:${(r() * 40).toFixed(0)}px;--y1:${(r() * 30).toFixed(0)}px;--x2:${(r() * 40).toFixed(0)}px;--y2:${(r() * 30).toFixed(0)}px;--fd:${(9 + Math.random() * 9).toFixed(1)}s;--fb:${(1.8 + Math.random() * 2.4).toFixed(1)}s;--dl:${(-Math.random() * 12).toFixed(1)}s"></i>`;
            }).join("");
            garden.appendChild(ff);
            // only animate them while the garden is on screen
            if ("IntersectionObserver" in window)
                new IntersectionObserver(es => es.forEach(e => garden.classList.toggle("ff-live", e.isIntersecting)), {rootMargin: "80px"}).observe(garden);
            else garden.classList.add("ff-live");
        }

        /* ---------- a little moon that follows her cursor (or appears where she taps) ---------- */
        if (C.moonCursor !== false) {
            const m = document.createElement("div");
            m.className = "moon-cursor";
            m.setAttribute("aria-hidden", "true");
            m.innerHTML = `<svg viewBox="0 0 24 24"><path d="M15 3a9 9 0 1 0 6 15A7 7 0 1 1 15 3z"/></svg>`;
            document.body.appendChild(m);
            let tx = -99, ty = -99, x = -99, y = -99, raf = 0, lastTrail = 0, lastT = 0;
            const trail = (px, py) => {
                if (reduceMotion) return;
                const t = document.createElement("span");
                t.className = "moon-trail";
                t.setAttribute("aria-hidden", "true");
                t.style.left = px + "px";
                t.style.top = py + "px";
                document.body.appendChild(t);
                setTimeout(() => t.remove(), 1000);
            };
            const loop = now => {
                // eases after the mouse, the same speed on 60 Hz and 120 Hz screens (catches up in about a tenth of a second)
                const dt = lastT ? Math.min(50, now - lastT) : 16;
                lastT = now;
                const k = reduceMotion ? 1 : 1 - Math.pow(1 - .45, dt / 16.7);
                x += (tx - x) * k;
                y += (ty - y) * k;
                m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
                if (Math.abs(tx - x) + Math.abs(ty - y) > .3) raf = requestAnimationFrame(loop); else {
                    raf = 0;
                    lastT = 0;
                }
            };
            addEventListener("pointermove", e => {
                if (!on || e.pointerType !== "mouse") return;
                tx = e.clientX + 14;
                ty = e.clientY + 16;
                if (x < -50) {
                    x = tx;
                    y = ty;
                }
                m.classList.add("show");
                const now = performance.now();
                if (now - lastTrail > 110) {
                    lastTrail = now;
                    trail(e.clientX + 18, e.clientY + 22);
                }
                if (!raf) raf = requestAnimationFrame(loop);
            }, {passive: true});
            document.addEventListener("mouseleave", () => m.classList.remove("show"));
            addEventListener("pointerdown", e => {
                if (!on || e.pointerType === "mouse") return;
                x = tx = e.clientX - 10;
                y = ty = e.clientY - 34;
                m.style.transform = `translate(${x}px,${y}px)`;
                m.classList.remove("tap");
                void m.offsetWidth;
                m.classList.add("tap");
                for (let i = 0; i < 3; i++) setTimeout(() => trail(e.clientX + (Math.random() * 30 - 15), e.clientY + (Math.random() * 20 - 30)), i * 90);
            }, {passive: true});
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