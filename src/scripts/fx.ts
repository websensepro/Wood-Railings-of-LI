import { animate, stagger } from "motion";

const html = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

// Scroll progress bar
const bar = document.getElementById("progress");
const progress = () => {
  const max = html.scrollHeight - innerHeight;
  if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener("scroll", progress, { passive: true });
progress();

// ───── Custom cursor ─────
if (fine && !reduce) {
  const dot = document.querySelector<HTMLElement>(".cursor")!;
  const ring = document.querySelector<HTMLElement>(".cursor-ring")!;
  const label = ring.querySelector("b")!;
  const trail = Array.from({ length: 8 }, () => {
    const el = document.createElement("div"); el.className = "trail"; document.body.appendChild(el);
    return { el, x: 0, y: 0 };
  });
  let x = -100, y = -100, rx = -100, ry = -100, moved = 0;
  addEventListener("pointermove", (e) => {
    x = e.clientX; y = e.clientY; moved = performance.now();
    if (!html.classList.contains("cur")) { rx = x; ry = y; html.classList.add("cur"); }
  });
  html.addEventListener("pointerleave", () => html.classList.remove("cur"));
  addEventListener("pointerdown", () => ring.classList.add("is-down"));
  addEventListener("pointerup", () => ring.classList.remove("is-down"));
  addEventListener("pointerover", (e) => {
    const t = e.target as HTMLElement;
    const view = t.closest<HTMLElement>("[data-cursor]");
    const text = t.closest("input, textarea, select, dialog");
    const link = t.closest("a, button, label");
    ring.classList.toggle("is-view", !!view && !text);
    ring.classList.toggle("is-link", !view && !!link && !text);
    ring.classList.toggle("is-text", !!text);
    label.textContent = view?.dataset.cursor || "";
  });
  const loop = () => {
    rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    const alive = performance.now() - moved < 120;
    let px = x, py = y;
    trail.forEach((t, i) => {
      t.x += (px - t.x) * 0.35; t.y += (py - t.y) * 0.35; px = t.x; py = t.y;
      t.el.style.transform = `translate(${t.x}px, ${t.y}px) scale(${1 - i / 9})`;
      t.el.style.opacity = alive ? String(0.55 - i * 0.06) : "0";
    });
    requestAnimationFrame(loop);
  };
  loop();

  // Magnetic buttons
  document.querySelectorAll<HTMLElement>("[data-magnet], .btn").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.32}px`;
    });
    el.addEventListener("pointerleave", () => (el.style.translate = "0 0"));
  });

  // 3D tilt (delegated, so catalog cards rendered later also work)
  let tilted: HTMLElement | null = null;
  addEventListener("pointermove", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tilt]");
    if (tilted && tilted !== el) tilted.style.transform = "";
    tilted = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${dx * 10}deg) rotateX(${-dy * 10}deg) scale(1.02)`;
  });

  // Spotlight
  document.querySelectorAll<HTMLElement>("[data-spot]").forEach((s) => s.addEventListener("pointermove", (e) => {
    const r = s.getBoundingClientRect();
    s.style.setProperty("--mx", `${e.clientX - r.left}px`);
    s.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));
}

// Words light up as you scroll
document.querySelectorAll<HTMLElement>("[data-light]").forEach((el) => {
  const words = (el.textContent || "").trim().split(/\s+/);
  el.setAttribute("aria-label", words.join(" "));
  el.innerHTML = words.map((w) => `<span aria-hidden="true">${w}</span>`).join(" ");
  const spans = el.querySelectorAll("span");
  const update = () => {
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.4)));
    spans.forEach((s, i) => s.classList.toggle("on", i < p * spans.length));
  };
  addEventListener("scroll", update, { passive: true }); update();
});

// Hero headline: letters rise, then the accent phrase rotates
const boot = html.classList.contains("boot") ? 1.7 : 0.15;
const split = (el: Element) => {
  el.innerHTML = (el.textContent || "").split(" ").map((w) =>
    `<span class="lw">${[...w].map((c) => `<span class="l">${c}</span>`).join("")}</span>`).join(" ");
  return el.querySelectorAll(".l");
};
if (!reduce) {
  const lines = document.querySelectorAll("[data-letters]");
  let n = 0;
  lines.forEach((el) => {
    const letters = split(el);
    animate(letters, { opacity: [0, 1], transform: ["translateY(.7em) rotate(8deg)", "translateY(0em) rotate(0deg)"] },
      { duration: 0.8, delay: stagger(0.032, { startDelay: boot + n }), ease: [0.22, 1, 0.36, 1] });
    n += letters.length * 0.032;
  });
  const rot = document.querySelector<HTMLElement>("[data-rotate]");
  if (rot) {
    const list: string[] = JSON.parse(rot.dataset.rotate!);
    let i = 0;
    setInterval(async () => {
      if (document.hidden) return;
      await animate(rot.querySelectorAll(".l"), { opacity: 0, transform: "translateY(-.6em)" }, { duration: 0.3, delay: stagger(0.015) });
      i = (i + 1) % list.length;
      rot.textContent = list[i];
      animate(split(rot), { opacity: [0, 1], transform: ["translateY(.7em)", "translateY(0em)"] },
        { duration: 0.6, delay: stagger(0.03), ease: [0.22, 1, 0.36, 1] });
    }, 3600);
  }

  // Photo wall follows the mouse
  const wall = document.querySelector<HTMLElement>("[data-wall]");
  if (wall && fine) addEventListener("pointermove", (e) => {
    wall.style.translate = `${(e.clientX / innerWidth - 0.5) * -28}px ${(e.clientY / innerHeight - 0.5) * -22}px`;
  });
}

// Pinned horizontal showcase: vertical scroll moves the track sideways
const show = document.querySelector<HTMLElement>("[data-show]");
if (show && !reduce) {
  const track = show.querySelector<HTMLElement>("[data-track]")!;
  const meter = show.querySelector<HTMLElement>("[data-meter]");
  const wide = matchMedia("(min-width: 981px)");
  let dist = 0;
  const update = () => {
    if (!wide.matches) return;
    const p = Math.min(1, Math.max(0, -show.getBoundingClientRect().top / Math.max(1, dist)));
    track.style.transform = `translateX(${-p * dist}px)`;
    if (meter) meter.style.transform = `scaleX(${p})`;
    track.querySelectorAll<HTMLElement>("img").forEach((img) => {
      const r = img.parentElement!.getBoundingClientRect();
      img.style.transform = `translateX(${((r.left + r.width / 2) / innerWidth - 0.5) * -6}%) scale(1.14)`;
    });
  };
  const size = () => {
    if (!wide.matches) { show.style.height = ""; track.style.transform = ""; show.classList.remove("pinned"); return; }
    show.classList.add("pinned");
    dist = Math.max(0, track.scrollWidth - innerWidth);
    show.style.height = `${dist + innerHeight}px`;
    update();
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", size);
  addEventListener("load", size);
  size();
}
