import { api, escapeHTML, showNotice, clearNotice } from "./api.js";

const itemFields = [
  ["sku", "SKU", "text", true],
  ["name", "Item name", "text", true],
  ["brand", "Brand", "text", true],
  ["model", "Model", "text", true],
  ["variant", "Variant", "text", false],
  ["unit_qty", "Units per pack", "number", true],
  ["stock", "Stock on hand", "number", true],
];

export function mountItems(root) {
  root.innerHTML = `
    <div class="page-heading">
      <div><p class="eyebrow">Stock control</p><h1>Inventory</h1><p>Keep item details and available stock up to date.</p></div>
      <div class="heading-actions"><button class="btn btn-primary" type="button" data-action="new"><span aria-hidden="true">＋</span> Add item</button></div>
    </div>
    <div class="stat-row" id="item-stats"><div class="stat-card"><div><div class="stat-label">Active items</div><div class="stat-value">—</div></div><div class="stat-mark">▦</div></div><div class="stat-card"><div><div class="stat-label">Total units in stock</div><div class="stat-value">—</div></div><div class="stat-mark">↗</div></div><div class="stat-card"><div><div class="stat-label">Low stock items</div><div class="stat-value">—</div></div><div class="stat-mark">!</div></div></div>
    <div id="item-notice"></div>
    <section class="card form-card" id="item-form-card" hidden></section>
    <section class="card">
      <div class="card-header"><div><div class="card-title">All inventory</div><div class="card-subtitle" id="item-count">Loading your item list…</div></div><div class="card-tools"><label class="search-wrap"><span class="sr-only" hidden>Search inventory</span><input id="item-search" class="search-input" type="search" placeholder="Search inventory" aria-label="Search inventory" /></label><button class="btn-icon" type="button" data-action="refresh" aria-label="Refresh inventory">↻</button></div></div>
      <div class="table-wrap" id="items-table"><div class="loading-state"><span class="spinner"></span>Loading inventory…</div></div>
    </section>`;

  const notice = root.querySelector("#item-notice");
  const formCard = root.querySelector("#item-form-card");
  const table = root.querySelector("#items-table");
  const search = root.querySelector("#item-search");
  let records = [];
  let editId = null;

  function updateStats() {
    const values = root.querySelectorAll("#item-stats .stat-value");
    values[0].textContent = records.length;
    values[1].textContent = records
      .reduce((sum, item) => sum + (Number(item.stock) || 0), 0)
      .toLocaleString();
    values[2].textContent = records.filter(
      (item) => Number(item.stock) <= 5,
    ).length;
  }

  function renderRows() {
    const query = search.value.trim().toLowerCase();
    const filtered = records.filter((item) =>
      [item.sku, item.name, item.brand, item.model, item.variant].some(
        (value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
      ),
    );
    root.querySelector("#item-count").textContent =
      `${filtered.length} ${filtered.length === 1 ? "item" : "items"}${query ? " found" : " in inventory"}`;
    if (!filtered.length) {
      table.innerHTML = `<div class="empty-state"><div class="empty-icon">▦</div><strong>${query ? "No matching items" : "No items in inventory yet"}</strong><p>${query ? "Try a different search term." : "Add your first item to start managing stock."}</p></div>`;
      return;
    }
    table.innerHTML = `<table class="data-table"><thead><tr><th>SKU</th><th>Item</th><th>Brand / model</th><th>Variant</th><th>Unit qty</th><th>Stock</th><th><span class="sr-only" hidden>Actions</span></th></tr></thead><tbody>${filtered.map((item) => `<tr><td><span class="sku-tag">${escapeHTML(item.sku)}</span></td><td class="primary-cell">${escapeHTML(item.name)}</td><td>${escapeHTML([item.brand, item.model].filter(Boolean).join(" · ") || "—")}</td><td>${escapeHTML(item.variant || "—")}</td><td>${escapeHTML(item.unit_qty ?? "—")}</td><td class="${Number(item.stock) <= 5 ? "" : "primary-cell"}">${escapeHTML(item.stock ?? "—")}${Number(item.stock) <= 5 ? ' <span class="muted-copy">low</span>' : ""}</td><td><div class="table-actions"><button class="btn btn-secondary btn-small" type="button" data-action="edit" data-id="${escapeHTML(item.id)}">Edit</button><button class="btn btn-danger btn-small" type="button" data-action="delete" data-id="${escapeHTML(item.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table>`;
  }

  async function loadItems() {
    table.innerHTML =
      '<div class="loading-state"><span class="spinner"></span>Loading inventory…</div>';
    try {
      const payload = await api.get("/items");
      records = Array.isArray(payload?.data) ? payload.data : [];
      updateStats();
      renderRows();
      clearNotice(notice);
    } catch (error) {
      table.innerHTML = `<div class="error-state">${escapeHTML(error.message)}<br><button class="btn btn-secondary btn-small" type="button" data-action="refresh">Try again</button></div>`;
      showNotice(notice, error.message);
    }
  }

  function openForm(item = null) {
    editId = item?.id ?? null;
    formCard.hidden = false;
    formCard.innerHTML = `<div class="card-header"><div><div class="card-title">${editId ? "Edit item" : "Add inventory item"}</div><div class="card-subtitle">${editId ? "Update the item details below." : "Enter the item details to add it to inventory."}</div></div></div><form id="item-form"><div class="form-grid">${itemFields.map(([key, label, type, required]) => `<div class="field"><label for="item-${key}">${label}${required ? " *" : ""}</label><input class="field-control" id="item-${key}" name="${key}" type="${type}" ${type === "number" ? `min="${key === "unit_qty" ? "1" : "0"}" step="1"` : ""} ${required ? "required" : ""} ${type === "number" ? 'inputmode="numeric"' : ""} value="${escapeHTML(item?.[key] ?? "")}" placeholder="${key === "variant" ? "Optional" : ""}" /></div>`).join("")}</div><div class="form-actions"><span class="form-hint">* Required fields</span><button class="btn btn-secondary" type="button" data-action="cancel">Cancel</button><button class="btn btn-primary" type="submit">${editId ? "Save changes" : "Add item"}</button></div></form>`;
    formCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  root.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === "new") openForm();
    if (action === "cancel") {
      formCard.hidden = true;
      editId = null;
    }
    if (action === "refresh") await loadItems();
    if (action === "edit") openForm(records.find((item) => item.id === id));
    if (action === "delete") {
      if (!window.confirm("Delete this inventory item? This cannot be undone."))
        return;
      try {
        await api.delete(`/items/${encodeURIComponent(id)}`);
        await loadItems();
        showNotice(notice, "Item deleted.", "success");
      } catch (error) {
        showNotice(notice, error.message);
      }
    }
  });

  root.addEventListener("submit", async (event) => {
    if (event.target.id !== "item-form") return;
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = Object.fromEntries(formData.entries());
    payload.sku = payload.sku.trim();
    payload.name = payload.name.trim();
    payload.brand = payload.brand.trim();
    payload.model = payload.model.trim();
    payload.variant = payload.variant.trim() || null;
    payload.unit_qty = Number(payload.unit_qty);
    payload.stock = Number(payload.stock);
    const submit = event.target.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Saving…";
    clearNotice(notice);
    try {
      if (editId)
        await api.patch(`/items/${encodeURIComponent(editId)}`, payload);
      else await api.post("/items", payload);
      const wasEditing = Boolean(editId);
      formCard.hidden = true;
      editId = null;
      await loadItems();
      showNotice(
        notice,
        wasEditing ? "Item updated." : "Item added to inventory.",
        "success",
      );
    } catch (error) {
      submit.disabled = false;
      submit.textContent = editId ? "Save changes" : "Add item";
      showNotice(notice, error.message);
    }
  });
  search.addEventListener("input", renderRows);
  loadItems();
}
