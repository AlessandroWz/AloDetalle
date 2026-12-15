// Usuarios (admin): solo con sesión de admin (demo; ver login.js)
let logged = false, role = null;
try { logged = localStorage.getItem('loggedIn') === 'true'; role = localStorage.getItem('role'); } catch (e) {}
if (!logged) window.location.replace('login.html');
else if (role !== 'admin') window.location.replace('index.html');

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- Datos de ejemplo (los del diseño). Luego vendrán del backend ----------
const USERS = [
  { id: 1, nombre: 'Ana García', tel: '+51 987 654 321', email: 'admin@alodetalle.com', rol: 'admin', asignados: null, estado: 'activo', acceso: 'Hace 5 min' },
  { id: 2, nombre: 'Luis Mendoza', tel: '+51 912 345 678', email: 'luis@alodetalle.com', rol: 'empleado', asignados: null, estado: 'activo', acceso: 'Hace 2h' },
  { id: 3, nombre: 'Carla Torres', tel: '+51 955 111 222', email: 'carla@alodetalle.com', rol: 'empleado', asignados: null, estado: 'activo', acceso: 'Ayer' },
  { id: 4, nombre: 'Diego Rivas', tel: '+51 944 333 444', email: 'diego@alodetalle.com', rol: 'repartidor', asignados: { n: 3, zona: 'Miraflores' }, estado: 'activo', acceso: 'Hace 30 min' },
  { id: 5, nombre: 'Fátima Quispe', tel: '+51 933 555 666', email: 'fatima@alodetalle.com', rol: 'repartidor', asignados: { n: 1, zona: 'Lima Centro' }, estado: 'activo', acceso: 'Hace 1h' },
];
const ROLES = { admin: 'Admin', empleado: 'Empleado', repartidor: 'Repartidor' };

// ---------- Tabla con filtros ----------
function render() {
  const term = ($('q').value || '').trim().toLowerCase();
  const est = $('f-estado').value, rol = $('f-rol').value;
  const rows = USERS.filter((u) =>
    (!term || [u.nombre, u.email, u.tel].some((v) => v.toLowerCase().includes(term))) &&
    (!est || u.estado === est) &&
    (!rol || u.rol === rol));

  $('rows').innerHTML = rows.length ? rows.map((u) => `
    <tr class="${u.estado === 'inactivo' ? 'is-off' : ''}">
      <td><div class="u"><i aria-hidden="true"></i><div><b>${esc(u.nombre)}</b><small>${esc(u.tel)}</small></div></div></td>
      <td class="mail">${esc(u.email)}</td>
      <td><span class="pill pill--${u.rol}">${ROLES[u.rol]}</span></td>
      <td>${u.asignados ? `<div class="asig"><b>${u.asignados.n} ${u.asignados.n === 1 ? 'activo' : 'activos'}</b><small>${esc(u.asignados.zona)}</small></div>` : ''}</td>
      <td><span class="est est--${u.estado}">${u.estado === 'activo' ? 'Activo' : 'Inactivo'}</span></td>
      <td class="ult">${esc(u.acceso)}</td>
      <td><div class="acts">
        <button type="button" data-act="toggle" data-id="${u.id}">${u.estado === 'activo' ? 'Desactivar' : 'Activar'}</button>
        <button type="button" class="danger" data-act="del" data-id="${u.id}">Eliminar</button>
      </div></td>
    </tr>`).join('') : '<tr><td colspan="7" class="empty">No se encontraron usuarios.</td></tr>';
}
render();
['q', 'f-estado', 'f-rol'].forEach((id) => $(id).addEventListener('input', render));
$('top-search').addEventListener('input', (e) => { $('q').value = e.target.value; render(); });

// Activar / desactivar y eliminar (solo en memoria; luego se conectará con el backend)
$('rows').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const i = USERS.findIndex((u) => String(u.id) === b.dataset.id);
  if (i < 0) return;
  if (b.dataset.act === 'toggle') {
    USERS[i].estado = USERS[i].estado === 'activo' ? 'inactivo' : 'activo';
  } else if (b.dataset.act === 'del') {
    if (!confirm(`¿Eliminar a ${USERS[i].nombre}? Esta acción no se puede deshacer.`)) return;
    USERS.splice(i, 1);
  }
  render();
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