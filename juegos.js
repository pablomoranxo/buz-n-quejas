/* Juego: la colilla. Apunta a la vecina del tercero mientras tiende. */
(() => {
// --- Lo que puedes tocar ---
const COLILLAS = 12;      // tiros por partida
const ESPERA = [0.6, 2];  // el susto salta en un momento al azar entre estos segundos, ya con la puntuación en pantalla
const VUELO = 0.55;       // segundos que tarda en llegar la colilla
const PUNTOS = {vecina: 100, calcetin: 50, calzon: 75, camiseta: 25, sabana: 10, geranio: -50};
const QUEJAS = ['¡Otra vez usted!', '¡Huelo a casino!', '¡Que está recién lavado!', '¡Lo pienso poner en el buzón!', '¡Incienso, dice!', '¡Que le veo, eh!'];
const NOTAS = [[500, 'Presidente por unanimidad.'], [300, 'Terror del suavizante.'], [120, 'Fumador con oficio.'], [0, 'Le falta patio.'], [-9999, 'El geranio ha pedido una orden de alejamiento.']];
// ---------------------------

const $ = id => document.getElementById(id);
const lienzo = $('colilla');
if (!lienzo) return;
const c = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
const H = 600, azar = (a, b) => a + Math.random() * (b - a), elige = a => a[Math.random() * a.length | 0];
let W = 1100, s = 1, ventanas = [], cuerdas = [], visible = false, cuadro = 0, antes = 0;
let j = {fase: 'inicio', quedan: COLILLAS, puntos: 0}, mira = {x: 500, y: 260}, t = 0;
let espera = 0, record = 0, sonido = true;
try { sonido = localStorage.getItem('p7-sonido') !== 'no'; } catch {}
try { record = +localStorage.getItem('p7-colilla') || 0; } catch {}

const TALLA = {sabana: [96, 84], camiseta: [58, 56], calzon: [46, 34], calcetin: [24, 46]};
const TINTA = ['#fff', '#d8e021', '#b9b6ff', '#a9d9f2', '#f6efd8'];
const prenda = x => { const q = elige(['sabana', 'camiseta', 'camiseta', 'calzon', 'calcetin', 'calcetin']); return {q, x, w: TALLA[q][0], h: TALLA[q][1], color: elige(TINTA), quemada: null}; };

function medir() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (!r.width) return;
  lienzo.width = r.width * d; lienzo.height = r.height * d;
  s = r.height / H; W = r.width / s;
  c.setTransform(s * d, 0, 0, s * d, 0, 0);
  const n = W > 900 ? 4 : W > 600 ? 3 : 2, hueco = W / n;
  ventanas = [];
  [56, 290].forEach(y => { for (let i = 0; i < n; i++) ventanas.push({x: hueco * (i + .5) - 48, y, w: 96, h: 118}); });
  cuerdas = [204, 438].map((y, i) => { const p = []; let x = -40; while (x < W + 120) { const q = prenda(x); p.push(q); x += q.w + azar(26, 70); } return {y, v: i ? -16 : 20, p}; });
  ventanas[n - 1].tiesto = true;
  if (j.vecina) salir();
  dibujar();
}
const caida = (k, x) => k.y + Math.sin(x / W * Math.PI) * 12;

function salir() {
  const libres = ventanas.filter(v => !v.tiesto && v !== j.vecina?.v);
  j.vecina = {v: elige(libres), t: 0, dura: azar(2.1, 3.2), dice: ''};
}
function empezar() {
  if (espera) { saltar(); return; } // ¿con prisa por repetir? Pues sale ya
  if (sonido) susto.preparar();
  medir();
  j = {fase: 'juego', quedan: COLILLAS, puntos: 0, viento: 0, tiros: [], humos: [], carteles: []};
  salir(); soplar(); marcador();
  $('colilla-panel').hidden = true;
  lienzo.focus({preventScroll: true});
  arrancar();
}
function soplar() { j.viento = Math.round(azar(-3, 3)); }
function marcador() {
  $('colilla-puntos').textContent = j.puntos;
  $('colilla-quedan').textContent = j.quedan;
  $('colilla-record').textContent = record;
  const v = j.viento || 0;
  $('colilla-viento').textContent = v ? (v < 0 ? '←' : '→').repeat(Math.abs(v)) : 'nada';
}
function tirar(x, y) {
  if (j.fase !== 'juego' || !j.quedan) return;
  j.quedan--;
  const tiembla = quieto.matches ? 0 : 9;
  j.tiros.push({de: {x: W / 2 + 36, y: 548}, a: {x: x + j.viento * 13 + azar(-tiembla, tiembla), y: y + azar(-tiembla, tiembla)}, t: 0});
  marcador();
}
function cartel(x, y, texto, malo) { j.carteles.push({x: Math.max(60, Math.min(W - 60, x)), y, texto, malo, t: 0}); }
function sumar(n, x, y) { j.puntos += n; cartel(x, y, (n > 0 ? '+' : '−') + Math.abs(n), n < 0); }
function caer({x, y}) {
  j.humos.push({x, y, t: 0});
  soplar();
  const v = j.vecina, f = v && cuerpo(v);
  if (f && Math.abs(x - f.x) < 34 && y > f.y - 32 && y < f.y + 66) { sumar(PUNTOS.vecina, x, y - 40); v.dice = elige(QUEJAS); v.dado = true; v.t = 0; v.dura = 1.3; return; }
  for (const k of cuerdas) for (const p of k.p) {
    const y0 = caida(k, p.x + p.w / 2);
    if (x > p.x - 4 && x < p.x + p.w + 4 && y > y0 - 4 && y < y0 + p.h + 6) {
      if (p.quemada) { cartel(x, y - 20, 'Ya tenía agujero', true); return; }
      p.quemada = {x: Math.max(8, Math.min(p.w - 8, x - p.x)), y: Math.max(10, Math.min(p.h - 8, y - y0))};
      sumar(PUNTOS[p.q], x, y - 20); return;
    }
  }
  const g = ventanas.find(v => v.tiesto);
  if (Math.abs(x - g.x - g.w / 2) < 34 && y > g.y + 36 && y < g.y + g.h + 8) { sumar(PUNTOS.geranio, x, y - 40); return; }
  cartel(x, y - 14, 'Al patio', true);
}
// Se acaban las colillas... y la vecina baja a devolverlas.
function rematar() {
  j.vecina = null;
  acabar();
  espera = setTimeout(saltar, azar(...ESPERA) * 1000);
}
function saltar() {
  clearTimeout(espera); espera = 0;
  if (visible) susto(lienzo, {sonido});
}
function acabar() {
  j.fase = 'fin';
  const nuevo = j.puntos > record;
  if (nuevo) { record = j.puntos; try { localStorage.setItem('p7-colilla', record); } catch {} }
  marcador();
  $('colilla-titulo').textContent = `${j.puntos} puntos`;
  $('colilla-texto').textContent = NOTAS.find(n => j.puntos >= n[0])[1] + (nuevo ? ' Nuevo récord del portal.' : '');
  $('colilla-jugar').textContent = 'Abrir otra cajetilla';
  $('colilla-panel').hidden = false;
}

function cuerpo(v) {
  const e = v.dado ? 1 : Math.min(1, v.t * 4, Math.max(0, (v.dura - v.t) * 4));
  return {x: v.v.x + 48 + (quieto.matches || v.dado ? 0 : Math.sin(v.t * 3.2) * 18), y: v.v.y + 118 - 72 * e, e};
}
function paso(ahora) {
  const dt = antes ? Math.min((ahora - antes) / 1000, .05) : 0;
  antes = ahora; t += dt;
  for (const k of cuerdas) {
    for (const p of k.p) p.x += k.v * dt;
    const sale = k.v > 0 ? k.p[k.p.length - 1] : k.p[0];
    if (k.v > 0 && sale.x > W + 60) { k.p.pop(); const n = prenda(0); n.x = k.p[0].x - n.w - azar(26, 70); k.p.unshift(n); }
    if (k.v < 0 && sale.x + sale.w < -60) { k.p.shift(); const u = k.p[k.p.length - 1]; k.p.push(prenda(u.x + u.w + azar(26, 70))); }
  }
  if (j.vecina) { j.vecina.t += dt; if (j.vecina.t > j.vecina.dura) salir(); }
  for (const l of [j.tiros, j.humos, j.carteles]) l?.forEach(o => o.t += dt);
  if (j.tiros) {
    j.tiros.filter(o => o.t >= VUELO).forEach(o => caer(o.a));
    if (j.tiros.some(o => o.t >= VUELO)) marcador();
    j.tiros = j.tiros.filter(o => o.t < VUELO);
    j.humos = j.humos.filter(o => o.t < 1.2);
    j.carteles = j.carteles.filter(o => o.t < 1.1);
  }
  if (j.fase === 'juego') {
    const d = 330 * dt;
    if (teclas.ArrowLeft) mira.x -= d; if (teclas.ArrowRight) mira.x += d;
    if (teclas.ArrowUp) mira.y -= d; if (teclas.ArrowDown) mira.y += d;
    mira.x = Math.max(10, Math.min(W - 10, mira.x)); mira.y = Math.max(10, Math.min(520, mira.y));
    if (!j.quedan && !j.tiros.length && !j.carteles.length) rematar();
  }
  dibujar();
  cuadro = visible && j.fase === 'juego' ? requestAnimationFrame(paso) : 0;
}
function arrancar() { if (!cuadro && visible && j.fase === 'juego') { antes = 0; cuadro = requestAnimationFrame(paso); } }

// --- dibujo ---
const caja = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const bola = (x, y, r, f, r2 = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, r2, 0, 0, 7); c.fill(); };
const forma = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
function dibujarVecina(v) {
  const {x, y} = cuerpo(v), o = v.v;
  c.save(); c.beginPath(); c.rect(o.x - 30, o.y, o.w + 60, o.h); c.clip();
  forma([[x - 32, y + 90], [x - 26, y + 30], [x - 10, y + 20], [x + 10, y + 20], [x + 26, y + 30], [x + 32, y + 90]], '#8d89ff');
  for (let i = 0; i < 5; i++) bola(x - 20 + i * 10, y + 44 + i % 2 * 12, 2.5, '#fff');
  caja(x - 6, y + 10, 12, 14, '#e6a77d');
  c.strokeStyle = '#f0b88f'; c.lineWidth = 9; c.lineCap = 'round';
  const b = v.dado ? -26 : Math.sin(v.t * 7) * 5 + 30;
  for (const l of [-1, 1]) { c.beginPath(); c.moveTo(x + 24 * l, y + 36); c.lineTo(x + 36 * l, y + b + (v.dado ? 0 : 18)); c.stroke(); }
  bola(x, y - 4, 19, '#6b3b2a', 20); bola(x, y, 15, '#f0b88f', 17);
  [[-16, -14], [-6, -22], [6, -22], [16, -14]].forEach(([a, d]) => { bola(x + a, y + d, 7, '#ff5c7a'); bola(x + a, y + d, 3, '#c93a58'); });
  caja(x - 8, y - 3, 4, 3, '#161616'); caja(x + 4, y - 3, 4, 3, '#161616');
  if (v.dado) bola(x, y + 8, 5, '#7a2230', 6); else caja(x - 4, y + 7, 8, 2.5, '#b3423a');
  c.restore();
  if (v.dice) bocadillo(x, o.y - 8, v.dice);
}
function bocadillo(x, y, txt) {
  c.font = '22px "Gochi Hand",cursive';
  const w = c.measureText(txt).width + 24, X = Math.max(8, Math.min(W - w - 8, x - w / 2)), Y = Math.max(4, y - 36);
  forma([[x - 8, Y + 30], [x + 8, Y + 30], [x, Y + 48]], '#fff'); caja(X, Y, w, 34, '#fff');
  c.fillStyle = '#161616'; c.textAlign = 'left'; c.fillText(txt, X + 12, Y + 24);
}
function dibujarPrenda(k, p) {
  const y = caida(k, p.x + p.w / 2), {w, h} = p;
  c.save(); c.translate(p.x + w / 2, y); c.rotate(quieto.matches ? 0 : Math.sin(t * 1.7 + p.w + p.h) * .035 + (j.viento || 0) * .02); c.translate(-w / 2, 0);
  if (p.q === 'sabana') { caja(0, 0, w, h, p.color); caja(w * .3, 0, 5, h, '#0000000f'); caja(w * .68, 0, 5, h, '#0000000f'); caja(0, h - 12, w, 4, '#5b55f5'); }
  if (p.q === 'camiseta') { forma([[10, 0], [22, 4], [36, 4], [48, 0], [58, 14], [49, 22], [46, 18], [46, 56], [12, 56], [12, 18], [9, 22], [0, 14]], p.color); }
  if (p.q === 'calzon') { forma([[0, 0], [w, 0], [w, 20], [w * .68, h], [w * .5, 20], [w * .32, h], [0, 20]], '#fff'); for (let i = 0; i < 4; i++) bola(7 + i * 11, 10, 3, '#e2231a'); }
  if (p.q === 'calcetin') { forma([[4, 0], [18, 0], [17, 26], [26, 36], [21, 45], [12, 44], [4, 30]], p.color === '#fff' ? '#ff5c7a' : p.color); caja(4, 5, 14, 4, '#0003'); }
  for (const a of w < 30 ? [.5] : [.16, .84]) caja(w * a - 2, -8, 4, 13, '#a5652f');
  if (p.quemada) { bola(p.quemada.x, p.quemada.y, 8, '#5a2d16'); bola(p.quemada.x, p.quemada.y, 5, '#1d1b33'); }
  c.restore();
}
function dibujar() {
  if (!ventanas.length) return;
  caja(0, 0, W, H, '#e9b27f');
  caja(0, 0, W, 22, '#a9d9f2'); caja(0, 22, W, 10, '#c98a58');
  c.fillStyle = '#c98a5855'; for (let y = 60; y < H; y += 36) for (let x = y % 72 ? 30 : 90; x < W; x += 170) c.fillRect(x, y, 34, 5);
  for (const v of ventanas) {
    caja(v.x - 8, v.y - 8, v.w + 16, v.h + 8, '#f6efd8'); caja(v.x, v.y, v.w, v.h, '#33405e');
    forma([[v.x, v.y], [v.x + 30, v.y], [v.x, v.y + 60]], '#ffffff1c');
  }
  if (j.vecina) dibujarVecina(j.vecina);
  for (const v of ventanas) {
    caja(v.x - 14, v.y + v.h, v.w + 28, 11, '#fff8e8'); caja(v.x - 14, v.y + v.h + 11, v.w + 28, 5, '#b3743f');
    if (v.tiesto) {
      const x = v.x + 48, y = v.y + v.h; c.strokeStyle = '#3f8a4b'; c.lineWidth = 5;
      [[-20, -60], [0, -72], [20, -62]].forEach(([a, b]) => { c.beginPath(); c.moveTo(x, y - 28); c.lineTo(x + a, y + b); c.stroke(); bola(x + a, y + b, 10, '#e2231a'); bola(x + a - 3, y + b - 3, 4, '#ff7a6b'); });
      forma([[x - 22, y - 32], [x + 22, y - 32], [x + 15, y], [x - 15, y]], '#b3542c'); caja(x - 25, y - 36, 50, 9, '#cf6a3d');
    }
  }
  for (const k of cuerdas) {
    c.strokeStyle = '#5a3b22'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, k.y); c.quadraticCurveTo(W / 2, k.y + 24, W, k.y); c.stroke();
    k.p.forEach(p => dibujarPrenda(k, p));
  }
  for (const h of j.humos || []) { c.globalAlpha = 1 - h.t / 1.2; for (let i = 0; i < 3; i++) bola(h.x + Math.sin(h.t * 5 + i) * 8, h.y - h.t * 40 - i * 9, 5 + i * 3 + h.t * 6, '#f4f3ec'); c.globalAlpha = 1; }
  // tu ventana
  caja(0, 566, W, 34, '#8d8f92'); caja(0, 566, W, 6, '#c4c6c8');
  const m = W / 2; bola(m - 70, 566, 48, '#4a48b8', 13); bola(m - 70, 560, 48, '#8d89ff', 13); bola(m - 70, 561, 36, '#4a48b8', 8);
  forma([[m - 2, 600], [m + 6, 572], [m + 20, 556], [m + 44, 552], [m + 58, 562], [m + 72, 600]], '#f0b88f');
  if (j.quedan && j.fase !== 'fin') colilla(m + 36, 546, -.9, 1.25);
  for (const o of j.tiros || []) { const u = o.t / VUELO; colilla(o.de.x + (o.a.x - o.de.x) * u, o.de.y + (o.a.y - o.de.y) * u - Math.sin(u * Math.PI) * 70, u * 14, 1.25 - u * .65); }
  if (j.fase === 'juego') {
    const x = mira.x, y = mira.y; c.strokeStyle = '#161616'; c.lineWidth = 5;
    for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(x, y, 17, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(x + a * 10, y + b * 10); c.lineTo(x + a * 26, y + b * 26); } c.stroke(); c.strokeStyle = '#d8e021'; c.lineWidth = 2.5; }
  }
  c.textAlign = 'center';
  for (const k of j.carteles || []) { c.font = '700 26px Anybody,Impact,sans-serif'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#161616'; c.fillStyle = k.malo ? '#fff' : '#d8e021'; const y = Math.max(30, k.y - (quieto.matches ? 0 : k.t * 34)); c.strokeText(k.texto, k.x, y); c.fillText(k.texto, k.x, y); }
}
function colilla(x, y, a, e) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(e, e);
  caja(-16, -5, 32, 10, '#161616'); caja(-15, -4, 12, 8, '#e79b4b'); caja(-3, -4, 13, 8, '#fff'); caja(10, -4, 5, 8, '#ff5a1f'); c.restore();
}

// --- controles ---
const teclas = {};
const donde = e => { const r = lienzo.getBoundingClientRect(); return {x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s}; };
lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mira = donde(e); });
lienzo.addEventListener('click', e => { if (e.detail || e.clientX) mira = donde(e); tirar(mira.x, mira.y); });
lienzo.addEventListener('keydown', e => {
  if (j.fase !== 'juego') return;
  if (e.key.startsWith('Arrow')) { teclas[e.key] = true; e.preventDefault(); }
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tirar(mira.x, mira.y); }
});
lienzo.addEventListener('keyup', e => { teclas[e.key] = false; });
lienzo.addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; });
$('colilla-jugar').addEventListener('click', empezar);
const voz = $('colilla-sonido'), verVoz = () => { voz.textContent = sonido ? 'Sonido: sí' : 'Sonido: no'; };
voz.addEventListener('click', () => { sonido = !sonido; try { localStorage.setItem('p7-sonido', sonido ? 'si' : 'no'); } catch {} verVoz(); });
verVoz();
let ancho = 0;
new ResizeObserver(() => { if (lienzo.clientWidth !== ancho) { ancho = lienzo.clientWidth; medir(); } }).observe(lienzo);
new IntersectionObserver(e => { visible = e[0].isIntersecting; arrancar(); }, {threshold: .15}).observe(lienzo);
document.fonts?.ready.then(dibujar);
marcador();
})();
