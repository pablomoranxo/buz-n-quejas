/* El cursor es un cigarro y la del tercero intenta apagarlo con la regadera.
   Los dibujos del cursor están en cursor-*.png y se asignan en el CSS. */
(() => {
// --- Lo que puedes tocar ---
const HUMO = 9;          // bocanadas por segundo
const DESCANSO = 6;      // segundos con el ratón parado hasta que los dos descansan
const CARRERA = 300;     // velocidad máxima de la vecina, en px por segundo
const AGUA = 24;         // gotas por segundo
const APAGADO = 2.6;     // segundos que tardas en volver a encenderlo
const FRASES = ['¡Toma incienso!', '¡Fuera de mi patio!', '¡Por mis sábanas!', '¡Le di!', '¡Riego comunitario!'];
// ---------------------------
const boton = document.getElementById('regar'), portada = document.getElementById('inicio');
if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) { boton?.remove(); return; }
const capa = document.createElement('canvas'), c = capa.getContext('2d'), raiz = document.documentElement;
capa.className = 'humo'; capa.setAttribute('aria-hidden', 'true');
document.body.append(capa);
let d = 1, x = 0, y = 0, encendido = false, quieto = 99, falta = 0, antes = 0, cuadro = 0, t = 0, nubes = [], ceniza = [], gotas = [];
let mojado = 0, riega = true;
const v = {x: innerWidth * .7, vx: 0, sale: 0, agua: 0, dice: '', habla: 0};   // la vecina
try { riega = localStorage.getItem('p7-regar') !== 'no'; } catch {}
const medir = () => { d = Math.min(devicePixelRatio || 1, 2); capa.width = innerWidth * d; capa.height = innerHeight * d; };
medir(); addEventListener('resize', medir);
// solo hay cigarro (y vecina) fuera de botones, campos de texto y juegos
const OTROS = 'a,button,input,textarea,label,summary,.o,canvas,.lomo,dialog';
const mover = e => {
  if (e.pointerType !== 'mouse') { encendido = false; return; }
  x = e.clientX; y = e.clientY; quieto = 0;
  encendido = !(e.target.closest?.(OTROS));
  if (encendido) arrancar();
};
addEventListener('pointermove', mover, {passive: true});
raiz.addEventListener('pointerleave', () => { encendido = false; });
addEventListener('pointerdown', e => {
  mover(e);
  if (encendido && !mojado) for (let i = 0; i < 7; i++) ceniza.push({x, y, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 60, t: 0, r: 1 + Math.random() * 1.6, brasa: i < 3});
}, {passive: true});
if (boton) {
  const ver = () => { boton.textContent = riega ? 'Que deje de regar' : 'Que vuelva a regar'; };
  boton.addEventListener('click', () => { riega = !riega; try { localStorage.setItem('p7-regar', riega ? 'si' : 'no'); } catch {} ver(); });
  ver();
}
function arrancar() { if (!cuadro) { antes = 0; cuadro = requestAnimationFrame(paso); } }
function apagar() {
  mojado = APAGADO; raiz.classList.add('mojado');
  for (let i = 0; i < 9; i++) nubes.push({x: x + (Math.random() - .5) * 12, y: y - 4, t: 0, f: Math.random() * 6, l: (Math.random() - .5) * 50, vapor: true});
  v.dice = FRASES[Math.random() * FRASES.length | 0]; v.habla = 1.7;
}
function paso(ahora) {
  const dt = antes ? Math.min((ahora - antes) / 1000, .05) : 0;
  antes = ahora; t += dt; quieto += dt;
  const activo = encendido && quieto < DESCANSO;
  if (mojado) { mojado = Math.max(0, mojado - dt); if (!mojado) { raiz.classList.remove('mojado'); if (encendido) for (let i = 0; i < 5; i++) ceniza.push({x, y, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, t: 0, r: 1.5, brasa: true}); } }
  if (activo && !mojado) { falta -= dt; if (falta <= 0) { falta = 1 / HUMO; nubes.push({x: x - 1, y: y - 3, t: 0, f: Math.random() * 6, l: (Math.random() - .5) * 8}); } }
  // la vecina: se asoma, corre hacia el cigarro y echa agua cuando lo tiene más o menos debajo
  const quiere = riega && activo && y > 130 && y < portada.getBoundingClientRect().bottom;   // solo vive en la portada
  v.sale += ((quiere || v.habla > 0 ? 1 : 0) - v.sale) * (1 - Math.exp(-dt * 9));
  v.habla = Math.max(0, v.habla - dt);
  const lado = v.x + 62, dif = x - lado;
  if (quiere && !mojado) v.vx += (Math.max(-CARRERA, Math.min(CARRERA, dif * 3.4)) - v.vx) * (1 - Math.exp(-dt * 5)); else v.vx *= Math.exp(-dt * 7);
  v.x = Math.max(60, Math.min(innerWidth - 80, v.x + v.vx * dt));
  v.echa = quiere && !mojado && v.sale > .85 && Math.abs(dif) < 130;
  if (v.echa) { v.agua -= dt; while (v.agua <= 0) { v.agua += 1 / AGUA; gotas.push({x: v.x + 62 + (Math.random() - .5) * 12, y: 96, vx: v.vx * .22 + (Math.random() - .5) * 22, vy: 60 + Math.random() * 50, r: 2.2 + Math.random() * 1.6}); } }

  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight);
  c.fillStyle = '#5bb6ea'; c.strokeStyle = '#2b6f9c66'; c.lineWidth = 1;
  gotas = gotas.filter(g => {
    g.vy += 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
    if (encendido && !mojado && Math.abs(g.x - x) < 9 && Math.abs(g.y - y) < 14) { apagar(); return false; }
    c.beginPath(); c.moveTo(g.x, g.y - g.r * 3); c.quadraticCurveTo(g.x + g.r * 1.4, g.y, g.x, g.y + g.r); c.quadraticCurveTo(g.x - g.r * 1.4, g.y, g.x, g.y - g.r * 3); c.fill(); c.stroke();
    return g.y < innerHeight + 20;
  });
  nubes = nubes.filter(n => (n.t += dt) < 1.5);
  for (const n of nubes) {
    const u = n.t / 1.5;
    c.fillStyle = `rgba(150,148,160,${(n.vapor ? .5 : .3) * (1 - u)})`;
    c.beginPath(); c.arc(n.x + Math.sin(n.t * 4 + n.f) * 5 * u + n.l * u, n.y - (n.vapor ? 60 : 46) * u, (n.vapor ? 4 : 2) + (n.vapor ? 11 : 7) * u, 0, 7); c.fill();
  }
  ceniza = ceniza.filter(n => (n.t += dt) < .7);
  for (const n of ceniza) {
    n.vy += 320 * dt; n.x += n.vx * dt; n.y += n.vy * dt;
    c.globalAlpha = 1 - n.t / .7; c.fillStyle = n.brasa && n.t < .3 ? '#ff5a1f' : '#8a8a8a';
    c.beginPath(); c.arc(n.x, n.y, n.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  if (v.sale > .01) vecina();
  cuadro = activo || mojado || v.sale > .01 || nubes.length || ceniza.length || gotas.length ? requestAnimationFrame(paso) : 0;
}

const bola = (x, y, r, f, r2 = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, r2, 0, 0, 7); c.fill(); };
const palo = (p, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); };
// Asoma boca abajo el cuerpo por el borde de arriba; el caño cae a 62 px de su cara.
function vecina() {
  const contenta = v.habla > 0, mx = Math.max(-1, Math.min(1, (x - v.x) / 260)) * 3;
  c.save(); c.translate(v.x, -130 * (1 - v.sale) + Math.abs(Math.sin(t * 11)) * Math.min(4, Math.abs(v.vx) / 50)); c.rotate(Math.max(-.12, Math.min(.12, v.vx / 2400)));
  // cuerpo
  c.fillStyle = '#8d89ff'; c.beginPath(); c.moveTo(-40, -30); c.lineTo(40, -30); c.lineTo(27, 30); c.quadraticCurveTo(0, 44, -27, 30); c.closePath(); c.fill();
  for (const [a, b] of [[-24, 6], [-9, 14], [9, 14], [24, 6], [0, 2], [-16, 24], [16, 24]]) bola(a, b, 2.4, '#fff');
  // brazo y regadera
  palo([[-25, 6], [-40, 30], [contenta ? -44 : -30, contenta ? 6 : 46]], 10, '#8d89ff'); bola(contenta ? -44 : -29, contenta ? 2 : 49, 6.5, '#f0b88f');
  c.save(); c.translate(47, 50); c.rotate(v.echa ? .42 + Math.sin(t * 16) * .05 : -.1);
  c.strokeStyle = '#161616'; c.lineWidth = 3.4; c.beginPath(); c.arc(-9, -9, 13, Math.PI * .9, Math.PI * 1.9); c.stroke();
  c.fillStyle = '#d8e021'; c.strokeStyle = '#161616'; c.lineWidth = 2; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(9, 10); c.lineTo(27, -2); c.lineTo(24, -8); c.lineTo(8, 0); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(22, -12); c.lineTo(33, 2); c.lineTo(28, 5); c.lineTo(20, -5); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.rect(-22, -9, 32, 25); c.fill(); c.stroke(); c.restore();
  palo([[25, 6], [40, 20], [38, 36]], 10, '#8d89ff'); bola(38, 39, 6.5, '#f0b88f');
  // cabeza
  bola(0, 52, 27, '#6b3b2a', 27); bola(0, 56, 22, '#f0b88f', 24); bola(-13, 64, 4.5, '#ef8f7d', 3); bola(13, 64, 4.5, '#ef8f7d', 3);
  for (const l of [-1, 1]) { bola(8.5 * l, 53, 5.2, '#fff', 6.2); bola(8.5 * l + mx, 55.5, 2.6, '#161616'); palo([[3.5 * l, contenta ? 42 : 45], [14 * l, 41]], 2.6, '#4a2619'); }
  if (contenta) { c.fillStyle = '#7a2230'; c.beginPath(); c.arc(0, 66, 8, 0, Math.PI); c.fill(); c.fillStyle = '#fff'; c.fillRect(-6, 66, 12, 2.5); } else palo([[-5, 70], [0, 68], [5, 70]], 2.6, '#7a2230');
  [[-23, 43], [-15, 32], [0, 27], [15, 32], [23, 43]].forEach(([a, b]) => { bola(a, b, 8.5, '#ff5c7a', 7.5); bola(a, b, 3.6, '#c93a58', 3); });
  c.restore();
  if (contenta) {
    c.font = '21px "Gochi Hand",cursive'; const w = c.measureText(v.dice).width + 22, X = Math.max(8, Math.min(innerWidth - w - 8, v.x - w / 2));
    c.fillStyle = '#fff'; c.strokeStyle = '#161616'; c.lineWidth = 2; c.beginPath(); c.rect(X, 98, w, 33); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(v.x - 7, 99); c.lineTo(v.x, 87); c.lineTo(v.x + 7, 99); c.fill(); c.stroke(); c.fillRect(v.x - 6, 98, 12, 4);
    c.fillStyle = '#161616'; c.textAlign = 'left'; c.fillText(v.dice, X + 11, 121);
  }
}
})();
