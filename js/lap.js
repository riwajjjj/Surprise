/* lap.js: "one lap around the sun": a live counter of how far the Earth has carried you two around the sun
   since the moment you got together (config.js → since + sinceTime), with a little orbit drawing.
   The distance is worked out from the Earth's real orbit (Astronomy Engine), so it's the true number,
   and it keeps ticking up while she watches (about 30 km every second). Turn it off with travelled: false. */

(() => {
    const box = $("#lap");
    if (!box || C.travelled === false) return;
    const m = String(C.since || "").match(/(\d{1,2})\D+(\d{1,2})\D+(\d{4})/);
    if (!m) return;
    const [hh, mm] = String(C.sinceTime || "").split(":").map(Number);
    const start = instantOf(+m[3], +m[2] - 1, +m[1], hh || 0, mm || 0);
    const A = window.Astronomy, YEAR = 365.256363 * 864e5, AU = 149597870.7;

    // the real distance along the orbit: add up the Earth's path in 6-hour steps (or the average speed if the library didn't load)
    const helio = t => A.HelioVector(A.Body.Earth, A.MakeTime(new Date(t)));
    const speedAt = t => {
        if (!A) return 29.78;
        const s = A.HelioState(A.Body.Earth, A.MakeTime(new Date(t)));
        return Math.hypot(s.vx, s.vy, s.vz) * AU / 86400;
    };   // km per second
    let baseT = start, baseKm = 0;

    function catchUp(now) {
        if (now <= baseT) return;
        if (!A) {
            baseKm += (now - baseT) / 1000 * 29.78;
            baseT = now;
            return;
        }
        const step = 6 * 36e5;
        let prev = helio(baseT);
        for (let t = baseT + step; t <= now; t += step) {
            const v = helio(t);
            baseKm += Math.hypot(v.x - prev.x, v.y - prev.y, v.z - prev.z) * AU;
            prev = v;
            baseT = t;
        }
    }

    const lonAt = t => A.EclipticLongitude(A.Body.Earth, A.MakeTime(new Date(t)));   // where the Earth is on its orbit (degrees)

    /* ---------- the orbit drawing: the sun, our path so far in gold, a heart where we started, the Earth where we are now ---------- */
    const orbit = $("#lapOrbit"), R = 72, c = 100, rad = Math.PI / 180;
    const at = deg => [c + R * Math.cos((-90 - deg) * rad), c + R * Math.sin((-90 - deg) * rad)];   // 0° = top, going anticlockwise like the real Earth
    const HEART = "M0 4.2C-2.7 2.2-4.7.5-4.7-1.6-4.7-3-3.6-4-2.4-4-1.3-4-.5-3.4 0-2.6.5-3.4 1.3-4 2.4-4 3.6-4 4.7-3 4.7-1.6 4.7.5 2.7 2.2 0 4.2Z";
    const rays = Array.from({length: 12}, (_, i) => {
        const a = i * 30 * rad;
        return `<line x1="${(c + 19 * Math.cos(a)).toFixed(1)}" y1="${(c + 19 * Math.sin(a)).toFixed(1)}" x2="${(c + 25 * Math.cos(a)).toFixed(1)}" y2="${(c + 25 * Math.sin(a)).toFixed(1)}"/>`;
    }).join("");

    function drawOrbit(deg) {
        const [sx, sy] = at(0), [ex, ey] = at(deg), big = deg > 180 ? 1 : 0;
        const path = deg < .5 ? "" : deg >= 359.5 ? `<circle cx="${c}" cy="${c}" r="${R}" class="lap-done"/>` : `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}A${R} ${R} 0 ${big} 0 ${ex.toFixed(1)} ${ey.toFixed(1)}" class="lap-done"/>`;
        orbit.innerHTML = `<circle cx="${c}" cy="${c}" r="${R}" class="lap-path"/>${path}
            <g class="lap-sun"><g class="lap-rays">${rays}</g><circle cx="${c}" cy="${c}" r="13"/></g>
            <g transform="translate(${sx.toFixed(1)} ${(sy - 1).toFixed(1)}) scale(1.5)" class="lap-start"><path d="${HEART}"/></g>
            <text x="${sx.toFixed(1)}" y="${(sy - 12).toFixed(1)}" class="lap-lbl">${esc(String(C.since).slice(0, 5))}</text>
            <g class="lap-earth" transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)})"><circle r="7.5" class="e-sea"/><path d="M-4.5-3.2c2-1.6 4.4-1.2 5 .4.6 1.6-1.6 2-1 3.4.5 1.4 2.6.6 3 2.2.3 1.2-1.2 2.2-2.8 2.4" class="e-land"/><text y="21" class="lap-lbl">us, now</text></g>`;
    }

    /* ---------- the numbers ---------- */
    const kmEl = $("#lapKm"), noteEl = $("#lapNote"), fmt = n => Math.floor(n).toLocaleString("en-US");
    const pad2 = n => String(n).padStart(2, "0"), sw = wallOf(start),
        back = `${pad2(sw.d)}.${pad2(sw.mo + 1)}.${sw.y + 1}`;

    function refresh(now) {
        catchUp(now);
        const laps = Math.floor((now - start) / YEAR);
        let deg = A ? ((lonAt(now) - lonAt(start)) % 360 + 360) % 360 : ((now - start) % YEAR) / YEAR * 360;
        if (now - start < 30 * 864e5 && deg > 300) deg = 0;    // a few minutes in, don't wrap round to "almost a full lap"
        drawOrbit(deg);
        const pct = Math.floor(deg / 3.6);
        noteEl.textContent = now < start ? "" : laps < 1
            ? `${pct}% of our first lap. on ${back} we'll be right back where we started ♡`
            : `${laps} full ${laps === 1 ? "lap" : "laps"} around the sun together, and ${pct}% of the next one ♡`;
    }

    box.hidden = false;
    let live = false, speed = speedAt(Date.now()), raf = 0, last = 0;
    refresh(Date.now());
    const tick = ts => {
        if (!live) return;
        if (ts - last > 110) {                                   // ~9 times a second: the last digits roll, the rest stay calm
            last = ts;
            const now = Date.now();
            kmEl.textContent = fmt(Math.max(0, baseKm + (now - baseT) / 1000 * speed)) + " km";
        }
        raf = requestAnimationFrame(tick);
    };
    const go = on => {
        live = on && !document.hidden;
        cancelAnimationFrame(raf);
        if (live) {
            refresh(Date.now());
            speed = speedAt(Date.now());
            raf = requestAnimationFrame(tick);
        }
    };
    kmEl.textContent = fmt(baseKm + (Date.now() - baseT) / 1000 * speed) + " km";
    let inView = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(es => {
        inView = es[0].isIntersecting;
        box.classList.toggle("shown", inView || box.classList.contains("shown"));
        go(inView);
    }, {threshold: .2}).observe(box);
    else {
        inView = true;
        box.classList.add("shown");
        go(true);
    }
    document.addEventListener("visibilitychange", () => go(inView));
})();