const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;

/* ---- Wiring diagram data: name, place, wire colour, tools used, specialisations it belongs to ---- */
const work = [
  ["Production system", "BMW Group", "#1d4e89", ["Kotlin", "Java", "Design patterns"], "software"],
  ["Internal language", "BMW Group", "#2a9d8f", ["Java", "Xtext", "EMF"], "software"],
  ["CI/CD pipelines", "BMW Group", "#c08a1e", ["Bazel", "Ansible", "Zuul CI", "AWS S3", "Python"], "software"],
  ["Appointment automation", "Freelance", "#9b3d5a", ["Python", "Flask"], "software"],
  ["Test report parser", "Valeo Egypt", "#6b7280", ["XML"], "software"],
  ["Airline reservations", "Project", "#5a4e9c", ["Design patterns", "C++"], "software"],
  ["Production line app", "Project", "#b5532f", ["C++", "Qt"], "software"],
  ["Motor test bench", "Valeo Egypt", "#6b7280", ["CAPL", "CANoe"], "embedded"],
  ["Vehicle-to-grid stack", "Graduation project", "#c2571a", ["AUTOSAR", "ISO 15118", "TCP/IP", "STM32", "C"], "embedded"],
  ["Motor monitor", "Project", "#1d4e89", ["C", "CAN", "Tiva C"], "embedded"],
  ["Power window", "Project", "#0b7a5b", ["C", "Tiva C", "FreeRTOS"], "embedded"],
  ["Door lock", "Project", "#5a4e9c", ["C", "UART", "ATmega"], "embedded"],
  ["Prosthetic hand", "Project", "#9b3d5a", ["C++", "Arduino"], "embedded"],
  ["Production line", "Project", "#8f2d3a", ["Inventor", "MATLAB", "Simscape"], "mechanical"],
  ["Prosthetic hand", "Project", "#1d4e89", ["Inventor", "Arduino"], "mechanical"],
  ["Feeding robot", "Project", "#c08a1e", ["Inventor", "Raspberry Pi", "Qt"], "mechanical"],
  ["Robot arm", "Project", "#2a7f78", ["ROS", "Gazebo", "Python"], "mechanical"],
  ["Automated factory", "Project", "#5a4e9c", ["TIA Portal", "Factory I/O"], "mechanical"],
  ["Braking simulation", "Project", "#6b7280", ["MATLAB"], "mechanical"]
];
const order = {
  software: ["Kotlin", "Java", "Xtext", "EMF", "Bazel", "Ansible", "Zuul CI", "AWS S3", "Python", "Flask", "XML", "Design patterns", "C++", "Qt"],
  embedded: ["CAPL", "CANoe", "AUTOSAR", "ISO 15118", "TCP/IP", "STM32", "C", "CAN", "Tiva C", "FreeRTOS", "UART", "ATmega", "C++", "Arduino"],
  mechanical: ["Simscape", "MATLAB", "Inventor", "Arduino", "Raspberry Pi", "Qt", "ROS", "Gazebo", "Python", "TIA Portal", "Factory I/O"]
};
const board = $("#board"), svg = $("svg", board), status = $("#status"), hint = status.textContent;
let wires = [], picked = null;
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
function wire(mode) {
  svg.replaceChildren(); $(".tools", board).replaceChildren(); $(".jobs", board).replaceChildren(); wires = []; picked = null;
  const pins = new Map(order[mode].map(t => [t, pin(".tools", t)]));
  work.filter(w => w[4] === mode).forEach(([name, place, colour, uses], col) => {
    const job = pin(".jobs", name, place);
    for (const t of uses) {
      const g = el("g"), casing = el("path", "case"), core = el("path", "core");
      core.setAttribute("stroke", colour); g.append(casing, core); svg.append(g);
      wires.push({ g, tool: pins.get(t), job, t, name, row: order[mode].indexOf(t), col });
    }
  });
  status.textContent = hint; route();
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

/* ---- Specialisation selector: changes colours, text, diagram and projects ---- */
const modes = { software: "Software Engineer", embedded: "Embedded Systems", mechanical: "Mechanical Design" };
const resumes = { software: "Omar_Tarek_Resume.pdf", embedded: "Omar_Tarek_Resume_Embedded.pdf", mechanical: "Omar_Tarek_Resume_Mechanical.pdf" };
const pills = $(".pills"), search = $(".search"), field = $("input", search), rows = $$(".list details");
let mode;
const glide = () => { const b = $("[aria-pressed=true]", pills); if (b) { pills.style.setProperty("--gw", b.offsetWidth + "px"); pills.style.setProperty("--gx", b.offsetLeft + "px"); } };
const sift = () => {
  const q = field.value.trim().toLowerCase(); let n = 0;
  rows.forEach(r => { const ok = q ? r.textContent.toLowerCase().includes(q) : r.dataset.kind.split(" ").includes(mode); r.hidden = !ok; if (!ok) r.open = false; else n++; });
  $("#none").hidden = n > 0;
  $("#count").textContent = q ? `${n} of all ${rows.length} projects match` : "";
};
function setMode(next, chosen) {
  mode = next; root.dataset.mode = mode;
  document.title = `Omar Tarek, ${modes[mode]}`;
  $("link[rel=icon]").href = `favicon-${mode}.svg`;
  $$("button", pills).forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
  $$("[data-resume]").forEach(a => { a.href = resumes[mode]; });
  $$("[data-for]").forEach(e => e.toggleAttribute("hidden", !e.dataset.for.split(" ").includes(mode)));
  field.value = ""; openSearch(false); sift(); glide(); wire(mode);
  if (chosen) {
    document.body.classList.add("swap");
    const url = new URL(location.href); url.searchParams.set("focus", mode); url.hash = "";
    history.replaceState(null, "", url);
    if (scrollY > 120) scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  }
}
const openSearch = on => { search.classList.toggle("open", on); $("button", search).setAttribute("aria-expanded", on); };
$("button", search).onclick = () => { if (search.classList.contains("open") && !field.value) openSearch(false); else { openSearch(true); field.focus(); } };
field.oninput = sift;
field.onkeydown = e => { if (e.key === "Escape") { field.value = ""; sift(); openSearch(false); $("button", search).focus(); } };
search.addEventListener("focusout", e => { if (!field.value && !search.contains(e.relatedTarget)) openSearch(false); });
$$("button", pills).forEach(b => { b.onclick = () => { if (b.dataset.mode !== mode) setMode(b.dataset.mode, true); }; });
setMode(modes[root.dataset.mode] ? root.dataset.mode : "software");
new ResizeObserver(glide).observe(pills); new ResizeObserver(route).observe(board);
document.fonts.ready.then(() => { glide(); route(); });

/* ---- A real CAN bus frame, worked out bit by bit, carrying the letters OMAR ---- */
{
  const bits = (n, len) => [...n.toString(2).padStart(len, "0")].map(Number), word = "OMAR";
  const raw = [0, ...bits(0x101, 11), 0, 0, 0, ...bits(word.length, 4), ...[...word].flatMap(c => bits(c.charCodeAt(0), 8))];
  let crc = 0; for (const b of raw) { const x = b ^ (crc >> 14); crc = (crc << 1) & 0x7fff; if (x) crc ^= 0x4599; }
  const body = [...raw, ...bits(crc, 15)], out = [], starts = [];
  let run = 0, last = -1;
  body.forEach((b, i) => { if (i >= 19 && i <= 51 && (i - 19) % 8 === 0) starts.push(out.length); out.push(b); run = b === last ? run + 1 : 1; last = b; if (run === 5) { last = 1 - b; out.push(last); run = 1; } });
  out.push(1, 0, 1, 1, 1, 1, 1, 1, 1, 1);
  const x0 = 24, step = 512 / out.length, hi = $(".hi"), lo = $(".lo");
  const line = (rec, dom) => { let d = `M${x0} ${rec}`; out.forEach((b, i) => { d += `V${b ? rec : dom}H${(x0 + (i + 1) * step).toFixed(1)}`; }); return d; };
  hi.setAttribute("d", line(200, 130)); lo.setAttribute("d", line(230, 300));
  const g = $("#letters");
  [...word].forEach((c, i) => {
    const a = x0 + starts[i] * step, b = x0 + starts[i + 1] * step, r = el("rect", "band"), t = el("text");
    r.setAttribute("x", a + 1.5); r.setAttribute("width", b - a - 3); r.setAttribute("y", 104); r.setAttribute("height", 252); r.setAttribute("rx", 4);
    t.setAttribute("x", (a + b) / 2); t.setAttribute("y", 344); t.setAttribute("text-anchor", "middle"); t.textContent = c; g.append(r, t);
  });
}

/* ---- Contact menu at the top, and the message button at the bottom right ---- */
$$(".menu").forEach(menu => {
  const btn = $("button", menu), open = on => { menu.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); };
  btn.onclick = () => open(!menu.classList.contains("open"));
  document.addEventListener("pointerdown", e => { if (!menu.contains(e.target)) open(false); });
  menu.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
  menu.addEventListener("focusout", e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) open(false); });
});
$("#copy").onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("otelmahdy@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "otelmahdy@gmail.com"; }
  setTimeout(() => { b.textContent = "Copy email address"; }, 2000);
};

/* ---- Resume button: drawn to the pointer, and becomes its own progress bar ---- */
const save = $(".save"), magnet = $(".magnet");
if (!calm) {
  magnet.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = magnet.getBoundingClientRect(); save.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; });
  magnet.addEventListener("pointerleave", () => { save.style.transform = ""; });
}
save.addEventListener("click", async e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (save.dataset.busy) return;
  save.dataset.busy = "1";
  const label = $("span", save), show = p => { save.style.setProperty("--p", p); label.textContent = `Downloading ${Math.round(p * 100)}%`; };
  try {
    const file = save.href, res = await fetch(file);
    if (!res.ok) throw new Error(res.status);
    const total = +res.headers.get("content-length") || 0, reader = res.body.getReader(), parts = [];
    let got = 0, shown = 0, ended = false;
    const paint = new Promise(done => { const step = () => { const real = ended ? 1 : total ? Math.min(got / total, 1) : 0; shown = Math.min(real, shown + (calm ? 1 : .025)); show(shown); shown >= 1 ? done() : requestAnimationFrame(step); }; step(); });
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; }
    ended = true; await paint;
    const url = URL.createObjectURL(new Blob(parts, { type: "application/pdf" })), a = document.createElement("a");
    a.href = url; a.download = file.split("/").pop(); a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    label.textContent = "Resume saved";
    setTimeout(() => { save.style.setProperty("--p", 0); label.textContent = "Download resume"; delete save.dataset.busy; }, 2600);
  } catch { location.href = save.href; }
});

/* ---- Hold to run, like the safety control on a real machine ---- */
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

/* ---- Skeleton hands over to the picture once it has loaded ---- */
$$(".pic").forEach(p => { const img = $("img", p), ok = () => p.classList.add("ready"); if (img.complete && img.naturalWidth) ok(); else img.addEventListener("load", ok); });

/* ---- Picture strip: drag it, and it leans with your speed ---- */
{
  const strip = $(".strip");
  let last = 0, v = 0, raf = 0, from = null, throwBy = 0;
  const tick = () => {
    if (from === null && Math.abs(throwBy) > .4) { strip.scrollLeft += throwBy; throwBy *= .94; }
    v += (Math.max(-12, Math.min(12, (strip.scrollLeft - last) * .45)) - v) * .18; last = strip.scrollLeft;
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

/* ---- Liquid heart, remembered on the visitor's own device only ---- */
const like = $(".like"), likeText = $(".like span");
const setLike = on => { like.setAttribute("aria-pressed", on); likeText.textContent = on ? "Thank you!" : "Like this site?"; };
try { setLike(localStorage.getItem("liked") === "1"); } catch { setLike(false); }
like.onclick = () => { const on = like.getAttribute("aria-pressed") !== "true"; setLike(on); try { localStorage.setItem("liked", on ? "1" : "0"); } catch {} like.classList.add("moving"); clearTimeout(like.t); like.t = setTimeout(() => like.classList.remove("moving"), 2600); };
