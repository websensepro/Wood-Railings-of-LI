import { animate, inView, scroll, stagger } from "motion";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header: solid on scroll, hide on scroll-down
const hdr = document.getElementById("hdr");
let lastY = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  hdr?.classList.toggle("solid", y > 40);
  hdr?.classList.toggle("hide", y > lastY && y > 400 && burger?.getAttribute("aria-expanded") !== "true");
  lastY = y;
}, { passive: true });

// Mobile menu. One function owns both the menu state and the page scroll lock,
// so the two can never get out of step.
const burger = document.getElementById("burger");
const sheet = document.getElementById("sheet");
const setMenu = (open: boolean) => {
  burger?.setAttribute("aria-expanded", String(open));
  sheet?.classList.toggle("open", open);
  document.documentElement.style.overflow = open ? "hidden" : "";
};
burger?.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
sheet?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
addEventListener("pageshow", () => setMenu(false));

if (!reduce) {
  // Split headings into masked words
  document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    const walk = (node: Node): Node[] => {
      const out: Node[] = [];
      node.childNodes.forEach((c) => {
        if (c.nodeType === 3) {
          (c.textContent || "").split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { out.push(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.textContent = p; w.appendChild(s); out.push(w);
          });
        } else if (c.nodeType === 1) {
          const clone = (c as HTMLElement).cloneNode(false) as HTMLElement;
          walk(c).forEach((n) => clone.appendChild(n)); out.push(clone);
        }
      });
      return out;
    };
    const nodes = walk(el); el.textContent = ""; nodes.forEach((n) => el.appendChild(n));
    inView(el, () => {
      animate(el.querySelectorAll(".w > span"), { transform: ["translateY(105%)", "translateY(0%)"] },
        { duration: 1, delay: stagger(0.05), ease: [0.22, 1, 0.36, 1] });
    }, { amount: 0.4 });
  });

  // Generic reveals (grouped children stagger)
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    inView(el, () => {
      animate(el, { opacity: [0, 1], transform: ["translateY(32px)", "translateY(0px)"] },
        { duration: 0.9, delay: Number(el.dataset.delay || 0), ease: [0.22, 1, 0.36, 1] });
    }, { amount: 0.2 });
  });

  // Image clip reveal. Clip the child, observe the wrapper: a fully clipped
  // element never counts as "in view", so it would stay hidden forever.
  document.querySelectorAll<HTMLElement>("[data-clip]").forEach((el) => {
    const child = el.firstElementChild as HTMLElement | null;
    if (!child) return;
    child.style.clipPath = "inset(0 0 100% 0)";
    inView(el, () => {
      animate(child, { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"] }, { duration: 1.2, ease: [0.76, 0, 0.24, 1] });
    }, { amount: 0.1 });
  });

  // Parallax images
  document.querySelectorAll<HTMLElement>("[data-parallax] img").forEach((img) => {
    const box = img.parentElement as HTMLElement;
    img.style.scale = "1.18";
    scroll(animate(img, { transform: ["translateY(-7%)", "translateY(7%)"] }, { ease: "linear" }),
      { target: box, offset: ["start end", "end start"] });
  });

  // Hero: intro + scroll fade
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (hero) {
    animate(hero.querySelectorAll("[data-hero-in]"), { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0)"] },
      { duration: 1, delay: stagger(0.14, { startDelay: document.documentElement.classList.contains("boot") ? 2.3 : 0.7 }), ease: [0.22, 1, 0.36, 1] });
    const media = hero.querySelector<HTMLElement>("[data-hero-media]");
    if (media) {
      animate(media, { clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)"] }, { duration: 1.4, delay: 0.3, ease: [0.76, 0, 0.24, 1] });
      scroll(animate(media, { transform: ["scale(1)", "scale(.94)"], opacity: [1, 0.5] }, { ease: "linear" }),
        { target: hero, offset: ["start start", "end start"] });
    }
  }

  // Horizontal marquee
  document.querySelectorAll<HTMLElement>("[data-marquee]").forEach((el) => {
    const dir = el.dataset.marquee === "reverse" ? ["translateX(-50%)", "translateX(0%)"] : ["translateX(0%)", "translateX(-50%)"];
    animate(el, { transform: dir }, { duration: Number(el.dataset.speed || 38), repeat: Infinity, ease: "linear" });
  });

  // Process line draw
  const line = document.querySelector<HTMLElement>("[data-line]");
  if (line) scroll(animate(line, { transform: ["scaleY(0)", "scaleY(1)"] }, { ease: "linear" }),
    { target: line.parentElement as HTMLElement, offset: ["start 70%", "end 60%"] });

  // Count-up
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count); const suffix = el.dataset.suffix || "";
    inView(el, () => {
      animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = Math.round(v) + suffix) });
    });
  });
}
