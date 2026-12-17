// Simulación de un módulo de ventas: valida el stock, calcula el total,
// guarda la venta y registra un movimiento por cada variante.
// Idioma: los botones cambian html[lang], el título y avisan con el evento "langchange".
(() => {
  const TITLE = { es: 'Lautaro Zalazar, desarrollador full stack', en: 'Lautaro Zalazar, full-stack developer' };
  const page = document.body.dataset.page === 'tour' ? { es: 'Recorrido · ', en: 'Tour · ' } : { es: '', en: '' };
  const apply = () => {
    const l = document.documentElement.lang;
    document.title = page[l] + TITLE[l];
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  };
  document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => {
    document.documentElement.lang = b.dataset.lang;
    try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {}
    apply();
    document.dispatchEvent(new Event('langchange'));
  }));
  apply();
})();

(() => {
  if (!document.getElementById('till')) return;
  const T = {
    es: { left: 'Stock', low: 'Stock bajo', less: 'Quitar uno de', more: 'Agregar uno de', recv: 'Recibe la venta', check: 'Valida el stock', calc: 'Calcula el total', save: 'Guarda la venta', move: 'Actualiza el stock', units: n => n === 1 ? '1 unidad' : `${n} unidades`, ok: 'Alcanza para todos los productos', calcD: (s, d) => `${s} menos ${d} de descuento`, skip: 'No se ejecuta', wait: 'Esperando una venta',
      empty: 'Agregá al menos un producto.', noStock: (n, q) => `No hay stock suficiente de ${n}. Quedan ${q}.`, after: (n, q, r) => `${n}: −${q}, quedan ${r}`,
      title: 'Lautaro Zalazar, desarrollador full stack' },
    en: { left: 'In stock', low: 'Low stock', less: 'Remove one', more: 'Add one', recv: 'Receives the sale', check: 'Checks stock', calc: 'Calculates the total', save: 'Saves the sale', move: 'Updates stock', units: n => n === 1 ? '1 unit' : `${n} units`, ok: 'Enough for every product', calcD: (s, d) => `${s} minus ${d} discount`, skip: 'Does not run', wait: 'Waiting for a sale',
      empty: 'Add at least one product.', noStock: (n, q) => `Not enough stock for ${n}. ${q} left.`, after: (n, q, r) => `${n}: −${q}, ${r} left`,
      title: 'Lautaro Zalazar, full-stack developer' }
  };
  const catalog = () => [
    { id: 'rem', name: { es: 'Remera negra, M', en: 'Black T‑shirt, M' }, price: 18000, stock: 6, min: 2, qty: 0 },
    { id: 'buz', name: { es: 'Buzo gris, L', en: 'Grey hoodie, L' }, price: 42000, stock: 3, min: 1, qty: 0 },
    { id: 'jea', name: { es: 'Jean azul, 42', en: 'Blue jeans, 42' }, price: 55000, stock: 4, min: 2, qty: 0 }
  ];
  const $ = id => document.getElementById(id);
  let items = catalog(), seq = 1041, sale = null, error = null; // sale: última venta aceptada o rechazada
  const lang = () => document.documentElement.lang;
  const money = n => new Intl.NumberFormat(lang() === 'es' ? 'es-AR' : 'en-US', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

  function record() {
    const chosen = items.filter(i => i.qty > 0);
    if (!chosen.length) { error = { key: 'empty' }; return false; }
    const short = chosen.find(i => i.stock < i.qty);
    const units = chosen.reduce((s, i) => s + i.qty, 0);
    if (short) {
      error = { key: 'noStock', item: short, left: short.stock };
      sale = { rejected: error, units };
      return true;
    }
    const subtotal = chosen.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = $('discount').checked ? Math.round(subtotal * 0.1) : 0;
    chosen.forEach(i => { i.stock -= i.qty; });
    sale = { n: ++seq, units, subtotal, discount, total: subtotal - discount,
      lines: chosen.map(i => ({ name: i.name, qty: i.qty, price: i.price, after: i.stock })) };
    items.forEach(i => { i.qty = 0; });
    error = null;
    return true;
  }

  function render() {
    const l = lang(), t = T[l];
    const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    $('items').innerHTML = items.map(i => `<div class="item"><div>${i.name[l]}<small>${money(i.price)}. ${i.stock <= i.min ? `<span class="low">${t.low}: ${i.stock}</span>` : `${t.left}: ${i.stock}`}</small></div>
      <div class="qty"><button type="button" data-k="${i.id}-" aria-label="${t.less}: ${i.name[l]}">−</button><output>${i.qty}</output><button type="button" data-k="${i.id}+" aria-label="${t.more}: ${i.name[l]}">+</button></div></div>`).join('');
    if (active) { const b = document.querySelector(`[data-k="${active}"]`); if (b) b.focus(); }
    $('error').textContent = !error ? '' : error.key === 'empty' ? t.empty : t.noStock(error.item.name[l], error.left);
    const step = (state, title, ...lines) => `<li class="${state}"><b>${title}</b>${lines.map(x => `<span>${x}</span>`).join('')}</li>`;
    const names = [t.recv, t.check, t.calc, t.save, t.move];
    let out;
    if (!sale) out = names.map((n, i) => step('idle', n, ...(i ? [] : [t.wait])));
    else if (sale.rejected) out = [step('done', names[0], t.units(sale.units)),
      step('fail', names[1], t.noStock(sale.rejected.item.name[l], sale.rejected.left)), ...names.slice(2).map(n => step('idle', n, t.skip))];
    else out = [step('done', names[0], t.units(sale.units)), step('done', names[1], t.ok),
      step('done', names[2], `<strong>${money(sale.total)}</strong>`, ...(sale.discount ? [t.calcD(money(sale.subtotal), money(sale.discount))] : [])),
      step('done', names[3], `${l === 'es' ? 'N.º' : 'No.'} ${sale.n}`),
      step('done', names[4], ...sale.lines.map(x => t.after(x.name[l], x.qty, x.after)))];
    $('steps').innerHTML = out.join('');
  }

  $('items').addEventListener('click', e => {
    const k = e.target.dataset.k; if (!k) return;
    const i = items.find(x => x.id === k.slice(0, 3));
    i.qty = Math.min(9, Math.max(0, i.qty + (k.endsWith('+') ? 1 : -1)));
    error = null; $('steps').classList.remove('run'); render();
  });
  $('till').addEventListener('submit', e => {
    e.preventDefault();
    const ran = record(); render();
    $('steps').classList.toggle('run', ran);
  });
  $('restock').addEventListener('click', () => { items = catalog(); sale = null; error = null; render(); });
  document.addEventListener('langchange', render);

  items[0].qty = 2; items[2].qty = 1; record(); items[0].qty = 1; render();
})();
