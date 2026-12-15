// Vista Repartidor "Mis Entregas" (demo): solo con sesión de admin (demo; ver login.js)
let logged = false, role = null;
try { logged = localStorage.getItem('loggedIn') === 'true'; role = localStorage.getItem('role'); } catch (e) {}
if (!logged) window.location.replace('login.html');
else if (role !== 'admin') window.location.replace('index.html');

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- Datos de ejemplo (los del diseño). Luego vendrán del backend ----------
const ME = { nombre: 'Ana', zona: '' };
// Pedidos del repartidor: { id, cliente, pack, estado: 'asignado' | 'camino' | 'entregado', ganancia }
const ORDERS = [];
const STATUS = { asignado: 'Asignado', camino: 'En Camino', entregado: 'Entregado' };

// ---------- Saludo ----------
$('saludo').textContent = `Hola ${ME.nombre} 👋`;
$('sub').textContent = `Zona: ${ME.zona || 'Sin zona asignada'} · ${ORDERS.length} pedidos hoy`;

// ---------- Tarjetas de resumen ----------
const count = (e) => ORDERS.filter((o) => o.estado === e).length;
const ganancias = ORDERS.filter((o) => o.estado === 'entregado').reduce((t, o) => t + (o.ganancia || 0), 0);
const KPIS = [
  { ico: '📋', n: count('asignado'), label: 'Asignados' },
  { ico: '🛵', n: count('camino'), label: 'En Camino' },
  { ico: '✅', n: count('entregado'), label: 'Entregados' },
  { ico: '💵', n: `$${ganancias}`, label: 'Ganancias Est.' },
];
$('kpis').innerHTML = KPIS.map((k) => `
  <article class="kpi"><i aria-hidden="true">${k.ico}</i><strong>${k.n}</strong><span>${k.label}</span></article>`).join('');

// ---------- Lista de pedidos (con búsqueda) ----------
function renderOrders(q = '') {
  const term = q.trim().toLowerCase();
  const rows = ORDERS.filter((o) => !term || [o.id, o.cliente, o.pack].some((v) => v.toLowerCase().includes(term)));
  $('ents').innerHTML = rows.map((o) => `
    <article class="ent">
      <span class="chip">${esc(o.id)}</span>
      <div class="cli"><b>${esc(o.cliente)}</b><small>${esc(o.pack)}</small></div>
      <span class="pill pill--${o.estado}">${STATUS[o.estado]}</span>
    </article>`).join('');
  $('vacio').hidden = rows.length > 0;
}
renderOrders();
$('top-search').addEventListener('input', (e) => renderOrders(e.target.value));

// ---------- Disponible ----------
$('disp').addEventListener('change', (e) => {
  console.log('disponible:', e.target.checked); // TODO: guardar en el backend
});

// ---------- Menú móvil y cerrar sesión ----------
$('burger').addEventListener('click', () => {
  const open = $('side').classList.toggle('open');
  $('burger').setAttribute('aria-expanded', String(open));
});
$('logout').addEventListener('click', () => {
  try { localStorage.removeItem('loggedIn'); localStorage.removeItem('role'); } catch (e) {}
  window.location.href = 'login.html';
});