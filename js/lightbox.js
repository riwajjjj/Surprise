/* lightbox.js: tap any photo to see it big */

(() => {
    /* ---------- lightbox ---------- */
    const lb = $("#lightbox");
    const open = ph => {
        $("#lbImg").src = ph.querySelector("img").src;
        $("#lbStamp").textContent = ph.dataset.stamp || "";
        $("#lbCap").textContent = ph.dataset.cap || "";
        lb.showModal();
    }
    // one tap opens it big; two quick taps "like" it instead (see sweet.js)
    let waiting = null, waitT = 0;
    document.addEventListener("click", e => {
        const ph = e.target.closest(".ph");
        if (!ph || ph.closest("#lightbox")) return;
        if (typeof hurryDevelop === "function" && hurryDevelop(ph)) return;   // still developing: a tap shakes it along instead
        const opens = !ph.closest(".booth");
        if (typeof loveTap !== "function") {
            if (opens) open(ph);
            return;
        }
        if (waiting === ph) {
            clearTimeout(waitT);
            waiting = null;
            loveTap(ph);
            return;
        }
        clearTimeout(waitT);
        waiting = ph;
        waitT = setTimeout(() => {
            waiting = null;
            if (opens) open(ph);
        }, 260);
    });
    // the keyboard: Enter or Space on a photo opens it big
    document.addEventListener("keydown", e => {
        if ((e.key !== "Enter" && e.key !== " ") || e.repeat || !e.target.matches(".polaroid, .print, .ph[role=button]")) return;
        const ph = e.target.matches(".ph") ? e.target : e.target.querySelector(".ph");
        if (!ph) return;
        e.preventDefault();
        open(ph);
    });
    $("#lbClose").onclick = () => lb.close();
    lb.addEventListener("click", e => {
        if (e.target === lb) lb.close();
    });
})();