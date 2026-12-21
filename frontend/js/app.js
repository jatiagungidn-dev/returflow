import { mountItems } from "./items.js";
import { mountReturnDocuments } from "./returnDocuments.js";
import { mountReturnItems } from "./returnItems.js";

const views = {
  items: {
    element: document.querySelector('[data-panel="items"]'),
    title: "Inventory",
    mount: mountItems,
  },
  documents: {
    element: document.querySelector('[data-panel="documents"]'),
    title: "Return documents",
    mount: mountReturnDocuments,
  },
  "return-items": {
    element: document.querySelector('[data-panel="return-items"]'),
    title: "Returned items",
    mount: mountReturnItems,
  },
};

let activeTab = "items";

function switchTab(tab) {
  if (!views[tab]) return;
  activeTab = tab;
  for (const [key, view] of Object.entries(views)) {
    view.element.hidden = key !== tab;
    const button = document.querySelector(`[data-tab="${key}"]`);
    button?.classList.toggle("is-active", key === tab);
    if (key === tab) button?.setAttribute("aria-current", "page");
    else button?.removeAttribute("aria-current");
  }
  document.querySelector("#page-title").textContent = views[tab].title;
  window.history.replaceState(null, "", `#${tab}`);
}

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => switchTab(button.dataset.tab));
});

views.items.mount(views.items.element);
views.documents.mount(views.documents.element);
views["return-items"].mount(views["return-items"].element);

const initialTab = window.location.hash.slice(1);
if (views[initialTab]) switchTab(initialTab);
else switchTab(activeTab);
