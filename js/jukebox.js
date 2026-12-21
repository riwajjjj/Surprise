/* jukebox.js: "our jukebox" (config.js → jukebox)
   1. the little TV: she types a song (or pastes a YouTube link) and it plays right here, inside a TV doodle,
      without ever leaving the site. The mixtape steps aside while it plays and comes back when the song ends.
      Typing song names needs a free YouTube key (jukebox.youtubeKey); without one she can still paste links.
      YouTube's rules: the player must stay visible and at least 200×200, and nothing may cover it, so the
      TV is drawn AROUND the screen, never on top of it.
   2. the request envelope: she asks you to add a song to the mixtape; it's emailed to you through Web3Forms
      (jukebox.requestKey). Her past requests are listed underneath, and once you add a song to the playlist
      in config.js, its request turns into "in the mixtape ♡". */

(() => {
    const J = C.jukebox, sec = $("#jukebox");
    if (!sec) return;
    if (!J) {
        sec.hidden = true;
        const b = $("#deck .deck-req");
        if (b) b.hidden = true;
        return;
    }
    sec.hidden = false;
    const ytKey = String(J.youtubeKey || "").trim(), reqKey = String(J.requestKey || "").trim();
    const say = (el, t) => {
        el.textContent = t;
    };
    const decode = s => {
        const t = document.createElement("textarea");
        t.innerHTML = s;
        return t.value;
    };   // search titles come back as "Taylor Swift &amp; ..."

    /* ---------- the player bar's little "♡+" button brings her here ---------- */
    const reqBtn = $("#deck .deck-req");
    // (parts of the book above change height as they scroll into view, so check where we landed and nudge again)
    const goTo = () => {
        const opt = {behavior: reduceMotion ? "auto" : "smooth", block: "start"};
        sec.scrollIntoView(opt);
        let n = 0;
        const fix = () => {
            if (Math.abs(sec.getBoundingClientRect().top) > 8 && n++ < 3) {
                sec.scrollIntoView(opt);
                setTimeout(fix, 700);
            }
        };
        setTimeout(fix, 900);
    };
    if (reqBtn) reqBtn.addEventListener("click", goTo);

    /* =================================================================== 1. THE LITTLE TV */
    const tv = $("#tv"), screen = $("#tvScreen"), form = $("#tvForm"), input = $("#tvInput"), status = $("#tvStatus"),
        alts = $("#tvAlts"), now = $("#tvNow"), nowTitle = $("#tvNowTitle"), addBtn = $("#tvAdd");
    input.placeholder = ytKey ? "type a song… (e.g. enchanted taylor swift)" : "paste a youtube link ♡";

    let player = null, ready = null, results = [], current = null, tries = 0, pauseT = 0;

    // load YouTube's player only the first time she uses the TV
    function loadYT() {
        if (ready) return ready;
        ready = new Promise((ok, no) => {
            if (window.YT && window.YT.Player) return ok();
            const prev = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (prev) prev();
                ok();
            };
            const s = document.createElement("script");
            s.src = "https://www.youtube.com/iframe_api";
            s.async = true;
            s.onerror = () => {
                s.remove();
                no(new Error("offline"));
            };
            setTimeout(() => no(new Error("offline")), 15000);       // never hang: give up after 15 seconds
            document.head.appendChild(s);
        }).catch(err => {
            ready = null;
            throw err;
        }).then(() => new Promise(ok => {
            const mount = document.createElement("div");
            screen.querySelector(".tv-glass").appendChild(mount);
            player = new YT.Player(mount, {
                width: "100%", height: "100%",
                playerVars: {playsinline: 1, rel: 0, iv_load_policy: 3},
                events: {onReady: () => ok(), onStateChange: changed, onError: failed}
            });
        }));
        return ready;
    }

    // the mixtape steps aside while the TV plays, and the mixtape's own play button turns the TV off
    const tvAsOther = {
        pause() {
            try {
                player && player.pauseVideo();
            } catch (e) {
            }
        }
    };

    function changed(e) {
        const S = YT.PlayerState;
        tv.classList.toggle("on", e.data === S.PLAYING || e.data === S.BUFFERING);
        clearTimeout(pauseT);
        if (e.data === S.PAUSED) {                                    // she paused the TV: after a moment (not just a seek), the mixtape comes back
            pauseT = setTimeout(() => {
                if (typeof mix !== "undefined" && mix) mix.duck(false);
            }, 1500);
        }
        if (e.data === S.PLAYING) {
            if (typeof mix !== "undefined" && mix) mix.duck(true, tvAsOther);
            document.dispatchEvent(new Event("tvplaying"));           // the mixtape's lyrics sheet steps aside (nothing may cover YouTube's player)
            const d = player.getVideoData && player.getVideoData();
            if (current && d && d.title && !current.title) current.title = d.title;   // a pasted link: now we know its name
            showNow();
            say(status, "");
        }
        if (e.data === S.ENDED) {
            tv.classList.remove("on");
            if (typeof mix !== "undefined" && mix) mix.duck(false);
        }
    }

    function failed(e) {
        // 101 / 150: the owner doesn't allow it to play on other sites. 100: removed. 2: bad link
        if (current) {
            const bad = alts.querySelector(`.tv-alt[data-id="${current.id}"]`);
            if (bad) bad.remove();
            results = results.filter(r => r !== current);
            tries = Math.max(0, tries - 1);
        }   // never offer that one again
        if (results.length > tries) {
            say(status, "that one can't play here, trying another…");
            play(results[tries]);
            return;
        }
        say(status, e.data === 2 ? "hmm, that link doesn't look right" : "this one won't play outside youtube 😞 try another version, like the \"official audio\" or a lyric video");
        tv.classList.remove("on");
    }

    function showNow() {
        now.hidden = !current;
        if (!current) return;
        say(nowTitle, current.title || "a song for you");
        addBtn.hidden = !reqKey;
    }

    async function play(r) {
        current = r;
        tv.classList.add("tuning");
        alts.querySelectorAll(".tv-alt").forEach(b => {
            b.hidden = b.dataset.id === r.id;
        });
        try {
            await loadYT();
        } catch (e) {
            tv.classList.remove("tuning");
            say(status, "the tv can't reach youtube right now. check the internet and try again?");
            return;
        }
        tv.classList.remove("tuning");
        tv.classList.add("has-video");
        player.loadVideoById(r.id);
        showNow();
    }

    const idOf = s => {                                              // any kind of youtube link -> the video id
        const m = String(s).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/);
        // a bare 11-character code only counts as a video id if it has a digit, - or _ in it (so "taylorswift" is still a search)
        const bare = String(s).trim();
        return m ? m[1] : /^[\w-]{11}$/.test(bare) && /[\d_-]/.test(bare) ? bare : null;
    };

    async function search(q) {
        const url = "https://www.googleapis.com/youtube/v3/search?" + new URLSearchParams({
            part: "snippet",
            type: "video",
            videoEmbeddable: "true",
            videoCategoryId: "10",
            maxResults: "6",
            safeSearch: "moderate",
            q,
            key: ytKey
        });
        let res;
        try {
            res = await fetch(url);
        } catch (e) {
            throw new Error("offline");
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const why = (data.error && data.error.errors && data.error.errors[0] && data.error.errors[0].reason) || "";
            console.warn("YouTube search failed:", data.error && data.error.message);
            throw new Error(/quota/i.test(why) ? "quota" : "key");
        }
        return (data.items || []).map(it => ({
            id: it.id.videoId,
            title: decode(it.snippet.title),
            by: decode(it.snippet.channelTitle)
        })).filter(r => r.id);
    }

    function showAlts() {
        alts.innerHTML = "";
        const rest = results.slice(0, 5);
        if (!rest.length) {
            alts.hidden = true;
            return;
        }
        alts.hidden = false;
        alts.insertAdjacentHTML("beforeend", `<span class="hand tv-alts-kick">not this one? try:</span>`);
        rest.forEach((r, k) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "tv-alt";
            b.dataset.id = r.id;
            b.innerHTML = `<span class="t">${esc(r.title)}</span><span class="b">${esc(r.by)}</span>`;
            b.addEventListener("click", () => {
                tries = k;
                play(r);
            });
            alts.appendChild(b);
        });
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        const q = input.value.trim();
        if (!q) {
            input.focus();
            return;
        }
        const id = idOf(q);
        tries = 0;
        if (id) {
            results = [{id, title: ""}];
            alts.hidden = true;
            say(status, "tuning in…");
            play(results[0]);
            return;
        }
        if (!ytKey) {
            say(status, "paste a youtube link here ♡ (copy it from the share button on youtube)");
            return;
        }
        say(status, "tuning in…");
        tv.classList.add("tuning");
        try {
            results = await search(q);
            if (!results.length) {
                tv.classList.remove("tuning");
                say(status, "couldn't find that one. try the artist's name too?");
                alts.hidden = true;
                return;
            }
            showAlts();
            play(results[0]);
        } catch (err) {
            tv.classList.remove("tuning");
            say(status, err.message === "quota" ? "the tv has played too much today 😴 it'll be back tomorrow (you can still paste a youtube link)"
                : err.message === "offline" ? "the tv can't reach youtube right now. check the internet and try again?"
                    : "the tv's antenna is broken (the youtube key in config.js isn't working)");
        }
    });

    /* =================================================================== 2. THE REQUEST ENVELOPE */
    const rForm = $("#reqForm"), rSong = $("#reqSong"), rNote = $("#reqNote"), rSend = $("#reqSend"),
        rStatus = $("#reqStatus"), rList = $("#reqList"), env = $("#reqEnv");
    const KEY = "songRequests";
    const load = () => {
        try {
            return JSON.parse(localStorage.getItem(KEY) || "[]");
        } catch (e) {
            return [];
        }
    };
    const save = l => {
        try {
            localStorage.setItem(KEY, JSON.stringify(l.slice(-30)));
        } catch (e) {
        }
    };
    const norm = s => String(s).toLowerCase().replace(/\(.*?\)|\[.*?\]|official|audio|video|lyrics?|music|ft\.?|feat\.?/g, " ").replace(/[^a-z0-9ऀ-ॿ]+/g, " ").trim();
    const inMixtape = song => (C.playlist || []).some(t => t.title && norm(t.title).length > 2 && (" " + norm(song) + " ").includes(" " + norm(t.title) + " "));

    function list() {
        const l = load();
        rList.hidden = !l.length;
        rList.innerHTML = l.length ? `<p class="type tiny req-kick">your requests</p>` + l.slice().reverse().map(r => {
            const added = inMixtape(r.song);
            return `<li class="${added ? "added" : ""}"><span class="req-song">${esc(r.song)}</span><span class="req-stamp">${added ? "in the mixtape ♡" : "sent ✓"}</span></li>`;
        }).join("") : "";
    }

    list();
    if (!reqKey) {                                                  // not set up yet: say which line to fill in, like the empty photos do
        rForm.classList.add("not-set");
        rSend.disabled = true;
        say(rStatus, "config.js → jukebox.requestKey");
    }
    let sending = false;

    async function send(song, note) {
        if (sending || !reqKey) return false;
        sending = true;
        rSend.disabled = true;
        say(rStatus, "sealing it…");
        try {
            const res = await fetch("https://api.web3forms.com/submit", {
                method: "POST", headers: {"Content-Type": "application/json", Accept: "application/json"},
                body: JSON.stringify({
                    access_key: reqKey,
                    subject: `🎵 song request: ${song}`,
                    from_name: J.fromName || C.to || "your favourite person",
                    message: `${C.to || "She"} wants this in the mixtape:\n\n♪ ${song}${note ? `\n\nher note: ${note}` : ""}\n\n(sent from "${C.title || "our little book"}")`
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.success === false) throw new Error(data.message || `web3forms said ${res.status}`);
            const l = load();
            l.push({song, at: Date.now()});
            save(l);
            list();
            env.classList.remove("sent");
            void env.offsetWidth;
            env.classList.add("sent");
            say(rStatus, "request sent ♡ watch the mixtape");
            popHearts(env, 8, {x: 50, y: [20, 80], size: [12, 20]});
            return true;
        } catch (e) {
            console.warn("song request failed:", e.message);
            // show Web3Forms' own reason underneath, small, so a wrong setting is easy to spot
            rStatus.innerHTML = `the envelope got lost 😞 try again?<span class="req-why">${esc(e.message === "Failed to fetch" ? "no internet connection" : e.message)}</span>`;
            return false;
        } finally {
            sending = false;
            rSend.disabled = false;
        }
    }

    rForm.addEventListener("submit", async e => {
        e.preventDefault();
        const song = rSong.value.trim();
        if (!song) {
            rSong.focus();
            return;
        }
        if (await send(song, rNote.value.trim())) {
            rSong.value = "";
            rNote.value = "";
        }
    });
    // the TV's "add this to our mixtape ♡": one tap, sends whatever is playing
    addBtn.addEventListener("click", async () => {
        if (!current) return;
        const title = current.title || (player && player.getVideoData && player.getVideoData().title) || "";
        if (!title) return;
        addBtn.disabled = true;
        const ok = await send(title, "(from the little tv)");
        addBtn.textContent = ok ? "asked ♡" : "add this to our mixtape ♡";
        setTimeout(() => {
            addBtn.disabled = false;
            addBtn.textContent = "add this to our mixtape ♡";
        }, ok ? 4000 : 0);
    });
})();