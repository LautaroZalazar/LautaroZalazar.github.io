// Versión para el navegador de las reglas del módulo de ventas de DyM:
// valida stock, calcula el total y registra un movimiento por cada variante.
(() => {
  const T = {
    es: { left: 'Stock', low: 'Bajo mínimo', less: 'Quitar uno de', more: 'Agregar uno de', sub: 'Subtotal', disc: 'Descuento 10%', total: 'Total',
      empty: 'Agregá al menos un producto.', noStock: (n, q) => `No hay stock suficiente de ${n}. Quedan ${q}.`, after: 'quedan', none: 'Stock repuesto. Todavía no hay movimientos.', noSale: 'Registrá una venta para ver el comprobante.',
      title: 'Lautaro Zalazar, desarrollador full stack' },
    en: { left: 'In stock', low: 'Below minimum', less: 'Remove one', more: 'Add one', sub: 'Subtotal', disc: '10% discount', total: 'Total',
      empty: 'Add at least one product.', noStock: (n, q) => `Not enough stock for ${n}. ${q} left.`, after: 'left', none: 'Stock refilled. No movements yet.', noSale: 'Record a sale to see the receipt.',
      title: 'Lautaro Zalazar, full-stack developer' }
  };
  const catalog = () => [
    { id: 'rem', name: { es: 'Remera negra, M', en: 'Black T‑shirt, M' }, price: 18000, stock: 6, min: 2, qty: 0 },
    { id: 'buz', name: { es: 'Buzo gris, L', en: 'Grey hoodie, L' }, price: 42000, stock: 3, min: 1, qty: 0 },
    { id: 'jea', name: { es: 'Jean azul, 42', en: 'Blue jeans, 42' }, price: 55000, stock: 4, min: 2, qty: 0 }
  ];
  const $ = id => document.getElementById(id);
  let items = catalog(), seq = 1041, sale = null, error = null;
  const lang = () => document.documentElement.lang;
  const money = n => new Intl.NumberFormat(lang() === 'es' ? 'es-AR' : 'en-US', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
  const row = (a, b, cls = '') => `<div class="row ${cls}"><span>${a}</span><span>${b}</span></div>`;

  function record() {
    const chosen = items.filter(i => i.qty > 0);
    if (!chosen.length) { error = { key: 'empty' }; return false; }
    const short = chosen.find(i => i.stock < i.qty);
    if (short) { error = { key: 'noStock', item: short }; return false; }
    const subtotal = chosen.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = $('discount').checked ? Math.round(subtotal * 0.1) : 0;
    chosen.forEach(i => { i.stock -= i.qty; });
    sale = { n: ++seq, subtotal, discount, total: subtotal - discount,
      lines: chosen.map(i => ({ name: i.name, qty: i.qty, price: i.price, after: i.stock })) };
    items.forEach(i => { i.qty = 0; });
    error = null;
    return true;
  }

  function render() {
    const l = lang(), t = T[l];
    document.title = t.title;
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    $('items').innerHTML = items.map(i => `<div class="item"><div>${i.name[l]}<small>${money(i.price)}. ${i.stock <= i.min ? `<span class="low">${t.low}: ${i.stock}</span>` : `${t.left}: ${i.stock}`}</small></div>
      <div class="qty"><button type="button" data-k="${i.id}-" aria-label="${t.less}: ${i.name[l]}">−</button><output>${i.qty}</output><button type="button" data-k="${i.id}+" aria-label="${t.more}: ${i.name[l]}">+</button></div></div>`).join('');
    if (active) { const b = document.querySelector(`[data-k="${active}"]`); if (b) b.focus(); }
    $('error').textContent = !error ? '' : error.key === 'empty' ? t.empty : t.noStock(error.item.name[l], error.item.stock);
    $('num').textContent = sale ? `${l === 'es' ? 'N.º' : 'No.'} ${sale.n}` : '';
    $('order').innerHTML = sale ? sale.lines.map(x => row(`${x.qty} × ${x.name[l]}`, money(x.qty * x.price))).join('')
      + (sale.discount ? row(t.sub, money(sale.subtotal)) + row(t.disc, '−' + money(sale.discount)) : '') + row(t.total, money(sale.total), 'total') : t.noSale;
    $('moves').innerHTML = sale ? sale.lines.map(x => row(x.name[l], `−${x.qty}, ${t.after} ${x.after}`.replace(/(−\d+), left (\d+)/, '$1, $2 left'))).join('') : t.none;
  }

  $('items').addEventListener('click', e => {
    const k = e.target.dataset.k; if (!k) return;
    const i = items.find(x => x.id === k.slice(0, 3));
    i.qty = Math.min(9, Math.max(0, i.qty + (k.endsWith('+') ? 1 : -1)));
    error = null; render();
  });
  $('till').addEventListener('submit', e => {
    e.preventDefault();
    const ok = record(); render();
    if (ok) { const s = $('slips'); s.classList.remove('print'); void s.offsetWidth; s.classList.add('print'); }
  });
  $('restock').addEventListener('click', () => { items = catalog(); sale = null; error = null; render(); });
  document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => {
    document.documentElement.lang = b.dataset.lang;
    try { localStorage.setItem('lang', b.dataset.lang); } catch (e) {}
    render();
  }));

  items[0].qty = 2; items[2].qty = 1; record(); items[0].qty = 1; render();
})();
