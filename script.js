const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

/* Light and dark */
const toggle = $(".toggle");
const setTheme = t => { document.documentElement.dataset.theme = t; toggle.setAttribute("aria-checked", t === "dark"); };
setTheme(store.get("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
toggle.onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; setTheme(t); store.set("theme", t); };

/* Contact menu */
const menu = $(".menu"), menuBtn = $("button", menu);
const openMenu = on => { menu.classList.toggle("open", on); menuBtn.setAttribute("aria-expanded", on); };
menuBtn.onclick = () => openMenu(!menu.classList.contains("open"));
document.addEventListener("pointerdown", e => { if (!menu.contains(e.target)) openMenu(false); });
menu.addEventListener("keydown", e => { if (e.key === "Escape") { openMenu(false); menuBtn.focus(); } });
menu.addEventListener("focusout", e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) openMenu(false); });
$("#copy").onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("otelmahdy@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "otelmahdy@gmail.com"; }
  setTimeout(() => { b.textContent = "Copy email address"; }, 2000);
};

/* The O in the name is a steering wheel: it follows the pointer, and you can grab and spin it */
if (!calm) {
  const hero = $(".hero"), wheel = $(".wheel"), turn = $(".wheel g");
  let angle = 0, target = 0, speed = 0, grip = null, raf = 0;
  const at = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  const tick = () => {
    if (grip === null) { speed = (speed + (target - angle) * .045) * .86; angle += speed; }
    turn.setAttribute("transform", `rotate(${angle.toFixed(2)} 50 50)`);
    raf = grip !== null || Math.abs(speed) > .02 || Math.abs(target - angle) > .05 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  hero.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && grip === null) { target = (e.clientX / innerWidth - .5) * 150; wake(); } });
  hero.addEventListener("pointerleave", () => { target = 0; wake(); });
  wheel.addEventListener("pointerdown", e => { grip = at(e); wheel.setPointerCapture(e.pointerId); wake(); });
  wheel.addEventListener("pointermove", e => { if (grip === null) return; let d = at(e) - grip; d -= Math.round(d / 360) * 360; angle += d; speed = d; grip = at(e); });
  const drop = () => { if (grip !== null) { grip = null; target = 0; wake(); } };
  wheel.addEventListener("pointerup", drop); wheel.addEventListener("pointercancel", drop);
}

/* Resume button */
const save = $(".save"), magnet = $(".magnet");
if (!calm) {
  magnet.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = magnet.getBoundingClientRect(); save.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`; });
  magnet.addEventListener("pointerleave", () => { save.style.transform = ""; });
}
save.addEventListener("click", async e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (save.dataset.busy) return;
  save.dataset.busy = "1";
  const label = $("span", save), show = p => { save.style.setProperty("--p", p); label.textContent = `Downloading ${Math.round(p * 100)}%`; };
  try {
    const res = await fetch(save.href);
    if (!res.ok) throw new Error(res.status);
    const total = +res.headers.get("content-length") || 0, reader = res.body.getReader(), parts = [];
    let got = 0, shown = 0, ended = false;
    const paint = new Promise(done => { const step = () => { const real = ended ? 1 : total ? Math.min(got / total, 1) : 0; shown = Math.min(real, shown + (calm ? 1 : .022)); show(shown); shown >= 1 ? done() : requestAnimationFrame(step); }; step(); });
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; }
    ended = true; await paint;
    const url = URL.createObjectURL(new Blob(parts, { type: "application/pdf" })), a = document.createElement("a");
    a.href = url; a.download = "Omar_Tarek_Resume.pdf"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    save.classList.add("done"); label.textContent = "Resume saved";
    setTimeout(() => { save.classList.remove("done"); save.style.setProperty("--p", 0); label.textContent = "Download resume"; delete save.dataset.busy; }, 2600);
  } catch { location.href = save.href; }
});

/* Wiring diagram. Each piece of work: name, place, wire colour, tools used. Edit here to change it.
   Vehicle-to-grid is orange because that is the colour of high-voltage cable in electric cars. */
const work = [
  ["Production system", "BMW Group", "#e8a800", ["Kotlin", "Java", "Design patterns"]],
  ["Internal language", "BMW Group", "#d8352a", ["Java", "Xtext", "EMF"]],
  ["CI/CD pipelines", "BMW Group", "#2563eb", ["Bazel", "Ansible", "Zuul CI", "AWS S3", "Python"]],
  ["Appointment automation", "Freelance", "#e0468f", ["Python", "Flask"]],
  ["Robot arm", "Project", "#7c4dff", ["Python", "ROS"]],
  ["Test report parser", "Valeo Egypt", "#96623d", ["XML"]],
  ["Airline reservations", "Project", "#1f9d55", ["Design patterns", "C++"]],
  ["Production line", "Project", "var(--black-wire)", ["C++", "Qt"]],
  ["Vehicle-to-grid stack", "Graduation project", "#ff6a13", ["C", "AUTOSAR", "ISO 15118"]],
  ["Vehicle controllers", "Projects", "#0a9aa8", ["C", "FreeRTOS", "CAN"]]
];
const toolNames = ["Kotlin", "Java", "Xtext", "EMF", "Bazel", "Ansible", "Zuul CI", "AWS S3", "Python", "Flask", "ROS", "XML", "Design patterns", "C++", "Qt", "AUTOSAR", "ISO 15118", "C", "FreeRTOS", "CAN"];
const board = $("#board"), svg = $("svg", board), status = $("#status"), hint = status.textContent, wires = [];
let picked = null;
const el = (tag, cls) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); if (cls) e.setAttribute("class", cls); return e; };
function pin(list, label, sub) {
  const li = document.createElement("li"), b = document.createElement("button");
  b.className = "pin"; b.type = "button"; b.textContent = label; b.setAttribute("aria-pressed", "false");
  if (sub) { const s = document.createElement("small"); s.textContent = sub; b.append(s); }
  b.onclick = () => { picked = picked === b ? null : b; trace(picked); };
  b.onpointerenter = e => { if (!picked && e.pointerType === "mouse") trace(b); };
  b.onpointerleave = () => { if (!picked) trace(null); };
  li.append(b); $(list, board).append(li);
  return b;
}
const toolPins = new Map(toolNames.map(t => [t, pin(".tools", t)]));
for (const [name, place, colour, uses] of work) {
  const job = pin(".jobs", name, place);
  for (const t of uses) {
    const g = el("g"), casing = el("path", "case"), core = el("path", "core");
    core.style.stroke = colour; g.append(casing, core); svg.append(g);
    wires.push({ g, tool: toolPins.get(t), job, t, name, row: toolNames.indexOf(t), col: work.findIndex(w => w[0] === name) });
  }
}
function route() {
  const o = board.getBoundingClientRect(), step = parseFloat(getComputedStyle(board).getPropertyValue("--w")) + 2;
  const slot = (w, side, by) => { const m = wires.filter(x => x[side] === w[side]).sort((a, b) => a[by] - b[by]); return (m.indexOf(w) - (m.length - 1) / 2) * step; };
  for (const w of wires) {
    const a = w.tool.getBoundingClientRect(), b = w.job.getBoundingClientRect();
    const x1 = a.right - o.left, x2 = b.left - o.left, m = (x2 - x1) / 2;
    const y1 = a.top + a.height / 2 - o.top + slot(w, "tool", "col"), y2 = b.top + b.height / 2 - o.top + slot(w, "job", "row");
    for (const p of w.g.children) p.setAttribute("d", `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`);
  }
}
function trace(b) {
  const live = wires.filter(w => w.tool === b || w.job === b), on = new Set(live.flatMap(w => [w.tool, w.job]));
  $$(".pin", board).forEach(p => { p.classList.toggle("off", !!b && !on.has(p)); p.setAttribute("aria-pressed", p === picked); });
  wires.forEach(w => w.g.classList.toggle("off", !!b && !live.includes(w)));
  status.textContent = !b ? hint : live[0].tool === b ? `${live[0].t}: ${live.map(w => w.name).join(", ")}.` : `${live[0].name}: ${live.map(w => w.t).join(", ")}.`;
}
new ResizeObserver(route).observe(board);
document.fonts.ready.then(route);

/* Hold to run, like the safety control on a real machine */
const hold = $(".hold"), clip = $(".frame video"), holdText = $(".hold span");
let holding = false;
const run = on => {
  if (on === holding) return;
  holding = on; hold.classList.toggle("on", on);
  if (on) { if (clip.ended) clip.currentTime = 0; clip.play().catch(() => {}); holdText.textContent = "Running"; meter(); }
  else { clip.pause(); holdText.textContent = clip.ended ? "Run it again" : clip.currentTime ? "Hold to continue" : "Hold to run"; }
};
const meter = () => { hold.style.setProperty("--p", clip.duration ? clip.currentTime / clip.duration : 0); if (holding) requestAnimationFrame(meter); };
clip.onended = () => run(false);
hold.addEventListener("pointerdown", e => { if (e.button) return; hold.setPointerCapture(e.pointerId); run(true); });
for (const t of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) hold.addEventListener(t, () => run(false));
hold.addEventListener("contextmenu", e => e.preventDefault());
hold.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) run(true); } });
hold.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") run(false); });

/* Skeleton hands over to the picture once it has decoded */
$$(".pic").forEach(p => { const img = $("img", p); img.decode().catch(() => {}).then(() => p.classList.add("ready")); });

/* Strip of renders: drag it, and it leans with your speed */
const strip = $(".strip");
{
  let last = strip.scrollLeft, v = 0, raf = 0, from = null, throwBy = 0;
  const tick = () => {
    if (from === null && Math.abs(throwBy) > .4) { strip.scrollLeft += throwBy; throwBy *= .94; }
    v += (Math.max(-16, Math.min(16, (strip.scrollLeft - last) * .55)) - v) * .18; last = strip.scrollLeft;
    strip.style.setProperty("--v", calm ? 0 : v.toFixed(2));
    raf = from !== null || Math.abs(v) > .05 || Math.abs(throwBy) > .4 ? requestAnimationFrame(tick) : 0;
    if (!raf) strip.style.setProperty("--v", 0);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  strip.addEventListener("scroll", wake, { passive: true });
  strip.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button) return; from = e.clientX; throwBy = 0; strip.setPointerCapture(e.pointerId); strip.classList.add("drag"); wake(); });
  strip.addEventListener("pointermove", e => { if (from === null) return; throwBy = from - e.clientX; strip.scrollLeft += throwBy; from = e.clientX; });
  for (const t of ["pointerup", "pointercancel"]) strip.addEventListener(t, () => { from = null; strip.classList.remove("drag"); });
}

/* Project filter and search */
const pills = $(".pills"), search = $(".search"), field = $("input", search), rows = $$(".list details");
let kind = "all";
const glide = () => { const b = $("[aria-pressed=true]", pills); pills.style.setProperty("--gw", b.offsetWidth + "px"); pills.style.setProperty("--gx", b.offsetLeft + "px"); };
const sift = () => {
  const q = field.value.trim().toLowerCase(); let n = 0;
  rows.forEach(r => { const ok = (kind === "all" || r.dataset.kind.split(" ").includes(kind)) && r.textContent.toLowerCase().includes(q); r.hidden = !ok; if (ok) n++; });
  $("#none").hidden = n > 0; $("#count").textContent = `${n} projects shown`;
};
$$("button", pills).forEach(b => { b.onclick = () => { $$("button", pills).forEach(x => x.setAttribute("aria-pressed", x === b)); kind = b.dataset.kind; glide(); sift(); b.scrollIntoView({ block: "nearest", inline: "nearest" }); }; });
new ResizeObserver(glide).observe(pills); document.fonts.ready.then(glide);
const openSearch = on => { search.classList.toggle("open", on); $("button", search).setAttribute("aria-expanded", on); };
$("button", search).onclick = () => { if (search.classList.contains("open") && !field.value) openSearch(false); else { openSearch(true); field.focus(); } };
field.oninput = sift;
field.onkeydown = e => { if (e.key === "Escape") { field.value = ""; sift(); openSearch(false); $("button", search).focus(); } };
search.addEventListener("focusout", e => { if (!field.value && !search.contains(e.relatedTarget)) openSearch(false); });

/* Liquid heart. Kept on the visitor's own device only. */
const like = $(".like"), likeText = $(".like span");
const setLike = on => { like.setAttribute("aria-pressed", on); likeText.textContent = on ? "Thank you!" : "Enjoyed the drive?"; };
setLike(store.get("liked") === "1");
like.onclick = () => { const on = like.getAttribute("aria-pressed") !== "true"; setLike(on); store.set("liked", on ? "1" : "0"); like.classList.add("moving"); clearTimeout(like.t); like.t = setTimeout(() => like.classList.remove("moving"), 2600); };
