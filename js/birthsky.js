/* birthsky.js: "the day/night the world got you" and "the day/night the world got me": the real sky over the place
   each of you was born, the moment you were born (config.js → birthSky for her, mySky for you), and each of your stars:
   a star you can see with your own eyes whose light left it the year that person was born, so the light arriving tonight
   has been travelling their whole life to get here.
   Unlike "that night" (worked out once, in sky-data.js), these charts are calculated in her browser with Astronomy Engine
   (js/lib/astronomy.min.js), from the star catalogue in js/birthsky-data.js, so they follow whatever is in config.js.
   The star is picked fresh every time: as you both get older, the star whose light matches your age changes too. */

function birthSky(sec, B, who, other) {         // who: "her" or "me". other: her section's results, so yours can say "same as yours ♡"
    const D = window.BIRTHSKY, A = window.Astronomy, ME = who === "me", key = ME ? "mySky" : "birthSky";
    if (!sec || !B || !D || !A) return null;
    const q = c => sec.querySelector(".bs-" + c);
    // the words change with whose sky it is
    const P = ME ? {sub: "I", was: "I was", poss: "my", obj: "me", World: "me", Self: "I"} : {
        sub: "you",
        was: "you were",
        poss: "your",
        obj: "you",
        World: "you",
        Self: "you"
    };
    const m = String(B.born || "").match(/(\d{1,2})\D+(\d{1,2})\D+(\d{4})/);
    if (!m) {
        console.warn(`config.js → ${key}.born needs the full birthday, e.g. "08.08.2005"`);
        return null;
    }
    const [d, mo, y] = [+m[1], +m[2] - 1, +m[3]];
    const tm = String(B.time || "").match(/(\d{1,2}):(\d{2})/);
    const [hh, mi] = tm ? [+tm[1], +tm[2]] : [21, 0];             // no time given: 9pm that night, when the stars are out
    const lat = +B.lat || 27.72, lon = +B.lon || 85.32, place = B.place || "Kathmandu";

    // the birthday clock time in the time zone of that place -> the real moment
    const zone = B.timeZone || C.timeZone || "";

    function inZone(y, mo, d, h, mi) {
        let t = Date.UTC(y, mo, d, h, mi);
        if (!zone) return new Date(y, mo, d, h, mi).getTime();
        try {
            const fmt = new Intl.DateTimeFormat("en-US", {
                timeZone: zone,
                hourCycle: "h23",
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "numeric",
                minute: "numeric"
            });
            for (let k = 0; k < 2; k++) {
                const p = {};
                fmt.formatToParts(new Date(t)).forEach(({type, value}) => {
                    p[type] = +value;
                });
                t -= Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Date.UTC(y, mo, d, h, mi);
            }
        } catch (e) {
        }
        return t;
    }

    const birth = inZone(y, mo, d, hh, mi), time = A.MakeTime(new Date(birth)), obs = new A.Observer(lat, lon, 1300);
    const rot = A.Rotation_EQJ_HOR(time, obs), rad = Math.PI / 180;
    // a point in the sky (right ascension°, declination°) -> [azimuth°, altitude°] above them that moment
    const hor = ([ra, dec]) => {
        const v = A.RotateVector(rot, new A.Vector(Math.cos(dec * rad) * Math.cos(ra * rad), Math.cos(dec * rad) * Math.sin(ra * rad), Math.sin(dec * rad), time));
        const h = A.HorizonFromVector(v, "normal");
        return [h.lon, h.lat];
    };
    const low = p => [p[0], Math.max(p[1], -60)];                 // below the horizon is off the chart anyway: keep the shapes tame
    const splitBelow = l => {                                     // constellation lines: drop the parts deep under the ground
        const out = [];
        let cur = [];
        l.map(hor).forEach(p => {
            if (p[1] > -25) cur.push(p); else {
                if (cur.length > 1) out.push(cur);
                cur = [];
            }
        });
        if (cur.length > 1) out.push(cur);
        return out;
    };
    const S = {
        stars: D.stars.map(([ra, dec, mag]) => [...hor([ra, dec]), mag]).filter(s => s[1] > 0),
        lines: D.lines.flatMap(splitBelow),
        mw: {
            outer: (D.mw.outer || []).map(r => r.map(p => low(hor(p)))),
            inner: (D.mw.inner || []).map(r => r.map(p => low(hor(p))))
        },
        labels: []
    };

    /* ---------- the moon and the planets that were up ---------- */
    const bodyAt = b => {
        const e = A.Equator(b, time, obs, true, true), h = A.Horizon(time, obs, e.ra, e.dec, "normal");
        return [h.azimuth, h.altitude];
    };
    const sunPos = bodyAt(A.Body.Sun), day = sunPos[1] > -6, when0 = day ? "day" : "night";   // born in daylight: "the day the world got you/me"
    const apart = (p, q) => Math.acos(Math.min(1, Math.sin(p[1] * rad) * Math.sin(q[1] * rad) + Math.cos(p[1] * rad) * Math.cos(q[1] * rad) * Math.cos((p[0] - q[0]) * rad))) / rad;
    [["Venus", "venus"], ["Mars", "mars"], ["Jupiter", "jupiter"], ["Saturn", "saturn"], ["Mercury", "mercury"]].forEach(([name, cls]) => {
        const p = bodyAt(A.Body[name]);
        if (p[1] > 2 && !(sunPos[1] > 0 && apart(p, sunPos) < 45)) S.labels.push({text: name, at: p, planet: cls});   // by day, the ones near the sun are lost in its glare
    });
    const sunOverhead = sunPos[1] > 75;                         // the sun almost straight up: it gets the "right above you/me" label
    if (sunPos[1] > 0) S.labels.push({
        text: sunOverhead ? "" : "the Sun",
        at: sunPos,
        planet: "sun",
        side: skyXY(sunPos)[0] > SKYC.CX ? "right" : "left"
    });   // write it facing away from the heart
    const moonPos = bodyAt(A.Body.Moon), illum = A.Illumination(A.Body.Moon, time),
        lit = Math.round(illum.phase_fraction * 100), waning = A.MoonPhase(time) > 180;
    if (moonPos[1] > 0) S.labels.push({text: "the Moon", at: moonPos, planet: "moon"});

    /* ---------- meteor showers going on that night (IMO calendar; dates every year), streaming from their radiants ---------- */
    const SHOWERS = [   // name, first day, last day (dd.mm), radiant [ra°, dec°], strength
        ["Quadrantids", "28.12", "12.01", [230, 49], 3], ["Lyrids", "14.04", "30.04", [271, 34], 1], ["Eta Aquariids", "19.04", "28.05", [338, -1], 2],
        ["Delta Aquariids", "12.07", "23.08", [340, -16], 1], ["Perseids", "17.07", "24.08", [48, 58], 3], ["Draconids", "06.10", "10.10", [262, 54], 1],
        ["Orionids", "02.10", "07.11", [95, 16], 2], ["Leonids", "06.11", "30.11", [152, 22], 1], ["Geminids", "04.12", "20.12", [112, 33], 3]
    ];
    const md = (mo + 1) * 100 + d, num = s => {
        const [a, b] = s.split(".").map(Number);
        return b * 100 + a;
    };
    const active = SHOWERS.filter(([, a, b]) => num(a) <= num(b) ? md >= num(a) && md <= num(b) : md >= num(a) || md <= num(b))
        .map(([name, , , rd, weight]) => ({name, at: hor(rd), weight})).sort((p, q) => q.weight - p.weight);
    const showers = active.filter(s => s.at[1] > 0);              // shooting stars only stream from radiants that were up

    /* ---------- the star: the light reaching us tonight left it the year they were born ---------- */
    const YEAR = 365.25 * 864e5, age = (Date.now() - birth) / YEAR;
    const named = n => !/^(HD|HIP) /.test(n);
    let best = null;
    D.near.forEach(s => {
        const [ra, dec, mag, ly, name] = s, at = hor([ra, dec]);
        const score = Math.abs(ly - age) + (mag > 5 ? .4 : 0) + (named(name) ? 0 : .6) + (at[1] > 8 ? 0 : at[1] > 0 ? .8 : 4);
        if (!best || score < best.score) best = {score, ra, dec, mag, ly, name, con: s[5], at};
    });
    const SPARK = "M0-11C1.2-2.4 2.4-1.2 11 0 2.4 1.2 1.2 2.4 0 11-1.2 2.4-2.4 1.2-11 0-2.4-1.2-1.2-2.4 0-11Z";   // a four-point twinkle
    let extra = "";
    if (best && best.at[1] > 0) {
        const [x, y] = skyXY(best.at), f = n => n.toFixed(1), left = x > SKYC.CX + 40;
        const lx = x + (left ? -46 : 46), ly = y + (y < 90 ? 40 : -34);
        extra = `<g class="bs-star"><circle cx="${f(x)}" cy="${f(y)}" r="9" class="hs-ring"/><circle cx="${f(x)}" cy="${f(y)}" r="14" class="hs-ring2"/>
            <circle cx="${f(x)}" cy="${f(y)}" r="2.6" class="hs-dot"/>
            <g transform="translate(${f(x)} ${f(y)})"><path d="${SPARK}" class="hs-spark"/></g>
            <path d="M${f(x + (left ? -10 : 10))} ${f(y + (ly > y ? 9 : -9))}Q${f((x + lx) / 2 + (left ? -6 : 6))} ${f(ly + (ly > y ? -14 : 14))} ${f(lx + (left ? 6 : -6))} ${f(ly + (ly > y ? -4 : 4))}" class="hs-lead"/>
            <text x="${f(lx)}" y="${f(ly + (ly > y ? 6 : 0))}" text-anchor="${left ? "end" : "start"}" class="sky-label hs-label">${P.poss} star ✦</text></g>`;
    }

    /* ---------- draw it ---------- */
    const svg = q("chart"), card = q("card"), p2 = n => String(n).padStart(2, "0"),
        date = `${p2(d)}.${p2(mo + 1)}.${y}`;
    svg.innerHTML = skyChartSVG(S, svg.id, sunOverhead ? `the sun, right above ${P.obj}` : `right above ${P.obj}`, extra);
    svg.setAttribute("aria-label", `a star chart: the sky over ${place} on ${date}${tm ? " at " + B.time : ""}${best ? `, with ${ME ? "my" : "her"} star, ${best.name}, circled` : ""}`);
    q("when").innerHTML = `<span class="nw">${esc(place)} · ${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}</span> · <span class="nw">${tm ? esc(`${p2(hh)}:${p2(mi)} · `) : ""}${date}</span>`;
    q("sub").textContent = `the real sky over ${place} the moment ${P.was} born`;
    q("title").textContent = `the ${when0} the world got ${P.World}`;
    q("cap").textContent = `the ${when0} the world got ${P.World} ♡`;
    q("hint").textContent = `find ${P.poss} star ✦`;

    /* ---------- the notes beside it ---------- */
    const notes = [];
    const note = t => notes.push(`<div class="sky-note"><div class="m m-note torn">${t}</div>${SKY_ARROW}</div>`);
    const partOfDay = hh < 11 ? "in the morning" : hh < 14 ? "in the middle of the day" : hh < 17 ? "in the afternoon" : "in the evening";
    if (day) note(ME ? `I showed up ${partOfDay}, so the sunlight hid them. but every one of these stars was right there above me, watching`
        : `you came ${partOfDay}, so the sunlight hid them. but every one of these stars was right there above you, watching`);
    if (ME && other && other.birth < birth) {                    // she got here first
        const a = wallOf(other.birth), b = wallOf(birth);
        let M = (b.y - a.y) * 12 + b.mo - a.mo, Dd = b.d - a.d;
        if (Dd < 0) {
            M--;
            Dd += new Date(Date.UTC(b.y, b.mo, 0)).getUTCDate();
        }
        const yrs = Math.floor(M / 12), mos = M % 12,
            bits = [yrs && `${yrs} ${yrs === 1 ? "year" : "years"}`, mos && `${mos} ${mos === 1 ? "month" : "months"}`, Dd && `${Dd} ${Dd === 1 ? "day" : "days"}`].filter(Boolean);
        note(`by then, you'd already been here for ${bits.length > 1 ? bits.slice(0, -1).join(", ") + " and " + bits[bits.length - 1] : bits[0] || "a moment"}. the world was just getting ready for us`);
    }
    if (best) {
        const left = new Date(Date.now() - best.ly * YEAR), leftYear = left.getFullYear();
        const gap = best.ly - age;                                 // + = its light left before they were born
        const mo2 = Math.round(Math.abs(gap) * 12), yr = Math.round(Math.abs(gap) * 2) / 2, whole = Math.floor(yr),
            half = yr % 1 ? " and a half" : "";
        const span = mo2 < 12 ? `${mo2} ${mo2 === 1 ? "month" : "months"}` : whole === 1 ? `a year${half}` : `${whole}${half} years`;
        const when = Math.abs(gap) < .5 ? (leftYear === y ? `the year ${P.was} born` : `right around when ${P.was} born`)
            : gap > 0 ? `${span} before ${P.was} born, as if it knew ${ME ? "I was" : "you were"} coming`
                : mo2 < 12 ? `when ${P.was} a tiny baby, only ${span} old` : `when ${P.was} just a little one, ${span} old`;
        const same = ME && other && other.star === best.name ? ` the same star as yours ♡` : "";
        const seen = best.at[1] > 0 ? "" : " (it was just under the horizon that night, so it's not on the chart, but it was there)";
        const kind = best.mag < 1.5 ? "one of the brightest stars in the sky" : best.mag < 3.5 ? "a star" : "a small, quiet star";
        notes.push(`<div class="sky-note"><div class="m m-note torn star-note"><span class="hs-icon" aria-hidden="true">✦</span><span><b>${esc(best.name)}</b>, ${kind}${best.mag < 1.5 ? "," : ""} in ${esc(best.con)}. it's ${best.ly} light years away, so the light you see from it tonight left it in ${leftYear}, ${when}. it's been travelling ${gap < -.5 ? "almost " : ""}${P.poss} whole life to reach you${seen}.${same}</span></div>${SKY_ARROW}</div>`);
    }
    const moonText = moonPos[1] > 0 ? (lit >= 99 ? `a full moon was up ${day ? "too" : "that night"}, ${lit}% lit` : lit >= 90 ? `the moon was up ${day ? "too" : "that night"}, almost full: ${lit}% lit` : `the moon was up ${day ? "too" : "that night"}: ${waning ? "waning" : "waxing"}, ${lit}% lit`)
        : (day ? `the moon was below the horizon (${waning ? "waning" : "waxing"}, ${lit}% lit). the sun had the sky to itself` : `the moon was below the horizon that night (${waning ? "waning" : "waxing"}, ${lit}% lit). the stars had the sky to themselves`);
    notes.push(`<div class="sky-note"><div class="m m-note torn moon-note">${skyMoonSVG(lit, waning)}<span>${moonText}</span></div>${SKY_ARROW}</div>`);
    if (active.length) note(`the ${esc(active[0].name)} meteor shower was going on the ${when0} ${P.was} born. ${ME && other && other.shower === active[0].name ? "the same one as on your birthday ♡" : "shooting stars, right on time"}`);
    (Array.isArray(B.notes) ? B.notes : []).filter(Boolean).forEach(t => notes.push(`<div class="sky-note"><div class="m m-note torn">${esc(t)}</div>${SKY_ARROW}</div>`));
    q("notes").innerHTML = notes.slice(0, 6).join("");

    // tapping the star makes it sparkle
    const hs = svg.querySelector(".bs-star");
    if (hs) hs.addEventListener("click", e => {
        e.stopPropagation();
        hs.classList.remove("pop");
        void hs.getBBox();
        hs.classList.add("pop");
        popHearts(card, 10, {x: 90, y: [40, 140], size: [12, 22]});
    });

    /* ---------- the next birthday under these stars ---------- */
    const bdayEl = q("bday");

    function bday() {
        const w = wallOf(Date.now());
        if (w.mo === mo && w.d === d) {
            bdayEl.textContent = ME ? "it's my birthday today ♡" : "happy birthday ♡ the stars are all out for you today";
            return;
        }
        const nextY = (w.mo > mo || (w.mo === mo && w.d > d)) ? w.y + 1 : w.y,
            n = dayNum(nextY, mo, d) - dayNum(w.y, w.mo, w.d);
        bdayEl.textContent = `${P.poss} next birthday under these stars: ${n === 1 ? "tomorrow!" : `in ${n} days`}`;
    }

    bday();

    /* ---------- the light on its way from the star, and how long they've been around (live) ---------- */
    const lightBox = q("light");
    if (best && lightBox) {
        const ys = Math.floor(best.ly), ms = Math.round((best.ly - ys) * 12),
            lyText = ms === 12 ? `${ys + 1} years` : `${ys} years${ms ? ` and ${ms} ${ms === 1 ? "month" : "months"}` : ""}`;
        const LLHEART = `<path d="M0 4.2C-2.7 2.2-4.7.5-4.7-1.6-4.7-3-3.6-4-2.4-4-1.3-4-.5-3.4 0-2.6.5-3.4 1.3-4 2.4-4 3.6-4 4.7-3 4.7-1.6 4.7.5 2.7 2.2 0 4.2Z" class="ll-heart"/>`;
        q("lightpath").innerHTML = `<path d="M34 38Q170 6 300 38" class="ll-track"/>
            <g transform="translate(22 38)"><path d="${SPARK}" class="ll-star"/></g>
            <text x="22" y="64" class="ll-lbl">${esc(best.name)}</text>
            <g transform="translate(316 38)"><circle r="9" class="e-sea"/><path d="M-5.4-3.8c2.4-1.9 5.3-1.4 6 .5.7 1.9-1.9 2.4-1.2 4.1.6 1.7 3.1.7 3.6 2.6.4 1.4-1.4 2.6-3.4 2.9" class="e-land"/></g>
            <text x="316" y="64" class="ll-lbl">${P.obj}</text>
            ${reduceMotion ? `<g transform="translate(167 22)">${LLHEART}</g>` : `<g opacity="0">${LLHEART}
                <animateMotion dur="6.5s" repeatCount="indefinite" path="M34 38Q170 6 300 38" calcMode="spline" keyTimes="0;1" keySplines=".45 .05 .55 .95"/>
                <animate attributeName="opacity" dur="6.5s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.08;.9;1"/></g>`}`;
        q("lightline").textContent = `light from ${P.poss} star takes ${lyText} to reach ${P.obj}. it's always on its way ♡`;
        q("agekick").textContent = ME ? "and I've been around for" : "and you've been lighting up the world for";
        const ageEl = q("age"), p2 = n => String(n).padStart(2, "0");
        const daysIn = (yy, mm) => new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
        const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

        function showAge() {
            const w = wallOf(Date.now());
            let Y = w.y - y, M = w.mo - mo, Dd = w.d - d, H = w.h - hh, Mi = w.mi - mi, Sc = w.s;
            if (Mi < 0) {
                Mi += 60;
                H--;
            }
            if (H < 0) {
                H += 24;
                Dd--;
            }
            if (Dd < 0) {
                Dd += daysIn(w.mo === 0 ? w.y - 1 : w.y, (w.mo + 11) % 12);
                M--;
            }
            if (M < 0) {
                M += 12;
                Y--;
            }
            ageEl.innerHTML = `<span class="nw">${plural(Y, "year")} · ${plural(M, "month")} · ${plural(Dd, "day")}</span> <span class="nw ll-clock">${p2(H)}:${p2(Mi)}:${p2(Sc)}</span>`;
        }

        showAge();
        let tick = 0;
        const run = on => {
            clearInterval(tick);
            if (on && !document.hidden) tick = setInterval(showAge, 1000);
        };
        if ("IntersectionObserver" in window) new IntersectionObserver(es => {
            const on = es[0].isIntersecting;
            lightBox.classList.toggle("shown", on || lightBox.classList.contains("shown"));
            lightBox.classList.toggle("live", on);
            run(on);
            if (on) bday();
        }, {threshold: .2}).observe(lightBox);
        else {
            lightBox.classList.add("shown", "live");
            run(true);
        }
        document.addEventListener("visibilitychange", () => run(lightBox.classList.contains("live")));
        lightBox.hidden = false;
    }

    if (!extra) q("hint").textContent = "tap the sky to make a wish ✦";
    sec.hidden = false;
    skyLife(sec, card, svg, showers);
    return {birth, star: best && best.name, shower: active[0] && active[0].name};
}

// hers first, then yours (yours peeks at hers to say "same as yours ♡")
const herSky = birthSky($("#birthsky"), C.birthSky, "her");
birthSky($("#mysky"), C.mySky, "me", herSky);