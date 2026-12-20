const root = document.documentElement;
const toggle = document.querySelector("#theme");
function theme(mode) {
  root.dataset.theme = mode;
  toggle.innerHTML = mode === "dark" ? "☀" : "☾";
  toggle.setAttribute(
    "aria-label",
    "Switch to " + (mode === "dark" ? "light" : "dark") + " mode",
  );
}
theme(localStorage.getItem("theme") || "light");
toggle.onclick = () => {
  theme(root.dataset.theme === "dark" ? "light" : "dark");
  localStorage.setItem("theme", root.dataset.theme);
};

for (const slider of document.querySelectorAll(".compare input")) {
  slider.oninput = () =>
    slider.parentElement.style.setProperty("--split", slider.value + "%");
}
let last = 0;
const nav = document.querySelector("nav");
addEventListener(
  "scroll",
  () => {
    if (Math.abs(scrollY - last) < 8) return;
    nav.classList.toggle("away", scrollY > 90 && scrollY > last);
    last = scrollY;
  },
  { passive: true },
);

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const viewer = document.createElement("dialog");
viewer.setAttribute("aria-label", "Image preview");
viewer.innerHTML = '<button aria-label="Close image">×</button><img alt="">';
document.body.append(viewer);
viewer.onclick = () => viewer.close();
viewer.onclose = () => viewer.querySelector("img").removeAttribute("src");

for (const gallery of document.querySelectorAll(".gallery")) {
  const slides = [...gallery.querySelectorAll("img")];
  const dots = gallery.querySelectorAll(".dots button");
  const track = document.createElement("div");
  track.className = "track";
  gallery.prepend(track);
  for (const slide of slides) {
    slide.hidden = false;
    slide.draggable = false;
    track.append(slide);
  }
  let index = 0;
  const step = () =>
    track.clientWidth + parseFloat(getComputedStyle(track).gap);
  function select(i) {
    index = i;
    dots.forEach((dot, j) => {
      dot.setAttribute("aria-current", j === index);
      slides[j].tabIndex = j === index ? 0 : -1;
    });
  }
  function show(i) {
    select((i + slides.length) % slides.length);
    track.scrollTo({
      left: index * step(),
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  gallery.querySelector(".prev").onclick = () => show(index - 1);
  gallery.querySelector(".next").onclick = () => show(index + 1);
  dots.forEach((dot, i) => (dot.onclick = () => show(i)));
  gallery.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    show(index + (e.key === "ArrowRight" ? 1 : -1));
    if (e.target.matches("img")) slides[index].focus({ preventScroll: true });
  };
  track.onscrollend = () => select(Math.round(track.scrollLeft / step()));
  let drag;
  track.onpointerdown = (e) => {
    if (e.pointerType === "mouse" && e.button === 0)
      drag = { x: e.clientX, left: track.scrollLeft };
  };
  track.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!track.hasPointerCapture(e.pointerId) && Math.abs(dx) > 5) {
      track.setPointerCapture(e.pointerId);
      track.classList.add("dragging");
    }
    if (track.classList.contains("dragging")) track.scrollLeft = drag.left - dx;
  };
  track.onpointerup =
    track.onpointercancel =
    track.onpointerleave =
      () => {
        if (track.classList.contains("dragging")) {
          const target = Math.round(track.scrollLeft / step());
          track.classList.remove("dragging");
          show(target);
        }
        drag = null;
      };
  select(0);
}
for (const img of document.querySelectorAll(
  "main img:not(.compare img,.portrait)",
)) {
  if (!img.hasAttribute("tabindex")) img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.setAttribute("aria-label", "Enlarge " + img.alt);
  img.onclick = () => {
    const full = viewer.querySelector("img");
    full.src = img.src;
    full.alt = img.alt;
    viewer.showModal();
  };
  img.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      img.click();
    }
  };
}

for (const video of document.querySelectorAll(".video")) {
  const frame = video.querySelector("iframe");
  const control = document.createElement("button");
  control.hidden = true;
  video.append(control);
  function send(method) {
    frame.contentWindow.postMessage(
      JSON.stringify({ method }),
      "https://player.vimeo.com",
    );
  }
  function ready(event) {
    if (
      event.source !== frame.contentWindow ||
      event.origin !== "https://player.vimeo.com"
    )
      return;
    let message = event.data;
    if (typeof message === "string") {
      try {
        message = JSON.parse(message);
      } catch {
        return;
      }
    }
    if (message?.event !== "ready" && message?.method !== "ping") return;
    frame.classList.add("ready");
    control.hidden = false;
    update();
    removeEventListener("message", ready);
  }
  addEventListener("message", ready);
  frame.addEventListener("load", () => send("ping"));
  send("ping");
  let paused = reduced.matches;
  function update() {
    control.textContent = paused ? "Play" : "Pause";
    if (!control.hidden) send(paused ? "pause" : "play");
  }
  control.onclick = () => {
    paused = !paused;
    update();
  };

  update();
}

if (!reduced.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.animate(
        [
          { opacity: 0, translate: "0 16px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 540, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    }
  });
  document
    .querySelectorAll(".media > *, .article > img, .entry, .summary")
    .forEach((node) => observer.observe(node));
}

// Keep the bottom of long project notes reachable on shorter displays.
const stickyNotes = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    target.style.top =
      "min(84px, calc(100dvh - " + (target.offsetHeight + 24) + "px))";
  }
});
document
  .querySelectorAll(".side:has(.summary)")
  .forEach((note) => stickyNotes.observe(note));
