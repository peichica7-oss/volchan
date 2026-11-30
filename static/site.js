const menus = [...document.querySelectorAll(".pop")];
for (const menu of menus) {
  menu.addEventListener("toggle", () => {
    if (menu.open)
      menus
        .filter((other) => other !== menu)
        .forEach((other) => {
          other.open = false;
        });
  });
}
document.addEventListener("click", (event) => {
  for (const menu of menus)
    if (menu.open && !menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    for (const menu of menus)
      if (menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
  }
});

const motion = matchMedia(
  "(min-width:781px) and (prefers-reduced-motion:no-preference)",
);
const hero = document.querySelector(".hero");
let pending = false;
function updateHero() {
  pending = false;
  if (hero && motion.matches && window.scrollY < hero.offsetHeight) {
    hero.style.setProperty(
      "--drift",
      Math.min(12, window.scrollY * 0.06) + "px",
    );
  }
}
if (hero)
  window.addEventListener(
    "scroll",
    () => {
      if (!pending && motion.matches) {
        pending = true;
        requestAnimationFrame(updateHero);
      }
    },
    { passive: true },
  );

for (const link of document.querySelectorAll("[data-zoom]")) {
  link.addEventListener("click", (event) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !window.HTMLDialogElement
    )
      return;
    event.preventDefault();
    const modal = document.createElement("dialog");
    modal.className = "lightbox";
    const bar = document.createElement("div");
    bar.className = "dialogbar";
    const img = link.querySelector("img").cloneNode();
    const title = document.createElement("span");
    title.textContent = img.alt;
    modal.setAttribute("aria-label", img.alt);
    const close = document.createElement("button");
    close.textContent = { bg: "Затвори", en: "Close", mk: "Затвори" }[
      document.documentElement.lang
    ];
    close.onclick = () => modal.close();
    bar.append(title, close);
    modal.append(bar, img);
    document.body.append(modal);
    modal.addEventListener(
      "close",
      () => {
        modal.remove();
        link.focus();
      },
      { once: true },
    );
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
    modal.showModal();
  });
}

// The static edition lists every record; filter the cards in the browser.
const finder = document.querySelector("form.filters[data-static]");
if (finder) {
  const cards = [...document.querySelectorAll(".collection .cards .card")];
  const count = document.querySelector("[data-count]");
  const reset = document.querySelector("[data-reset]");
  const none = document.querySelector("[data-none]");
  const fields = ["q", "kind", "country", "period"];
  const apply = () => {
    const values = Object.fromEntries(
      fields.map((name) => [name, (finder.elements[name]?.value || "").trim()]),
    );
    const needle = values.q.toLowerCase();
    let shown = 0;
    for (const card of cards) {
      const match =
        (!needle || card.dataset.search.includes(needle)) &&
        ["kind", "country", "period"].every(
          (name) => !values[name] || card.dataset[name] === values[name],
        );
      card.hidden = !match;
      if (match) shown++;
    }
    count.textContent = shown;
    if (none) none.hidden = shown > 0;
    const active = fields.filter((name) => values[name]);
    if (reset) reset.hidden = active.length === 0;
    const query = new URLSearchParams(active.map((name) => [name, values[name]]));
    history.replaceState(
      null,
      "",
      location.pathname + (active.length ? "?" + query : ""),
    );
  };
  const params = new URLSearchParams(location.search);
  for (const name of fields) {
    const field = finder.elements[name];
    if (field && params.has(name)) field.value = params.get(name).slice(0, 180);
  }
  finder.addEventListener("submit", (event) => {
    event.preventDefault();
    apply();
  });
  for (const select of finder.querySelectorAll("select"))
    select.addEventListener("change", apply);
  reset?.addEventListener("click", (event) => {
    event.preventDefault();
    finder.reset();
    for (const name of fields)
      if (finder.elements[name]) finder.elements[name].value = "";
    apply();
  });
  if (fields.some((name) => params.has(name))) apply();
}
