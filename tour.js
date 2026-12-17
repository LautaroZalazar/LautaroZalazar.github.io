// Cuadro sinóptico del recorrido: proyecto → implementación → problema y solución.
// Modo "full" (recorrido.html): paradas seleccionables, detalle y recorrido automático.
// Modo "preview" (portada): solo títulos, se recorre solo y lleva al recorrido.
(() => {
  const L = {
    es: { did: 'Qué hice', prob: 'Problema', sol: 'Cómo lo resolví', stop: (n, t) => `Parada ${n} de ${t}`,
      play: 'Recorrer solo', pause: 'Pausar', prev: 'Anterior', next: 'Siguiente' },
    en: { did: 'What I built', prob: 'Problem', sol: 'How I solved it', stop: (n, t) => `Stop ${n} of ${t}`,
      play: 'Play the tour', pause: 'Pause', prev: 'Previous', next: 'Next' }
  };
  const P = [
    { name: { es: 'Depósitos y ventas', en: 'Warehouses and sales' },
      about: { es: 'Plataforma interna de gestión para el rubro alimenticio, que no llegó a lanzarse. Hice la mayor parte del desarrollo.', en: 'An internal management platform for the food industry, never launched. I did most of the development.' },
      tech: 'NestJS, PostgreSQL, React, Konva',
      stops: [
        { t: { es: 'Mapa del depósito', en: 'Warehouse map' },
          did: { es: 'Un editor del depósito sobre una cuadrícula: las estanterías se arrastran, encajan en la grilla y no se pueden superponer. En cada estantería se ubican lotes, y un buscador marca en naranja los que están por vencer y en rojo los vencidos.',
                 en: 'A warehouse editor on a grid: shelves are dragged into place, snap to the grid and cannot overlap. Lots are placed on each shelf, and a search highlights lots about to expire in orange and expired ones in red.' },
          prob: { es: 'Guardar el mapa con datos viejos o vacíos borraba estanterías y, en cascada, la ubicación de sus lotes, sin dejar registro. Además, dos pedidos al mismo tiempo podían ubicar un lote en dos estanterías.',
                  en: 'Saving the map with stale or empty data deleted shelves and, by cascade, the placement of their lots, with no record left. Two simultaneous requests could also place one lot on two shelves.' },
          sol: { es: 'El guardado corre en una transacción y rechaza borrar estanterías que tienen lotes. Ubicar, mover y quitar un lote son operaciones atómicas, y un índice único permite una sola ubicación activa por lote. Lo cubrí con tests end to end.',
                 en: 'Saving runs in a transaction and refuses to delete shelves that hold lots. Placing, moving and removing a lot are atomic, and a unique index allows one active placement per lot. I covered it with end-to-end tests.' } },
        { t: { es: 'Control de pedidos con escáner', en: 'Order checks with a scanner' },
          did: { es: 'Al preparar un pedido, cada unidad se escanea y se cuenta para el ítem que corresponde. Un supervisor puede anular un escaneo, que queda tachado en el registro.',
                 en: 'While an order is prepared, each unit is scanned and counted for the right item. A supervisor can void a scan, which stays in the log, struck through.' },
          prob: { es: 'Seis escaneos simultáneos sobre tres unidades planificadas se aceptaban todos, y el pedido quedaba imposible de cerrar. Una misma unidad también podía contarse para dos ítems.',
                  en: 'Six simultaneous scans against three planned units were all accepted, and the order could no longer be closed. One unit could also count for two items.' },
          sol: { es: 'Cada escaneo corre en una transacción con el pedido bloqueado. Escribí una regla de asignación, con tests unitarios, que cuenta cada unidad para un solo ítem: primero el del lote exacto y después en el orden de carga.',
                 en: 'Each scan runs in a transaction with the order locked. I wrote an allocation rule, with unit tests, that counts each unit for exactly one item: the exact lot first, then in the order items were entered.' } },
        { t: { es: 'Datos separados por comercio', en: 'Data kept apart per business' },
          did: { es: 'La plataforma atiende a varios comercios en la misma base de datos. Sumé Row Level Security de PostgreSQL como segunda barrera: la base rechaza leer o escribir filas de otro comercio.',
                 en: 'The platform serves several businesses from one database. I added PostgreSQL Row Level Security as a second barrier: the database refuses to read or write another business’s rows.' },
          prob: { es: 'Para eso cada pedido a la API corre en su propia transacción. Al probarlo, varios pedidos simultáneos ocupaban todas las conexiones y quedaban esperando una más: se bloqueaban entre sí.',
                  en: 'For that, each API request runs in its own transaction. In testing, simultaneous requests took every connection and waited for one more: they blocked each other.' },
          sol: { es: 'Hice que todas las consultas de un pedido usen su misma conexión. En una prueba de carga con k6, las ventas respondieron en 64 ms (p95), sin errores y con el stock consistente.',
                 en: 'I made every query in a request use that request’s connection. In a k6 load test, sales answered in 64 ms (p95), with no errors and consistent stock.' } }
      ] },
    { name: { es: 'Inscripciones y capacitación', en: 'Enrollment and training' },
      about: { es: 'Plataforma de cursos y certificados, desarrollada en equipo.', en: 'A course and certificate platform, built with a team.' },
      tech: 'Python, Django, Moodle',
      stops: [
        { t: { es: 'Certificados en una identidad digital', en: 'Certificates on a digital ID' },
          did: { es: 'Los certificados de los cursos se publican en el perfil de cada persona dentro de un servicio estatal de identidad digital.',
                 en: 'Course certificates are published to each person’s profile on a government digital ID service.' },
          prob: { es: 'Ese servicio bloquea la aplicación entera, login incluido, si recibe demasiados pedidos. Con cinco por segundo, el bloqueo llegó a 24 horas.',
                  en: 'That service blocks the whole application, login included, when it gets too many requests. At five per second, the block lasted 24 hours.' },
          sol: { es: 'Un control de turnos espacia los pedidos. Si el servicio avisa que limitó el tráfico, todo el envío masivo se pausa el tiempo que pide, con margen. La publicación corre en segundo plano, en una cola, y tiene tests.',
                 en: 'A turn control spaces out requests. When the service says it limited traffic, all bulk sending pauses for the time it asks, plus a margin. Publishing runs in the background, in a queue, and has tests.' } },
        { t: { es: 'Sincronización con Moodle', en: 'Moodle sync' },
          did: { es: 'El avance de cada persona y los grupos de cada curso se sincronizan con Moodle, y se avisa del resultado.',
                 en: 'Each person’s progress and each course’s groups are synced with Moodle, and the result is reported.' },
          prob: { es: 'Con una matrícula suspendida, Moodle responde con un error. Eso cortaba la sincronización de todo el curso, y la persona podía figurar como “no aprobada”.',
                  en: 'For a suspended enrollment, Moodle answers with an error. That stopped the sync for the whole course, and the person could show as “not passed”.' },
          sol: { es: 'Ese caso se informa como un error de Moodle: se mantiene el estado que la persona ya tenía y la sincronización sigue con el resto.',
                 en: 'That case is now reported as a Moodle error: the person keeps the status they had, and the sync goes on with everyone else.' } }
      ] },
    { name: { es: 'Ventas en una tienda de ropa', en: 'Sales for a clothing store' },
      about: { es: 'Sistema de ventas y stock, en un equipo de tres. Estas partes las hice yo.', en: 'A sales and stock system, built by a team of three. I built these parts.' },
      tech: 'NestJS, MongoDB',
      stops: [
        { t: { es: 'Stock por talle y color', en: 'Stock by size and color' },
          did: { es: 'Cada combinación de talle y color es una variante con su SKU, su stock y su stock mínimo. Cada cambio queda registrado: entrada, salida o ajuste, quién lo hizo y con cuánto quedó.',
                 en: 'Each size and color combination is a variant with its own SKU, stock and minimum. Every change is recorded: in, out or adjustment, who made it and what was left.' },
          prob: { es: 'El stock estaba guardado dentro de cada producto, en listas anidadas por talle y color. No había forma de identificar cada combinación ni de saber por qué cambiaba su stock.',
                  en: 'Stock was stored inside each product, in lists nested by size and color. There was no way to identify each combination or to know why its stock changed.' },
          sol: { es: 'Escribí una migración que separa los datos existentes en variantes, genera un SKU único para cada una y registra el stock inicial. Se puede volver a ejecutar sin duplicar nada.',
                 en: 'I wrote a migration that splits the existing data into variants, generates a unique SKU for each one and records the starting stock. It can run again without duplicating anything.' } },
        { t: { es: 'Importación desde Excel', en: 'Excel import' },
          did: { es: 'Los productos y sus variantes se cargan desde una planilla.',
                 en: 'Products and their variants are loaded from a spreadsheet.' },
          prob: { es: 'Una planilla puede traer categorías, talles o colores que no existen, precios inválidos o productos ya cargados. Un error en una fila no debía frenar toda la carga.',
                  en: 'A spreadsheet can bring categories, sizes or colors that do not exist, invalid prices or products already loaded. An error in one row should not stop the whole upload.' },
          sol: { es: 'Cada fila se valida contra los catálogos, sin importar mayúsculas. Las filas de un mismo producto se agrupan como variantes, se saltean los SKU que ya existen y al final se informa qué filas fallaron y por qué.',
                 en: 'Each row is checked against the catalogs, ignoring case. Rows of the same product are grouped as variants, existing SKUs are skipped, and the result lists which rows failed and why.' } },
        { t: { es: 'Ventas en el local', en: 'In-store sales' },
          did: { es: 'Ventas con varios productos, descuento por porcentaje o monto fijo y varios medios de pago. Cada vendedor ve sus ventas, y el administrador ve todas.',
                 en: 'Sales with several products, a percentage or fixed discount and several payment methods. Each seller sees their own sales, and the administrator sees all of them.' },
          prob: { es: 'Cada venta necesita un número correlativo y único, aunque se registren dos al mismo tiempo.',
                  en: 'Each sale needs a unique, sequential number, even when two are recorded at the same time.' },
          sol: { es: 'El número sale de un contador que la base incrementa de forma atómica, y el stock de cada variante se valida antes de guardar. Podés probar estas reglas en la simulación de abajo.',
                 en: 'The number comes from a counter the database increments atomically, and each variant’s stock is checked before saving. You can try these rules in the simulation below.' } }
      ] }
  ];
  const STOPS = P.flatMap((p, pi) => p.stops.map((s, si) => ({ ...s, pi, si })));
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 64rem)');
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function setup(root) {
    const full = root.dataset.mode === 'full';
    let active = 0, timer = null, playing = false, touched = false, gid = 'g' + Math.random().toString(36).slice(2, 7);

    function build() {
      const l = lang(), t = L[l];
      let k = 0;
      const groups = P.map((p, pi) => `<div class="syn-group">
        <div class="syn-project" data-p="${pi}"><h3>${esc(p.name[l])}</h3>${full ? `<p>${esc(p.about[l])}</p>` : ''}<p class="tech">${p.tech}</p></div>
        <ol class="syn-stops">${p.stops.map(s => { const i = k++; return full
          ? `<li><button type="button" class="syn-stop" data-s="${i}" aria-controls="${gid}-d">${esc(s.t[l])}</button></li>`
          : `<li><span class="syn-stop" data-s="${i}">${esc(s.t[l])}</span></li>`; }).join('')}</ol></div>`).join('');
      root.innerHTML = `${full ? `<div class="syn-bar"><button type="button" class="plain syn-play"></button><span class="syn-progress"><i></i></span></div>` : ''}
        <div class="syn-body"><svg class="syn-lines" aria-hidden="true"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#BC94FF"/><stop offset="1" stop-color="#7AA0FF"/></linearGradient></defs><g class="base"></g><g class="hot"></g></svg>
        <div class="syn-groups">${groups}</div>${full ? `<article class="syn-detail" id="${gid}-d"></article>` : ''}</div>`;
      if (full) {
        root.querySelectorAll('.syn-stop').forEach(b => b.addEventListener('click', () => { stop(true); go(+b.dataset.s, true); }));
        root.querySelector('.syn-play').addEventListener('click', () => (playing ? stop(true) : play()));
      }
      go(active, false);
      labelPlay();
    }

    function detail() {
      const l = lang(), t = L[l], s = STOPS[active], p = P[s.pi];
      return `<p class="kicker">${t.stop(active + 1, STOPS.length)} · ${esc(p.name[l])}</p>
        <h3>${esc(s.t[l])}</h3>
        <h4>${t.did}</h4><p>${esc(s.did[l])}</p>
        <div class="ps"><div class="prob"><h4>${t.prob}</h4><p>${esc(s.prob[l])}</p></div>
        <div class="sol"><h4>${t.sol}</h4><p>${esc(s.sol[l])}</p></div></div>
        <div class="syn-nav"><button type="button" class="plain" data-d="-1">← ${t.prev}</button><button type="button" class="plain" data-d="1">${t.next} →</button></div>`;
    }

    function go(i, focus) {
      active = (i + STOPS.length) % STOPS.length;
      root.querySelectorAll('.syn-stop').forEach(b => {
        const on = +b.dataset.s === active;
        b.classList.toggle('on', on);
        if (full) b.setAttribute('aria-expanded', String(on));
      });
      root.querySelectorAll('.syn-project').forEach(p => p.classList.toggle('on', +p.dataset.p === STOPS[active].pi));
      if (full) {
        const d = root.querySelector('.syn-detail');
        d.innerHTML = detail();
        d.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { stop(true); go(active + +b.dataset.d, true); }));
        if (!wide.matches) root.querySelector(`.syn-stop[data-s="${active}"]`).closest('li').append(d);
        else root.querySelector('.syn-body').append(d);
        d.classList.remove('in'); void d.offsetWidth; d.classList.add('in');
        if (focus && !wide.matches) d.scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
      }
      draw(true);
      if (playing) restartProgress();
    }

    // Curvas: proyecto → parada (siempre) y proyecto → parada activa → detalle (animada).
    function draw(animate) {
      const svg = root.querySelector('.syn-lines'), body = root.querySelector('.syn-body');
      if (!svg) return;
      const b = body.getBoundingClientRect();
      svg.setAttribute('width', b.width); svg.setAttribute('height', b.height);
      svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
      const g = svg.querySelector('linearGradient'); g.setAttribute('x2', b.width); g.setAttribute('y2', b.height);
      const r = el => { const e = el.getBoundingClientRect(); return { l: e.left - b.left, r: e.right - b.left, t: e.top - b.top, b: e.bottom - b.top, cy: (e.top + e.bottom) / 2 - b.top }; };
      const vertical = !full || !wide.matches;
      const link = (pEl, sEl) => {
        const p = r(pEl), s = r(sEl);
        if (vertical) { const x = p.l + 14, y = s.cy; return `M${x} ${p.b} V${y - 12} Q${x} ${y} ${x + 12} ${y} H${s.l}`; }
        const x1 = p.r, y1 = p.cy, dx = (s.l - x1) / 2;
        return `M${x1} ${y1} C${x1 + dx} ${y1} ${s.l - dx} ${s.cy} ${s.l} ${s.cy}`;
      };
      const base = [], st = STOPS[active];
      root.querySelectorAll('.syn-stop').forEach(sEl => {
        const s = STOPS[+sEl.dataset.s];
        base.push(`<path d="${link(root.querySelector(`.syn-project[data-p="${s.pi}"]`), sEl)}"/>`);
      });
      svg.querySelector('.base').innerHTML = base.join('');
      const sEl = root.querySelector(`.syn-stop[data-s="${active}"]`);
      let d = link(root.querySelector(`.syn-project[data-p="${st.pi}"]`), sEl);
      const det = full && wide.matches && root.querySelector('.syn-detail');
      if (det) {
        const s = r(sEl), e = r(det), y2 = Math.min(Math.max(s.cy, e.t + 40), e.b - 40), dx = (e.l - s.r) / 2;
        d = d.replace(/H[\d.]+$/, '') + ` L${s.r} ${s.cy} C${s.r + dx} ${s.cy} ${e.l - dx} ${y2} ${e.l} ${y2}`;
      }
      const hot = svg.querySelector('.hot'), still = reduce.matches || !animate;
      hot.innerHTML = `<path class="on${still ? '' : ' draw'}" pathLength="1" stroke="url(#${gid})" d="${d}"/>` +
        (reduce.matches ? '' : `<path class="flow" pathLength="1" d="${d}"/><circle r="4.5" class="dot"><animateMotion dur="${full ? 2.4 : 1.8}s" repeatCount="indefinite" path="${d}"/></circle>`);
    }

    function labelPlay() {
      const b = root.querySelector('.syn-play'); if (!b) return;
      const t = L[lang()];
      b.textContent = playing ? `❚❚ ${t.pause}` : `▶ ${t.play}`;
      b.setAttribute('aria-pressed', String(playing));
      root.classList.toggle('playing', playing);
    }
    function restartProgress() { const i = root.querySelector('.syn-progress i'); if (i) { i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; } }
    function play() {
      playing = true; clearInterval(timer);
      timer = setInterval(() => go(active + 1, false), full ? 7000 : 2200);
      labelPlay(); restartProgress();
    }
    function stop(byUser) { if (byUser) touched = true; playing = false; clearInterval(timer); labelPlay(); }

    build();
    new ResizeObserver(() => draw(false)).observe(root);
    wide.addEventListener('change', () => go(active, false));
    document.addEventListener('langchange', build);
    if (!reduce.matches) {
      new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !touched && !playing) play();
        else if (!e.isIntersecting && playing) stop(false);
      }), { threshold: 0.35 }).observe(root);
    }
  }

  document.querySelectorAll('[data-syn]').forEach(setup);
})();
