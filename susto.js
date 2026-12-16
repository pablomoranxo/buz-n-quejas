/* Susto final: la vecina sale corriendo del juego hacia la pantalla, chancla en mano.
   susto(caja, {sonido}) devuelve una promesa que termina cuando acaba la escena. */
window.susto = (() => {
// --- Lo que puedes tocar (en segundos) ---
const CALMA = 0.9;       // silencio antes de que salga: cuanto más largo, más susto
const CARRERA = 0.85;    // lo que tarda en llegar a la pantalla
const PEGADA = 0.9;      // lo que se queda estampada
const CAIDA = 0.55;      // lo que tarda en escurrirse
const VOLUMEN = 0.22;    // de 0 a 1
// -----------------------------------------
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
let c, audio;
const bola = (x, y, rx, f, ry = rx, g = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, g, 0, 7); c.fill(); };
const forma = (p, f, borde) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = f; c.fill(); if (borde) { c.strokeStyle = borde; c.lineWidth = 3; c.stroke(); } };
const palo = (p, g, f) => { c.strokeStyle = f; c.lineWidth = g; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const PIEL = '#f0b88f', SOMBRA = '#d8946a', BATA = '#8d89ff';

function chancla(x, y, giro, e) {
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(e, e);
  const suela = () => { c.beginPath(); c.moveTo(-20, 56); c.bezierCurveTo(-30, 20, -32, -20, -28, -42); c.bezierCurveTo(-22, -72, 24, -72, 30, -40); c.bezierCurveTo(34, -14, 26, 20, 20, 56); c.bezierCurveTo(14, 72, -14, 72, -20, 56); c.closePath(); };
  c.save(); c.translate(5, 6); suela(); c.fillStyle = '#161616'; c.fill(); c.restore();
  suela(); c.fillStyle = '#d8e021'; c.fill();
  c.strokeStyle = '#b3bb12'; c.lineWidth = 2; for (let i = -44; i < 60; i += 13) { c.beginPath(); c.moveTo(-18, i); c.lineTo(18, i); c.stroke(); }
  palo([[-25, 2], [0, -34], [25, 2]], 9, '#e2231a');
  c.restore();
}
function mano(x, y, e, giro) {
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(e, e);
  [[-20, -32], [-7, -42], [8, -41], [21, -31]].forEach(([a, b]) => { palo([[a * .6, -6], [a, b]], 12, PIEL); bola(a, b - 3, 4, '#c93a58', 5); });
  palo([[-14, 8], [-34, -4]], 12, PIEL); bola(-36, -6, 4, '#c93a58', 5);
  bola(0, 2, 20, PIEL, 22); bola(0, 6, 11, SOMBRA, 9);
  c.restore();
}
// Dibujada alrededor de la cara (radio 60). "cerca" va de 0 (lejos) a 1 (encima).
function vecina(t, cerca, golpe, aplastada) {
  const z = Math.sin(t * 19), grito = .45 + .55 * cerca;
  // piernas
  for (const l of [-1, 1]) { const a = z * l; palo([[26 * l, 250], [30 * l, 300 - 18 * a], [28 * l, 356 - 46 * Math.max(0, a)]], 24, SOMBRA); bola(30 * l, 364 - 46 * Math.max(0, a), 24, l > 0 ? '#e2231a' : PIEL, 13); }
  // bata
  forma([[-44, 66], [44, 66], [78, 110], [96, 282], [-96, 282], [-78, 110]], BATA, '#4a48b8');
  for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) bola(-66 + k * 26 + i % 2 * 10, 112 + i * 36, 5, '#fff');
  forma([[-14, 66], [14, 66], [4, 280], [-4, 280]], '#6d69dd');
  // brazo que viene hacia ti
  palo([[-66, 112], [-112, 96 + z * 6], [-128 - 10 * cerca, 40 - 30 * cerca]], 30, BATA);
  mano(-132 - 12 * cerca, 8 - 34 * cerca, 1.05 + .7 * cerca, -.18);
  // cuello y pelo
  c.fillStyle = SOMBRA; c.fillRect(-18, 46, 36, 34);
  bola(0, -10, 72, '#6b3b2a', 74);
  // cara
  bola(0, 4, 60, PIEL, 66); bola(-40, 22, 13, '#ef8f7d', 9); bola(40, 22, 13, '#ef8f7d', 9);
  for (const l of [-1, 1]) {
    bola(24 * l, -10, 17 + 7 * cerca, '#fff', 19 + 9 * cerca);
    c.strokeStyle = '#e2231a'; c.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) { const g = i * 1.26 + l; c.beginPath(); c.moveTo(24 * l + Math.cos(g) * 21, -10 + Math.sin(g) * 23); c.lineTo(24 * l + Math.cos(g + .25) * 12, -10 + Math.sin(g + .25) * 13); c.stroke(); }
    bola(24 * l, -8, 5.5, '#161616'); bola(24 * l - 2, -10, 1.8, '#fff');
    palo([[8 * l, -32 + 4 * cerca], [44 * l, -50 - 4 * cerca]], 9, '#4a2619');
  }
  palo([[-4, 4], [-9, 16], [5, 17]], 4, SOMBRA);
  if (aplastada) { bola(0, 14, 15, '#f7cbaa', 11); }
  // boca
  bola(0, 41, 24 + 6 * grito, '#b3423a', 8 + 21 * grito); bola(0, 41, 20 + 6 * grito, '#4a0f1c', 5 + 20 * grito);
  bola(0, 50 + 3 * grito, 14, '#ff7a8a', 4 + 7 * grito);
  c.fillStyle = '#fff'; for (let i = -2; i < 3; i++) if (i !== 1) c.fillRect(i * 8 - 4, 30 - 8 * grito, 7, 8);
  // rulos
  [[-58, -36], [-44, -62], [-16, -78], [16, -78], [44, -62], [58, -36]].forEach(([x, y], i) => { const b = Math.sin(t * 19 + i) * 3; bola(x, y + b, 20, '#ff5c7a', 17); bola(x, y + b, 12, '#c93a58', 10); bola(x, y + b, 6, '#6b3b2a', 5); });
  // brazo de la chancla: se levanta y cae
  const a = -1.15 + golpe * 1.5, hx = 70 + Math.cos(a) * 92, hy = 104 + Math.sin(a) * 110;
  palo([[66, 112], [112 - golpe * 10, 92], [hx, hy]], 30, BATA); bola(hx, hy, 21, PIEL);
  chancla(hx + 14 - golpe * 78, hy - 60 - golpe * 10, .25 - golpe * .55, 1 + golpe * .75);
}
function grietas(x, y, R) {
  for (const [g, f] of [[5, '#0005'], [2.5, '#fff']]) {
    c.strokeStyle = f; c.lineWidth = g; c.lineJoin = 'miter'; c.beginPath();
    for (let i = 0; i < 13; i++) { const a = i * .483 + Math.sin(i * 7) * .16, r = R * (.6 + .4 * Math.abs(Math.sin(i * 3.1))); c.moveTo(x, y); for (let k = 1; k < 5; k++) { const b = a + Math.sin(i * 5 + k * 9) * .13; c.lineTo(x + Math.cos(b) * r * k / 4, y + Math.sin(b) * r * k / 4); } }
    for (const r of [.16, .33]) for (let i = 0; i <= 13; i++) { const a = i * .483, q = R * r * (1 + Math.sin(i * 4) * .18); i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.stroke();
  }
}
function chillar() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const n = audio.currentTime, fin = n + CARRERA, sal = audio.createGain();
    sal.connect(audio.destination);
    sal.gain.setValueAtTime(.001, n); sal.gain.exponentialRampToValueAtTime(VOLUMEN, fin - .1); sal.gain.setValueAtTime(VOLUMEN, fin); sal.gain.linearRampToValueAtTime(0, fin + .3);
    for (const [f, tipo] of [[520, 'sawtooth'], [787, 'square']]) {
      const o = audio.createOscillator(), v = audio.createOscillator(), p = audio.createGain(), g = audio.createGain();
      o.type = tipo; g.gain.value = .35; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * 2.1, fin);
      v.frequency.value = 23; p.gain.value = 60; v.connect(p).connect(o.frequency); o.connect(g).connect(sal);
      o.start(n); v.start(n); o.stop(fin + .3); v.stop(fin + .3);
    }
    // el chanclazo
    const b = audio.createBuffer(1, audio.sampleRate * .16, audio.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    const r = audio.createBufferSource(), g = audio.createGain(); r.buffer = b; g.gain.value = Math.min(1, VOLUMEN * 2.4); r.connect(g).connect(audio.destination); r.start(fin);
    return () => { try { sal.gain.cancelScheduledValues(0); sal.gain.value = 0; g.gain.value = 0; } catch {} };
  } catch { return () => {}; }
}

// Safari solo deja sonar si el audio se abre al pulsar un botón
const preparar = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
return Object.assign((marco, {sonido = true} = {}) => new Promise(listo => {
  if (quieto.matches) { listo(); return; }
  const capa = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2);
  capa.className = 'susto'; capa.setAttribute('aria-hidden', 'true');
  document.body.append(capa);
  const VW = capa.clientWidth, VH = capa.clientHeight;
  capa.width = VW * d; capa.height = VH * d;
  c = capa.getContext('2d');
  const temblor = document.getElementById('juegos');
  let ini = 0, cuadro = 0, callar = null, acabado = false, grito = false, llegada = false;
  const acabar = () => { if (acabado) return; acabado = true; cancelAnimationFrame(cuadro); callar?.(); capa.remove(); temblor.style.transform = ''; removeEventListener('keydown', tecla); listo(); };
  const tecla = e => { if (e.key === 'Escape') acabar(); };
  addEventListener('keydown', tecla);
  // se puede saltar, pero solo después del golpe
  capa.addEventListener('click', () => { if (llegada) acabar(); });
  const paso = ahora => {
    ini ||= ahora;
    const t = (ahora - ini) / 1000, r = marco.getBoundingClientRect(), T1 = CALMA, T2 = T1 + CARRERA, T3 = T2 + PEGADA, T4 = T3 + CAIDA;
    if (t >= T4) { acabar(); return; }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, VW, VH);
    // se va la luz
    const luz = t < T3 ? Math.min(1, t / (CALMA * .7)) : 1 - (t - T3) / CAIDA;
    c.fillStyle = `rgba(20,18,40,${.72 * luz})`; c.fillRect(0, 0, VW, VH);
    if (t > T1) {
      if (!grito) { grito = true; if (sonido) callar = chillar(); }
      const u = Math.min(1, (t - T1) / CARRERA), v = u ** 3.2, golpe = Math.max(0, Math.min(1, (u - .82) / .18)) ** 2;
      const e0 = r.height / 1150, e1 = Math.max(Math.min(VW, VH) / 205, VH / 330), e = e0 * (e1 / e0) ** (u ** 1.7);
      const x0 = r.left + r.width / 2, y0 = r.top + r.height * .6;
      let x = x0 + (VW / 2 - x0) * v + Math.sin(t * 9.5) * 26 * (1 - u), y = y0 + (VH * .47 - y0) * v - Math.abs(Math.sin(t * 19)) * 26 * e * (1 - v);
      const cae = Math.max(0, (t - T3) / CAIDA);
      y += cae ** 2 * VH * 1.5;
      c.save();
      // al principio sigue dentro del patio; en cuanto crece, se sale del marco
      if (u < .34) { c.beginPath(); c.rect(r.left, r.top, r.width, r.height); c.clip(); }
      bola(x, y + 370 * e, 120 * e, '#0005', 20 * e);
      c.translate(x, y); c.scale(e, e * (1 + cae * .12)); c.rotate(Math.sin(t * 9.5) * .07 * (1 - u));
      vecina(u < 1 ? t : T2, u, golpe, u === 1);
      c.restore();
      if (u === 1) {
        llegada = true;
        const px = VW / 2 + e * 34, py = VH * .47 - e * 24, s = t - T2;
        grietas(px, py, Math.max(VW, VH) * .55);
        temblor.style.transform = s < .35 ? `translate(${Math.sin(s * 90) * 14 * (1 - s / .35)}px,${Math.cos(s * 70) * 10 * (1 - s / .35)}px)` : '';
        if (t < T3) {
          const m = Math.min(VW * .25, 190) * (s < .1 ? .6 + s * 4 : 1);
          c.save(); c.translate(VW / 2, VH * .86); c.rotate(-.08); c.font = `800 ${m}px Anybody,Impact,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = m * .16; c.strokeStyle = '#161616'; c.strokeText('¡PLAS!', 0, 0); c.fillStyle = '#d8e021'; c.fillText('¡PLAS!', 0, 0); c.restore();
        }
      }
    }
    cuadro = requestAnimationFrame(paso);
  };
  cuadro = requestAnimationFrame(paso);
}), {preparar});
})();
