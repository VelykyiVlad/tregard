import { produkt, hoelzer, euro } from './produkte.js';
import { $, vorlage, lies, merke } from './hilfe.js';

const HOECHSTENS = 5; // Stück je Produkt und Holz

// Inhalt: [{ id, holz, menge }]. Unbekannte oder falsche Einträge aus dem Speicher fallen weg.
function lade() {
  const alt = lies('localStorage', 'tregard-korb');
  return (Array.isArray(alt) ? alt : [])
    .filter(a => a && produkt(a.id) && Object.hasOwn(hoelzer, a.holz) && Number.isInteger(a.menge) && a.menge >= 1 && a.menge <= HOECHSTENS)
    .map(({ id, holz, menge }) => ({ id, holz, menge }));
}
let inhalt = lade();

export const korbInhalt = () => inhalt.map(a => ({ ...a }));
export const summe = artikel => artikel.reduce((s, a) => s + produkt(a.id).preis * a.menge, 0);

const tafel = $('#korbtafel');

function aendere(neu) {
  inhalt = neu;
  merke('localStorage', 'tregard-korb', inhalt);
  zeichne();
  dispatchEvent(new Event('korb')); // die Bestellseite hört mit
}

export function legeHinein(id, holz) {
  oeffne();
  const da = inhalt.find(a => a.id === id && a.holz === holz);
  if (da?.menge === HOECHSTENS) melde(`Mehr als ${HOECHSTENS} Stück je Holz sind nicht möglich.`);
  else aendere(da ? inhalt.map(a => a === da ? { ...a, menge: a.menge + 1 } : a) : [...inhalt, { id, holz, menge: 1 }]);
}
export const leere = () => aendere([]);
export const oeffne = () => { melde(''); zeichne(); if (!tafel.open) tafel.showModal(); };

const melde = text => { $('.korbmeldung', tafel).textContent = text; };

// Zeilen für Korb, Bestellseite und Danke-Seite
export function zeile(a) {
  const p = produkt(a.id), teil = vorlage('vorlage-zeile');
  $('img', teil).src = `img/${a.id}-${a.holz}-1-m.webp`;
  $('b', teil).textContent = p.name;
  $('.zeilenholz', teil).textContent = hoelzer[a.holz];
  $('.zeilenpreis', teil).textContent = euro(p.preis * a.menge);
  $('.anzahl', teil).textContent = `${a.menge} Stück`;
  return teil;
}

function zeileMitKnoepfen(a) {
  const teil = zeile(a), menge = vorlage('vorlage-menge');
  const name = `${produkt(a.id).name}, ${hoelzer[a.holz]}`;
  const setze = zahl => aendere(inhalt.map(x => x === a ? { ...x, menge: zahl } : x));
  const [weniger, zahl, mehr, weg] = menge.children;
  weniger.setAttribute('aria-label', `Ein Stück weniger: ${name}`);
  weniger.disabled = a.menge === 1;
  weniger.addEventListener('click', () => setze(a.menge - 1));
  zahl.textContent = a.menge;
  mehr.setAttribute('aria-label', `Ein Stück mehr: ${name}`);
  mehr.disabled = a.menge === HOECHSTENS;
  mehr.addEventListener('click', () => setze(a.menge + 1));
  weg.setAttribute('aria-label', `Entfernen: ${name}`);
  weg.addEventListener('click', () => { aendere(inhalt.filter(x => x !== a)); $('h2', tafel).focus(); });
  [weniger, mehr].forEach((knopf, i) => { knopf.dataset.taste = `${a.id} ${a.holz} ${i}`; });
  $('.anzahl', teil).replaceWith(menge);
  return teil;
}

function zeichne() {
  const anzahl = inhalt.reduce((s, a) => s + a.menge, 0);
  $('#korb span').textContent = anzahl;
  $('#korb').setAttribute('aria-label', `Warenkorb, ${anzahl} Artikel`);

  const taste = document.activeElement?.dataset.taste;
  $('.korbliste', tafel).replaceChildren(...inhalt.map(zeileMitKnoepfen));
  $('.korbleer', tafel).hidden = anzahl > 0;
  $('.korbende', tafel).hidden = anzahl === 0;
  $('.korbsumme', tafel).textContent = euro(summe(inhalt));
  // Nach dem Neuzeichnen bleibt der Fokus auf demselben Knopf
  if (taste) {
    const knopf = $(`[data-taste="${taste}"]`, tafel);
    if (knopf && !knopf.disabled) knopf.focus();
    else $('h2', tafel).focus();
  }
}

$('#korb').addEventListener('click', oeffne);
// Schließen: Knopf, Klick neben die Tafel oder ein Link in der Tafel
tafel.addEventListener('click', e => {
  if (e.target === tafel || e.target.closest('.schliessen, a')) tafel.close();
});
// Ein zweites Browserfenster hat den Korb geändert
addEventListener('storage', e => {
  if (e.key !== 'tregard-korb') return;
  inhalt = lade();
  zeichne();
  dispatchEvent(new Event('korb'));
});
zeichne();
