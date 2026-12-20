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

for (const gallery of document.querySelectorAll(".gallery")) {
  const slides = gallery.querySelectorAll("img");
  const dots = gallery.querySelectorAll(".dots button");
  let index = 0;
  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((slide, j) => {
      slide.hidden = j !== index;
      dots[j].setAttribute("aria-current", j === index);
    });
  }
  gallery.querySelector(".prev").onclick = () => show(index - 1);
  gallery.querySelector(".next").onclick = () => show(index + 1);
  dots.forEach((dot, i) => (dot.onclick = () => show(i)));
  let start;
  gallery.ontouchstart = (e) => (start = e.touches[0].clientX);
  gallery.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 45) show(index - Math.sign(dx));
  };
  show(0);
}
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
