(() => {
  const box = document.querySelector("[data-fork]");
  const options = box.querySelector(".fork-options");
  const buttons = Array.from(box.querySelectorAll("[data-choice]"));
  const results = Array.from(box.querySelectorAll("[data-result]"));
  function show(choice) {
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.choice === choice));
    for (const result of results) result.hidden = result.dataset.result !== choice;
  }
  for (const button of buttons) button.addEventListener("click", () => show(button.dataset.choice));
  options.hidden = false;
  show("repeat");

  const guide = document.getElementById("article-nav");
  const narrow = window.matchMedia("(max-width: 800px)");
  function setGuide() { guide.open = !narrow.matches; }
  setGuide();
  narrow.addEventListener("change", setGuide);
  const series = document.getElementById("series");
  function setSeries() { if (series) series.open = !narrow.matches; }
  setSeries();
  narrow.addEventListener("change", setSeries);
  const links = Array.from(guide.querySelectorAll("nav a"));
  const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean);
  for (const link of links) link.addEventListener("click", () => { if (narrow.matches) guide.open = false; });
  let pending = false;
  function updateSection() {
    pending = false;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top > window.innerHeight * .35) break;
      active = section;
    }
    for (const link of links) {
      if (link.hash === "#" + active.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  window.addEventListener("scroll", () => {
    if (!pending) { pending = true; requestAnimationFrame(updateSection); }
  }, {passive: true});
  updateSection();
})();

