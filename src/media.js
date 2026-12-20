function initMedia() {
  if (!document.querySelector(".case,.article,#viewer-demo,.reader,.lab")) return;
  const listeners = new AbortController();
  for (const slider of document.querySelectorAll(".compare input")) {
    slider.oninput = () =>
      slider.parentElement.style.setProperty("--split", slider.value + "%");
  }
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
      if (track.classList.contains("dragging"))
        track.scrollLeft = drag.left - dx;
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
    "main img:not(.compare img,.portrait,.cover img)",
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
    addEventListener("message", ready, { signal: listeners.signal });
    frame.addEventListener("load", () => {
      if (frame.hasAttribute("src")) send("ping");
    });
    if (frame.hasAttribute("src")) send("ping");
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

  // Avoid pinning the end of a long summary below the viewport.
  const stickyNotes = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      target.style.top =
        "min(105px, calc(100dvh - " + (target.offsetHeight + 24) + "px))";
    }
  });
  document
    .querySelectorAll(".side")
    .forEach((note) => stickyNotes.observe(note));

  document.addEventListener(
    "astro:before-swap",
    () => {
      listeners.abort();
      stickyNotes.disconnect();
    },
    { once: true },
  );
}
initMedia();
document.addEventListener("astro:after-swap", initMedia);
