/* birthsky.js: "the night the world got you": the real sky over the place she was born, the night she was born
   (config.js → birthSky), and HER star: a star she can see with her own eyes whose light left it the year she was born,
   so the light arriving tonight has been travelling her whole life to get here.
   Unlike "that night" (worked out once, in sky-data.js), this chart is calculated in her browser with Astronomy Engine
   (js/lib/astronomy.min.js), from the star catalogue in js/birthsky-data.js, so it follows whatever is in config.js.
   Her star is picked fresh every time she opens it: as she gets older, the star whose light matches her age changes too. */

(() => {
    const sec = $("#birthsky"), B = C.birthSky, D = window.BIRTHSKY, A = window.Astronomy;
    if (!sec || !B || !D || !A) return;
    const m = String(B.born || "").match(/(\d{1,2})\D+(\d{1,2})\D+(\d{4})/);
    if (!m) { console.warn("config.js → birthSky.born needs her full birthday, e.g. \"08.08.2005\""); return; }
    const [d, mo, y] = [+m[1], +m[2] - 1, +m[3]];
    const tm = String(B.time || "").match(/(\d{1,2}):(\d{2})/);
    const [hh, mi] = tm ? [+tm[1], +tm[2]] : [21, 0];             // no time given: 9pm that night, when the stars are out
    const lat = +B.lat || 27.72, lon = +B.lon || 85.32, place = B.place || "Kathmandu";

    // her birthday clock time in the time zone she was born in -> the real moment
    const zone = B.timeZone || C.timeZone || "";
    function inZone(y, mo, d, h, mi) {
        let t = Date.UTC(y, mo, d, h, mi);
        if (!zone) return new Date(y, mo, d, h, mi).getTime();
        try {
            const fmt = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
            for (let k = 0; k < 2; k++) {
                const p = {}; fmt.formatToParts(new Date(t)).forEach(({ type, value }) => { p[type] = +value; });
                t -= Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Date.UTC(y, mo, d, h, mi);
            }
        } catch (e) {}
        return t;
    }
    const birth = inZone(y, mo, d, hh, mi), time = A.MakeTime(new Date(birth)), obs = new A.Observer(lat, lon, 1300);
    const rot = A.Rotation_EQJ_HOR(time, obs), rad = Math.PI / 180;
    // a point in the sky (right ascension°, declination°) -> [azimuth°, altitude°] above her that night
    const hor = ([ra, dec]) => {
        const v = A.RotateVector(rot, new A.Vector(Math.cos(dec * rad) * Math.cos(ra * rad), Math.cos(dec * rad) * Math.sin(ra * rad), Math.sin(dec * rad), time));
        const h = A.HorizonFromVector(v, "normal"); return [h.lon, h.lat];
    };
    const low = p => [p[0], Math.max(p[1], -60)];                 // below the horizon is off the chart anyway: keep the shapes tame
    const splitBelow = l => {                                     // constellation lines: drop the parts deep under the ground
        const out = []; let cur = [];
        l.map(hor).forEach(p => { if (p[1] > -25) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } });
        if (cur.length > 1) out.push(cur); return out;
    };
    const S = {
        stars: D.stars.map(([ra, dec, mag]) => [...hor([ra, dec]), mag]).filter(s => s[1] > 0),
        lines: D.lines.flatMap(splitBelow),
        mw: { outer: (D.mw.outer || []).map(r => r.map(p => low(hor(p)))), inner: (D.mw.inner || []).map(r => r.map(p => low(hor(p)))) },
        labels: []
    };

    /* ---------- the moon and the planets that were up ---------- */
    const bodyAt = b => { const e = A.Equator(b, time, obs, true, true), h = A.Horizon(time, obs, e.ra, e.dec, "normal"); return [h.azimuth, h.altitude]; };
    const sunPos = bodyAt(A.Body.Sun), day = sunPos[1] > -6, when0 = day ? "day" : "night";   // born in daylight: "the day the world got you"
    const apart = (p, q) => Math.acos(Math.min(1, Math.sin(p[1] * rad) * Math.sin(q[1] * rad) + Math.cos(p[1] * rad) * Math.cos(q[1] * rad) * Math.cos((p[0] - q[0]) * rad))) / rad;
    [["Venus", "venus"], ["Mars", "mars"], ["Jupiter", "jupiter"], ["Saturn", "saturn"], ["Mercury", "mercury"]].forEach(([name, cls]) => {
        const p = bodyAt(A.Body[name]);
        if (p[1] > 2 && !(sunPos[1] > 0 && apart(p, sunPos) < 45)) S.labels.push({ text: name, at: p, planet: cls });   // by day, the ones near the sun are lost in its glare
    });
    const sunOverhead = sunPos[1] > 75;                         // the sun almost straight up: it gets the "right above you" label
    if (sunPos[1] > 0) S.labels.push({ text: sunOverhead ? "" : "the Sun", at: sunPos, planet: "sun" });
    const moonPos = bodyAt(A.Body.Moon), illum = A.Illumination(A.Body.Moon, time), lit = Math.round(illum.phase_fraction * 100), waning = A.MoonPhase(time) > 180;
    if (moonPos[1] > 0) S.labels.push({ text: "the Moon", at: moonPos, planet: "moon" });

    /* ---------- meteor showers going on that night (IMO calendar; dates every year), streaming from their radiants ---------- */
    const SHOWERS = [   // name, first day, last day (dd.mm), radiant [ra°, dec°], strength
        ["Quadrantids", "28.12", "12.01", [230, 49], 3], ["Lyrids", "14.04", "30.04", [271, 34], 1], ["Eta Aquariids", "19.04", "28.05", [338, -1], 2],
        ["Delta Aquariids", "12.07", "23.08", [340, -16], 1], ["Perseids", "17.07", "24.08", [48, 58], 3], ["Draconids", "06.10", "10.10", [262, 54], 1],
        ["Orionids", "02.10", "07.11", [95, 16], 2], ["Leonids", "06.11", "30.11", [152, 22], 1], ["Geminids", "04.12", "20.12", [112, 33], 3]
    ];
    const md = (mo + 1) * 100 + d, num = s => { const [a, b] = s.split(".").map(Number); return b * 100 + a; };
    const active = SHOWERS.filter(([, a, b]) => num(a) <= num(b) ? md >= num(a) && md <= num(b) : md >= num(a) || md <= num(b))
        .map(([name, , , rd, weight]) => ({ name, at: hor(rd), weight })).sort((p, q) => q.weight - p.weight);
    const showers = active.filter(s => s.at[1] > 0);              // shooting stars only stream from radiants that were up

    /* ---------- her star: the light reaching her tonight left it the year she was born ---------- */
    const YEAR = 365.25 * 864e5, age = (Date.now() - birth) / YEAR;
    const named = n => !/^(HD|HIP) /.test(n);
    let best = null;
    D.near.forEach(s => {
        const [ra, dec, mag, ly, name] = s, at = hor([ra, dec]);
        const score = Math.abs(ly - age) + (mag > 5 ? .4 : 0) + (named(name) ? 0 : .6) + (at[1] > 8 ? 0 : at[1] > 0 ? .8 : 4);
        if (!best || score < best.score) best = { score, ra, dec, mag, ly, name, con: s[5], at };
    });
    let extra = "";
    if (best && best.at[1] > 0) {
        const [x, y] = skyXY(best.at), f = n => n.toFixed(1), left = x > SKYC.CX + 40;
        const lx = x + (left ? -46 : 46), ly = y + (y < 90 ? 40 : -34);
        extra = `<g class="her-star"><circle cx="${f(x)}" cy="${f(y)}" r="9" class="hs-ring"/><circle cx="${f(x)}" cy="${f(y)}" r="14" class="hs-ring2"/>
            <circle cx="${f(x)}" cy="${f(y)}" r="2.6" class="hs-dot"/>
            <path d="M${f(x + (left ? -10 : 10))} ${f(y + (ly > y ? 9 : -9))}Q${f((x + lx) / 2 + (left ? -6 : 6))} ${f(ly + (ly > y ? -14 : 14))} ${f(lx + (left ? 6 : -6))} ${f(ly + (ly > y ? -4 : 4))}" class="hs-lead"/>
            <text x="${f(lx)}" y="${f(ly + (ly > y ? 6 : 0))}" text-anchor="${left ? "end" : "start"}" class="sky-label hs-label">your star ✦</text></g>`;
    }

    /* ---------- draw it ---------- */
    const svg = $("#bsChart"), card = $("#bsCard"), p2 = n => String(n).padStart(2, "0"), date = `${p2(d)}.${p2(mo + 1)}.${y}`;
    svg.innerHTML = skyChartSVG(S, "bs", sunOverhead ? "the sun, right above you" : "right above you", extra);
    svg.setAttribute("aria-label", `a star chart: the sky over ${place} on ${date}${tm ? " at " + B.time : ""}${best ? `, with her star, ${best.name}, circled` : ""}`);
    $("#bsWhen").innerHTML = `<span class="nw">${esc(place)} · ${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}</span> · <span class="nw">${tm ? esc(`${p2(hh)}:${p2(mi)} · `) : ""}${date}</span>`;
    $("#bsNote").textContent = `the real sky over ${place} the moment you were born`;
    $("#bsTitle").textContent = `the ${when0} the world got you`;
    $("#bsCap").textContent = `the ${when0} the world got you ♡`;

    /* ---------- the notes beside it ---------- */
    const notes = [];
    if (day) notes.push(`<div class="sky-note"><div class="m m-note torn">you came in the middle of the day, so the sunlight hid them. but every one of these stars was right there above you, watching</div>${SKY_ARROW}</div>`);
    if (best) {
        const left = new Date(Date.now() - best.ly * YEAR), leftYear = left.getFullYear();
        const gap = best.ly - age;                                 // + = its light left before she was born
        const mo2 = Math.round(Math.abs(gap) * 12), yr = Math.round(Math.abs(gap) * 2) / 2, whole = Math.floor(yr), half = yr % 1 ? " and a half" : "";
        const span = mo2 < 12 ? `${mo2} ${mo2 === 1 ? "month" : "months"}` : whole === 1 ? `a year${half}` : `${whole}${half} years`;
        const when = Math.abs(gap) < .5 ? (leftYear === y ? "the year you were born" : "right around when you were born")
            : gap > 0 ? `${span} before you were born, as if it knew you were coming`
                : mo2 < 12 ? `when you were a tiny baby, only ${span} old` : `when you were just a little one, ${span} old`;
        const seen = best.at[1] > 0 ? "" : " (it was just under the horizon that night, so it's not on the chart, but it was there)";
        const kind = best.mag < 1.5 ? "one of the brightest stars in the sky" : best.mag < 3.5 ? "a star" : "a small, quiet star";
        notes.push(`<div class="sky-note"><div class="m m-note torn star-note"><span class="hs-icon" aria-hidden="true">✦</span><span><b>${esc(best.name)}</b>, ${kind}${best.mag < 1.5 ? "," : ""} in ${esc(best.con)}. it's ${best.ly} light years away, so the light you see from it tonight left it in ${leftYear}, ${when}. it's been travelling ${gap < -.5 ? "almost " : ""}your whole life to reach you${seen}.</span></div>${SKY_ARROW}</div>`);
    }
    const moonText = moonPos[1] > 0 ? (lit >= 99 ? `a full moon was up ${day ? "too" : "that night"}, ${lit}% lit` : lit >= 90 ? `the moon was up ${day ? "too" : "that night"}, almost full: ${lit}% lit` : `the moon was up ${day ? "too" : "that night"}: ${waning ? "waning" : "waxing"}, ${lit}% lit`)
        : (day ? `the moon was below the horizon (${waning ? "waning" : "waxing"}, ${lit}% lit). the sun had the sky to itself` : `the moon was below the horizon that night (${waning ? "waning" : "waxing"}, ${lit}% lit). the stars had the sky to themselves`);
    notes.push(`<div class="sky-note"><div class="m m-note torn moon-note">${skyMoonSVG(lit, waning)}<span>${moonText}</span></div>${SKY_ARROW}</div>`);
    if (active.length) notes.push(`<div class="sky-note"><div class="m m-note torn">the ${esc(active[0].name)} meteor shower was going on the ${when0} you were born. shooting stars, right on time</div>${SKY_ARROW}</div>`);
    (Array.isArray(B.notes) ? B.notes : []).filter(Boolean).forEach(t => notes.push(`<div class="sky-note"><div class="m m-note torn">${esc(t)}</div>${SKY_ARROW}</div>`));
    $("#bsNotes").innerHTML = notes.slice(0, 4).join("");

    // tapping her star makes it sparkle
    const hs = svg.querySelector(".her-star");
    if (hs) hs.addEventListener("click", e => { e.stopPropagation(); hs.classList.remove("pop"); void hs.getBBox(); hs.classList.add("pop"); popHearts(card, 10, { x: 90, y: [40, 140], size: [12, 22] }); });

    sec.hidden = false;
    skyLife(sec, card, svg, showers);
})();