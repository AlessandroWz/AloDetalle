// Productos (admin): solo con sesión de admin (demo; ver login.js)
let logged = false, role = null;
try { logged = localStorage.getItem('loggedIn') === 'true'; role = localStorage.getItem('role'); } catch (e) {}
if (!logged) window.location.replace('login.html');
else if (role !== 'admin') window.location.replace('index.html');

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- Datos de ejemplo (los del diseño). Luego vendrán del backend ----------
// "img" es opcional: si lo pones, se muestra la foto en lugar del color de fondo.
const BASE = { cat: 'Bienestar & Calma', nombre: 'Pack Bienestar - Spa en Casa', desc: 'Un momento de calma envuelto en aroma que cuida el alma.', precio: 59, antes: 75, stock: 18, img: '', activo: true, destacado: false };
const PRODUCTS = [
  { id: 1, tipo: 'pack', color: '#e3e8e6', destacado: true },
  { id: 2, tipo: 'pack', color: '#e3e8e6' },
  { id: 3, tipo: 'pack', color: '#e4dbf0', destacado: true },
  { id: 4, tipo: 'pack', color: '#e4dbf0' },
  { id: 5, tipo: 'pack', color: '#d5e9dc', destacado: true },
  { id: 6, tipo: 'pack', color: '#f2e9da' },
  { id: 7, tipo: 'pack', color: '#c8ccd0' },
  { id: 8, tipo: 'pack', color: '#c9d8fb', activo: false },
  { id: 9, tipo: 'articulo', color: '#e6ebe8', destacado: true },
  { id: 10, tipo: 'articulo', color: '#f2e8d9' },
  { id: 11, tipo: 'articulo', color: '#f2e8d9' },
].map((p) => ({ ...BASE, ...p }));
const TIPOS = { pack: 'PACK', articulo: 'ARTÍCULO' };

const EYE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>';
const EYE_ON = EYE + '</svg>';
const EYE_OFF = EYE + '<path d="M3 3l18 18"/></svg>';

// ---------- Fecha y categorías ----------
$('today').textContent = new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
$('f-cat').innerHTML = '<option value="">Todas las categorías</option>' +
  [...new Set(PRODUCTS.map((p) => p.cat))].map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

// ---------- Tarjetas de resumen ----------
function renderStats() {
  const S = [
    { n: PRODUCTS.length, label: 'Total Productos', c: '#f8f3e4' },
    { n: PRODUCTS.filter((p) => p.activo).length, label: 'Activos', c: '#eef2ef' },
    { n: PRODUCTS.filter((p) => p.destacado).length, label: 'Destacados', c: '#edf4ee' },
    { n: PRODUCTS.filter((p) => p.stock > 0).length, label: 'En Stock', c: '#edf0fb' },
  ];
  $('stats').innerHTML = S.map((s) => `<article class="stat" style="--c:${s.c}"><strong>${s.n}</strong><span>${s.label}</span></article>`).join('');
}

// ---------- Productos con filtros ----------
function render() {
  const term = ($('q').value || '').trim().toLowerCase();
  const cat = $('f-cat').value, tipo = $('f-tipo').value;
  const rows = PRODUCTS.filter((p) =>
    (!term || [p.nombre, p.cat, p.desc].some((v) => v.toLowerCase().includes(term))) &&
    (!cat || p.cat === cat) &&
    (!tipo || p.tipo === tipo));

  $('grid').innerHTML = rows.length ? rows.map((p) => `
    <article class="pcard ${p.activo ? '' : 'is-off'}">
      <div class="pimg" style="--c:${esc(p.color)}">
        ${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" />` : ''}
        <button type="button" class="eye" data-act="eye" data-id="${p.id}" aria-label="${p.activo ? 'Ocultar de la tienda' : 'Mostrar en la tienda'}">${p.activo ? EYE_ON : EYE_OFF}</button>
        <span class="tipo">🎁 ${TIPOS[p.tipo]}</span>
      </div>
      <div class="pbody">
        <span class="pcat">${esc(p.cat)}</span>
        <h3 class="pname">${esc(p.nombre)}</h3>
        <p class="pdesc">${esc(p.desc)}</p>
        <span class="pstock ${p.stock > 0 ? '' : 'pstock--out'}">${p.stock > 0 ? `${p.stock} en stock` : 'Agotado'}</span>
        <div class="pfoot">
          <span class="price"><b>$${p.precio}</b>${p.antes ? `<small>$${p.antes}</small>` : ''}</span>
          <span class="pact">
            <button type="button" class="pbtn" data-act="edit" data-id="${p.id}" aria-label="Editar">✏️</button>
            <button type="button" class="pbtn pbtn--del" data-act="del" data-id="${p.id}" aria-label="Eliminar">🗑️</button>
          </span>
        </div>
      </div>
    </article>`).join('') : '<p class="empty">No se encontraron productos.</p>';
}
renderStats();
render();
['q', 'f-cat', 'f-tipo'].forEach((id) => $(id).addEventListener('input', render));
$('top-search').addEventListener('input', (e) => { $('q').value = e.target.value; render(); });

// Mostrar/ocultar, editar y eliminar (solo en memoria; luego se conectará con el backend)
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const i = PRODUCTS.findIndex((p) => String(p.id) === b.dataset.id);
  if (i < 0) return;
  if (b.dataset.act === 'eye') {
    PRODUCTS[i].activo = !PRODUCTS[i].activo;
  } else if (b.dataset.act === 'del') {
    if (!confirm(`¿Eliminar "${PRODUCTS[i].nombre}"? Esta acción no se puede deshacer.`)) return;
    PRODUCTS.splice(i, 1);
  } else {
    console.log('editar producto', PRODUCTS[i].id); // TODO: abrir formulario de edición
    return;
  }
  renderStats();
  render();
});

// ---------- Vista cuadrícula / lista ----------
document.querySelectorAll('.vbtn').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.vbtn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('grid').classList.toggle('is-list', b.dataset.view === 'list');
}));

// ---------- Menú móvil y cerrar sesión ----------
$('burger').addEventListener('click', () => {
  const open = $('side').classList.toggle('open');
  $('burger').setAttribute('aria-expanded', String(open));
});
$('logout').addEventListener('click', () => {
  try { localStorage.removeItem('loggedIn'); localStorage.removeItem('role'); } catch (e) {}
  window.location.href = 'login.html';
});