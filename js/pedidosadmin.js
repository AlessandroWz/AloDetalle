// Pedidos (admin): solo con sesión de admin (demo; ver login.js)
let logged = false, role = null;
try { logged = localStorage.getItem('loggedIn') === 'true'; role = localStorage.getItem('role'); } catch (e) {}
if (!logged) window.location.replace('login.html');
else if (role !== 'admin') window.location.replace('index.html');

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- Datos de ejemplo (los del diseño). Luego vendrán del backend ----------
const ORDERS = [
  { id: 'ALO-001', cliente: 'Sofía Ramírez', tel: '+51 901 234 567', pack: 'Pack Bienestar - Spa...', rep: 'Diego Rivas', estado: 'camino', total: 59, fecha: '2026-03-29' },
  { id: 'ALO-002', cliente: 'Rodrigo Pino', tel: '+51 902 345 678', pack: 'Pack Reconecta - Rec...', rep: 'Diego Rivas', estado: 'asignado', total: 49, fecha: '2026-03-29' },
  { id: 'ALO-003', cliente: 'Valeria Luna', tel: '+51 903 456 789', pack: 'Pack Caja Astral - Sig...', rep: 'Fátima Quispe', estado: 'camino', total: 65, fecha: '2026-03-29' },
  { id: 'ALO-004', cliente: 'Jhon Paredes', tel: '+51 904 567 890', pack: 'Pack Ejecutivo - Escrit...', rep: 'Fátima Quispe', estado: 'entregado', total: 75, fecha: '2026-03-29' },
  { id: 'ALO-005', cliente: 'Ana Luz Pedraza', tel: '+51 905 678 901', pack: 'Pack Virgo - Orden de...', rep: '', estado: 'confirmado', total: 55, fecha: '2026-03-30' },
];
const STATUS = { confirmado: 'Confirmado', asignado: 'Asignado', camino: 'En Camino', entregado: 'Entregado' };

// ---------- Tabla con filtros ----------
function render() {
  const term = ($('q').value || '').trim().toLowerCase();
  const est = $('f-estado').value, rep = $('f-rep').value;
  const rows = ORDERS.filter((o) =>
    (!term || [o.id, o.cliente, o.pack].some((v) => v.toLowerCase().includes(term))) &&
    (!est || o.estado === est) &&
    (!rep || (rep === 'none' ? !o.rep : o.rep === rep)));
  $('rows').innerHTML = rows.length ? rows.map((o) => `
    <tr>
      <td class="chk"><input type="checkbox" class="sel" aria-label="Seleccionar ${esc(o.id)}" /></td>
      <td><span class="chip">${esc(o.id)}</span></td>
      <td class="cli"><b>${esc(o.cliente)}</b><small>${esc(o.tel)}</small></td>
      <td class="pack">${esc(o.pack)}</td>
      <td>${o.rep ? `<span class="rep"><i aria-hidden="true"></i>${esc(o.rep)}</span>` : '<span class="rep rep--none">Sin asignar</span>'}</td>
      <td><span class="pill pill--${o.estado}">${STATUS[o.estado]}</span></td>
      <td class="tot"><b>$${o.total}</b></td>
      <td class="fecha">${esc(o.fecha)}</td>
      <td><div class="acts"><button type="button" data-act="ver" data-id="${esc(o.id)}">Ver</button><button type="button" data-act="asignar" data-id="${esc(o.id)}">Asignar</button></div></td>
    </tr>`).join('') : '<tr><td colspan="9" class="empty">No se encontraron pedidos.</td></tr>';
  $('all').checked = false;
}
render();
['q', 'f-estado', 'f-rep'].forEach((id) => $(id).addEventListener('input', render));
$('top-search').addEventListener('input', (e) => { $('q').value = e.target.value; render(); });

// Seleccionar todos
$('all').addEventListener('change', (e) => document.querySelectorAll('.sel').forEach((c) => { c.checked = e.target.checked; }));

// Ver / Asignar: pendientes de conectar con las pantallas de detalle y con el backend
$('rows').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (b) console.log(b.dataset.act, b.dataset.id); // TODO: abrir detalle / asignar repartidor
});

// Contador de pedidos por confirmar en el menú
const conf = ORDERS.filter((o) => o.estado === 'confirmado').length;
$('pend-count').textContent = String(conf);
$('pend-count').hidden = conf === 0;

// ---------- Menú móvil y cerrar sesión ----------
$('burger').addEventListener('click', () => {
  const open = $('side').classList.toggle('open');
  $('burger').setAttribute('aria-expanded', String(open));
});
$('logout').addEventListener('click', () => {
  try { localStorage.removeItem('loggedIn'); localStorage.removeItem('role'); } catch (e) {}
  window.location.href = 'login.html';
});