import {
  api,
  escapeHTML,
  responseData,
  showNotice,
  clearNotice,
} from "./api.js";

export function mountReturnItems(root) {
  root.innerHTML = `
    <div class="page-heading"><div><p class="eyebrow">Receiving &amp; reconciliation</p><h1>Returned items</h1><p>Compare expected quantities with the condition of each received item.</p></div></div>
    <div class="stat-row" id="return-item-stats"><div class="stat-card"><div><div class="stat-label">Items on document</div><div class="stat-value">—</div></div><div class="stat-mark">⇄</div></div><div class="stat-card"><div><div class="stat-label">Expected units</div><div class="stat-value">—</div></div><div class="stat-mark">↗</div></div><div class="stat-card"><div><div class="stat-label">Units received</div><div class="stat-value">—</div></div><div class="stat-mark">✓</div></div></div>
    <div id="return-item-notice"></div>
    <section class="card form-card" id="return-item-form-card" hidden></section>
    <section class="card"><div class="card-header"><div><div class="card-title">Document contents</div><div class="card-subtitle" id="return-item-count">Choose a return document to view its items.</div></div><div class="card-tools"><select class="filter-select document-select" id="return-document-select" aria-label="Select a return document"><option value="">Loading documents…</option></select><button class="btn btn-primary btn-small" id="add-return-item" type="button" disabled><span aria-hidden="true">＋</span> Add item</button></div></div><div class="table-wrap" id="return-items-table"><div class="empty-state"><div class="empty-icon">⇄</div><strong>Select a return document</strong><p>Its associated items will appear here.</p></div></div></section>`;

  const notice = root.querySelector("#return-item-notice");
  const formCard = root.querySelector("#return-item-form-card");
  const table = root.querySelector("#return-items-table");
  const documentSelect = root.querySelector("#return-document-select");
  const addButton = root.querySelector("#add-return-item");
  let documents = [];
  let items = [];
  let records = [];
  let editId = null;
  let selectedDocumentId = "";

  function selectedDocument() {
    return documents.find((doc) => doc.id === selectedDocumentId);
  }

  function updateStats() {
    const values = root.querySelectorAll("#return-item-stats .stat-value");
    values[0].textContent = records.length;
    values[1].textContent = records
      .reduce((sum, item) => sum + (Number(item.expected_qty) || 0), 0)
      .toLocaleString();
    values[2].textContent = records
      .reduce(
        (sum, item) =>
          sum + (Number(item.good_qty) || 0) + (Number(item.damaged_qty) || 0),
        0,
      )
      .toLocaleString();
  }

  function renderRows() {
    root.querySelector("#return-item-count").textContent = selectedDocument()
      ? `${records.length} ${records.length === 1 ? "item" : "items"} on ${selectedDocument().document_number}`
      : "Choose a return document to view its items.";
    addButton.disabled = !selectedDocumentId;
    if (!selectedDocumentId) {
      table.innerHTML =
        '<div class="empty-state"><div class="empty-icon">⇄</div><strong>Select a return document</strong><p>Its associated items will appear here.</p></div>';
      updateStats();
      return;
    }
    if (!records.length) {
      table.innerHTML =
        '<div class="empty-state"><div class="empty-icon">＋</div><strong>No items on this document yet</strong><p>Add an inventory item to begin reconciliation.</p></div>';
      updateStats();
      return;
    }
    table.innerHTML = `<table class="data-table"><thead><tr><th>Item</th><th>SKU / brand</th><th>Expected</th><th>Good</th><th>Damaged</th><th>Total received</th><th><span class="sr-only" hidden>Actions</span></th></tr></thead><tbody>${records.map((item) => `<tr><td><div class="item-details"><span class="primary-cell">${escapeHTML(item.name || "Inventory item")}</span><span class="secondary-cell">${escapeHTML([item.model, item.variant].filter(Boolean).join(" · ") || "")}</span></div></td><td><div class="item-details"><span><span class="sku-tag">${escapeHTML(item.sku || item.item_id || "—")}</span></span><span class="secondary-cell">${escapeHTML(item.brand || "")}</span></div></td><td class="primary-cell">${escapeHTML(item.expected_qty ?? "—")}</td><td>${item.good_qty == null ? "—" : escapeHTML(item.good_qty)}</td><td>${item.damaged_qty == null ? "—" : escapeHTML(item.damaged_qty)}</td><td class="primary-cell">${escapeHTML(item.total_qty ?? (Number(item.good_qty) || 0) + (Number(item.damaged_qty) || 0))}</td><td><div class="table-actions"><button class="btn btn-secondary btn-small" type="button" data-action="edit" data-id="${escapeHTML(item.id)}">Quantities</button><button class="btn btn-danger btn-small" type="button" data-action="delete" data-id="${escapeHTML(item.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table>`;
    updateStats();
  }

  async function loadReturnItems() {
    if (!selectedDocumentId) {
      records = [];
      renderRows();
      return;
    }
    table.innerHTML =
      '<div class="loading-state"><span class="spinner"></span>Loading document items…</div>';
    try {
      const payload = await api.get(
        `/return-items/return-documents/${encodeURIComponent(selectedDocumentId)}`,
      );
      // This endpoint returns { data: [] } in the current API; accept a bare array too.
      const data = Array.isArray(payload) ? payload : responseData(payload);
      records = Array.isArray(data) ? data : [];
      clearNotice(notice);
      renderRows();
    } catch (error) {
      records = [];
      table.innerHTML = `<div class="error-state">${escapeHTML(error.message)}<br><button class="btn btn-secondary btn-small" type="button" data-action="refresh">Try again</button></div>`;
      showNotice(notice, error.message);
      updateStats();
    }
  }

  async function loadReferences() {
    documentSelect.innerHTML = '<option value="">Loading documents…</option>';
    try {
      const [documentPayload, itemPayload] = await Promise.all([
        api.get("/return-documents"),
        api.get("/items"),
      ]);
      documents = Array.isArray(documentPayload?.data)
        ? documentPayload.data
        : [];
      items = Array.isArray(itemPayload?.data) ? itemPayload.data : [];
      documentSelect.innerHTML = documents.length
        ? `<option value="">Select a return document…</option>${documents.map((doc) => `<option value="${escapeHTML(doc.id)}">${escapeHTML(doc.document_number)} — ${escapeHTML(doc.returned_from)}</option>`).join("")}`
        : '<option value="">No return documents available</option>';
      if (!documents.length) {
        showNotice(
          notice,
          "Create a return document before adding return items.",
          "success",
        );
      } else {
        clearNotice(notice);
        const hashId = window.location.hash.startsWith("#return-items/")
          ? window.location.hash.split("/")[1]
          : "";
        if (hashId && documents.some((doc) => doc.id === hashId)) {
          selectedDocumentId = hashId;
          documentSelect.value = hashId;
          await loadReturnItems();
        }
      }
      renderRows();
    } catch (error) {
      documentSelect.innerHTML =
        '<option value="">Could not load documents</option>';
      showNotice(notice, error.message);
      table.innerHTML = `<div class="error-state">${escapeHTML(error.message)}<br><button class="btn btn-secondary btn-small" type="button" data-action="refresh">Try again</button></div>`;
    }
  }

  function openForm(item = null) {
    editId = item?.id ?? null;
    const isEditing = Boolean(editId);
    const itemOptions = items
      .map(
        (record) =>
          `<option value="${escapeHTML(record.id)}" ${item?.item_id === record.id ? "selected" : ""}>${escapeHTML(record.name)} · ${escapeHTML(record.sku)}</option>`,
      )
      .join("");
    formCard.hidden = false;
    formCard.innerHTML = `<div class="card-header"><div><div class="card-title">${isEditing ? "Update received quantities" : "Add item to return"}</div><div class="card-subtitle">${isEditing ? "Leave good or damaged blank to clear its value." : `Adding to ${escapeHTML(selectedDocument()?.document_number || "selected document")}.`}</div></div></div><form id="return-item-form"><div class="form-grid">${isEditing ? "" : `<div class="field field-wide"><label for="return-item-id">Inventory item *</label><select class="field-control" id="return-item-id" name="item_id" required><option value="">Choose an inventory item…</option>${itemOptions}</select></div>`}<div class="field"><label for="expected-qty">Expected quantity *</label><input class="field-control" id="expected-qty" name="expected_qty" type="number" min="1" step="1" required value="${escapeHTML(item?.expected_qty ?? "1")}" /></div><div class="field"><label for="good-qty">Good quantity <span class="muted-copy">(optional)</span></label><input class="field-control" id="good-qty" name="good_qty" type="number" min="0" step="1" value="${escapeHTML(item?.good_qty ?? "")}" placeholder="Not recorded" /></div><div class="field"><label for="damaged-qty">Damaged quantity <span class="muted-copy">(optional)</span></label><input class="field-control" id="damaged-qty" name="damaged_qty" type="number" min="0" step="1" value="${escapeHTML(item?.damaged_qty ?? "")}" placeholder="Not recorded" /></div></div><div class="form-actions"><span class="form-hint">Blank optional quantities are saved as null.</span><button class="btn btn-secondary" type="button" data-action="cancel">Cancel</button><button class="btn btn-primary" type="submit">${isEditing ? "Save quantities" : "Add to document"}</button></div></form>`;
    formCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  root.addEventListener("change", async (event) => {
    if (event.target === documentSelect) {
      selectedDocumentId = documentSelect.value;
      records = [];
      formCard.hidden = true;
      editId = null;
      clearNotice(notice);
      await loadReturnItems();
    }
  });

  root.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === "new") openForm();
    if (button === addButton) openForm();
    if (action === "cancel") {
      formCard.hidden = true;
      editId = null;
    }
    if (action === "refresh") await loadReturnItems();
    if (action === "edit") openForm(records.find((item) => item.id === id));
    if (action === "delete") {
      if (!window.confirm("Remove this item from the return document?")) return;
      try {
        await api.delete(`/return-items/${encodeURIComponent(id)}`);
        await loadReturnItems();
        showNotice(notice, "Return item removed.", "success");
      } catch (error) {
        showNotice(notice, error.message);
      }
    }
  });

  root.addEventListener("submit", async (event) => {
    if (event.target.id !== "return-item-form") return;
    event.preventDefault();
    const formData = new FormData(event.target);
    const values = Object.fromEntries(formData.entries());
    const payload = {
      expected_qty: Number(values.expected_qty),
      good_qty: values.good_qty === "" ? null : Number(values.good_qty),
      damaged_qty:
        values.damaged_qty === "" ? null : Number(values.damaged_qty),
    };
    if (!editId) {
      payload.item_id = values.item_id;
      payload.return_document_id = selectedDocumentId;
    }
    const submit = event.target.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Saving…";
    clearNotice(notice);
    try {
      if (editId) {
        // PATCH intentionally includes quantities only; never send either relationship ID.
        await api.patch(`/return-items/${encodeURIComponent(editId)}`, payload);
      } else {
        await api.post("/return-items", payload);
      }
      const wasEditing = Boolean(editId);
      formCard.hidden = true;
      editId = null;
      await loadReturnItems();
      showNotice(
        notice,
        wasEditing
          ? "Quantities updated."
          : "Item added to the return document.",
        "success",
      );
    } catch (error) {
      submit.disabled = false;
      submit.textContent = editId ? "Save quantities" : "Add to document";
      showNotice(notice, error.message);
    }
  });

  loadReferences();
}
