/* Estantería: cada nota es un lomo que gira y se abre al pasar el ratón, tocarlo o pulsarlo.
   Adaptado a JavaScript sin librerías de "Bookshelf Cover Flip" (Originkit). */
window.estanteria = (() => {
// --- Lo que puedes tocar ---
const ABRIR = 530;       // milisegundos que tarda en abrirse una nota
const CERRAR = 670;      // milisegundos que tarda en cerrarse la anterior
const HUECO = 5;         // separación entre lomos en px
const PERSPECTIVA = 1600;
// ---------------------------

const quieto = matchMedia('(prefers-reduced-motion:reduce)');
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { if (((ax * t + bx) * t + cx) * t < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return ((ay * t + by) * t + cy) * t;
  };
}
const SUBE = bezier(.38, .25, .28, .98), BAJA = bezier(.1, 0, .38, .98);
const SUBE0 = SUBE(1e-3) / 1e-3, BAJA0 = BAJA(1e-3) / 1e-3;

const ultima = {};       // cuándo se abrió cada nota, para recordarla al repintar
let tic = 0;
const crear = (t, c) => { const e = document.createElement(t); e.className = c; return e; };

function medidas(W, n) {
  const m = W >= 900 ? {sw: 50, cw: 370, h: 500, k: 1.06} : W >= 560 ? {sw: 44, cw: 330, h: 470, k: 1.04} : {sw: 34, cw: Math.min(250, W - 3 * (34 + HUECO)), h: 490, k: 1};
  const caben = 1 + Math.max(0, Math.floor((W - m.k * m.cw) / (m.sw + HUECO)));
  const filas = Math.ceil(n / caben), porFila = Math.ceil(n / filas);
  if (porFila > 1) m.sw = Math.min(m.sw * 1.3, (W - m.k * m.cw) / (porFila - 1) - HUECO);
  return {...m, porFila, P: PERSPECTIVA * m.h / 440};
}

function balda(notas, g) {
  const fila = crear('div', 'balda'), alto = g.h * g.k;
  fila.style.height = alto + 'px';
  let act = notas.reduce((a, n, i) => (ultima[n.id] || 0) > (ultima[notas[a].id] || 0) ? i : a, 0);
  let cuadro = 0, antes = 0;
  const libros = notas.map((n, i) => {
    const slot = crear('div', 'libro-sitio'), libro = crear('div', 'libro'), lomo = crear('button', 'lomo'), tapa = crear('div', 'tapa'), dentro = crear('div', 'tapa-dentro'), sombra = crear('div', 'libro-sombra');
    const tit = crear('span', 'lomo-tit ' + n.letra), pie = crear('span', 'lomo-pie');
    tit.textContent = n.lomo; pie.textContent = n.pie;
    lomo.type = 'button'; lomo.setAttribute('aria-label', 'Abrir nota: ' + n.lomo + '. ' + n.firma);
    lomo.append(tit, pie); dentro.append(n.nodo); tapa.append(dentro);
    tapa.tabIndex = -1; tapa.setAttribute('role', 'group'); tapa.setAttribute('aria-label', 'Nota de ' + n.firma);
    libro.style.setProperty('--c', n.color);
    libro.style.cssText += `;width:${g.sw}px;height:${g.h}px`;
    tapa.style.width = g.cw + 1 + 'px'; tapa.style.left = g.sw - 1 + 'px';
    slot.style.height = alto + 'px';
    libro.append(lomo, tapa); slot.append(libro); fila.append(sombra, slot);
    lomo.addEventListener('click', () => { abrir(i); enfocar(i); });
    const e = i === act ? 1 : 0;
    return {slot, libro, lomo, tapa, dentro, sombra, tit, pie, e, vel: 0, de: e, a: e, t: 1, dur: 1, v0: 0, curva: SUBE};
  });

  function enfocar(i) { const t = libros[i].tapa; t.style.visibility = 'visible'; t.focus({preventScroll: true}); }
  function sitio(es) {
    let x = 0;
    return es.map(e => {
      const th = e * Math.PI / 2, m = 1 + (g.k - 1) * e, w = m * (g.sw * Math.cos(th) + g.cw * Math.sin(th)), o = {x, w, th, m, e};
      x += w + HUECO;
      return o;
    });
  }
  function dibujar() {
    sitio(libros.map(b => b.e)).forEach((L, i) => {
      const b = libros[i], s = Math.sin(L.th), c = Math.cos(L.th), cerrado = L.e < 1e-4, abierto = L.e > 1 - 1e-4, plano = cerrado || abierto;
      const px = v => plano && !cuadro ? Math.round(v) : v;
      Object.assign(b.slot.style, {transform: `translateX(${px(L.x)}px)`, width: L.w + 'px', perspective: plano ? 'none' : g.P + 'px', perspectiveOrigin: `${L.w / 2}px 55%`});
      // quieta se dibuja en plano, para que el texto quede nítido; en 3D solo mientras gira
      Object.assign(b.libro.style, {transformStyle: plano ? 'flat' : 'preserve-3d', transform: plano ? (abierto ? `scale(${L.m})` : 'none') : `translateZ(${-g.sw * s}px) scale(${L.m}) rotateY(${-L.th * 180 / Math.PI}deg)`});
      b.tapa.style.visibility = cerrado ? 'hidden' : 'visible';
      b.tapa.style.transform = abierto ? `translateX(${1 - g.sw}px)` : 'rotateY(90deg)';
      b.lomo.style.visibility = abierto ? 'hidden' : 'visible';
      // el dibujo de cada cara se desvanece cuando casi está de canto
      const ver = v => Math.max(0, Math.min(1, (v - .15) / .25));
      b.dentro.style.opacity = ver(s);
      b.tit.style.opacity = b.pie.style.opacity = ver(c);
      Object.assign(b.sombra.style, {transform: `translateX(${L.x - L.w * .04}px)`, width: L.w * 1.08 + 'px', opacity: .6 + .4 * L.e});
    });
  }
  function paso(ahora) {
    const dt = antes ? Math.min((ahora - antes) / 1000, .05) : 0;
    antes = ahora;
    let vivo = false;
    for (const b of libros) {
      if (b.t >= b.dur && b.e === b.a) { b.vel = 0; continue; }
      b.t += dt;
      const u = Math.min(1, b.t / b.dur), prev = b.e;
      // si se cambia a mitad de giro conserva su velocidad, sin tirones
      b.e = u === 1 ? b.a : Math.max(0, Math.min(1, b.de + (b.a - b.de) * b.curva(u) + b.v0 * b.dur * u * (1 - u) ** 2));
      b.vel = dt ? (b.e - prev) / dt : b.vel;
      if (u < 1) vivo = true;
    }
    cuadro = vivo ? requestAnimationFrame(paso) : 0;
    if (!vivo) antes = 0;
    dibujar();
  }
  function abrir(i) {
    if (i === act || !libros[i]) return;
    act = i;
    ultima[notas[i].id] = ++tic;
    libros.forEach((b, j) => {
      const a = j === i ? 1 : 0;
      if (b.a === a) return;
      const sube = a === 1;
      Object.assign(b, {de: b.e, a, t: 0, curva: sube ? SUBE : BAJA, dur: Math.max(.05, (sube ? ABRIR : CERRAR) / 1000 * Math.abs(a - b.e))});
      b.v0 = Math.abs(b.vel) > .05 ? b.vel - (a - b.e) * (sube ? SUBE0 : BAJA0) / b.dur : 0;
      if (quieto.matches) { b.e = a; b.t = b.dur; }
    });
    if (quieto.matches) dibujar(); else if (!cuadro) cuadro = requestAnimationFrame(paso);
  }
  // Se mira dónde quedarán los lomos, no dónde están: así no se escapan bajo el ratón.
  fila.addEventListener('pointermove', ev => {
    if (ev.pointerType !== 'mouse' || ev.buttons) return;
    const x = ev.clientX - fila.getBoundingClientRect().left;
    const i = sitio(libros.map((_, j) => j === act ? 1 : 0)).findIndex(L => x >= L.x - HUECO / 2 && x <= L.x + L.w + HUECO / 2);
    if (i >= 0) abrir(i);
  });
  fila.addEventListener('keydown', ev => {
    const d = {ArrowRight: 1, ArrowLeft: -1}[ev.key];
    if (!d || !libros[act + d]) return;
    ev.preventDefault();
    abrir(act + d);
    enfocar(act);
  });
  dibujar();
  return fila;
}

function montar(cont, notas) {
  cont._notas = notas;
  const W = cont.clientWidth;
  cont._ancho = W;
  if (!notas.length || !W) { cont.replaceChildren(); return; }
  const g = medidas(W, notas.length), filas = [];
  for (let i = 0; i < notas.length; i += g.porFila) filas.push(balda(notas.slice(i, i + g.porFila), g));
  cont.replaceChildren(...filas);
}
addEventListener('resize', () => document.querySelectorAll('.estanteria').forEach(c => { if (c._notas && c.clientWidth !== c._ancho) montar(c, c._notas); }));
return {montar, recordar: id => { ultima[id] = ++tic; }};
})();
