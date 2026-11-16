// CARESTIE NEL MONDO: 1 cerchio = 1 evento del dataset.
// Area = morti stimati (midpoint). Colore = stessa misura. Posizione = ordine di gravità.

const DIAMETRO_MIN = 6;
const DIAMETRO_MAX = 60;
const COLORE_BASSO = [255, 214, 102];   // giallo: meno morti
const COLORE_ALTO = [178, 24, 43];      // rosso: più morti
const RIFERIMENTI = [100000, 1000000, 10000000];

let eventi = [];
let minM = 0, maxM = 0;
let annoMin = 0, annoMax = 0;
let hovered = null;
let selected = null;

// ---------- AVVIO ----------
function setup() {
  createCanvas(windowWidth, windowHeight);
  eventi = caricaEventi(FAMINE_CSV);
  preparaScala();
  disponiCerchi();
  document.getElementById('close-btn').addEventListener('click', chiudiCard);
}

// ---------- DATI ----------
function caricaEventi(testo) {
  return parseCSV(testo)
    .map(r => ({
      paese: r['Country'] || 'Sconosciuto',
      continente: r['continent'] || '',
      periodo: r['Year'] || '',
      inizio: numero(r['start']),
      fine: numero(r['end']),
      durata: numero(r['duration']),
      mortalita: numero(r['Excess Mortality midpoint']),
      minimo: numero(r['Excess Mortality lower']),
      massimo: numero(r['Excess Mortality upper']),
      fonte: r['Source'] || '',
      x: 0, y: 0, diametro: 0
    }))
    .filter(e => e.mortalita !== null && e.mortalita > 0)
    .sort((a, b) => b.mortalita - a.mortalita); // dal più grave al meno grave
}

function preparaScala() {
  const m = eventi.map(e => e.mortalita);
  minM = Math.min(...m);
  maxM = Math.max(...m);
  const anni = eventi.flatMap(e => [e.inizio, e.fine]).filter(a => a !== null);
  annoMin = Math.min(...anni);
  annoMax = Math.max(...anni);
  for (const e of eventi) e.diametro = diametro(e.mortalita);
}

// "-" o campo vuoto diventano null
function numero(s) {
  if (s === undefined || s === null) return null;
  const t = String(s).trim();
  if (t === '' || t === '-') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// ---------- SCALA (radice quadrata: l'area cresce con i morti) ----------
function posizioneScala(valore) {
  const lo = Math.sqrt(minM), hi = Math.sqrt(maxM);
  if (hi <= lo) return 0;
  return Math.min(1, Math.max(0, (Math.sqrt(valore) - lo) / (hi - lo)));
}

function valoreDaPosizione(t) {
  const lo = Math.sqrt(minM), hi = Math.sqrt(maxM);
  return Math.pow(lo + t * (hi - lo), 2);
}

function diametro(valore) {
  return DIAMETRO_MIN + posizioneScala(valore) * (DIAMETRO_MAX - DIAMETRO_MIN);
}

function colore(valore) {
  const t = posizioneScala(valore);
  return [0, 1, 2].map(i => lerp(COLORE_BASSO[i], COLORE_ALTO[i], t));
}

// ---------- POSIZIONI SENZA SOVRAPPOSIZIONI ----------
// Ogni cerchio parte dal suo angolo sulla circonferenza (dall'alto, in senso orario).
// Se lo spazio è occupato, si allontana dal centro finché trova un posto libero.
function disponiCerchi() {
  const R = Math.min(width, height) * 0.36;
  const cx = width / 2 + 110;
  const cy = height / 2;
  const posati = [];

  eventi.forEach((e, i) => {
    const angolo = (i / eventi.length) * Math.PI * 2 - Math.PI / 2;
    const p = cercaSpazio(cx, cy, R, angolo, e.diametro, posati);
    e.x = p.x;
    e.y = p.y;
    posati.push(e);
  });
}

function cercaSpazio(cx, cy, R, angolo, d, posati) {
  for (let r = R; r < R + 1000; r += 2) {
    const passo = 2 / r;
    for (let j = 0; j <= 200; j++) {
      for (const verso of (j === 0 ? [1] : [1, -1])) {
        const a = angolo + verso * j * passo;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (libero(x, y, d, posati)) return { x: x, y: y };
      }
    }
  }
  return { x: cx + R, y: cy };
}

function libero(x, y, d, posati) {
  for (const p of posati) {
    const minima = (d + p.diametro) / 2 + 4;
    if (Math.hypot(x - p.x, y - p.y) < minima) return false;
  }
  return true;
}

// ---------- DISEGNO ----------
function draw() {
  background(16, 16, 20);
  for (const e of eventi) {
    if (e !== hovered && e !== selected) disegna(e, false);
  }
  if (selected && selected !== hovered) disegna(selected, true);
  if (hovered) disegna(hovered, true);
  disegnaLegenda();
}

function disegna(e, evidenziato) {
  fill(...colore(e.mortalita));
  stroke(evidenziato ? 255 : 40);
  strokeWeight(evidenziato ? 2 : 1);
  circle(e.x, e.y, e.diametro);
}

function disegnaLegenda() {
  const x = 30, y = 30, w = 290, h = 340;
  push();
  fill(24, 24, 32);
  stroke(40, 40, 55);
  rect(x, y, w, h, 6);
  noStroke();
  textAlign(LEFT, TOP);

  fill(255);
  textSize(15);
  textStyle(BOLD);
  text('CARESTIE NEL MONDO', x + 16, y + 14);
  textStyle(NORMAL);
  fill(160);
  textSize(11);
  text(`${eventi.length} eventi · ${annoMin}–${annoMax} · morti stimati`, x + 16, y + 36);

  fill(255, 122, 69);
  textStyle(BOLD);
  text('COME LEGGERE', x + 16, y + 64);
  textStyle(NORMAL);
  fill(190);
  textSize(12);
  text('• Area: numero di morti stimati', x + 16, y + 84);
  text('• Colore: stessa misura, giallo → rosso', x + 16, y + 102);
  text('• Posizione: dal più grave, in senso orario', x + 16, y + 120);

  fill(255, 122, 69);
  textStyle(BOLD);
  text('DIMENSIONE', x + 16, y + 150);
  textStyle(NORMAL);
  RIFERIMENTI.forEach((v, i) => {
    const cx = x + 50 + i * 90;
    const cy = y + 200;
    noFill();
    stroke(255, 122, 69);
    circle(cx, cy, diametro(v));
    noStroke();
    fill(180);
    textSize(10);
    textAlign(CENTER, TOP);
    text(formatta(v), cx, y + 232);
    textAlign(LEFT, TOP);
  });

  fill(255, 122, 69);
  textStyle(BOLD);
  textSize(11);
  text('COLORE', x + 16, y + 258);
  textStyle(NORMAL);
  noStroke();
  for (let i = 0; i < 258; i++) {
    fill(...colore(valoreDaPosizione(i / 257)));
    rect(x + 16 + i, y + 276, 1, 12);
  }
  fill(180);
  textSize(10);
  text(formatta(minM), x + 16, y + 294);
  textAlign(RIGHT, TOP);
  text(formatta(maxM), x + 274, y + 294);

  fill(120);
  textAlign(LEFT, TOP);
  text('Passa il mouse per il nome, clicca per i dettagli.', x + 16, y + h - 26);
  pop();
}

function formatta(n) {
  return n === null || n === undefined ? 'n.d.' : n.toLocaleString('it-IT');
}

// ---------- INTERAZIONE ----------
function mouseMoved() {
  hovered = null;
  for (const e of eventi) {
    if (dist(mouseX, mouseY, e.x, e.y) < e.diametro / 2 + 4) {
      hovered = e;
      break;
    }
  }
  const tip = document.getElementById('tooltip');
  if (hovered) {
    cursor('pointer');
    tip.style.display = 'block';
    tip.style.left = (mouseX + 12) + 'px';
    tip.style.top = (mouseY - 20) + 'px';
    tip.textContent = `${hovered.paese}\n${hovered.periodo} · ${formatta(hovered.mortalita)} morti stimati`;
  } else {
    cursor('default');
    tip.style.display = 'none';
  }
}

function mousePressed(event) {
  if (event && event.target && event.target.tagName !== 'CANVAS') return;
  if (!hovered) return;
  selected = hovered;
  mostraCard(selected);
}

function mostraCard(e) {
  document.getElementById('card-country').innerText = e.paese;
  document.getElementById('card-period').innerText = e.periodo;
  document.getElementById('card-continent').innerText = e.continente ? e.continente.charAt(0).toUpperCase() + e.continente.slice(1) : 'n.d.';
  document.getElementById('card-duration').innerText = e.durata === null ? 'n.d.' : `${e.durata} anni`;
  document.getElementById('card-mortality').innerText = formatta(e.mortalita);
  document.getElementById('card-range').innerText = `${formatta(e.minimo)} – ${formatta(e.massimo)}`;
  document.getElementById('card-source').innerText = e.fonte || 'n.d.';
  document.getElementById('info-card').style.display = 'block';
}

function chiudiCard() {
  document.getElementById('info-card').style.display = 'none';
  selected = null;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  disponiCerchi();
}

// ---------- PARSER CSV (campi tra virgolette inclusi) ----------
function parseCSV(testo) {
  const righe = [];
  let campo = '', riga = [], virgolette = false;
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i];
    if (virgolette) {
      if (c === '"' && testo[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') virgolette = false;
      else campo += c;
    } else if (c === '"') {
      virgolette = true;
    } else if (c === ',') {
      riga.push(campo); campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && testo[i + 1] === '\n') i++;
      riga.push(campo); righe.push(riga); riga = []; campo = '';
    } else {
      campo += c;
    }
  }
  if (campo !== '' || riga.length > 0) { riga.push(campo); righe.push(riga); }

  const [intestazione, ...corpo] = righe.filter(r => !(r.length === 1 && r[0] === ''));
  return corpo.map(r => {
    const o = {};
    intestazione.forEach((nome, i) => { o[nome.trim()] = (r[i] || '').trim(); });
    return o;
  });
}
