// Formulario "Nuevo Pedido" (ventana emergente compartida por las páginas de admin).
// Se abre con cualquier botón .newbtn o con un elemento que tenga data-nuevo-pedido.
// Al guardar emite el evento "pedido:creado" (detail = el pedido) para que la página lo agregue a su lista.
(function () {
  // Datos de ejemplo. Luego vendrán del catálogo y del backend
  const PACKS = [
    { nombre: 'Pack Bienestar – Spa en Casa', precio: 59 },
    { nombre: 'Pack Reconecta', precio: 49 },
    { nombre: 'Pack Caja Astral', precio: 65 },
    { nombre: 'Pack Ejecutivo', precio: 75 },
    { nombre: 'Pack Virgo', precio: 55 },
  ];
  const REPARTIDORES = ['Diego Rivas', 'Fátima Quispe'];
  const PAGOS = ['Mercado Pago', 'Yape / Plin', 'Tarjeta', 'Transferencia'];

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const $ = (id) => document.getElementById(id);

  const dlg = document.createElement('dialog');
  dlg.className = 'np';
  dlg.setAttribute('aria-labelledby', 'np-title');
  dlg.innerHTML = `
    <form id="np-form">
      <div class="np__head">
        <h2 id="np-title">Nuevo Pedido</h2>
        <button type="button" class="np__x" id="np-x" aria-label="Cerrar">✕</button>
      </div>

      <div class="np__row">
        <label class="np__f"><span>Nombre del cliente</span><input type="text" name="cliente" id="np-cliente" placeholder="Ej. Sofía Ramírez" required /></label>
        <label class="np__f"><span>Teléfono</span><input type="tel" name="tel" placeholder="+51 999 000 000" pattern="[0-9+ ()\\-]{7,20}" title="Solo números, espacios y +" required /></label>
      </div>

      <label class="np__f"><span>Pack</span>
        <select name="pack" id="np-pack">${PACKS.map((p, i) => `<option value="${i}">${esc(p.nombre)}</option>`).join('')}</select>
      </label>

      <label class="np__f"><span>Dirección de entrega</span><input type="text" name="direccion" placeholder="Ej. Av. Larco 1250, Miraflores" required /></label>

      <div class="np__row">
        <label class="np__f"><span>Fecha de entrega</span><input type="date" name="fecha" id="np-fecha" required /></label>
        <label class="np__f"><span>Repartidor</span>
          <select name="rep"><option value="">Sin asignar</option>${REPARTIDORES.map((r) => `<option>${esc(r)}</option>`).join('')}</select>
        </label>
      </div>

      <label class="np__f"><span>Mensaje de tarjeta</span><textarea name="mensaje" rows="3" placeholder="Ej. Para ti, que mereces todo lo bueno..."></textarea></label>

      <div class="np__row">
        <label class="np__f"><span>Total</span><input type="number" name="total" id="np-total" min="0" step="0.01" required /></label>
        <label class="np__f"><span>Método de pago</span>
          <select name="pago">${PAGOS.map((m) => `<option>${esc(m)}</option>`).join('')}</select>
        </label>
      </div>

      <div class="np__foot">
        <button type="button" class="np__cancel" id="np-cancel">Cancelar</button>
        <button type="submit" class="np__ok">Crear Pedido</button>
      </div>
    </form>`;
  document.body.appendChild(dlg);

  const form = $('np-form');
  const setTotal = () => { $('np-total').value = PACKS[Number($('np-pack').value)].precio; };
  const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  function open() {
    form.reset();
    setTotal();
    $('np-fecha').min = today();
    dlg.showModal();
    $('np-cliente').focus();
  }

  let toastTimer;
  function toast(msg) {
    let t = $('np-toast');
    if (!t) { t = document.createElement('div'); t.id = 'np-toast'; t.className = 'np-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
  }

  $('np-pack').addEventListener('change', setTotal);
  $('np-x').addEventListener('click', () => dlg.close());
  $('np-cancel').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // clic fuera de la ventana

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const rep = f.get('rep') || '';
    const order = {
      cliente: f.get('cliente').trim(),
      tel: f.get('tel').trim(),
      pack: PACKS[Number(f.get('pack'))].nombre,
      direccion: f.get('direccion').trim(),
      fecha: f.get('fecha'),
      rep,
      mensaje: f.get('mensaje').trim(),
      total: Number(f.get('total')),
      pago: f.get('pago'),
      estado: rep ? 'asignado' : 'confirmado',
    };
    // La página que escuche el evento agrega el pedido a su lista y le pone el id (ver pedidosadmin.js)
    document.dispatchEvent(new CustomEvent('pedido:creado', { detail: order }));
    dlg.close();
    toast(order.id ? `Pedido ${order.id} creado` : 'Pedido creado');
  });

  document.querySelectorAll('.newbtn, [data-nuevo-pedido]').forEach((b) =>
    b.addEventListener('click', (e) => { e.preventDefault(); open(); }));
})();