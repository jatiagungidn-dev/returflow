import { api, escapeHTML, dateLabel, showNotice, clearNotice } from "./api.js";

const statusOptions = ["PENDING", "MATCHED", "DISCREPANCY"];

export function mountReturnDocuments(root) {
  root.innerHTML = `
    <div class="page-heading"><div><p class="eyebrow">Returns management</p><h1>Return documents</h1><p>Track incoming returns from intake through reconciliation.</p></div><div class="heading-actions"><button class="btn btn-primary" type="button" data-action="new"><span aria-hidden="true">＋</span> New document</button></div></div>
    <div class="stat-row" id="document-stats"><div class="stat-card"><div><div class="stat-label">All documents</div><div class="stat-value">—</div></div><div class="stat-mark">▤</div></div><div class="stat-card"><div><div class="stat-label">Pending review</div><div class="stat-value">—</div></div><div class="stat-mark">◷</div></div><div class="stat-card"><div><div class="stat-label">Discrepancies</div><div class="stat-value">—</div></div><div class="stat-mark">!</div></div></div>
    <div id="document-notice"></div>
    <section class="card form-card" id="document-form-card" hidden></section>
    <section class="card"><div class="card-header"><div><div class="card-title">Return register</div><div class="card-subtitle" id="document-count">Loading return documents…</div></div><div class="card-tools"><select id="document-filter" class="filter-select" aria-label="Filter by status"><option value="">All statuses</option>${statusOptions.map((status) => `<option value="${status}">${status}</option>`).join("")}</select><label class="search-wrap"><input id="document-search" class="search-input" type="search" placeholder="Search documents" aria-label="Search return documents" /></label><button class="btn-icon" type="button" data-action="refresh" aria-label="Refresh return documents">↻</button></div></div><div class="table-wrap" id="documents-table"><div class="loading-state"><span class="spinner"></span>Loading return documents…</div></div></section>`;

  const notice = root.querySelector("#document-notice");
  const formCard = root.querySelector("#document-form-card");
  const table = root.querySelector("#documents-table");
  const search = root.querySelector("#document-search");
  const filter = root.querySelector("#document-filter");
  let records = [];
  let editId = null;

  function updateStats() {
    const values = root.querySelectorAll("#document-stats .stat-value");
    values[0].textContent = records.length;
    values[1].textContent = records.filter(
      (doc) => doc.status === "PENDING",
    ).length;
    values[2].textContent = records.filter(
      (doc) => doc.status === "DISCREPANCY",
    ).length;
  }

  function renderRows() {
    const query = search.value.trim().toLowerCase();
    const status = filter.value;
    const filtered = records.filter(
      (doc) =>
        (!status || doc.status === status) &&
        [doc.document_number, doc.returned_from, doc.notes].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        ),
    );
    root.querySelector("#document-count").textContent =
      `${filtered.length} ${filtered.length === 1 ? "document" : "documents"}${query || status ? " found" : " in register"}`;
    if (!filtered.length) {
      table.innerHTML = `<div class="empty-state"><div class="empty-icon">▤</div><strong>${query || status ? "No matching documents" : "No return documents yet"}</strong><p>${query || status ? "Adjust your search or status filter." : "Create a return document to start tracking an incoming return."}</p></div>`;
      return;
    }
    table.innerHTML = `<table class="data-table"><thead><tr><th>Document</th><th>Returned from</th><th>Received</th><th>Status</th><th>Notes</th><th><span class="sr-only" hidden>Actions</span></th></tr></thead><tbody>${filtered.map((doc) => `<tr><td class="primary-cell">${escapeHTML(doc.document_number)}</td><td>${escapeHTML(doc.returned_from)}</td><td>${dateLabel(doc.received_date)}</td><td><span class="badge badge-${String(doc.status || "pending").toLowerCase()}">${escapeHTML(doc.status || "PENDING")}</span></td><td>${escapeHTML(doc.notes || "—")}</td><td><div class="table-actions"><button class="btn btn-secondary btn-small" type="button" data-action="edit" data-id="${escapeHTML(doc.id)}">Edit</button><button class="btn btn-danger btn-small" type="button" data-action="delete" data-id="${escapeHTML(doc.id)}">Delete</button></div></td></tr>`).join("")}</tbody></table>`;
  }

  async function loadDocuments() {
    table.innerHTML =
      '<div class="loading-state"><span class="spinner"></span>Loading return documents…</div>';
    try {
      const payload = await api.get("/return-documents");
      records = Array.isArray(payload?.data) ? payload.data : [];
      updateStats();
      renderRows();
      clearNotice(notice);
    } catch (error) {
      table.innerHTML = `<div class="error-state">${escapeHTML(error.message)}<br><button class="btn btn-secondary btn-small" type="button" data-action="refresh">Try again</button></div>`;
      showNotice(notice, error.message);
    }
  }

  function openForm(doc = null) {
    editId = doc?.id ?? null;
    formCard.hidden = false;
    formCard.innerHTML = `<div class="card-header"><div><div class="card-title">${editId ? "Edit return document" : "Create return document"}</div><div class="card-subtitle">Record who sent the return and when it arrived.</div></div></div><form id="document-form"><div class="form-grid"><div class="field"><label for="doc-number">Document number *</label><input class="field-control" id="doc-number" name="document_number" required value="${escapeHTML(doc?.document_number ?? "")}" placeholder="e.g. RMA-10482" /></div><div class="field"><label for="doc-origin">Returned from *</label><input class="field-control" id="doc-origin" name="returned_from" required value="${escapeHTML(doc?.returned_from ?? "")}" placeholder="Customer or location" /></div><div class="field"><label for="doc-date">Received date *</label><input class="field-control" id="doc-date" name="received_date" type="date" required value="${escapeHTML(doc?.received_date ?? new Date().toISOString().slice(0, 10))}" /></div><div class="field"><label for="doc-status">Status *</label><select class="field-control" id="doc-status" name="status" required>${statusOptions.map((status) => `<option value="${status}" ${doc?.status === status || (!doc && status === "PENDING") ? "selected" : ""}>${status}</option>`).join("")}</select></div><div class="field field-wide"><label for="doc-notes">Notes <span class="muted-copy">(optional)</span></label><textarea class="field-control" id="doc-notes" name="notes" placeholder="Add context about this return…">${escapeHTML(doc?.notes ?? "")}</textarea></div></div><div class="form-actions"><span class="form-hint">* Required fields</span><button class="btn btn-secondary" type="button" data-action="cancel">Cancel</button><button class="btn btn-primary" type="submit">${editId ? "Save changes" : "Create document"}</button></div></form>`;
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
    if (action === "refresh") await loadDocuments();
    if (action === "edit") openForm(records.find((doc) => doc.id === id));
    if (action === "delete") {
      if (
        !window.confirm("Delete this return document? This cannot be undone.")
      )
        return;
      try {
        await api.delete(`/return-documents/${encodeURIComponent(id)}`);
        await loadDocuments();
        showNotice(notice, "Return document deleted.", "success");
      } catch (error) {
        showNotice(notice, error.message);
      }
    }
  });

  root.addEventListener("submit", async (event) => {
    if (event.target.id !== "document-form") return;
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = Object.fromEntries(formData.entries());
    payload.document_number = payload.document_number.trim();
    payload.returned_from = payload.returned_from.trim();
    payload.notes = payload.notes.trim() || null;
    const submit = event.target.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Saving…";
    clearNotice(notice);
    try {
      if (editId)
        await api.patch(
          `/return-documents/${encodeURIComponent(editId)}`,
          payload,
        );
      else await api.post("/return-documents", payload);
      const wasEditing = Boolean(editId);
      formCard.hidden = true;
      editId = null;
      await loadDocuments();
      showNotice(
        notice,
        wasEditing ? "Return document updated." : "Return document created.",
        "success",
      );
    } catch (error) {
      submit.disabled = false;
      submit.textContent = editId ? "Save changes" : "Create document";
      showNotice(notice, error.message);
    }
  });
  search.addEventListener("input", renderRows);
  filter.addEventListener("change", renderRows);
  loadDocuments();
}
