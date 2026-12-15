// Dashboard de administrador: solo con sesión de admin (demo; ver login.js)
let logged = false, role = null;
try { logged = localStorage.getItem('loggedIn') === 'true'; role = localStorage.getItem('role'); } catch (e) {}
if (!logged) window.location.replace('login.html');
else if (role !== 'admin') window.location.replace('index.html');

const $ = (id) => document.getElementById(id);

// ---------- Datos de ejemplo (los del diseño). Luego vendrán del backend ----------
const STATS = [
  { n: '8', label: 'Pedidos Totales', delta: '↑ 12% vs ayer', c: '#fbf8f2' },
  { n: '3', label: 'En Camino', delta: '↑ 3 nuevos', c: '#f6f8f8' },
  { n: '1', label: 'Entregados Hoy', delta: '↑ 8% vs ayer', c: '#eff5f2' },
  { n: '$451', label: 'Ingresos del Día', delta: '↑ 18% vs ayer', c: '#f0f5ff' },
];
const ORDERS = [
  { id: 'ALO-008', cliente: 'Lucia Benites', pack: 'Pack Bienestar', estado: 'camino', total: 59 },
  { id: 'ALO-007', cliente: 'Paola Vera', pack: 'Pack Explorador', estado: 'cancelado', total: 45 },
  { id: 'ALO-006', cliente: 'Mario Castillo', pack: 'Pack Social', estado: 'pendiente', total: 89 },
];
const STATUS = { camino: 'En Camino', cancelado: 'Cancelado', pendiente: 'Pendiente', entregado: 'Entregado' };
const ACTIVITY = [
  { html: '<b>ALO-008</b> asignado a Fátima Quispe', time: 'Hace 10 min', c: '#d0a23e' },
  { html: 'Nuevo pedido <b>ALO-006</b> de Mario Castillo', time: 'Hace 25 min', c: '#8fada6' },
  { html: '<b>ALO-004</b> entregado exitosamente', time: 'Hace 1h', c: '#2e7d52' },
];
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- Fecha de hoy ----------
$('today').textContent = new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// ---------- Tarjetas ----------
$('stats').innerHTML = STATS.map((s) => `
  <article class="stat" style="--c:${s.c}">
    <strong>${s.n}</strong><span>${s.label}</span><em>${s.delta}</em>
  </article>`).join('');

// ---------- Pedidos recientes (con búsqueda) ----------
function renderOrders(q = '') {
  const term = q.trim().toLowerCase();
  const rows = ORDERS.filter((o) => !term || [o.id, o.cliente, o.pack].some((v) => v.toLowerCase().includes(term)));
  $('orders').innerHTML = rows.length
    ? rows.map((o) => `
      <tr>
        <td class="id">${esc(o.id)}</td>
        <td class="cli"><b>${esc(o.cliente)}</b></td>
        <td><b>${esc(o.pack)}</b></td>
        <td><span class="pill pill--${o.estado}">${STATUS[o.estado]}</span></td>
        <td><b>$${o.total}</b></td>
      </tr>`).join('')
    : '<tr><td colspan="5" class="empty">No se encontraron pedidos.</td></tr>';
}
renderOrders();
$('search').addEventListener('input', (e) => renderOrders(e.target.value));

// Contador de pendientes en el menú
const pend = ORDERS.filter((o) => o.estado === 'pendiente').length;
$('pend-count').textContent = String(pend);
$('pend-count').hidden = pend === 0;

// ---------- Actividad reciente ----------
$('activity').innerHTML = ACTIVITY.map((a) => `
  <li style="--c:${a.c}"><i aria-hidden="true"></i><div><p>${a.html}</p><small>${a.time}</small></div></li>`).join('');

// ---------- Menú móvil y cerrar sesión ----------
$('burger').addEventListener('click', () => {
  const open = $('side').classList.toggle('open');
  $('burger').setAttribute('aria-expanded', String(open));
});
$('logout').addEventListener('click', () => {
  try { localStorage.removeItem('loggedIn'); localStorage.removeItem('role'); } catch (e) {}
  window.location.href = 'login.html';
});