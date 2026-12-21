// Change this value when the API is hosted somewhere other than localhost.
export const BASE_URL = "http://localhost:3000";

export class ApiError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function formatError(payload, status) {
  const message = payload?.message || `Request failed (${status}).`;
  const details = payload?.details || {};
  const fieldMessages = Object.entries(details.fieldErrors || {}).flatMap(
    ([field, messages]) => (messages || []).map((text) => `${field}: ${text}`),
  );
  const formMessages = Array.isArray(details.formErrors)
    ? details.formErrors
    : [];
  const extra = [...fieldMessages, ...formMessages].filter(Boolean);
  return extra.length ? `${message} ${extra.join(" · ")}` : message;
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined)
    headers.set("Content-Type", "application/json");

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (error) {
    throw new ApiError(
      `Could not reach the API at ${BASE_URL}. Check that the backend is running and CORS is enabled if needed.`,
      0,
      { cause: error },
    );
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (!response.ok) {
    throw new ApiError(
      formatError(payload, response.status),
      response.status,
      payload?.details || {},
    );
  }
  return payload;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};

export function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

export function responseData(payload) {
  return payload?.data ?? [];
}

export function showNotice(container, message, type = "error") {
  if (!container) return;
  container.innerHTML = `<div class="notice notice-${type}" role="${type === "error" ? "alert" : "status"}">${escapeHTML(message)}</div>`;
}

export function clearNotice(container) {
  if (container) container.replaceChildren();
}

export function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? escapeHTML(value)
    : new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
}
