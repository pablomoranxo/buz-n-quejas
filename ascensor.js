/* Juego: carrera al ascensor. Aporrea el botón antes de que llegue el vecino a darte conversación. */
(() => {
// --- Lo que puedes tocar ---
const PACIENCIA = 3;          // conversaciones que aguantas por partida
const TIEMPO = [3.9, 1.9];    // segundos que tarda en llegar el primero y, como mínimo, los últimos
const PRISA = 0.17;           // cuánto se acorta en cada viaje
const PULSACION = 0.09;       // cuánto cierra la puerta cada pulsación
const PIZZA = 0.22;           // probabilidad de que venga el de la pizza
const GENTE = {
  presidente: {grito: ['¡Un momentito!', '¡Espere, espere!'], charla: ['¿Le he contado lo de la humedad?', 'Nos falta su firma para la derrama.', 'Yo ya no mando, pero si mandara…'], fuera: '¡Constará en acta!', ritmo: 1},
  tercera: {grito: ['¡No cierre!', '¡Que voy cargada!'], charla: ['¿A usted le huele a tabaco?', 'Esta la he tendido tres veces. Tres.', 'No digo letra, pero vivo en el tercero.'], fuera: '¡Grosero!', ritmo: 1, arranca: true},
  chaval: {grito: ['¡Eeeh!', '¡Aguanta!'], charla: ['¿Me llevas al quinto? Es que el patinete pesa.', '¿Tienes el wifi abierto?', 'Mi madre dice que saludas poco.'], fuera: '¡Pringado!', ritmo: 1.2},
  tesorera: {grito: ['¡Le he visto!', '¡Sé que está ahí!'], charla: ['Me debe 14,20 € del felpudo.', 'Pues parece que refresca.', '¿Sube? Yo también. Qué bien. Hablemos.'], fuera: '¡Recargo del diez!', ritmo: 1.08},
  pizza: {grito: ['¡Pizza para el quinto!'], charla: ['Aquí tiene. Yo no doy conversación.'], fuera: '¡Pues me la como yo!', ritmo: 1}
};
const NOTAS = [[16, 'Nadie sabe que existes. Enhorabuena.'], [10, 'Vives aquí desde hace años y aún te llaman «el nuevo».'], [5, 'Saludas con la cabeza y sin parar de andar.'], [2, 'Ya te han contado lo de la humedad.'], [0, 'Te han invitado a la próxima junta.']];
// ---------------------------

const $ = id => document.getElementById('asc-' + id);
const lienzo = $('lienzo');
if (!lienzo) return;
const c = lienzo.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
const H = 600, azar = (a, b) => a + Math.random() * (b - a), elige = a => a[Math.random() * a.length | 0];
let W = 1100, s = 1, visible = false, cuadro = 0, antes = 0, t = 0, pulsado = 0, temblor = 0, ancho = 0, record = 0;
try { record = +localStorage.getItem('p7-ascensor') || 0; } catch {}
let j = {fase: 'inicio', viajes: 0, paciencia: PACIENCIA, puerta: 0, quien: 'tesorera', d: .55, ciclo: 0};
let g = {};   // medidas de la cabina

function medir() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (!r.width) return;
  lienzo.width = r.width * d; lienzo.height = r.height * d;
  s = r.height / H; W = r.width / s; c.setTransform(s * d, 0, 0, s * d, 0, 0);
  const grande = W > 700, w = grande ? Math.min(W * .56, 600) : W * .84;
  g = {grande, w, x: grande ? (W - w) / 2 - 40 : (W - w) / 2, y: 74, h: grande ? 476 : 412};
  g.cx = g.x + w / 2; g.suelo = g.y + g.h; g.fy = g.y + g.h * .4;
  g.boton = grande ? {x: g.x + w + (W - g.x - w) / 2, y: 330, r: 54} : {x: W / 2, y: 543, r: 42};
  dibujar();
}
const marcador = () => { $('viajes').textContent = j.viajes; $('paciencia').textContent = j.paciencia; $('record').textContent = record; };
function empezar() {
  medir();
  j = {fase: 'espera', viajes: 0, paciencia: PACIENCIA, puerta: 0, quien: null, d: 1, reloj: .9, ciclo: 0};
  marcador(); $('panel').hidden = true; lienzo.focus({preventScroll: true}); arrancar();
}
function llamar() {
  const antesPizza = j.quien === 'pizza', otros = Object.keys(GENTE).filter(k => k !== 'pizza' && k !== j.quien);
  j.quien = j.viajes > 1 && !antesPizza && Math.random() < PIZZA ? 'pizza' : elige(otros);
  j.tarda = Math.max(TIEMPO[1], TIEMPO[0] - j.viajes * PRISA) / GENTE[j.quien].ritmo;
  j.fase = 'viene'; j.d = 1; j.puerta = 0; j.dice = elige(GENTE[j.quien].grito);
}
function pulsar() {
  pulsado = .1;
  if (j.fase !== 'viene') return;
  j.puerta = Math.min(1, j.puerta + PULSACION);
  if (j.puerta < 1) return;
  temblor = .25; j.dice = GENTE[j.quien].fuera; j.fase = 'cerrado'; j.reloj = 1.1;
  if (j.quien === 'pizza') { j.paciencia--; j.aviso = 'Era tu pizza'; j.malo = true; }
  else { j.viajes++; j.aviso = elige(['Por los pelos', 'Solo, por fin', 'Ni un «buenas»', 'Qué paz']); j.malo = false; }
  marcador();
}
function llega() {
  j.fase = 'dentro'; j.reloj = 2.5; j.d = 0; temblor = .2; j.dice = elige(GENTE[j.quien].charla);
  if (j.quien === 'pizza') { j.viajes++; j.paciencia = Math.min(PACIENCIA, j.paciencia + 1); j.aviso = 'Cena resuelta'; j.malo = false; }
  else { j.paciencia--; j.aviso = 'Conversación'; j.malo = true; }
  marcador();
}
function acabar() {
  j.fase = 'fin';
  const nuevo = j.viajes > record;
  if (nuevo) { record = j.viajes; try { localStorage.setItem('p7-ascensor', record); } catch {} }
  marcador();
  $('titulo').textContent = j.viajes === 1 ? '1 viaje tranquilo' : `${j.viajes} viajes tranquilos`;
  $('texto').textContent = NOTAS.find(n => j.viajes >= n[0])[1] + (nuevo ? ' Nuevo récord del portal.' : '');
  $('jugar').textContent = 'Volver a bajar';
  $('panel').hidden = false;
}
function paso(ahora) {
  const dt = antes ? Math.min((ahora - antes) / 1000, .05) : 0;
  antes = ahora; t += dt; pulsado = Math.max(0, pulsado - dt); temblor = Math.max(0, temblor - dt);
  if (j.fase === 'espera') { j.puerta = Math.max(0, j.puerta - dt * 2.6); j.reloj -= dt; if (j.reloj <= 0) llamar(); }
  else if (j.fase === 'viene') {
    j.puerta = Math.max(0, j.puerta - dt * (.1 + Math.min(.06, j.viajes * .005)));
    // la del tercero aprieta el paso cuando ve que se le escapa
    const v = GENTE[j.quien].arranca ? (j.d > .55 ? .8 : 1.35) : 1;
    j.d -= dt / j.tarda * v; j.ciclo += dt * (7 + 3 / j.tarda * v);
    if (j.d <= 0) llega();
  } else if (j.fase === 'cerrado') { j.reloj -= dt; if (j.reloj <= 0) seguir(); }
  else if (j.fase === 'dentro') { j.puerta = j.reloj > 2.2 ? Math.max(0, j.puerta - dt * 6) : Math.min(1, j.puerta + dt * 1.6); j.reloj -= dt; if (j.reloj <= 0) seguir(); }
  dibujar();
  cuadro = visible && !['fin', 'inicio'].includes(j.fase) ? requestAnimationFrame(paso) : 0;
}
function seguir() { if (j.paciencia <= 0) { acabar(); return; } j.fase = 'espera'; j.aviso = ''; j.dice = ''; j.reloj = azar(.5, 1.3); }
function arrancar() { if (!cuadro && visible && !['fin', 'inicio'].includes(j.fase)) { antes = 0; cuadro = requestAnimationFrame(paso); } }

// --- dibujo ---
const caja = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const bola = (x, y, r, f, r2 = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, r2, 0, 0, 7); c.fill(); };
const forma = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const palo = (p, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const PIEL = '#f0b88f', SOMBRA = '#d8946a';

// De pies a cabeza mide 400; los pies están en (0,0).
function persona(q, ciclo, corre) {
  const z = corre ? Math.sin(ciclo) : 0, bote = corre ? -Math.abs(Math.cos(ciclo)) * 12 : 0;
  const R = {presidente: ['#b3423a', '#33405e'], tercera: ['#8d89ff', SOMBRA], chaval: ['#d8e021', '#33405e'], tesorera: ['#2f7f86', '#161616'], pizza: ['#e2231a', '#161616']}[q];
  bola(0, 2, 78, '#0003', 13);
  c.save(); c.translate(0, bote);
  if (q === 'chaval') { // va en patinete
    palo([[-34, -12], [46, -12]], 12, '#161616'); bola(-38, -8, 11, '#555'); bola(48, -8, 11, '#555');
    palo([[-14, -18], [-10, -70], [-10, -120]], 26, R[1]); palo([[16, -18], [22, -66], [12, -120]], 26, R[1]);
  } else for (const l of [-1, 1]) {
    const a = z * l; palo([[22 * l, -130], [25 * l, -70 - 12 * Math.max(0, a)], [24 * l, -14 - 34 * Math.max(0, a)]], q === 'tercera' ? 22 : 30, R[1]);
    bola(26 * l, -8 - 34 * Math.max(0, a), 22, q === 'presidente' ? (l > 0 ? '#d8e021' : PIEL) : q === 'tercera' ? '#e2231a' : '#161616', 11);
  }
  const alto = q === 'chaval' ? -232 : -286;                       // hombros
  if (q === 'tercera' || q === 'tesorera') forma([[-46, alto], [46, alto], [66, -120], [76, -86], [-76, -86], [-66, -120]], R[0]);
  else forma([[-52, alto], [52, alto], [54, -112], [-54, -112]], R[0]);
  if (q === 'presidente') { c.fillStyle = '#16161640'; for (let i = -44; i < 50; i += 22) c.fillRect(i, alto, 9, 172); for (let i = alto + 12; i < -116; i += 26) c.fillRect(-52, i, 104, 9); forma([[-16, alto], [16, alto], [0, alto + 54]], '#fff'); caja(-54, -186, 108, 13, '#7a2230'); }
  if (q === 'tercera') for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) bola(-36 + k * 24 + i % 2 * 8, alto + 24 + i * 36, 5, '#fff');
  if (q === 'tesorera') { palo([[0, alto + 10], [0, -96]], 3, '#1d5a60'); for (let i = 0; i < 4; i++) bola(8, alto + 34 + i * 38, 4, '#d8e021'); }
  if (q === 'pizza') { caja(-52, -206, 104, 12, '#fff'); }
  const y = alto + 26;
  if (q === 'tercera') { // barreño de ropa
    palo([[-50, y], [-70, y + 56], [-44, y + 84]], 24, R[0]); palo([[50, y], [70, y + 56], [44, y + 84]], 24, R[0]);
    bola(-20, y + 60, 24, '#fff', 20); bola(16, y + 56, 26, '#a9d9f2', 22); bola(38, y + 64, 15, '#ff5c7a', 14);
    forma([[-66, y + 66], [66, y + 66], [52, y + 116], [-52, y + 116]], '#d8e021'); caja(-70, y + 62, 140, 11, '#b3bb12'); bola(-60, y + 82, 12, PIEL); bola(60, y + 82, 12, PIEL);
  } else if (q === 'pizza') {
    palo([[-54, y], [-74, y + 50], [-60, y + 78]], 24, R[0]); palo([[54, y], [74, y + 50], [60, y + 78]], 24, R[0]);
    forma([[-84, y + 70], [84, y + 70], [76, y + 94], [-76, y + 94]], '#c98a58'); forma([[-84, y + 70], [84, y + 70], [62, y + 46], [-62, y + 46]], '#f6efd8'); bola(0, y + 58, 24, '#e2231a', 7); bola(-66, y + 86, 12, PIEL); bola(66, y + 86, 12, PIEL);
  } else if (q === 'chaval') {
    palo([[46, -12], [40, alto + 66]], 8, '#555'); palo([[18, alto + 64], [64, alto + 64]], 9, '#161616');
    palo([[-46, y - 6], [-40, y + 44], [18, y + 42]], 22, R[0]); palo([[46, y - 6], [72, y + 18], [62, y + 40]], 22, R[0]); bola(20, y + 42, 12, PIEL); bola(62, y + 42, 12, PIEL);
  } else { // un brazo en alto, el otro con sus papeles
    palo([[50, y], [92, y - 24], [96 + z * 5, y - 88]], 25, R[0]); bola(97 + z * 5, y - 102, 16, PIEL, 18); for (let i = -1; i < 2; i++) palo([[97 + z * 5 + i * 8, y - 108], [97 + z * 5 + i * 11, y - 128]], 8, PIEL);
    palo([[-50, y], [-78, y + 54], [-56, y + 92]], 25, R[0]);
    c.save(); c.translate(-58, y + 92); c.rotate(-.15);
    if (q === 'presidente') { caja(-28, -36, 56, 74, '#f6efd8'); caja(-28, -36, 56, 14, '#33405e'); c.fillStyle = '#16161666'; for (let i = 0; i < 4; i++) c.fillRect(-20, -12 + i * 11, 40 - i % 2 * 12, 4); }
    else { caja(-22, -32, 44, 66, '#161616'); caja(-17, -27, 34, 15, '#a9d9a0'); for (let i = 0; i < 9; i++) caja(-16 + i % 3 * 12, -6 + (i / 3 | 0) * 12, 9, 8, i == 8 ? '#e2231a' : '#ddd'); }
    c.restore(); bola(-44, y + 102, 13, PIEL);
  }
  // cabeza
  const k = alto - 52; caja(-13, alto - 16, 26, 22, SOMBRA);
  if (q === 'tercera') bola(0, k - 6, 48, '#6b3b2a', 50);
  if (q === 'tesorera') { bola(0, k - 8, 47, '#b9bcbf', 48); bola(0, k - 60, 22, '#b9bcbf', 18); }
  if (q === 'presidente') { bola(-38, k + 2, 13, '#555', 20); bola(38, k + 2, 13, '#555', 20); }
  bola(0, k, 40, PIEL, 45); bola(-25, k + 14, 9, '#ef8f7d', 6); bola(25, k + 14, 9, '#ef8f7d', 6);
  bola(-15, k - 6, 8.5, '#fff', 10); bola(15, k - 6, 8.5, '#fff', 10); bola(-14, k - 5, 4, '#161616'); bola(14, k - 5, 4, '#161616');
  palo([[-25, k - 24], [-8, k - 21]], 4, '#4a2619'); palo([[25, k - 24], [8, k - 21]], 4, '#4a2619'); palo([[-1, k + 2], [-5, k + 11], [4, k + 12]], 3, SOMBRA);
  bola(0, k + 25, 13, '#7a2230', corre ? 10 : 5);
  if (q === 'presidente') { palo([[-17, k + 15], [0, k + 11], [17, k + 15]], 8, '#555'); palo([[-20, k - 39], [4, k - 45], [26, k - 36]], 4, '#555'); }
  if (q === 'tercera') [[-38, -24], [-24, -44], [0, -52], [24, -44], [38, -24]].forEach(([a, b]) => { bola(a, k + b, 14, '#ff5c7a', 12); bola(a, k + b, 6, '#c93a58', 5); });
  if (q === 'tesorera') for (const l of [-1, 1]) { c.strokeStyle = '#161616'; c.lineWidth = 4; c.beginPath(); c.arc(15 * l, k - 5, 14, 0, 7); c.stroke(); }
  if (q === 'chaval' || q === 'pizza') { const f = q === 'pizza' ? '#e2231a' : '#5b55f5'; c.fillStyle = f; c.beginPath(); c.arc(0, k - 16, 41, Math.PI, 0); c.fill(); c.fillRect(-41, k - 18, 82, 6); palo([[-30, k - 14], [34, k - 13]], 10, '#161616'); if (q === 'pizza') bola(0, k - 37, 9, '#fff'); }
  c.restore();
}
function globo(x, y, txt, tam) {
  c.font = `${tam}px "Gochi Hand",cursive`;
  const max = Math.min(W - 24, 330), lineas = ['']; txt.split(' ').forEach(p => { const u = lineas[lineas.length - 1]; if (u && c.measureText(u + ' ' + p).width > max - 28) lineas.push(p); else lineas[lineas.length - 1] = (u + ' ' + p).trim(); });
  const w = Math.max(...lineas.map(l => c.measureText(l).width)) + 28, h = lineas.length * tam * 1.1 + 16, X = Math.max(8, Math.min(W - w - 8, x - w / 2)), Y = Math.max(8, y - h - 18);
  forma([[x - 9, Y + h - 2], [x + 9, Y + h - 2], [x, Y + h + 17]], '#fff'); caja(X, Y, w, h, '#fff'); c.strokeStyle = '#161616'; c.lineWidth = 2; c.strokeRect(X, Y, w, h); caja(x - 8, Y + h - 3, 16, 5, '#fff');
  c.fillStyle = '#161616'; c.textAlign = 'left'; lineas.forEach((l, i) => c.fillText(l, X + 14, Y + tam + 4 + i * tam * 1.1));
}
function portal() {
  const {x, y, w, h, cx, fy, suelo} = g, a = w * .17, b = h * .19, f = [cx - a, fy - b, cx + a, fy + b];   // pared del fondo
  caja(x, y, w, h, '#f6efd8');
  forma([[x, y], [x + w, y], [f[2], f[1]], [f[0], f[1]]], '#fffaf0');
  forma([[x, y], [f[0], f[1]], [f[0], f[3]], [x, suelo]], '#efe4c6'); forma([[x + w, y], [f[2], f[1]], [f[2], f[3]], [x + w, suelo]], '#f6efd8');
  // zócalo
  const m = .52, zy = (p, q) => p + (q - p) * m;
  forma([[x, zy(y, suelo)], [f[0], zy(f[1], f[3])], [f[0], f[3]], [x, suelo]], '#8d89ff'); forma([[x + w, zy(y, suelo)], [f[2], zy(f[1], f[3])], [f[2], f[3]], [x + w, suelo]], '#b9b6ff');
  forma([[x, suelo], [x + w, suelo], [f[2], f[3]], [f[0], f[3]]], '#dcd5c2');
  // baldosas
  c.strokeStyle = '#b5ab92'; c.lineWidth = 1.5; c.beginPath();
  for (let i = 1; i < 6; i++) { c.moveTo(x + w * i / 6, suelo); c.lineTo(f[0] + 2 * a * i / 6, f[3]); }
  for (let i = 0; i < 7; i++) { const p = lejos(i / 7), yy = fy + (suelo - fy) * p; if (yy > f[3]) { c.moveTo(cx - w / 2 * p, yy); c.lineTo(cx + w / 2 * p, yy); } } c.stroke();
  const T = ['#b3542c', '#33405e', '#8f8a7d', '#c98a58']; for (let i = 0; i < 70; i++) { const n = k => Math.abs(Math.sin(i * k) * 4375.85) % 1, p = .42 + n(12.99) * .56, q = n(78.23) * 2 - 1; forma([[0, -3], [4, 0], [1, 3], [-4, 1]].map(([u, v]) => [cx + q * w / 2 * p + u * p * 2, fy + (suelo - fy) * p + v * p]), T[i % 4]); }
  // puerta de la calle
  caja(f[0], f[1], 2 * a, 2 * b, '#efe4c6'); caja(cx - a * .62, f[1] + b * .25, a * 1.24, b * 1.75, '#33405e');
  caja(cx - a * .54, f[1] + b * .35, a * .5, b * 1.55, '#a9d9f2'); caja(cx + a * .04, f[1] + b * .35, a * .5, b * 1.55, '#a9d9f2');
  c.fillStyle = '#33405e'; c.font = `700 ${b * .24}px Anybody,sans-serif`; c.textAlign = 'center'; c.fillText('7', cx, f[1] + b * .2);
  // buzones en la pared izquierda y lámpara
  const L = (u, v) => { const p = 1 / (1 + 2.1 * u), X = cx - w / 2 * p; return [X, fy + (v - fy) * p]; };
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const u = .28 + i * .13, v = y + h * (.22 + k * .13); forma([L(u, v), L(u + .11, v), L(u + .11, v + h * .11), L(u, v + h * .11)], i + k === 2 ? '#d8e021' : '#9a9da0'); forma([L(u + .02, v + 9), L(u + .09, v + 9), L(u + .09, v + 15), L(u + .02, v + 15)], '#161616'); }
  bola(cx, y + h * .1, w * .07, '#ffe27a', h * .022); bola(cx, y + h * .1, w * .045, '#fff', h * .012);
}
const lejos = d => 1 / (1 + 4.2 * d);
function hojas() {
  const {x, y, w, h, cx} = g, p = w / 2 * j.puerta;
  for (const l of [-1, 1]) {
    const X = l < 0 ? x : x + w - p; if (p < .5) break;
    const q = c.createLinearGradient(X, 0, X + p, 0); q.addColorStop(0, l < 0 ? '#9da0a4' : '#e3e5e7'); q.addColorStop(.5, '#c9cccf'); q.addColorStop(1, l < 0 ? '#e3e5e7' : '#9da0a4');
    caja(X, y, p, h, q); c.fillStyle = '#ffffff40'; for (let i = 24; i < w / 2; i += 46) { const xx = l < 0 ? X + p - i : X + i; if (xx > X && xx < X + p - 3) c.fillRect(xx, y, 3, h); }
    caja(l < 0 ? X + p - 6 : X, y, 6, h, '#33363b');
  }
}
function dibujar() {
  if (!g.w) return;
  c.save();
  if (temblor && !quieto.matches) c.translate(Math.sin(temblor * 90) * 9 * temblor * 3, 0);
  caja(-20, 0, W + 40, H, '#c4a06a');
  c.fillStyle = '#b08a54'; for (let i = 0; i < W; i += 92) c.fillRect(i, 0, 2, H);
  const {x, y, w, h, cx, suelo, boton} = g;
  caja(-20, suelo, W + 40, H - suelo, '#4b4e54'); caja(x - 18, y - 18, w + 36, h + 18, '#73767b'); caja(x - 8, y - 8, w + 16, h + 8, '#55585d');
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  portal();
  const k = (h * .88) / 400;
  if (j.quien && ['viene', 'cerrado', 'inicio'].includes(j.fase)) {
    const p = lejos(j.d), e = k * p;
    c.save(); c.translate(cx + (quieto.matches ? 0 : Math.sin(j.ciclo * .5) * 14 * p), g.fy + (suelo - 6 - g.fy) * p); c.scale(e, e); persona(j.quien, j.ciclo, j.fase === 'viene'); c.restore();
  }
  hojas(); c.restore();
  // indicador de piso
  caja(cx - 46, 12, 92, 40, '#161616'); c.fillStyle = '#ff5a1f'; c.font = '700 26px "Courier Prime",monospace'; c.textAlign = 'center'; c.fillText(j.fase === 'espera' || j.fase === 'viene' || j.fase === 'inicio' ? 'B' : '▲ ' + Math.min(5, 1 + j.viajes % 5), cx, 41);
  if (j.fase === 'dentro') { c.save(); c.translate(cx, H + 70); c.scale(k * 1.32, k * 1.32); persona(j.quien, 0, false); c.restore(); }
  // botonera
  if (g.grande) { caja(boton.x - 84, 150, 168, 300, '#d5d7d9'); caja(boton.x - 84, 150, 168, 5, '#fff'); for (let i = 0; i < 6; i++) { const X = boton.x - 40 + i % 3 * 40, Y = 190 + (i / 3 | 0) * 42; bola(X, Y, 15, '#8d9094'); bola(X, Y, 12, '#f6f3e8'); c.fillStyle = '#161616'; c.font = '600 14px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.fillText(['B', '1', '2', '3', '4', '5'][i], X, Y + 5); } }
  const hun = pulsado ? 5 : 0, r = boton.r, hay = j.fase === 'viene' && j.quien !== 'pizza';
  bola(boton.x, boton.y + 8, r, '#161616'); bola(boton.x, boton.y + hun, r, hay && Math.sin(t * 14) > 0 && !quieto.matches ? '#eef25c' : '#d8e021'); c.strokeStyle = '#161616'; c.lineWidth = 3; c.beginPath(); c.arc(boton.x, boton.y + hun, r, 0, 7); c.stroke();
  const u = r * .2, Y = boton.y + hun; forma([[boton.x - u * 3, Y - u * 1.6], [boton.x - u * .6, Y], [boton.x - u * 3, Y + u * 1.6]], '#161616'); forma([[boton.x + u * 3, Y - u * 1.6], [boton.x + u * .6, Y], [boton.x + u * 3, Y + u * 1.6]], '#161616'); caja(boton.x - 2, Y - u * 1.9, 4, u * 3.8, '#161616');
  if (g.grande) { c.fillStyle = '#161616'; c.font = '600 16px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.fillText('Cerrar puertas', boton.x, 428); }
  // lo que dicen
  if (j.dice && j.fase === 'viene' && j.d > .12 && j.d < .93) { const p = lejos(j.d); globo(cx + (W > 700 ? 90 : 40), Math.max(y + 70, g.fy + (suelo - 6 - g.fy) * p - h * .88 * p + 6), j.dice, 24); }
  if (j.fase === 'cerrado') globo(cx, y + 150, j.dice, 26);
  if (j.fase === 'dentro') globo(cx + (g.grande ? 0 : 10), y + 64, j.dice, 27);
  if (j.aviso && ['cerrado', 'dentro'].includes(j.fase)) { const z = Math.min(44, W * .085); c.save(); c.translate(W / 2, g.grande ? 470 : 440); c.rotate(-.05); c.font = `800 ${z}px Anybody,Impact,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z * .28; c.strokeStyle = '#161616'; c.strokeText(j.aviso, 0, 0); c.fillStyle = j.malo ? '#fff' : '#d8e021'; c.fillText(j.aviso, 0, 0); c.restore(); }
  c.restore();
}

// --- controles ---
lienzo.addEventListener('pointerdown', e => { if (!e.button) pulsar(); });
lienzo.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !['fin', 'inicio'].includes(j.fase)) { e.preventDefault(); if (!e.repeat) pulsar(); } });
$('jugar').addEventListener('click', empezar);
new ResizeObserver(() => { if (lienzo.clientWidth !== ancho) { ancho = lienzo.clientWidth; medir(); } }).observe(lienzo);
new IntersectionObserver(e => { visible = e[0].isIntersecting; arrancar(); }, {threshold: .15}).observe(lienzo);
document.fonts?.ready.then(dibujar);
marcador();

// --- pestañas de la sección ---
const pest = [...document.querySelectorAll('[data-juego]')];
pest.forEach(b => b.addEventListener('click', () => pest.forEach(o => { const si = o === b; o.setAttribute('aria-pressed', si); document.getElementById(o.dataset.juego).hidden = !si; })));
})();
