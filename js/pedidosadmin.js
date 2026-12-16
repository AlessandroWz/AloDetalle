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
const STATUS = { confirmado: 'Confirmado', asignado: 'Asignado', camino: 'En Camino', entregado: 'Entregado', cancelado: 'Cancelado' };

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

// ---------- Detalle del pedido (botón "Ver") ----------
const REPS = [
  { nombre: 'Diego Rivas', zona: 'Miraflores' },
  { nombre: 'Fátima Quispe', zona: 'Lima Centro' },
]; // luego vendrán del backend
const pd = $('pd');
let current = null; // pedido abierto en el detalle

$('pd-estado').innerHTML = Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('pd-rep').innerHTML = '<option value="">Sin asignar</option>' + REPS.map((r) => `<option>${esc(r.nombre)}</option>`).join('');

function openDetail(id) {
  const o = ORDERS.find((x) => x.id === id);
  if (!o) return;
  current = o;
  const cant = o.cant || 1;
  $('pd-title').textContent = `Pedido ${o.id}`;
  $('pd-cliente').textContent = o.cliente;
  $('pd-tel').textContent = o.tel;
  $('pd-fecha').textContent = o.fecha;
  $('pd-pago').textContent = o.pago || '—';
  $('pd-dir').textContent = o.direccion || '—';
  $('pd-msg').textContent = o.mensaje ? `“${o.mensaje}”` : 'Sin mensaje';
  $('pd-pack').textContent = o.pack;
  $('pd-precio').textContent = `$${o.total}`;
  $('pd-cant').textContent = `x ${cant} ${cant === 1 ? 'unidad' : 'unidades'}`;
  $('pd-total').textContent = `$${o.total}`;
  $('pd-estado').value = o.estado;
  const sel = $('pd-rep');
  if (o.rep && ![...sel.options].some((op) => op.value === o.rep)) sel.add(new Option(o.rep, o.rep));
  sel.value = o.rep;
  $('pd-cancelar').hidden = o.estado === 'entregado' || o.estado === 'cancelado';
  pd.showModal();
  $('pd-estado').focus();
}

// Ver abre el detalle del pedido; Asignar abre la ventana de asignar repartidor
$('rows').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  if (b.dataset.act === 'asignar') openAsignar(b.dataset.id);
  else openDetail(b.dataset.id);
});

// Al elegir repartidor, el estado pasa a Asignado (y vuelve a Confirmado si se quita)
$('pd-rep').addEventListener('change', () => {
  const est = $('pd-estado');
  if ($('pd-rep').value && est.value === 'confirmado') est.value = 'asignado';
  else if (!$('pd-rep').value && est.value === 'asignado') est.value = 'confirmado';
});

// Guardar cambios (solo en memoria; luego se conectará con el backend)
$('pd-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!current) return;
  current.estado = $('pd-estado').value;
  current.rep = $('pd-rep').value;
  pd.close();
  render();
  updateCount();
});

// Cancelar pedido
$('pd-cancelar').addEventListener('click', () => {
  if (!current || !confirm(`¿Cancelar el pedido ${current.id}?`)) return;
  current.estado = 'cancelado';
  pd.close();
  render();
  updateCount();
});

// Cerrar
$('pd-x').addEventListener('click', () => pd.close());
$('pd-cerrar').addEventListener('click', () => pd.close());
pd.addEventListener('click', (e) => { if (e.target === pd) pd.close(); }); // clic fuera de la ventana

// ---------- Asignar repartidor (botón "Asignar") ----------
const asg = $('as');
let asgOrder = null; // pedido que se está asignando

$('as-rep').innerHTML = '<option value="" disabled>Selecciona un repartidor</option>' +
  REPS.map((r) => `<option value="${esc(r.nombre)}">${esc(r.nombre)} - ${esc(r.zona)}</option>`).join('');

function openAsignar(id) {
  const o = ORDERS.find((x) => x.id === id);
  if (!o) return;
  if (o.estado === 'entregado' || o.estado === 'cancelado') return openDetail(id); // ya no se puede asignar
  asgOrder = o;
  $('as-title').textContent = `Asignar Repartidor - ${o.id}`;
  $('as-cli').textContent = o.cliente;
  $('as-pack').textContent = o.pack;
  $('as-rep').value = o.rep || '';
  asg.showModal();
  $('as-rep').focus();
}

// Asignar (solo en memoria; luego se conectará con el backend)
$('as-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!asgOrder) return;
  asgOrder.rep = $('as-rep').value;
  if (asgOrder.estado === 'confirmado') asgOrder.estado = 'asignado';
  asg.close();
  render();
  updateCount();
});

// Cerrar
$('as-x').addEventListener('click', () => asg.close());
$('as-cancel').addEventListener('click', () => asg.close());
asg.addEventListener('click', (e) => { if (e.target === asg) asg.close(); }); // clic fuera de la ventana

// Contador de pedidos por confirmar en el menú
function updateCount() {
  const conf = ORDERS.filter((o) => o.estado === 'confirmado').length;
  $('pend-count').textContent = String(conf);
  $('pend-count').hidden = conf === 0;
}
updateCount();

// Pedido nuevo desde el formulario "Nuevo Pedido" (js/nuevopedido.js)
document.addEventListener('pedido:creado', (e) => {
  const o = e.detail;
  o.id = 'ALO-' + String(ORDERS.length + 1).padStart(3, '0');
  ORDERS.push(o);
  render();
  updateCount();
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