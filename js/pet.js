/* pet.js: the little cat at the end of the book, and the book that falls asleep.

   THE CAT (config.js → pet)
   - lives on a knitted cushion in the bottom-left corner once the book is open (on a phone, on top of the music player)
   - slides in asleep, breathing, with little z's floating up, then wakes: ears twitch, a yawn, sleepy eyes, "mrrp? oh hi ♡"
   - awake, its eyes follow her cursor (or her finger); it blinks, twitches its ears, swishes its tail,
     and now and then slow-blinks at her (how cats say "i love you")
   - pet it (stroke it with the mouse or a finger): happy ^ ^ eyes, it purrs (a real purr, and a soft buzz on her phone),
     leans into her hand, kneads its paws, little hearts float up, and its cheeks get pinker the longer she pets it
   - tap it: a boop ("mrrp!")
   - at night (night mode) it curls up into a ball; petting it then only gets one sleepy eye and "mm… five more minutes"
   - on special days (your milestones, her birthday) it wears a tiny party hat
   - if she's quiet for a while (40 seconds, pet.dozeAfter) it dozes off, and wakes up when she moves again

   THE BOOK FALLS ASLEEP (config.js → naps, napAfter)
   - if she leaves the page alone for a minute, everything dims softly, z's float up, and the counter's digits yawn
   - the moment she moves: "oh! you're back ♡"
   - never while a letter, photo, the bouquet, the lyrics, the jukebox TV or a tulip bloom is open, or while she's reading the p.s. letter

   Testing: ?nap=5 naps after 5 seconds, ?party puts the hat on, ?night shows the curled-up night cat. */

(() => {
    const P = C.pet === false ? null : Object.assign({name: "mochi", sound: true}, C.pet || {});
    const html = document.documentElement;
    const isNight = () => html.classList.contains("night");
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const wait = ms => new Promise(r => setTimeout(r, ms));

    let pet = null;     // the cat's controls, used by the naps below

    /* ======================================================================
       THE CAT
       ====================================================================== */
    if (P) pet = (function cat() {
        const L = Object.assign({
            wake: ["mrrp? oh hi ♡", "*yawns* hi you", "oh! it's you ♡", "you came back ♡"],
            boop: ["mrrp!", "boop ♡", "hehe", "mrrrow?", "that's my nose"],
            pet: ["prrr ♡", "prrrrr", "*purrs*"],
            more: ["right there…", "more pls", "don't stop", "prrr… ♡"],
            love: ["best human ♡", "i'm melting", "i love you too", "keep you forever ♡"],
            night: ["mm… five more minutes", "zzz… ♡", "*sleepy mrrp*"],
            back: ["!!", "i wasn't sleeping", "mrrp?!"]
        }, P.lines || {});

        /* ---------- the drawing ---------- */
        const ink = "#2b221e", fur = "#fbf4e8", ginger = "#e7a868", dark = "#5b4840", pink = "#f3b6c2";
        const knit = (y, from, to) => {
            let d = "";
            for (let x = from; x <= to; x += 8) d += `M${x} ${y}l3.2 3.2 3.2-3.2`;
            return d;
        };
        const svg = `
<svg class="pet-svg" viewBox="0 0 200 152" aria-hidden="true">
  <defs>
    <clipPath id="petLoafClip"><path d="M62 128C56 100 78 82 112 82C146 82 166 100 162 128Z"/></clipPath>
    <clipPath id="petCurlClip"><path d="M40 132C30 110 60 93 104 93C150 93 172 106 168 126C166 138 150 142 106 142C66 142 44 140 40 132Z"/></clipPath>
    <clipPath id="petHeadClip"><path d="M46 92C44 68 60 56 82 56C104 56 120 68 118 92C117 108 102 116 82 116C62 116 47 108 46 92Z"/></clipPath>
    <pattern id="petStripes" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="7" height="7" fill="#f6e7a8"/><rect width="3.5" height="7" fill="#e07a8f"/></pattern>
  </defs>
  <ellipse cx="101" cy="148" rx="72" ry="3.6" fill="rgba(43,34,30,.13)"/>
  <!-- cushion, back -->
  <path d="M30 124C60 115 140 115 172 124C183 127 183 140 171 144C140 150 62 150 31 144C19 140 19 127 30 124Z" fill="#ebc3cb" stroke="${ink}" stroke-width="2"/>
  <path d="${knit(126, 44, 152)}" fill="none" stroke="#cf95a3" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

  <g class="pc-cat"><g class="pc-purr">
    <!-- the tail, up and swishing (awake) -->
    <g class="pc-tail-up">
      <path d="M148 116C172 114 182 92 173 74C168 64 157 64 158 73" fill="none" stroke="${ink}" stroke-width="12.5" stroke-linecap="round"/>
      <path d="M148 116C172 114 182 92 173 74C168 64 157 64 158 73" fill="none" stroke="${fur}" stroke-width="8" stroke-linecap="round"/>
      <path d="M148 116C172 114 182 92 173 74C168 64 157 64 158 73" pathLength="100" fill="none" stroke="${ginger}" stroke-width="8" stroke-linecap="round" stroke-dasharray="30 100" stroke-dashoffset="-70"/>
    </g>
    <!-- the body: a loaf (day) or a ball (night) -->
    <g class="pc-body">
      <g class="pc-loaf">
        <path d="M62 128C56 100 78 82 112 82C146 82 166 100 162 128Z" fill="${fur}"/>
        <g clip-path="url(#petLoafClip)"><ellipse cx="143" cy="96" rx="25" ry="18" fill="${ginger}"/><ellipse cx="117" cy="86" rx="11" ry="6.5" fill="${dark}"/></g>
        <path d="M62 128C56 100 78 82 112 82C146 82 166 100 162 128" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M126 92q2 3 .5 6M132 90q2 3 .5 6" fill="none" stroke="#c98b52" stroke-width="1.4" stroke-linecap="round"/>
      </g>
      <g class="pc-curl">
        <path d="M40 132C30 110 60 93 104 93C150 93 172 106 168 126C166 138 150 142 106 142C66 142 44 140 40 132Z" fill="${fur}"/>
        <g clip-path="url(#petCurlClip)"><ellipse cx="140" cy="102" rx="28" ry="17" fill="${ginger}"/><ellipse cx="111" cy="96" rx="12" ry="6" fill="${dark}"/></g>
        <path d="M40 132C30 110 60 93 104 93C150 93 172 106 168 126C166 138 150 142 106 142C66 142 44 140 40 132Z" fill="none" stroke="${ink}" stroke-width="2.4"/>
        <path d="M126 100q2 3 .5 6M133 99q2 3 .5 6" fill="none" stroke="#c98b52" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    </g>

    <!-- the head -->
    <g class="pc-head"><g class="pc-tilt"><g class="pc-bob">
      <g class="pc-ear l"><path d="M52 75L47 39L77 58Z" fill="${fur}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M55.5 68L53 48L69.5 59Z" fill="${pink}"/></g>
      <g class="pc-ear r"><path d="M112 75L117 39L87 58Z" fill="${ginger}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M108.5 68L111 48L94.5 59Z" fill="${pink}"/></g>
      <path d="M46 92C44 68 60 56 82 56C104 56 120 68 118 92C117 108 102 116 82 116C62 116 47 108 46 92Z" fill="${fur}"/>
      <g clip-path="url(#petHeadClip)"><ellipse cx="108" cy="64" rx="19" ry="15" fill="${ginger}"/></g>
      <path d="M46 92C44 68 60 56 82 56C104 56 120 68 118 92C117 108 102 116 82 116C62 116 47 108 46 92Z" fill="none" stroke="${ink}" stroke-width="2.4"/>
      <path d="M78 60.5l1 5M82 59.5v6M86 60.5l-1 5" stroke="#d9a070" stroke-width="1.6" stroke-linecap="round"/>
      <g class="pc-blush"><ellipse cx="59" cy="101" rx="7.5" ry="4.3" fill="#f2a0b4"/><ellipse cx="105" cy="101" rx="7.5" ry="4.3" fill="#f2a0b4"/></g>
      <g class="pc-eyes">
        ${[["l", 70], ["r", 94]].map(([s, x]) => `<g class="pc-eye ${s}">
          <g class="e-open"><ellipse cx="${x}" cy="89" rx="5.4" ry="6.6" fill="${ink}"/><circle cx="${x + 1.9}" cy="86.6" r="1.9" fill="#fff"/><circle cx="${x - 1.6}" cy="91.3" r=".9" fill="#fff"/></g>
          <path class="e-closed" d="M${x - 6} 89Q${x} 94.5 ${x + 6} 89" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
          <path class="e-happy" d="M${x - 5.5} 91.5Q${x} 84.5 ${x + 5.5} 91.5" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>
          <g class="e-half"><path d="M${x - 4.6} 88A4.6 3.8 0 0 0 ${x + 4.6} 88Z" fill="${ink}"/><path d="M${x - 6} 88H${x + 6}" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/></g>
        </g>`).join("")}
      </g>
      <path d="M79.2 96.6Q82 95.6 84.8 96.6Q83.6 99.4 82 100Q80.4 99.4 79.2 96.6Z" fill="#e88aa0"/>
      <g class="pc-mouth-w"><path d="M82 100V101.8M76.5 101.4Q79.3 104.8 82 101.8Q84.7 104.8 87.5 101.4" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/></g>
      <ellipse class="pc-mouth-o" cx="82" cy="104.4" rx="3.1" ry="3.8" fill="#c65a70" stroke="${ink}" stroke-width="1.5"/>
      <path d="M50 97L35.5 94M50 101.5L35 102.5M114 97L128.5 94M114 101.5L129 102.5" stroke="${ink}" stroke-width="1.25" stroke-linecap="round" opacity=".75"/>
      <g class="pc-hat-drop"><g class="pc-hat" transform="rotate(16 90 58)">
        <path d="M75 60L91 19L106 59Q90 64 75 60Z" fill="url(#petStripes)" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="91" cy="18" r="5.2" fill="#f6e7a8" stroke="${ink}" stroke-width="1.7"/>
        <path d="M76 60Q90 65 105 59" fill="none" stroke="#8a1c2e" stroke-width="2.4" stroke-linecap="round"/>
      </g></g>
    </g></g></g>

    <!-- cushion, front lip (so the cat sinks into it) -->
    <path d="M24 131C60 127 140 127 178 131C182 139 175 143 168 145C140 150 62 150 33 145C25 143 21 138 24 131Z" fill="#ebc3cb"/>
    <path d="M24 131C60 127 140 127 178 131" fill="none" stroke="#d9a6b2" stroke-width="1.4" stroke-linecap="round"/>
    <path d="${knit(137, 40, 156)}" fill="none" stroke="#cf95a3" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M178 131C182 139 175 143 168 145C140 150 62 150 33 145C25 143 21 138 24 131" fill="none" stroke="${ink}" stroke-width="2"/>

    <!-- front paws (awake loaf) -->
    <g class="pc-paws">
      <g class="pc-paw l"><ellipse cx="71" cy="127" rx="10" ry="6.2" fill="${fur}" stroke="${ink}" stroke-width="2.2"/><path d="M68 128.5v3M74 128.5v3" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/></g>
      <g class="pc-paw r"><ellipse cx="95" cy="127" rx="10" ry="6.2" fill="${fur}" stroke="${ink}" stroke-width="2.2"/><path d="M92 128.5v3M98 128.5v3" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/></g>
    </g>
    <!-- the tail wrapped around the front (asleep) -->
    <g class="pc-tail-wrap">
      <path d="M157 124C173 130 166 143 140 143C118 143 102 141 90 137" fill="none" stroke="${ink}" stroke-width="12.5" stroke-linecap="round"/>
      <path d="M157 124C173 130 166 143 140 143C118 143 102 141 90 137" fill="none" stroke="${fur}" stroke-width="8" stroke-linecap="round"/>
      <path d="M157 124C173 130 166 143 140 143C118 143 102 141 90 137" pathLength="100" fill="none" stroke="${ginger}" stroke-width="8" stroke-linecap="round" stroke-dasharray="26 100" stroke-dashoffset="-74"/>
    </g>
    <!-- the tail curled round the ball (night) -->
    <g class="pc-tail-curl">
      <path d="M163 117C178 127 167 140 134 140C110 140 88 138 68 130" fill="none" stroke="${ink}" stroke-width="12.5" stroke-linecap="round"/>
      <path d="M163 117C178 127 167 140 134 140C110 140 88 138 68 130" fill="none" stroke="${fur}" stroke-width="8" stroke-linecap="round"/>
      <path d="M163 117C178 127 167 140 134 140C110 140 88 138 68 130" pathLength="100" fill="none" stroke="${ginger}" stroke-width="8" stroke-linecap="round" stroke-dasharray="24 100" stroke-dashoffset="-76"/>
    </g>
  </g></g>
</svg>`;

        const el = document.createElement("div");
        el.className = "pet sleep away";
        el.dataset.eyes = "closed";
        el.innerHTML = `<p class="hand pet-say" aria-live="polite"></p><div class="pet-zz" aria-hidden="true"></div>
            <button type="button" class="pet-hit" aria-label="${esc(P.name)}, a little cat. Pet her ♡">${svg}</button>
            <span class="pet-tag" aria-hidden="true"><span class="pet-tag-hole"></span><span class="hand">${esc(P.name)}</span></span>`;
        document.body.appendChild(el);

        const hit = el.querySelector(".pet-hit"), svgEl = el.querySelector(".pet-svg"),
            say = el.querySelector(".pet-say");
        const zz = el.querySelector(".pet-zz"), eyes = el.querySelector(".pc-eyes"),
            tilt = el.querySelector(".pc-tilt");
        const blush = el.querySelector(".pc-blush");

        /* ---------- state ---------- */
        let awake = false, busy = false, petting = false, napping = false;
        let affection = 0, lastPet = 0, strokeLen = 0, lastXY = null, said = {more: false, love: false};
        let visible = false, idleT = 0, sayT = 0, lastLook = 0, lastInput = Date.now();

        const setEyes = m => {
            el.dataset.eyes = m;
        };
        const cls = (c, on) => el.classList.toggle(c, on);
        const talk = (text, ms = 2300) => {
            if (!text) return;
            clearTimeout(sayT);
            say.textContent = text;
            say.classList.remove("in");
            void say.offsetWidth;
            say.classList.add("in");
            sayT = setTimeout(() => say.classList.remove("in"), ms);
        };
        const mouth = (ms = 450) => {
            cls("talk", true);
            setTimeout(() => cls("talk", false), ms);
        };
        const twitch = side => {
            const e = el.querySelector(`.pc-ear.${side || pick(["l", "r"])}`);
            e.classList.remove("tw");
            void e.getBBox();
            e.classList.add("tw");
            setTimeout(() => e.classList.remove("tw"), 600);
        };
        const blink = (n = 1) => {
            if (el.dataset.eyes !== "open") return;
            for (let i = 0; i < n; i++) setTimeout(() => {
                cls("blink", true);
                setTimeout(() => cls("blink", false), 120);
            }, i * 260);
        };
        const hearts = (n, big) => popHearts(el, n, big ? {x: 70, y: [70, 150], size: [12, 24]} : {
            x: 34,
            y: [40, 100],
            size: [9, 16]
        });
        let lookXY = null, lookRaf = 0, lookRect = null;
        const look = (x, y) => {                         // pupils + a little head turn toward a point on the screen (at most once a frame)
            lookXY = [x, y];
            if (!lookRaf) lookRaf = requestAnimationFrame(() => {
                lookRaf = 0;
                if (lookXY) lookNow(...lookXY);
            });
        };
        addEventListener("resize", () => {
            lookRect = null;
        });
        addEventListener("scroll", () => {
            lookRect = null;
        }, {passive: true});
        const lookNow = (x, y) => {
            const r = lookRect || (lookRect = svgEl.getBoundingClientRect());
            if (!r.width) return;
            const vx = (x - r.left) / r.width * 200 - 82, vy = (y - r.top) / r.height * 152 - 89;
            const d = Math.hypot(vx, vy) || 1, k = Math.min(1, d / 120);
            eyes.style.transform = `translate(${(vx / d * 2.3 * k).toFixed(2)}px,${(vy / d * 2.1 * k).toFixed(2)}px)`;
            tilt.style.setProperty("--look", `${Math.max(-6, Math.min(6, vx / 22)).toFixed(1)}deg`);
        };
        const lookAhead = () => {
            lookXY = null;
            eyes.style.transform = "";
            tilt.style.setProperty("--look", "0deg");
        };
        const setBlush = v => {
            blush.style.opacity = Math.max(0, Math.min(1, v)).toFixed(2);
        };
        setBlush(0);

        /* ---------- sleeping, waking ---------- */
        function sleep(quiet) {
            awake = false;
            clearTimeout(idleT);
            lookAhead();
            cls("happy", false);
            if (quiet || reduceMotion) {
                setEyes("closed");
                cls("sleep", true);
                return;
            }
            setEyes("drowsy");                           // eyelids droop, then close, then the head goes down
            setTimeout(() => {
                if (!awake) {
                    setEyes("closed");
                    cls("sleep", true);
                }
            }, 900);
        }

        async function wake(startled) {
            if (awake || busy || isNight() || napping) return;
            busy = true;
            if (startled) {
                setEyes("open");
                cls("sleep", false);
                twitch("l");
                twitch("r");
                talk(pick(L.back), 1600);
            } else {
                twitch("r");
                await wait(500);
                twitch("l");
                await wait(400);
                cls("sleep", false);
                mouth(900);
                await wait(700);    // a big yawn as the head comes up
                setEyes("drowsy");
                await wait(700);
                setEyes("open");
                blink(2);
                await wait(500);
                talk(pick(L.wake));
            }
            awake = true;
            busy = false;
            idle();
        }

        /* ---------- awake: blinking, ears, slow blinks, looking around ---------- */
        function idle() {
            clearTimeout(idleT);
            idleT = setTimeout(() => {
                if (!awake || petting || busy) return idle();
                const r = Math.random();
                if (r < .45) blink(Math.random() < .3 ? 2 : 1);
                else if (r < .65) twitch();
                else if (r < .8 && Date.now() - lastLook > 3000) {               // looks around on its own
                    eyes.style.transform = `translate(${(Math.random() * 4.4 - 2.2).toFixed(1)}px,${(Math.random() * 2.4 - 1.2).toFixed(1)}px)`;
                } else {                                                         // the slow blink: a cat's "i love you"
                    setEyes("drowsy");
                    setTimeout(() => {
                        if (awake && !petting) setEyes("closed");
                    }, 450);
                    setTimeout(() => {
                        if (awake && !petting) {
                            setEyes("open");
                            if (Math.random() < .6) hearts(1);
                        }
                    }, 1300);
                }
                idle();
            }, 1800 + Math.random() * 3600);
        }

        addEventListener("pointermove", e => {
            if (!awake || petting || e.pointerType !== "mouse") return;
            lastLook = Date.now();
            look(e.clientX, e.clientY);
        }, {passive: true});
        addEventListener("pointerdown", e => {               // on a phone, it looks where she taps
            if (!awake || petting || e.pointerType === "mouse" || hit.contains(e.target)) return;
            lastLook = Date.now();
            look(e.clientX, e.clientY);
        }, {passive: true});

        /* ---------- the purr (a real one, made in the browser) ---------- */
        const purr = (() => {
            if (P.sound === false) return {
                on() {
                }, off() {
                }, prime() {
                }
            };
            let ctx, out, lvl = 0;
            const build = () => {
                const A = window.AudioContext || window.webkitAudioContext;
                if (!A) return false;
                ctx = new A();
                const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate),
                    d = buf.getChannelData(0);
                let b = 0;
                for (let i = 0; i < len; i++) {
                    b = (b + .04 * (Math.random() * 2 - 1)) / 1.04;
                    d[i] = b * 3.2;
                }   // soft brown noise
                const src = ctx.createBufferSource();
                src.buffer = buf;
                src.loop = true;
                const lp = ctx.createBiquadFilter();
                lp.type = "lowpass";
                lp.frequency.value = 340;
                const amp = ctx.createGain();
                amp.gain.value = .5;
                const rumble = ctx.createOscillator();
                rumble.frequency.value = 25;                 // a purr is ~25 little pulses a second
                const depth = ctx.createGain();
                depth.gain.value = .5;
                rumble.connect(depth).connect(amp.gain);
                const breath = ctx.createOscillator();
                breath.frequency.value = .45;                // in… and out…
                const bd = ctx.createGain();
                bd.gain.value = .18;
                breath.connect(bd).connect(amp.gain);
                out = ctx.createGain();
                out.gain.value = 0;
                src.connect(lp).connect(amp).connect(out).connect(ctx.destination);
                src.start();
                rumble.start();
                breath.start();
                return true;
            };
            return {
                on(soft) {
                    if (!ctx && !build()) return;
                    if (ctx.state === "suspended") ctx.resume().catch(() => {
                    });
                    const v = (soft ? .1 : .22) * (C.pet && C.pet.volume != null ? C.pet.volume : 1);
                    if (Math.abs(v - lvl) < .01) return;
                    lvl = v;
                    out.gain.cancelScheduledValues(ctx.currentTime);
                    out.gain.setTargetAtTime(v, ctx.currentTime, .25);
                },
                prime() {
                    if (!ctx) build();
                    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {
                    });
                },
                off() {
                    if (!ctx || !lvl) return;
                    lvl = 0;
                    out.gain.cancelScheduledValues(ctx.currentTime);
                    out.gain.setTargetAtTime(0, ctx.currentTime, .35);
                }
            };
        })();
        hit.addEventListener("pointerdown", () => purr.prime(), {passive: true});   // phones only allow sound that starts with a touch

        /* ---------- petting ---------- */
        let downAt = 0, downXY = null, heartT = 0, buzzT = 0;
        hit.addEventListener("pointerdown", e => {
            downAt = Date.now();
            downXY = [e.clientX, e.clientY];
            lastXY = [e.clientX, e.clientY];
        });
        hit.addEventListener("pointermove", e => {
            if (e.pointerType !== "mouse" && !e.buttons && e.pressure === 0) return;
            const xy = [e.clientX, e.clientY];
            if (lastXY) {
                const d = Math.hypot(xy[0] - lastXY[0], xy[1] - lastXY[1]);
                if (d < 60) strokeLen += d;
            }
            lastXY = xy;
            if (strokeLen < (e.pointerType === "mouse" ? 40 : 18)) return;     // just passing over doesn't count
            strokeLen = 0;
            lastPet = Date.now();
            affection = Math.min(1, affection + (isNight() ? .025 : .045));
            if (!petting) startPet();
            const r = svgEl.getBoundingClientRect();
            tilt.style.setProperty("--lean", `${(((xy[0] - r.left) / r.width - .41) * 18).toFixed(1)}deg`);   // leans into her hand
        });
        hit.addEventListener("pointerleave", () => {
            lastXY = null;
            strokeLen = 0;
        });

        function startPet() {
            petting = true;
            clearTimeout(idleT);
            if (isNight()) {                              // asleep at night: purrs in its sleep, one eye peeks
                purr.on(true);
                cls("purr", true);
                setEyes("peek");
                setTimeout(() => {
                    if (isNight()) setEyes("closed");
                }, 1400);
                talk(pick(L.night));
                return;
            }
            if (!awake) {
                awake = true;
                busy = false;
                cls("sleep", false);
            }
            lookAhead();
            setEyes("happy");
            cls("happy", true);
            cls("purr", true);
            purr.on();
            talk(pick(L.pet));
        }

        function endPet() {
            petting = false;
            cls("purr", false);
            cls("knead", false);
            cls("happy", false);
            tilt.style.setProperty("--lean", "0deg");
            purr.off();
            if (isNight()) {
                setEyes("closed");
                return;
            }
            setEyes("drowsy");                            // a contented slow blink before the eyes open again
            setTimeout(() => {
                if (!petting && awake) {
                    setEyes("open");
                    blink();
                }
            }, 700);
            said.more = said.love = false;
            idle();
        }

        // the heartbeat of petting: hearts, the buzz, cheeks, kneading, and when to stop
        setInterval(() => {
            const now = Date.now();
            if (petting) {
                if (now - lastPet > 500) return endPet();
                setBlush(.2 + affection * .8);
                if (now - heartT > (isNight() ? 900 : 420)) {
                    heartT = now;
                    hearts(affection > .7 ? 2 : 1);
                }
                if (navigator.vibrate && now - buzzT > 420) {
                    buzzT = now;
                    try {
                        navigator.vibrate(isNight() ? [8, 30, 8] : [10, 26, 10, 26, 10]);
                    } catch (e) {
                    }
                }
                if (!isNight()) {
                    cls("knead", affection > .45);
                    if (affection > .55 && !said.more) {
                        said.more = true;
                        talk(pick(L.more));
                    }
                    if (affection > .95 && !said.love) {
                        said.love = true;
                        talk(pick(L.love), 2800);
                        hearts(9, true);
                    }
                }
            } else if (affection > 0) {
                affection = Math.max(0, affection - .006);
                setBlush(affection * .7);
            }
        }, 100);

        /* ---------- a tap: a boop ---------- */
        function tap() {
            if (isNight()) {
                setEyes("peek");
                talk(pick(L.night));
                hearts(1);
                setTimeout(() => {
                    if (isNight() && !petting) setEyes("closed");
                }, 1200);
                return;
            }
            if (!awake) return wake(true);
            if (busy || petting) return;
            twitch();
            mouth();
            hearts(3);
            setEyes("happy");
            setTimeout(() => {
                if (!petting && awake) setEyes("open");
            }, 650);
            talk(pick(L.boop), 1600);
            if (navigator.vibrate) try {
                navigator.vibrate(12);
            } catch (e) {
            }
        }

        hit.addEventListener("pointerup", e => {
            if (!downXY || petting) return;
            if (Date.now() - downAt < 400 && Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) < 10) tap();
            downXY = null;
        });
        hit.addEventListener("click", e => {
            if (e.detail === 0) tap();
        });   // the keyboard (Enter / Space)

        /* ---------- it lives in the bottom-left corner once the book is open ---------- */
        // if the music player is in its way, it sits on top of the player instead
        // on a phone it also ducks away while it would be covering something she's reading or tapping:
        const READING = "#finalLetter, #jarSlip, .sky-notes > *, .envelopes > *, #list li, #reqForm";
        const place = () => {
            if (document.hidden) return;
            const deck = $("#deck");
            // how far up it has to sit when its left edge is at l, so it's never on top of the player
            const upAt = l => {
                if (!deck || deck.hidden || !deck.classList.contains("in")) return 0;
                const r = deck.getBoundingClientRect();
                return r.width && r.left < l + el.offsetWidth + 6 && r.top < innerHeight ? Math.max(0, innerHeight - r.top - 6) : 0;
            };
            let b = upAt(el.offsetLeft);
            // on a phone it never sits on the "together for" counter: it hops to the right side, or ducks away if there's no room there
            let x = 0, duck = false;
            if (innerWidth <= 640) {
                const w = el.offsetWidth, h = el.offsetHeight, left = el.offsetLeft, right = innerWidth - w - 28;
                const covers = l => [".odo", ".odo-next"].some(s => {
                    const up = upAt(l), top = innerHeight - up - 4 - h * .8, bottom = innerHeight - up;
                    const c = $(s);
                    if (!c || !c.textContent) return false;
                    const range = document.createRange();
                    range.selectNodeContents(c);                       // the words themselves, not the empty space beside them
                    const r = (s === ".odo" ? c : range).getBoundingClientRect();
                    return r.width > 0 && r.right > l + 6 && r.left < l + w - 6 && r.bottom > top && r.top < bottom;
                });
                if (covers(left)) {
                    if (covers(right)) duck = true; else x = right - left;
                }
                if (x) b = upAt(right);
                const top = innerHeight - b - 4 - h * .8, bottom = innerHeight - b;
                if ([...document.querySelectorAll(READING)].some(t => {
                    const r = t.getBoundingClientRect();
                    return r.width > 0 && r.right > left + x + 6 && r.left < left + x + w - 6 && r.bottom > top && r.top < bottom;
                })) duck = true;
            }
            el.style.setProperty("--pet-up", b + "px");
            el.style.setProperty("--pet-x", x + "px");
            cls("aside", x > 0);
            cls("ducked", duck);
        };
        el.addEventListener("transitionend", () => {
            lookRect = null;                              // it moved: measure again before its eyes follow her
        });
        addEventListener("resize", place);
        setInterval(place, 400);
        const arrive = () => {
            place();
            setTimeout(() => {
                el.classList.remove("away");
                visible = true;
            }, 900);
            setTimeout(() => wake(), 2600);
        };
        if (!html.classList.contains("locked")) arrive();
        else {
            const mo = new MutationObserver(() => {
                if (!html.classList.contains("locked")) {
                    mo.disconnect();
                    arrive();
                }
            });
            mo.observe(html, {attributes: true, attributeFilter: ["class"]});
        }

        /* ---------- it dozes off when she's quiet for a while, and wakes when she's back ---------- */
        const doze = (C.pet && C.pet.dozeAfter || 40) * 1000;
        const stir = () => {
            lastInput = Date.now();
            if (visible && !awake && !busy && !petting && !napping && !isNight() && !document.hidden) wake();
        };
        ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(ev => addEventListener(ev, stir, {passive: true}));
        setInterval(() => {
            if (awake && !petting && !busy && Date.now() - lastInput > doze) sleep();
        }, 1000);

        /* ---------- z's while it sleeps ---------- */
        setInterval(() => {
            if (reduceMotion || !visible || document.hidden || awake) return;
            const z = document.createElement("span");
            z.className = "hand pet-z";
            z.textContent = "z";
            z.style.cssText = `--zx:${(8 + Math.random() * 14).toFixed(0)}px;font-size:${(15 + Math.random() * 9).toFixed(0)}px`;
            z.addEventListener("animationend", () => z.remove());
            zz.appendChild(z);
        }, 1300);

        /* ---------- night: curled up in a ball ---------- */
        const syncNight = () => {
            const n = isNight();
            if (n === el.classList.contains("curl")) return;
            cls("curl", n);
            if (n) {
                awake = false;
                clearTimeout(idleT);
                lookAhead();
                cls("sleep", true);
                setEyes("closed");
            } else if (visible) setTimeout(() => wake(), 900);
        };
        syncNight();
        new MutationObserver(syncNight).observe(html, {attributes: true, attributeFilter: ["class"]});

        /* ---------- the party hat on special days ---------- */
        const syncHat = () => cls("hat", TEST.has("party") || !!document.querySelector(".odo.special"));
        setTimeout(syncHat, 1500);
        setInterval(syncHat, 30000);

        return {
            doze() {
                napping = true;
                if (!petting && awake && !isNight()) sleep();
            },
            startle() {
                napping = false;
                lastInput = Date.now();
                if (visible && !isNight() && !awake) wake(true);
            }
        };
    })();

    /* ======================================================================
       THE BOOK FALLS ASLEEP
       ====================================================================== */
    (function naps() {
        if (C.naps === false) return;
        const after = (TEST.has("nap") ? +TEST.get("nap") || 5 : C.napAfter || 60) * 1000;
        const lines = C.napLines || ["oh! you're back ♡", "i dozed off waiting for you ♡", "*yawn* hi again", "you're back!! ♡"];
        const veil = document.createElement("div");
        veil.className = "nap";
        veil.setAttribute("aria-hidden", "true");
        veil.innerHTML = `<div class="nap-zs"></div>`;
        document.body.appendChild(veil);
        const zs = veil.querySelector(".nap-zs");
        let last = Date.now(), asleep = false, zT = 0, yawnT = 0, n = 0;

        const busy = () => html.classList.contains("locked") || document.hidden
            || document.querySelector("dialog[open]")
            || ($("#lyrics") && !$("#lyrics").hidden)
            || document.querySelector(".pet.purr, .bloom-stage, #tv.on")
            || reading($("#finalLetter"));
        // she's reading the p.s. letter: half of it or more is on screen
        const reading = el => {
            if (!el) return false;
            const r = el.getBoundingClientRect();
            return r.height > 0 && (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) > Math.min(r.height, innerHeight) * .5;
        };

        function sleep() {
            asleep = true;
            veil.classList.add("on");
            const odo = $(".odo");
            const yawn = () => {                          // the counter's digits yawn, one after another
                if (!odo || reduceMotion) return;
                odo.querySelectorAll(".wheel").forEach((w, i) => w.style.setProperty("--yi", i));
                odo.classList.remove("yawn");
                void odo.offsetWidth;
                odo.classList.add("yawn");
            };
            setTimeout(yawn, 1800);
            yawnT = setInterval(yawn, 7000);
            const z = () => {
                if (reduceMotion) return;
                const s = document.createElement("span");
                s.className = "hand nap-z";
                s.textContent = "z";
                s.style.cssText = `left:${(46 + Math.random() * 10).toFixed(1)}%;--zx:${(20 + Math.random() * 40).toFixed(0)}px;font-size:${(34 + Math.random() * 30).toFixed(0)}px`;
                s.addEventListener("animationend", () => s.remove());
                zs.appendChild(s);
            };
            z();
            zT = setInterval(z, 1100);
            if (pet) pet.doze();
        }

        function wakeUp() {
            asleep = false;
            veil.classList.remove("on");
            clearInterval(zT);
            clearInterval(yawnT);
            const odo = $(".odo");
            if (odo) odo.classList.remove("yawn");
            const t = document.createElement("div");
            t.className = "nap-back";
            t.setAttribute("role", "status");
            t.innerHTML = `<span class="nap-tape" aria-hidden="true"></span><span class="hand">${esc(lines[n++ % lines.length])}</span>`;
            t.addEventListener("animationend", e => {
                if (e.animationName === "nap-back-out") t.remove();
            });
            document.body.appendChild(t);
            setTimeout(() => popHearts(t, 8, {x: 90, y: [20, 90], size: [12, 22]}), 250);
            if (pet) pet.startle();
        }

        const poke = () => {
            last = Date.now();
            if (asleep) wakeUp();
        };
        ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(ev => addEventListener(ev, poke, {passive: true}));
        document.addEventListener("visibilitychange", poke);
        setInterval(() => {
            if (!asleep && Date.now() - last > after) {
                if (busy()) last = Date.now(); else sleep();
            }
        }, 1000);
    })();
})();