/* hearts.js: little hearts hidden around the book. Each one she finds fills the counter in the corner,
   and when she's found them all a secret letter unlocks (write it in config.js → hiddenHearts.letter).
   Found hearts are remembered on her phone. Testing: ?hearts=show highlights them, ?hearts=reset starts over. */

(() => {
    const H = C.hiddenHearts;
    if (!H || H.on === false) return;

    /* where they hide: [id, the element they hide in, where in it] */
    const SPOTS = [
        ["hero", ".hero", "right:13%;bottom:7%"],
        ["scrapbook", "#scrapbook", "left:11%;bottom:5%"],
        ["sky", "#sky", "right:6%;top:30%"],
        ["roll", "#roll", "left:47%;bottom:3%"],
        ["reasons", "#reasons", "right:4%;top:24%"],
        ["garden", "#garden", "left:6%;bottom:9%"],
        ["letters", "#letters", "right:28%;bottom:4%"]
    ];
    // a section that's switched off (e.g. showLetters: false) can't hold a heart, so it doesn't count toward the total
    for (let i = SPOTS.length - 1; i >= 0; i--) {
        const h = $(SPOTS[i][1]);
        if (h && h.hidden) SPOTS.splice(i, 1);
    }
    const KEY = "hiddenHearts", total = SPOTS.length;
    if (TEST.get("hearts") === "reset") try {
        localStorage.removeItem(KEY);
    } catch (e) {
    }
    let found = [];
    try {
        found = JSON.parse(localStorage.getItem(KEY) || "[]").filter(id => SPOTS.some(s => s[0] === id));
    } catch (e) {
    }
    const save = () => {
        try {
            localStorage.setItem(KEY, JSON.stringify(found));
        } catch (e) {
        }
    };
    const heartPath = `<path d="M12 21C7 17 2 13.5 2 8.6 2 5.5 4.4 3.2 7.3 3.2c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 2.9 0 5.3 2.3 5.3 5.4 0 4.9-5 8.4-10 12.4z"/>`;

    /* ---------- the hearts ---------- */
    SPOTS.forEach(([id, sel, pos], i) => {
        if (found.includes(id)) return;
        const host = $(sel);
        if (!host) return;
        host.classList.add("hh-host");
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hh";
        b.dataset.id = id;
        b.setAttribute("aria-label", "a hidden heart");
        b.style.cssText = `${pos};--hr:${(i % 2 ? 1 : -1) * (8 + i * 3)}deg;--hd:${(i * 1.7).toFixed(1)}s`;
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${heartPath}</svg>`;
        b.addEventListener("click", e => {
            e.stopPropagation();
            find(b);
        });
        host.appendChild(b);
    });
    if (TEST.get("hearts") === "show") document.documentElement.classList.add("hh-show");

    /* ---------- the counter in the corner ---------- */
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "hh-count";
    pill.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${heartPath}</svg><span class="hh-num"></span><span class="hh-msg hand"></span>`;
    document.body.appendChild(pill);
    const num = pill.querySelector(".hh-num"), msg = pill.querySelector(".hh-msg");
    let msgT;
    const say = (text, ms = 4200) => {
        msg.textContent = text;
        pill.classList.add("talk");
        clearTimeout(msgT);
        msgT = setTimeout(() => pill.classList.remove("talk"), ms);
    };
    const update = () => {
        const done = found.length >= total;
        num.textContent = done ? "secret letter" : `${found.length} of ${total}`;
        pill.classList.toggle("done", done);
        pill.hidden = found.length === 0;
        pill.setAttribute("aria-label", done ? "Read the secret letter" : `${found.length} of ${total} hidden hearts found`);
    };
    update();
    pill.addEventListener("click", () => {
        if (found.length >= total) openLetter();
        else say(total - found.length === 1 ? "just one more hiding somewhere…" : `${total - found.length} more hiding in the book…`);
    });

    function find(b) {
        const id = b.dataset.id;
        if (found.includes(id)) return;
        found.push(id);
        save();
        b.classList.add("found");
        if (typeof popHearts === "function") popHearts(b, 9, {x: 60, y: [30, 110], size: [10, 20]});
        if (navigator.vibrate) try {
            navigator.vibrate(18);
        } catch (e) {
        }
        setTimeout(() => b.remove(), 1400);
        update();
        pill.classList.remove("bump");
        void pill.offsetWidth;
        pill.classList.add("bump");
        const left = total - found.length;
        if (left === 0) {
            say("you found them all ♡ tap me", 6000);
            setTimeout(openLetter, 1300);
        } else if (found.length === 1) say(`you found a hidden heart! ${left} more to find`, 5200);
        else if (left === 1) say("just one more…");
        else say(["ooh, another one", "good eye ♡", "you're good at this", "getting warmer", "keep going…"][found.length % 5]);
    }

    /* ---------- the secret letter ---------- */
    let dlg = null;

    function openLetter() {
        if (!dlg) {
            dlg = document.createElement("dialog");
            dlg.className = "hh-letter";
            dlg.setAttribute("aria-label", "the secret letter");
            dlg.innerHTML = `
<div class="hh-env">
  <div class="hh-paper">
    <p class="hh-k type">for finding all ${total} ♡</p>
    <h3 class="hand hh-t"></h3>
    <div class="hand hh-b"></div>
    <p class="hand hh-sign"></p>
  </div>
  <div class="hh-pocket" aria-hidden="true"></div>
  <div class="hh-flap" aria-hidden="true"></div>
  <button class="hh-seal" type="button" aria-label="Open the letter"><svg viewBox="0 0 24 24" aria-hidden="true">${heartPath}</svg></button>
</div>
<button class="hh-close type" type="button" aria-label="Close">×</button>`;
            dlg.querySelector(".hh-t").textContent = H.title || "you found them all";
            const body = dlg.querySelector(".hh-b");
            String(H.letter || "").split(/\n\s*\n|\n/).filter(Boolean).forEach(t => {
                const p = document.createElement("p");
                p.textContent = t;
                body.appendChild(p);
            });
            dlg.querySelector(".hh-sign").textContent = `— ${C.from || "me"} ♡`;
            dlg.querySelector(".hh-seal").addEventListener("click", () => {
                dlg.classList.add("open");
                if (typeof popHearts === "function") popHearts(dlg.querySelector(".hh-env"), 14, {
                    x: 140,
                    y: [60, 200],
                    size: [12, 24]
                });
            });
            dlg.querySelector(".hh-close").addEventListener("click", () => dlg.close());
            dlg.addEventListener("click", e => {
                if (e.target === dlg) dlg.close();
            });
            document.body.appendChild(dlg);
        }
        dlg.classList.remove("open");
        if (!dlg.open) dlg.showModal();
    }
})();