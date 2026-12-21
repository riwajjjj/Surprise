/* someday.js: the someday notebook: tick things off together */

(() => {
    /* ---------- someday list ---------- */
    const done = savedByText("somedayDone", "someday", C.someday);   // { "a lego date": 1, … }
    const list = $("#list");
    list.innerHTML = C.someday.map((t, i) => `<li class="${done[t] ? "done" : ""}" data-i="${i}" role="checkbox" aria-checked="${!!done[t]}" tabindex="0"><span class="box"></span><span class="t">${esc(t)}</span></li>`).join("");
    list.querySelectorAll("li").forEach(li => {
        const t = C.someday[li.dataset.i];
        const flip = () => {
            if (done[t]) delete done[t]; else done[t] = 1;
            li.classList.toggle("done", !!done[t]);
            li.setAttribute("aria-checked", !!done[t]);
            try {
                localStorage.setItem("somedayDone", JSON.stringify(done));
            } catch (e) {
            }
        };
        li.addEventListener("click", flip);
        li.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                flip();
            }
        });
    });

    /* ---------- paper-clipped polaroid on the notebook ---------- */
    if (C.somedayPhoto) $("#clipPol").innerHTML = `<span class="paperclip"></span><button class="polaroid" style="--r:7deg;--ar:1/1">${photo(C.somedayPhoto.src, "1/1", C.somedayPhoto.stamp || "", C.somedayPhoto.caption, "somedayPhoto")}<span class="cap">${esc(C.somedayPhoto.caption)}</span></button>`;
    else $("#clipPol").hidden = true;
})();