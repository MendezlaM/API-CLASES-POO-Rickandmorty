/* =========================================================
   Frontend de la API de Rick and Morty - UTAP
   Consume las rutas de nuestro servidor Express bajo /api
   ========================================================= */

const $ = (selector) => document.querySelector(selector);
const enc = encodeURIComponent;

// Escapa texto para que nunca se interprete como HTML (evita inyección de código).
const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);

/* ---------- Utilidades ---------- */

// Llama a nuestra API y convierte errores HTTP en Error con el mensaje del servidor.
async function api(path, options = {}) {
  const res = await fetch("/api" + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

let toastTimer;
function toast(message, isError = false) {
  const el = $("#toast");
  el.textContent = message;
  el.className = "show" + (isError ? " err" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ""), 3000);
}

function statusDot(status) {
  const key = String(status || "unknown").toLowerCase();
  const cls = key === "alive" || key === "dead" ? key : "";
  return `<span class="badge"><span class="dot ${cls}"></span>${esc(status || "unknown")}</span>`;
}

function showLoading(box) {
  box.innerHTML = Array.from({ length: 8 }, () => '<div class="skeleton"></div>').join("");
}

function showMessage(box, text, cls = "empty") {
  box.innerHTML = `<div class="${cls}" style="grid-column:1/-1">${esc(text)}</div>`;
}

// La API responde 404 cuando una búsqueda no tiene resultados.
const isNotFound = (error) => /404|No se encontró/.test(error.message);
const friendly = (error) =>
  isNotFound(error) ? "No se encontraron resultados para esa búsqueda." : error.message;

// Dibuja los botones Anterior / Siguiente.
function renderPager(pagerEl, page, pages) {
  if (!pages || pages <= 1) {
    pagerEl.innerHTML = "";
    return;
  }
  pagerEl.innerHTML = `
    <button class="btn ghost" data-dir="-1" ${page <= 1 ? "disabled" : ""}>← Anterior</button>
    <span>Página ${page} de ${pages}</span>
    <button class="btn ghost" data-dir="1" ${page >= pages ? "disabled" : ""}>Siguiente →</button>`;
}

/* ---------- Pestañas ---------- */
document.querySelectorAll("nav.tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll("nav.tabs button")
      .forEach((b) => b.setAttribute("aria-selected", b === btn));
    ["characters", "locations", "local"].forEach((t) => {
      $("#tab-" + t).hidden = t !== btn.dataset.tab;
    });
    if (btn.dataset.tab === "locations" && !$("#locResults").children.length) loadLocations();
    if (btn.dataset.tab === "local") loadLocal();
  });
});

/* =========================================================
   PERSONAJES (API externa)
   ========================================================= */
let charPath = "/characters"; // ruta base de la búsqueda actual
let charPage = 1;

function characterCard(c) {
  return `
    <article class="card clickable" tabindex="0" data-id="${esc(c.id)}">
      <img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy" />
      <div class="body">
        <h3>${esc(c.name)}</h3>
        ${statusDot(c.status)}
        <span class="meta">${esc(c.species)}${c.gender ? " · " + esc(c.gender) : ""}</span>
        <span class="meta">📍 ${esc(c.location?.name || "—")}</span>
      </div>
    </article>`;
}

async function loadCharacters(path = "/characters", page = 1) {
  charPath = path;
  charPage = page;
  const box = $("#charResults");
  showLoading(box);
  $("#charInfo").textContent = "Buscando…";
  $("#charPager").innerHTML = "";

  try {
    const url = page > 1 ? `${path}?page=${page}` : path;
    const data = await api(url);
    const list = data.results ?? [data]; // búsqueda por ID devuelve un solo objeto

    $("#charInfo").textContent =
      data.info?.count !== undefined
        ? `${data.info.count} personajes encontrados.`
        : "1 personaje encontrado.";
    box.innerHTML = list.map(characterCard).join("");
    box._data = list;
    renderPager($("#charPager"), page, data.info?.pages);
  } catch (error) {
    $("#charInfo").textContent = "";
    showMessage(box, friendly(error), isNotFound(error) ? "empty" : "error");
  }
}

// Cambia el campo de búsqueda según el tipo elegido.
function syncCharMode() {
  const mode = $("#charMode").value;
  $("#charStatusWrap").hidden = mode !== "status";
  $("#charTextWrap").hidden = mode === "status";
  const placeholders = { name: "Ej: Rick", species: "Ej: Human, Alien", id: "Ej: 1" };
  $("#charText").placeholder = placeholders[mode] || "";
  $("#charText").type = mode === "id" ? "number" : "text";
}
$("#charMode").addEventListener("change", syncCharMode);

$("#charForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const mode = $("#charMode").value;
  const value = mode === "status" ? $("#charStatus").value : $("#charText").value.trim();
  if (!value) return loadCharacters();

  const paths = {
    name: `/characters/name/${enc(value)}`,
    status: `/characters/status/${enc(value)}`,
    species: `/species/${enc(value)}`,
    id: `/characters/${enc(value)}`,
  };
  loadCharacters(paths[mode]);
});

$("#charReset").addEventListener("click", () => {
  $("#charText").value = "";
  loadCharacters();
});

$("#charPager").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-dir]");
  if (!btn) return;
  loadCharacters(charPath, charPage + Number(btn.dataset.dir));
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- Modal de detalle ---------- */
const dialog = $("#detail");

function openDetail(c) {
  $("#detailBody").innerHTML = `
    <img src="${esc(c.image)}" alt="${esc(c.name)}" />
    <div>
      <h2>${esc(c.name)}</h2>
      <dl>
        <dt>Estado</dt><dd>${statusDot(c.status)}</dd>
        <dt>Especie</dt><dd>${esc(c.species)}${c.type ? " (" + esc(c.type) + ")" : ""}</dd>
        <dt>Género</dt><dd>${esc(c.gender)}</dd>
        <dt>Origen</dt><dd>${esc(c.origin?.name)}</dd>
        <dt>Ubicación</dt><dd>${esc(c.location?.name)}</dd>
        <dt>Episodios</dt><dd>${esc(c.episode?.length ?? 0)}</dd>
        <dt>ID</dt><dd>${esc(c.id)}</dd>
      </dl>
    </div>`;
  dialog.showModal();
}

$("#detailClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close(); // clic en el fondo cierra
});

const charBox = $("#charResults");
function openFromCard(event) {
  const card = event.target.closest(".card.clickable");
  if (!card) return;
  const item = charBox._data?.find((c) => String(c.id) === card.dataset.id);
  if (item) openDetail(item);
}
charBox.addEventListener("click", openFromCard);
charBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter") openFromCard(e);
});

/* =========================================================
   LOCALIDADES
   ========================================================= */
let locPath = "/locations";
let locPage = 1;

function locationCard(l) {
  return `
    <article class="card">
      <div class="body">
        <h3>🪐 ${esc(l.name)}</h3>
        <span class="tag">${esc(l.type || "—")}</span>
        <span class="meta">Dimensión: ${esc(l.dimension || "—")}</span>
        <span class="meta">Residentes: ${esc(l.residents?.length ?? 0)}</span>
        <span class="meta">ID: ${esc(l.id)}</span>
      </div>
    </article>`;
}

async function loadLocations(path = "/locations", page = 1) {
  locPath = path;
  locPage = page;
  const box = $("#locResults");
  showLoading(box);
  $("#locInfo").textContent = "Buscando…";
  $("#locPager").innerHTML = "";

  try {
    const url = page > 1 ? `${path}?page=${page}` : path;
    const data = await api(url);
    const list = data.results ?? [data];

    $("#locInfo").textContent =
      data.info?.count !== undefined
        ? `${data.info.count} localidades encontradas.`
        : "1 localidad encontrada.";
    box.innerHTML = list.map(locationCard).join("");
    renderPager($("#locPager"), page, data.info?.pages);
  } catch (error) {
    $("#locInfo").textContent = "";
    showMessage(box, friendly(error), isNotFound(error) ? "empty" : "error");
  }
}

$("#locForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const mode = $("#locMode").value;
  const value = $("#locText").value.trim();
  if (!value) return loadLocations();

  const paths = {
    name: `/locations/name/${enc(value)}`,
    dimension: `/locations/dimension/${enc(value)}`,
    id: `/locations/${enc(value)}`,
  };
  loadLocations(paths[mode]);
});

$("#locReset").addEventListener("click", () => {
  $("#locText").value = "";
  loadLocations();
});

$("#locPager").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-dir]");
  if (!btn) return;
  loadLocations(locPath, locPage + Number(btn.dataset.dir));
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================================================
   MIS PERSONAJES (CRUD en memoria del servidor)
   ========================================================= */
let localList = [];

function localCard(c) {
  const img = c.image
    ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy" onerror="this.outerHTML='<div class=noimg>👽</div>'" />`
    : '<div class="noimg">👽</div>';
  return `
    <article class="card">
      ${img}
      <div class="body">
        <h3>${esc(c.name)}</h3>
        ${c.status ? statusDot(c.status) : ""}
        <span class="meta">${esc([c.species, c.gender].filter(Boolean).join(" · ") || "Sin más datos")}</span>
        <span class="meta">ID local: ${esc(c.id)}</span>
        <div class="actions">
          <button class="btn ghost small" data-edit="${esc(c.id)}">Editar</button>
          <button class="btn danger small" data-del="${esc(c.id)}">Eliminar</button>
        </div>
      </div>
    </article>`;
}

async function loadLocal() {
  const box = $("#localResults");
  try {
    localList = await api("/characters/local");
    if (!localList.length) {
      return showMessage(box, "Aún no has creado personajes. Usa el formulario de arriba.");
    }
    box.innerHTML = localList.map(localCard).join("");
  } catch (error) {
    showMessage(box, error.message, "error");
  }
}

function resetLocalForm() {
  $("#localForm").reset();
  $("#localId").value = "";
  $("#localSubmit").textContent = "Crear personaje";
  $("#localCancel").hidden = true;
}
$("#localCancel").addEventListener("click", resetLocalForm);

// Crear (POST) o editar (PUT) según exista un ID oculto en el formulario.
$("#localForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = {
    name: $("#lName").value.trim(),
    status: $("#lStatus").value,
    species: $("#lSpecies").value.trim(),
    gender: $("#lGender").value,
    image: $("#lImage").value.trim(),
  };
  Object.keys(body).forEach((key) => body[key] === "" && delete body[key]);

  const id = $("#localId").value;
  try {
    await api(id ? `/characters/local/${enc(id)}` : "/characters/local", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    toast(id ? "Personaje actualizado" : "Personaje creado");
    resetLocalForm();
    loadLocal();
  } catch (error) {
    toast(error.message, true);
  }
});

$("#localResults").addEventListener("click", async (e) => {
  const edit = e.target.closest("[data-edit]");
  const del = e.target.closest("[data-del]");

  if (edit) {
    const c = localList.find((x) => String(x.id) === edit.dataset.edit);
    if (!c) return;
    $("#localId").value = c.id;
    $("#lName").value = c.name || "";
    $("#lStatus").value = c.status || "";
    $("#lSpecies").value = c.species || "";
    $("#lGender").value = c.gender || "";
    $("#lImage").value = c.image || "";
    $("#localSubmit").textContent = "Guardar cambios";
    $("#localCancel").hidden = false;
    $("#lName").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (del && confirm("¿Eliminar este personaje de la memoria?")) {
    try {
      await api(`/characters/local/${enc(del.dataset.del)}`, { method: "DELETE" });
      toast("Personaje eliminado");
      if ($("#localId").value === del.dataset.del) resetLocalForm();
      loadLocal();
    } catch (error) {
      toast(error.message, true);
    }
  }
});

/* ---------- Inicio ---------- */
syncCharMode();
loadCharacters();