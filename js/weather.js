/* weather.js: the garden window follows the real seasons and the real weather outside, in Kathmandu (config.js → gardenWeather).
   The seasons: hazy winter with the Himalaya on clear days, spring blossom, green monsoon hills, clear autumn with a Dashain kite in October.
   The weather comes live from Open-Meteo (open-meteo.com: free, no key needed) and is checked again every 30 minutes:
   rain runs down the glass, storms flash, fog drifts, clouds roll in. Offline, the window just shows the season.
   Testing: ?season=winter|spring|monsoon|autumn  and  ?weather=clear|cloudy|fog|drizzle|rain|storm|snow (you can use both). */

(() => {
    const svg = $("#gardenSvg"), layer = svg && svg.querySelector("#gWeather"), card = $("#gardenCard");
    if (!layer || !card || C.gardenWeather === false || C.garden === false) return;
    const G = Object.assign({
        place: "Kathmandu",
        lat: 27.72,
        lon: 85.32
    }, typeof C.gardenWeather === "object" && C.gardenWeather ? C.gardenWeather : {});
    const f = n => n.toFixed(1), R = between;

    /* ---------- which season it is in Kathmandu ---------- */
    const SEASON_OF = ["winter", "winter", "spring", "spring", "spring", "monsoon", "monsoon", "monsoon", "monsoon", "autumn", "autumn", "winter"];
    const month = () => wallOf(Date.now()).mo;
    const season = () => ["winter", "spring", "monsoon", "autumn"].includes(TEST.get("season")) ? TEST.get("season") : SEASON_OF[month()];

    /* ---------- the weather: WMO code → what the window shows, and how to say it ---------- */
    const KIND = c => c == null ? null : c <= 1 ? "clear" : c === 2 ? "partly" : c === 3 ? "cloudy" : c <= 48 ? "fog" : c <= 57 ? "drizzle"
        : c <= 67 || (c >= 80 && c <= 82) ? "rain" : c <= 77 || c === 85 || c === 86 ? "snow" : c >= 95 ? "storm" : "cloudy";
    const WORDS = {
        0: "clear sky",
        1: "mostly clear",
        2: "a few clouds",
        3: "cloudy",
        45: "foggy",
        48: "foggy",
        51: "light drizzle",
        53: "drizzle",
        55: "drizzle",
        56: "icy drizzle",
        57: "icy drizzle",
        61: "light rain",
        63: "rain",
        65: "heavy rain",
        66: "icy rain",
        67: "icy rain",
        71: "a little snow",
        73: "snow",
        75: "heavy snow",
        77: "snow grains",
        80: "rain showers",
        81: "rain showers",
        82: "heavy showers",
        85: "snow showers",
        86: "snow showers",
        95: "a thunderstorm",
        96: "a thunderstorm",
        99: "a thunderstorm"
    };
    const TEST_CODE = {clear: 0, partly: 2, cloudy: 3, fog: 45, drizzle: 53, rain: 63, storm: 95, snow: 73};

    /* ---------- drawing the window ---------- */
    const HILL = {
        winter: ["#8d9a93", "#6f8078"],
        spring: ["#86a872", "#5f8a57"],
        monsoon: ["#4f8d58", "#356e43"],
        autumn: ["#a3a565", "#7d8a4c"]
    };
    const many = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join("");
    const cloud = (x, y, s, fill, cls = "") => `<g class="w-cloud ${cls}" style="--cd:${f(R(-30, 0))}s" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" fill="${fill}">
        <ellipse cx="0" cy="0" rx="34" ry="12"/><ellipse cx="-14" cy="-8" rx="16" ry="12"/><ellipse cx="10" cy="-11" rx="19" ry="15"/><ellipse cx="26" cy="-3" rx="13" ry="9"/></g>`;

    function paint(s, kind) {
        const wet = kind === "rain" || kind === "storm" || kind === "drizzle",
            grey = wet || kind === "cloudy" || kind === "snow";
        const clearDay = kind ? kind === "clear" || kind === "partly" : s === "autumn" || s === "winter";
        const [h1, h2] = HILL[s];
        let g = `<defs>
            <linearGradient id="gwPeak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#dfe7ef"/><stop offset="1" stop-color="#a9b8c8"/></linearGradient>
            <linearGradient id="gwHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe6d8" stop-opacity="0"/><stop offset=".5" stop-color="#efe6d8" stop-opacity=".7"/><stop offset="1" stop-color="#efe6d8" stop-opacity="0"/></linearGradient></defs>`;
        // a grey sky: a veil over the sun (or the moon), and heavy clouds rolling over
        if (grey || kind === "fog") g += `<rect class="w-veil" x="38" y="18" width="224" height="244" fill="${kind === "storm" ? "#5d6670" : "#9aa4ad"}" opacity="${kind === "storm" ? .55 : kind === "fog" ? .3 : .42}"/>`;
        if (grey) g += cloud(70, 44, 1.1, kind === "storm" ? "#6b737c" : "#b9c1c8") + cloud(176, 36, 1.3, kind === "storm" ? "#5a626b" : "#a9b2ba", "slow") + cloud(238, 70, .9, kind === "storm" ? "#727a83" : "#c3cad0");
        else if (kind === "partly") g += cloud(184, 92, .8, "#ffffff", "slow");
        // far away: the Himalaya, only on clear days in autumn and winter, like the real view from the valley
        if (clearDay && (s === "autumn" || s === "winter"))
            g += `<path class="w-peaks" d="M38 190L56 172 66 177 88 150 101 161 116 145 133 166 149 157 167 139 182 158 199 149 215 168 232 151 247 166 262 157V190Z" fill="url(#gwPeak)"/>
                  <path class="w-peaks" d="M88 150l-5 9 6-2 3 5zM167 139l-6 11 7-3 4 6zM232 151l-5 8 6-1z" fill="#fff" opacity=".9"/>`;
        // the hills around the valley, coloured by the season
        g += `<path class="w-hills" d="M38 196C70 180 100 186 128 194S180 182 214 186 252 196 262 192V262H38Z" fill="${h1}"/>
              <path class="w-hills" d="M38 214C76 202 110 212 150 216S226 204 262 210V262H38Z" fill="${h2}"/>`;
        if (s === "winter") g += `<rect class="w-haze" x="38" y="160" width="224" height="60" fill="url(#gwHaze)" opacity=".8"/>`;           // the valley's winter haze
        if (s === "monsoon") g += many(3, i => `<ellipse class="w-wisp" style="--cd:${f(-i * 4)}s" cx="${70 + i * 75}" cy="${190 + (i % 2) * 8}" rx="42" ry="6" fill="#fff" opacity=".38"/>`);
        if (s === "spring") {   // a blossom branch in the corner, and petals drifting past
            g += `<path d="M36 46C58 40 74 44 92 34s30-6 44-14M70 42c4 6 4 12 0 18M104 30c6-2 10 2 12 8" fill="none" stroke="#6b4a36" stroke-width="2.6" stroke-linecap="round"/>`
                + [[60, 40], [86, 35], [72, 58], [116, 38], [130, 22], [100, 26]].map(([x, y]) => `<g transform="translate(${x} ${y})">${many(5, k => `<circle cx="${f(4 * Math.cos(k * 1.257))}" cy="${f(4 * Math.sin(k * 1.257))}" r="3.4" fill="#f6c6d3"/>`)}<circle r="1.6" fill="#e58aa3"/></g>`).join("")
                + many(10, () => `<path class="w-petal" style="--x:${f(R(40, 250))}px;--d:${f(R(-14, 0))}s;--t:${f(R(9, 14))}s" d="M0 0c3-3 7-2 7 1-2 4-6 3-7-1z" fill="#f3b6c6"/>`);
        }
        if (s === "autumn" && month() === 9 && !wet)                                                                  // October: Dashain kites over the valley
            g += `<path d="M98 76Q160 140 262 150" fill="none" stroke="#5b4632" stroke-width=".6" opacity=".6"/>
                  <g class="w-kite" transform="translate(98 70)"><path d="M0-13L10 0 0 15-10 0Z" fill="#d94a5a"/><path d="M0-13V15M-10 0H10" stroke="#fbe3b0" stroke-width="1"/>
                  <path d="M0 15c-4 6 4 9 0 15s4 9 0 14" fill="none" stroke="#e3a23a" stroke-width="1.2"/></g>`;
        if (kind === "fog") g += many(3, i => `<ellipse class="w-fog" style="--cd:${f(-i * 5)}s" cx="150" cy="${150 + i * 30}" rx="150" ry="12" fill="#f4f1ea" opacity=".55"/>`);
        // what's falling
        if (wet) {
            const n = kind === "drizzle" ? 22 : 46, len = kind === "drizzle" ? 7 : 14;
            g += `<g class="w-rain${kind === "drizzle" ? " soft" : ""}">${many(n, () => {
                const x = R(40, 300);
                return `<line style="--d:${f(R(-1, 0))}s" x1="${f(x)}" y1="0" x2="${f(x - len * .2)}" y2="${len}"/>`;
            })}</g>`;
            // drops on the glass, slowly sliding down
            g += many(kind === "drizzle" ? 8 : 16, () => {
                const x = R(44, 256), y = R(24, 200), r = R(1.4, 3);
                return `<g class="w-drop" style="--d:${f(R(-14, 0))}s;--t:${f(R(8, 15))}s"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#eef6fb" opacity=".55"/><circle cx="${f(x - r * .35)}" cy="${f(y - r * .35)}" r="${f(r * .3)}" fill="#fff"/></g>`;
            });
        }
        if (kind === "snow") g += many(38, () => `<circle class="w-snow" style="--x:${f(R(40, 260))}px;--d:${f(R(-10, 0))}s;--t:${f(R(7, 11))}s" r="${f(R(1, 2.3))}" fill="#fff"/>`);
        if (kind === "storm") g += `<rect class="w-flash" x="38" y="18" width="224" height="244" fill="#fff"/>`;
        layer.innerHTML = g;
        layer.dataset.season = s;
        layer.dataset.kind = kind || "";
    }

    /* ---------- the caption under the window ---------- */
    const cap = document.createElement("p");
    cap.className = "type tiny garden-weather";
    card.appendChild(cap);

    function caption(s, w) {
        const bits = [`outside our window`, String(G.place).toLowerCase()];
        if (w) bits.push(`${WORDS[w.code] || "the sky"}, ${Math.round(w.temp)}°`);
        bits.push(s);
        const care = !w ? "" : ["rain", "storm", "drizzle"].includes(KIND(w.code)) ? "take an umbrella ♡" : w.temp <= 8 ? "wear something warm ♡" : w.temp >= 30 ? "drink some water ♡" : "";
        cap.innerHTML = `${bits.map(esc).join(" · ")}${care ? `<span class="nw"> · ${esc(care)}</span>` : ""}`;
    }

    /* ---------- the live weather (Open-Meteo), saved for 20 minutes so a reload doesn't ask again ---------- */
    const KEY = "gardenWeather";

    async function fetchWeather() {
        try {
            const c = JSON.parse(localStorage.getItem(KEY) || "null");
            if (c && Date.now() - c.t < 20 * 6e4) return c.w;
        } catch (e) {
        }
        const url = "https://api.open-meteo.com/v1/forecast?" + new URLSearchParams({
            latitude: G.lat,
            longitude: G.lon,
            current: "temperature_2m,weather_code",
            timezone: "auto"
        });
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
        try {
            const r = await fetch(url, {signal: ctl.signal});
            if (!r.ok) throw new Error(r.status);
            const j = await r.json(), w = {code: j.current.weather_code, temp: j.current.temperature_2m};
            try {
                localStorage.setItem(KEY, JSON.stringify({t: Date.now(), w}));
            } catch (e) {
            }
            return w;
        } finally {
            clearTimeout(t);
        }
    }

    let shown = "";

    function show(w) {
        const s = season(), kind = w ? KIND(w.code) : null, id = s + kind;
        if (id !== shown) {
            shown = id;
            paint(s, kind);
        }
        caption(s, w);
    }

    async function update() {
        if (TEST.has("weather") && TEST_CODE[TEST.get("weather")] != null) {
            show({code: TEST_CODE[TEST.get("weather")], temp: 16});
            return;
        }
        try {
            show(await fetchWeather());
        } catch (e) {
            if (!shown) show(null);
        }
    }

    show(null);                                   // the season right away; the weather fills in when it arrives
    update();
    setInterval(() => {
        if (!document.hidden) update();
    }, 30 * 6e4);
})();