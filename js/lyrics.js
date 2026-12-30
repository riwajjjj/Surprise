/* lyrics.js: the lyrics sheet for the mixtape (only the songs in config.js → playlist, never the little TV).
   The words come live from LRCLIB (lrclib.net, a free, open lyrics database; no key needed), so nothing is stored in the repo.
   When LRCLIB has timed lyrics, the line being sung lights up and the sheet scrolls along with the song;
   tap any line to jump there. Otherwise it shows the plain words.
   Per song in config.js you can add:
     lyricsOffset: 1.5    the words are early/late on your downloaded version? shift them (seconds; + = later)
     lyrics: false        never show lyrics for this song
     lyricsId: 8202968    always use exactly this LRCLIB version (the automatic pick can be a badly timed upload)
   She can also nudge the timing herself with the « » buttons; it's remembered per song on her phone. */

(() => {
    const sheet = $("#lyrics"), btn = $("#deck .deck-lyr");
    if (!sheet || !btn || typeof mix === "undefined" || !mix || C.lyrics === false) {
        if (btn) btn.hidden = true;
        return;
    }
    const a = mix.audio, body = sheet.querySelector(".ly-body"), titleEl = sheet.querySelector(".ly-title"),
        artistEl = sheet.querySelector(".ly-artist"),
        tagEl = sheet.querySelector(".ly-tag"), offEl = sheet.querySelector(".ly-off"),
        nudge = sheet.querySelector(".ly-nudge");
    const API = "https://lrclib.net/api";
    // never wait forever: give up after 10 seconds and say so
    const fetch = (url, o) => {
        const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
        return window.fetch(url, {...o, signal: c.signal}).finally(() => clearTimeout(t));
    };
    let open = false, track = null, lines = [], synced = false, active = -1, userScrollUntil = 0, raf = 0, token = 0;

    /* ---------- open / close ---------- */
    const deck = $("#deck");
    const fit = () => document.documentElement.style.setProperty("--deck-h", Math.round(deck.getBoundingClientRect().height) + "px");   // the sheet sits just above the player
    addEventListener("resize", () => {
        if (open) fit();
    });

    function setOpen(v) {
        open = v;
        sheet.hidden = false;
        fit();
        requestAnimationFrame(() => sheet.classList.toggle("in", v));
        btn.classList.toggle("on", v);
        btn.setAttribute("aria-expanded", String(v));
        document.documentElement.classList.toggle("lyrics-open", v);
        if (v) {
            show(mix.current());
            loop();
        } else {
            if (sheet.classList.contains("big")) setBig(false);
            cancelAnimationFrame(raf);
            setTimeout(() => {
                if (!open) sheet.hidden = true;
            }, 400);
        }
    }

    btn.addEventListener("click", () => setOpen(!open));
    // ⤢ big mode: the whole screen, big handwriting, for singing along
    const bigBtn = sheet.querySelector(".ly-big");
    const setBig = v => {
        sheet.classList.toggle("big", v);
        bigBtn.textContent = v ? "⤡" : "⤢";
        bigBtn.setAttribute("aria-label", v ? "Make the lyrics small again" : "Make the lyrics big");
        document.documentElement.classList.toggle("lyrics-big", v);
        setTimeout(() => tick(true), 360);
    };
    bigBtn.addEventListener("click", () => setBig(!sheet.classList.contains("big")));
    sheet.querySelector(".ly-close").addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape" || !open || document.querySelector("dialog[open]")) return;   // Esc on an open letter or photo closes only that
        if (sheet.classList.contains("big")) setBig(false); else setOpen(false);
    });
    document.addEventListener("mixtrack", e => {
        if (open) show(e.detail); else track = null;
    });
    document.addEventListener("tvplaying", () => {
        if (open) setOpen(false);
    });   // the little TV started: its lyrics aren't ours, and nothing may cover its screen

    /* ---------- finding the words ---------- */
    const mainArtist = s => String(s || "").split(/\s+(?:ft\.?|feat\.?|featuring|&|x|with)\s+|,/i)[0].trim();
    // saved per song AND per chosen version, so changing lyricsId in config.js always loads fresh words
    // ("lyr2:" = everything saved by older versions of this file is ignored)
    const key = t => `lyr2:${t.src}|${t.lyricsId || ""}`, offKey = t => "lyrOff3:" + t.src;
    try {
        Object.keys(localStorage).filter(k => /^lyr(:|Off:|Off2:|Pick:)/.test(k)).forEach(k => localStorage.removeItem(k));
    } catch (e) {
    }   // tidy away the old ones
    const cacheGet = t => {
        try {
            return JSON.parse(localStorage.getItem(key(t)) || "null");
        } catch (e) {
            return null;
        }
    };
    const cacheSet = (t, v) => {
        try {
            localStorage.setItem(key(t), JSON.stringify(v));
        } catch (e) {
        }
    };
    const durationOf = () => new Promise(ok => {
        if (isFinite(a.duration) && a.duration > 0) return ok(a.duration);
        const done = () => {
            a.removeEventListener("loadedmetadata", done);
            ok(isFinite(a.duration) ? a.duration : 0);
        };
        a.addEventListener("loadedmetadata", done);
        setTimeout(done, 4000);
    });

    async function fetchLyrics(t) {
        const hit = cacheGet(t);
        if (hit) return hit;
        // a version chosen in config.js (lyricsId)
        const pinned = +t.lyricsId || 0;
        if (pinned) {
            const r = await fetch(`${API}/get/${pinned}`);
            if (r.ok) {
                const j = await r.json();
                const v = {
                    synced: j.syncedLyrics || "",
                    plain: j.plainLyrics || "",
                    instrumental: !!j.instrumental,
                    len: j.duration || 0,
                    id: j.id,
                    pinned: true
                };
                cacheSet(t, v);
                return v;
            }
        }
        const track_name = t.title || String(t.src).split("/").pop().replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            artist_name = mainArtist(t.artist);
        const dur = Math.round(await durationOf());
        const pick = r => r && {
            synced: r.syncedLyrics || "",
            plain: r.plainLyrics || "",
            instrumental: !!r.instrumental,
            len: r.duration || 0,
            id: r.id
        };
        // 1. the exact match (title + artist + length within ±2 seconds)
        const p = new URLSearchParams({track_name, artist_name});
        if (dur) p.set("duration", dur);
        let res = await fetch(`${API}/get?${p}`);
        if (res.ok) {
            const v = pick(await res.json());
            if (v.synced || v.plain || v.instrumental) {
                cacheSet(t, v);
                return v;
            }
        } else if (res.status !== 404) throw new Error("lrclib " + res.status);
        // 2. no exact match: search, and take the closest length (timed lyrics first)
        res = await fetch(`${API}/search?${new URLSearchParams(artist_name ? {
            track_name,
            artist_name
        } : {q: track_name})}`);
        if (!res.ok) throw new Error("lrclib " + res.status);
        const list = (await res.json()) || [];
        const scored = list.filter(r => r.syncedLyrics || r.plainLyrics || r.instrumental)
            .map(r => ({
                r,
                s: (dur && r.duration ? Math.abs(r.duration - dur) : 30) + (r.syncedLyrics ? 0 : 20)
            })).sort((x, y) => x.s - y.s);
        const v = scored.length ? pick(scored[0].r) : {synced: "", plain: "", instrumental: false, none: true};
        if (scored.length && dur && scored[0].r.duration && Math.abs(scored[0].r.duration - dur) > 8) v.synced = "";   // a different-length version: the timing would be wrong, so show the plain words
        if (dur) cacheSet(t, v);                                    // only remember a choice made knowing the song's length
        return v;
    }

    // "[01:02.50]words" -> { t: 62.5, text: "words" } (a line can carry several times; [offset:+300] shifts everything)
    function parseLRC(src) {
        const out = [];
        let shift = 0;
        String(src).split(/\r?\n/).forEach(raw => {
            const o = raw.match(/^\[offset:\s*([+-]?\d+)\]/i);
            if (o) {
                shift = +o[1] / 1000;
                return;
            }
            const times = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
            if (!times.length) return;
            const text = raw.replace(/\[[^\]]*\]/g, "").trim();
            times.forEach(m => out.push({t: +m[1] * 60 + +m[2] - shift, text}));
        });
        return out.sort((p, q) => p.t - q.t);
    }

    // when does each line end (for the karaoke ink), and where are the long quiet bits (for the breathing dots)?
    function decorate(ls) {
        const out = [], sung = ls.filter(l => l.text);
        if (sung.length && sung[0].t > 5) out.push({t: Math.min(1, sung[0].t / 4), dots: true, until: sung[0].t});   // the intro
        ls.forEach((l, i) => {
            const nx = ls[i + 1] ? ls[i + 1].t : l.t + 6;
            if (!l.text) {
                if (nx - l.t > 4) out.push({t: l.t, dots: true, until: nx});
                return;
            }   // an empty line in the middle: a pause
            l.end = Math.min(nx, l.t + Math.max(1.6, Math.min(6, l.text.length * .11)));          // a line takes ~0.11s a letter
            out.push(l);
            const nextSung = ls.slice(i + 1).find(x => x.text);
            if (nextSung && nextSung.t - l.end > 6 && !(ls[i + 1] && !ls[i + 1].text && nextSung.t - ls[i + 1].t > 4))
                out.push({t: l.end + .4, dots: true, until: nextSung.t});                          // a long instrumental break
        });
        return out;
    }

    /* ---------- drawing the sheet ---------- */
    const offset = () => {
        let o = +(track && track.lyricsOffset) || 0;
        try {
            o += +(localStorage.getItem(offKey(track)) || 0);
        } catch (e) {
        }
        return o;
    };

    function showOffset() {
        const o = offset();
        offEl.textContent = Math.abs(o) < .05 ? "in sync" : `${o > 0 ? "+" : "−"}${Math.abs(o).toFixed(1)}s`;
    }

    function message(t, small) {
        body.innerHTML = `<p class="ly-msg hand">${t}</p>${small ? `<p class="ly-msg-small type tiny">${small}</p>` : ""}`;
        lines = [];
        els = [];
        synced = false;
        nudge.hidden = true;
        tagEl.textContent = "";
    }

    async function show(t) {
        if (!t || t === track) return;
        track = t;
        active = -1;
        const my = ++token;
        titleEl.textContent = t.title || "";
        artistEl.textContent = t.artist || "";
        body.scrollTop = 0;
        if (t.lyrics === false) return message("no words for this one ♡", "");
        body.innerHTML = `<p class="ly-msg hand ly-loading">finding the words<span>.</span><span>.</span><span>.</span></p>`;
        nudge.hidden = true;
        tagEl.textContent = "";
        if (!cacheGet(t)) {
            await new Promise(r => setTimeout(r, 700));
            if (my !== token) return;
        }   // skipping through songs fast: only look up the one she stops on
        let v;
        try {
            v = await fetchLyrics(t);
        } catch (e) {
            if (my === token) message("couldn't reach the lyrics right now", "check the internet and open this again");
            return;
        }
        if (my !== token) return;                                  // she skipped to another song meanwhile
        if (v.instrumental) return message("no words, just music ♪", "");
        // timed lyrics from a version of a different length (a live or extended cut) would drift: show the plain words instead
        const len = isFinite(a.duration) ? a.duration : 0;
        if (v.synced && v.len && len && !v.pinned && Math.abs(v.len - len) > 8) v = {...v, synced: ""};
        if (v.synced && v.len && !len && !v.pinned) a.addEventListener("loadedmetadata", () => {          // didn't know the length yet: check again once it loads
            if (track === t && isFinite(a.duration) && Math.abs(v.len - a.duration) > 8) {
                try {
                    localStorage.removeItem(key(t));
                } catch (e) {
                }
                track = null;
                show(t);
            }
        }, {once: true});
        lines = [];
        synced = false;                                 // start clean: never keep the last song's words
        if (v.synced) {
            lines = decorate(parseLRC(v.synced));
            synced = lines.length > 0;
        }
        if (!synced) {
            if (!v.plain) return message("i couldn't find the words for this one 😞", "");
            lines = v.plain.split(/\r?\n/).map(text => ({t: null, text: text.trim()}));
        }
        body.innerHTML = `<div class="ly-pad"></div>` + lines.map((l, k) =>
            l.dots ? `<p class="ly-line dots" data-k="${k}" aria-hidden="true"><i></i><i></i><i></i></p>`
                : l.text ? `<p class="ly-line${synced ? "" : " plain"}" data-k="${k}"><span class="ly-hl"><span class="ly-w">${esc(l.text)}</span></span></p>`
                    : `<p class="ly-line gap" data-k="${k}" aria-hidden="true"></p>`
        ).join("") + `<div class="ly-pad"></div>`;
        els = [...body.querySelectorAll(".ly-line")];
        tagEl.textContent = synced ? "♪ in time with the song" : "the words";
        nudge.hidden = !synced;
        showOffset();
        sheet.classList.toggle("synced", synced);
        tick(true);
    }

    /* ---------- following the song ---------- */
    function lineAt(time) {                                        // the last line that has started
        let lo = 0, hi = lines.length - 1, ans = -1;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (lines[mid].t <= time) {
                ans = mid;
                lo = mid + 1;
            } else hi = mid - 1;
        }
        return ans;
    }

    let els = [];

    function tick(jump) {
        if (!synced || !lines.length) return;
        const time = a.currentTime - offset() + .15;               // light it a hair early: that's how it feels on time
        const k = lineAt(time);
        if (k !== active || jump) {
            if (active >= 0 && els[active]) els[active].classList.remove("now");
            els.forEach((el, n) => {
                el.classList.toggle("past", n < k);
                el.style.setProperty("--d", Math.min(Math.abs(n - Math.max(k, 0)), 5));
            });
            active = k;
            const el = els[k];
            if (el) el.classList.add("now");
            if (Date.now() > userScrollUntil) {
                const target = el ? el.offsetTop - body.clientHeight * .38 : 0;
                body.scrollTo({top: Math.max(0, target), behavior: jump || reduceMotion ? "auto" : "smooth"});
            }
        }
        // the ink: how far through this line (or this quiet bit) are we?
        const l = lines[k], el = els[k];
        if (l && el) {
            const end = l.dots ? l.until : l.end || l.t + 3;
            el.style.setProperty("--p", Math.max(0, Math.min(1, (time - l.t) / Math.max(.3, end - l.t))).toFixed(3));
        }
    }

    function loop() {
        cancelAnimationFrame(raf);
        const step = () => {
            if (!open) return;
            if (!a.paused) tick();
            raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
    }

    a.addEventListener("seeked", () => {
        if (open) tick(true);
    });
    // she scrolls by hand: stop following for a few seconds
    ["wheel", "touchmove"].forEach(ev => body.addEventListener(ev, () => {
        userScrollUntil = Date.now() + 4000;
    }, {passive: true}));
    // tap a line: jump the song there
    body.addEventListener("click", e => {
        const el = e.target.closest(".ly-line");
        if (!el || !synced) return;
        const l = lines[+el.dataset.k];
        if (!l || l.t == null) return;
        a.currentTime = Math.max(0, (l.dots ? l.until - 1 : l.t) + offset());
        userScrollUntil = 0;
        if (a.paused) mix.play();
        tick(true);
    });
    // « » : the words are early or late on this download
    sheet.querySelectorAll(".ly-nudge button").forEach(b => b.addEventListener("click", () => {
        if (!track) return;
        let o = 0;
        try {
            o = +(localStorage.getItem(offKey(track)) || 0);
        } catch (e) {
        }
        o = Math.round((o + +b.dataset.d) * 10) / 10;
        try {
            localStorage.setItem(offKey(track), String(o));
        } catch (e) {
        }
        showOffset();
        tick(true);
    }));
})();