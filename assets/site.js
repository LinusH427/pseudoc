// PseuDoc landing page – shared by the German and the English page.
const EN = document.documentElement.lang === "en";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- contact: every "licence" button opens one e-mail to the whole team
const CONTACTS = ["lh207850@fh-muenster.de","ls987351@fh-muenster.de","tr916941@fh-muenster.de","es147790@fh-muenster.de","jl693851@fh-muenster.de"];
const mailBody = EN
  ? "Hello,\n\nI would like a licence for PseuDoc.\n\nMy operating system: Windows / macOS\n\nBest regards\n"
  : "Hallo,\n\nich möchte eine Lizenz für PseuDoc.\n\nMein Betriebssystem: Windows / macOS\n\nViele Grüße\n";
document.querySelectorAll(".js-contact").forEach(a => {
  const subject = (EN ? "PseuDoc licence" : "PseuDoc Lizenz") + (a.dataset.plan ? " – " + a.dataset.plan : "");
  a.href = `mailto:${CONTACTS.join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
});

// ---- hero: the real name turns into a pseudonym (once; click replays)
const swap = document.getElementById("swap");
if (swap) {
  const from = swap.querySelector(".from"), to = swap.querySelector(".to");
  const fit = el => { swap.style.width = el.getBoundingClientRect().width + "px"; };
  fit(from);
  addEventListener("resize", () => fit(swap.classList.contains("done") ? to : from));
  const flip = () => { fit(to); swap.classList.add("done"); from.setAttribute("aria-hidden", "true"); to.removeAttribute("aria-hidden"); };
  if (reduce) flip(); else setTimeout(flip, 1400);
  swap.addEventListener("click", () => { swap.classList.remove("done"); fit(from); setTimeout(flip, 900); });
}

// ---- videos: a slot fills as soon as data-mp4 or data-youtube is set
// mp4: poster + play button, nothing plays or loads before the click; separate button for sound on/off.
const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="ln" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="ln" d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg>',
};
function mountVideo(slot, mp4, title) {
  slot.classList.add("filled");
  slot.innerHTML = `<video src="${mp4}" poster="${mp4.replace(/\.mp4$/, ".jpg")}" width="1920" height="1080" playsinline preload="none" loading="lazy" aria-label="${title}"></video>
    <button type="button" class="vplay" aria-label="${title} – ${EN ? "play" : "abspielen"}"><span>${ICON.play}</span></button>
    <button type="button" class="vsound"></button>`;
  const video = slot.querySelector("video"), play = slot.querySelector(".vplay"), sound = slot.querySelector(".vsound");
  const label = () => {
    const on = !video.muted && video.volume > 0;
    sound.innerHTML = (on ? ICON.on : ICON.off) + `<span>${EN ? (on ? "Sound on" : "Sound off") : (on ? "Ton an" : "Ton aus")}</span>`;
    sound.setAttribute("aria-label", `${title} – ${EN ? (on ? "turn sound off" : "turn sound on") : (on ? "Ton ausschalten" : "Ton einschalten")}`);
  };
  label();
  play.addEventListener("click", () => { video.controls = true; video.play().catch(() => {}); video.focus(); });
  sound.addEventListener("click", () => {
    const on = !video.muted && video.volume > 0;
    video.muted = on;
    if (!on && video.volume === 0) video.volume = 1;
  });
  video.addEventListener("volumechange", label);
  video.addEventListener("play", () => {
    play.hidden = true;
    video.controls = true;
    document.querySelectorAll(".vslot video").forEach(v => { if (v !== video) v.pause(); });
  });
  // back to the poster at the end
  video.addEventListener("ended", () => { video.controls = false; video.load(); play.hidden = false; });
}
document.querySelectorAll(".vslot").forEach(slot => {
  const mp4 = slot.dataset.mp4.trim(), yt = slot.dataset.youtube.trim(), title = slot.dataset.title;
  if (mp4) {
    mountVideo(slot, mp4, title);
  } else if (yt) {
    slot.classList.add("filled");
    slot.innerHTML = `<button type="button">${title} – ${EN ? "play (loads YouTube)" : "abspielen (lädt YouTube)"}</button>`;
    slot.querySelector("button").addEventListener("click", () => {
      slot.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&rel=0" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
  }
});

// ---- AI animation: document appears, goes through PseuDoc, comes out pseudonymised, goes to the AI tools
const stage = document.getElementById("stage");
if (stage) {
  const doc = stage.querySelector(".doc"), slot = stage.querySelector(".slot-doc"), box = stage.querySelector(".pbox");
  const chips = [...stage.querySelectorAll(".ais li")], list = stage.querySelector(".ais");
  const fields = [...doc.querySelectorAll("[data-a]")];
  fields.forEach(f => f.dataset.b = f.textContent);
  const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const go = (el, scale = 1, extra = [0, 0]) => {
    const [bx, by] = center(slot), [tx, ty] = center(el);
    doc.style.transform = `translate(${tx - bx + extra[0]}px, ${ty - by + extra[1]}px) scale(${scale})`;
  };
  const between = () => {
    const [ax, ay] = center(box), [cx, cy] = center(list), [bx, by] = center(slot);
    doc.style.transform = `translate(${(ax + cx) / 2 - bx}px, ${(ay + cy) / 2 - by}px) scale(.8)`;
  };
  const pseudo = on => fields.forEach(f => {
    f.textContent = on ? f.dataset.a : f.dataset.b;
    f.className = on ? "tok" : "real";
  });
  const chipsOn = on => chips.forEach(c => c.classList.toggle("on", on));

  if (reduce) {
    pseudo(true); chipsOn(true);
  } else {
    let timers = [], running = false;
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const cycle = () => {
      timers.forEach(clearTimeout); timers = [];
      doc.style.transition = "none"; doc.style.transform = "none"; doc.style.opacity = 0;
      pseudo(false); chipsOn(false); stage.classList.remove("scan");
      void doc.offsetWidth; doc.style.transition = "";
      at(150, () => { doc.style.opacity = 1; });
      at(1500, () => go(box, .5));
      at(2350, () => { stage.classList.add("scan"); pseudo(true); });
      at(3500, () => { stage.classList.remove("scan"); between(); });
      at(4900, () => { go(list, .35); doc.style.opacity = 0; chips.forEach((c, i) => at(i * 160 + 450, () => c.classList.add("on"))); });
      at(8200, () => { if (running) cycle(); });
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; cycle(); }
      else if (!e.isIntersecting && running) { running = false; }
    }, { threshold: .35 }).observe(stage);
  }
}
