import { produkte, euro } from './produkte.js';
import { $, ruhig, vorlage } from './hilfe.js';
import { foto, holzwahl } from './foto.js';

// Zwei Zustände: "reihe" zeigt alle drei Produkte, eines davon vorn.
// "offen" zeigt ein Produkt mit kurzer Karte, die beiden anderen verlassen den Bildschirm.
const bereich = $('#produkte'), flaeche = $('.flaeche'), karten = $('.karten');
const anzahl = produkte.length;

const stuecke = produkte.map((p, i) => {
  const teil = vorlage('vorlage-stueck');
  teil.dataset.produkt = p.id;
  teil.prepend(foto(p));
  $('.titel', teil).textContent = p.name;
  // In der Reihe öffnet ein Klick die Karte. Erst in der offenen Ansicht dreht er das Produkt.
  teil.addEventListener('click', e => {
    if (offen) return;
    e.stopPropagation();
    oeffne(i);
  }, true);
  flaeche.append(teil);
  return teil;
});

const tafeln = produkte.map(p => {
  const teil = vorlage('vorlage-karte');
  teil.dataset.produkt = p.id;
  $('h2', teil).textContent = p.name;
  $('.kurz', teil).textContent = p.kurz;
  $('.preis', teil).textContent = euro(p.preis);
  $('.details', teil).href = '#' + p.id;
  $('.details', teil).setAttribute('aria-label', `Details: ${p.name}`);
  $('.kurz', teil).after(holzwahl(p, 'karte-' + p.id));
  $('.zu', teil).addEventListener('click', schliesse);
  karten.append(teil);
  return teil;
});

/* ---------- Bewegung ---------- */

// Gezeichnet wird immer aus zwei Zahlen, die ihrem Ziel weich folgen:
// ort = welches Produkt vorn steht (0, 1, 2, danach wieder von vorn), auf = 0 Reihe, 1 offen
const ist = { ort: 0, auf: 0 }, soll = { ort: 0, auf: 0 };
let offen = false, laeuft = false, zuletzt = 0;

const rest = (zahl, durch) => ((zahl % durch) + durch) % durch;
const vorn = () => rest(Math.round(soll.ort), anzahl);
const zwischen = (a, b, t) => a + (b - a) * t;

let mass; // Größen des Bereichs, nur bei Änderung neu gemessen
function miss() {
  const breite = bereich.clientWidth, hoehe = bereich.clientHeight;
  if (!breite) return false; // Startseite ist gerade nicht sichtbar
  const schmal = matchMedia('(max-width: 860px) and (max-aspect-ratio: 1/1)').matches;
  const bild = stuecke[0].offsetWidth;
  mass = {
    breite, bild,
    schritt: bild * (schmal ? .62 : .76), // Abstand von Produkt zu Produkt
    offenX: schmal ? 0 : -breite * .19,
    offenY: schmal ? bild * .42 + 20 - hoehe / 2 : 0,
    offenGroesse: schmal ? 1.2 : 1.28,
  };
  return true;
}

function zeichne() {
  if (!mass) return;
  const auf = ist.auf;
  stuecke.forEach((teil, i) => {
    const d = rest(i - ist.ort + anzahl / 2, anzahl) - anzahl / 2; // Abstand zur Mitte: -1, 0, 1
    const weit = Math.abs(d), nah = Math.max(0, 1 - weit);
    const reiheX = d * mass.schritt, wegX = Math.sign(d) * (mass.breite * .5 + mass.bild * .45);
    const x = zwischen(reiheX, zwischen(wegX, mass.offenX, nah), auf);
    const y = zwischen(-weit * mass.bild * .035, mass.offenY * nah, auf);
    const groesse = zwischen(1 - .34 * Math.min(weit, 1.3), zwischen(.45, mass.offenGroesse, nah), auf);
    const reiheHell = weit <= 1 ? 1 - .45 * weit : Math.max(0, .55 - (weit - 1) * 1.3); // hinten unsichtbar die Seite wechseln
    teil.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${groesse.toFixed(4)})`;
    teil.style.opacity = zwischen(reiheHell, nah, auf).toFixed(3);
    teil.style.zIndex = Math.round(10 - weit * 5);
  });
}

function schritt(zeit) {
  const dauer = Math.min(50, zeit - zuletzt || 16);
  zuletzt = zeit;
  const folge = 1 - Math.exp(-dauer / 150);
  let fertig = true;
  for (const k of ['ort', 'auf']) {
    const weg = soll[k] - ist[k];
    if (Math.abs(weg) < .0008) ist[k] = soll[k];
    else { ist[k] += weg * folge; fertig = false; }
  }
  zeichne();
  laeuft = !fertig;
  if (laeuft) requestAnimationFrame(schritt);
}
function bewege(sofort = false) {
  if (sofort || ruhig) { Object.assign(ist, soll); return zeichne(); }
  if (!laeuft) { laeuft = true; zuletzt = 0; requestAnimationFrame(schritt); }
}

/* ---------- Zustand ---------- */

function stelle() {
  const a = vorn();
  bereich.dataset.stand = offen ? 'offen' : 'reihe';
  stuecke.forEach((teil, i) => {
    const rahmen = $('.rahmen', teil);
    teil.classList.toggle('aktiv', i === a);
    teil.inert = offen && i !== a;
    rahmen.setAttribute('aria-label', offen ? `${produkte[i].name} drehen` : `${produkte[i].name} auswählen`);
  });
  tafeln.forEach((teil, i) => {
    teil.classList.toggle('aktiv', offen && i === a);
    teil.inert = !(offen && i === a);
  });
}

function blaettere(richtung) {
  if (offen) return;
  soll.ort = Math.round(soll.ort) + richtung;
  stelle();
  bewege();
}

function oeffne(i) {
  // Auf dem kürzeren Weg nach vorn holen
  const d = rest(i - Math.round(soll.ort) + 1, anzahl) - 1;
  soll.ort = Math.round(soll.ort) + d;
  soll.auf = 1;
  offen = true;
  stelle();
  bewege();
  $('h2', tafeln[i]).focus({ preventScroll: true });
  // Auf kleinen Bildschirmen soll die ganze Karte zu sehen sein
  bereich.scrollIntoView({ behavior: ruhig ? 'instant' : 'smooth' });
}

function schliesse() {
  if (!offen) return;
  offen = false;
  soll.auf = 0;
  stelle();
  bewege();
  $('.rahmen', stuecke[vorn()]).focus({ preventScroll: true });
}

// Von der Detailseite zurück: dieses Produkt steht in der Reihe vorn
export function geheZuProdukt(id) {
  soll.ort = produkte.findIndex(p => p.id === id);
  soll.auf = 0;
  offen = false;
  stelle();
  if (miss()) bewege(true);
}

$('.links', bereich).addEventListener('click', () => blaettere(-1));
$('.rechts', bereich).addEventListener('click', () => blaettere(1));
bereich.addEventListener('click', e => {
  if (offen && !e.target.closest('.stueck, .karte')) schliesse(); // Klick neben Produkt und Karte
});
bereich.addEventListener('keydown', e => {
  if (e.key === 'Escape') schliesse();
  if (e.target.matches('input') || offen) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); blaettere(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); blaettere(1); }
});

/* ---------- Wischen, Ziehen mit der Maus, Touchpad ---------- */

let zug = null;
flaeche.addEventListener('pointerdown', e => {
  if (offen || !e.isPrimary || e.button !== 0) return;
  zug = { id: e.pointerId, x: e.clientX, y: e.clientY, ort: ist.ort, von: Math.round(soll.ort), los: false, letztesX: e.clientX, zeit: e.timeStamp, tempo: 0 };
});
flaeche.addEventListener('pointermove', e => {
  if (!zug || e.pointerId !== zug.id) return;
  const wegX = e.clientX - zug.x;
  if (!zug.los) {
    if (Math.abs(wegX) < 8 || Math.abs(wegX) < Math.abs(e.clientY - zug.y)) return;
    zug.los = true;
    flaeche.setPointerCapture(zug.id);
    flaeche.classList.add('zieht');
  }
  const dt = Math.max(1, e.timeStamp - zug.zeit);
  zug.tempo = .7 * (e.clientX - zug.letztesX) / dt + .3 * zug.tempo;
  zug.letztesX = e.clientX;
  zug.zeit = e.timeStamp;
  soll.ort = ist.ort = zug.ort - Math.max(-1.1, Math.min(1.1, wegX / mass.schritt));
  zeichne();
});
function lassLos(e) {
  if (!zug || e.pointerId !== zug.id) return;
  const { los, x, von, tempo } = zug;
  zug = null;
  flaeche.classList.remove('zieht');
  if (!los) return;
  // Der Klick am Ende des Wischens darf keine Karte öffnen
  const schlucke = klick => { klick.stopPropagation(); klick.preventDefault(); };
  addEventListener('click', schlucke, { capture: true, once: true });
  setTimeout(() => removeEventListener('click', schlucke, { capture: true }), 50);
  const weg = e.clientX - x;
  const weiter = Math.abs(weg) > mass.schritt * .25 || Math.abs(tempo) > .35 && Math.sign(tempo) === Math.sign(weg);
  soll.ort = von - (weiter ? Math.sign(weg) : 0);
  stelle();
  bewege();
}
flaeche.addEventListener('pointerup', lassLos);
flaeche.addEventListener('pointercancel', lassLos);

let rolle = 0, sperre = 0;
flaeche.addEventListener('wheel', e => {
  if (offen || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // senkrecht scrollt die Seite wie immer
  e.preventDefault();
  if (e.timeStamp < sperre) return;
  rolle += e.deltaX;
  if (Math.abs(rolle) < 50) return;
  blaettere(Math.sign(rolle));
  rolle = 0;
  sperre = e.timeStamp + 650;
}, { passive: false });

new ResizeObserver(() => { if (miss()) bewege(true); }).observe(bereich);
stelle();
