import { produkt, euro } from './produkte.js';
import { $, ruhig, vorlage } from './hilfe.js';
import { foto, holzwahl, wahl } from './foto.js';
import { geheZuProdukt } from './karussell.js';
import { legeHinein } from './korb.js';
import { bestellseite, dankeseite, bestaetigung, bewertung } from './bestellung.js';

/* ---------- Detailseite: eine Vorlage für alle Produkte ---------- */

function detailseite(p) {
  const teil = vorlage('vorlage-detail');
  teil.dataset.produkt = p.id;
  $('h1', teil).textContent = p.name;
  $('.preis', teil).textContent = euro(p.preis);
  $('.text', teil).append(...p.text.map(satz => Object.assign(document.createElement('p'), { textContent: satz })));
  $('.kaufen', teil).before(holzwahl(p, 'detail-' + p.id));
  $('.kaufen', teil).addEventListener('click', () => legeHinein(p.id, wahl[p.id].holz));
  $('.oben', teil).prepend(foto(p));

  for (const [titel, wert] of p.daten) {
    const reihe = document.createElement('div');
    const dt = Object.assign(document.createElement('dt'), { textContent: titel });
    const dd = document.createElement('dd');
    if (typeof wert === 'string') dd.textContent = wert;
    else { dd.dataset.material = ''; dd.textContent = wert[wahl[p.id].holz]; }
    reihe.append(dt, dd);
    $('dl', teil).append(reihe);
  }
  $('.hinweis', teil).textContent = p.hinweis;
  $('.zeichnung', teil).append(vorlage('zeichnung-' + p.id));
  return teil;
}

/* ---------- Seitenwechsel über die Adresse: #organizer, #bestellung ... ---------- */

const seiten = {
  bestellung: ['Bestellung', bestellseite],
  danke: ['Danke', dankeseite],
  bestaetigen: ['Bestellung bestätigen', bestaetigung],
  bewertung: ['Bewertung', bewertung],
  datenschutz: ['Datenschutz', () => vorlage('vorlage-datenschutz')],
};
const start = $('#start'), seite = $('#seite');

function zeigeSeite(erstesMal = false) {
  const ziel = decodeURIComponent(location.hash.slice(1));
  const p = produkt(ziel);
  const andere = Object.hasOwn(seiten, ziel) ? seiten[ziel] : null;
  const vorher = document.body.dataset.seite;
  const nachher = p || andere ? ziel : 'start';

  const wechsel = () => {
    document.body.dataset.seite = nachher;
    start.hidden = nachher !== 'start';
    seite.hidden = nachher === 'start';
    seite.replaceChildren(...(p ? [detailseite(p)] : andere ? [andere[1]()] : []));
    document.title = p ? `${p.name} aus Holz | Tregard` : andere ? `${andere[0]} | Tregard` : 'Tregard: Holz für den Schreibtisch';
    if (nachher !== 'start') scrollTo({ top: 0, behavior: 'instant' });
    else {
      if (produkt(vorher)) geheZuProdukt(vorher); // zurück zum Produkt, das man gerade angesehen hat
      const vonAnderer = vorher !== 'start' || erstesMal;
      if (ziel === 'produkte') $('#produkte').scrollIntoView({ behavior: vonAnderer ? 'instant' : 'smooth' });
      else if (vonAnderer && !erstesMal) scrollTo({ top: 0, behavior: 'instant' });
    }
    if (nachher !== 'start' && !erstesMal) $('h1', seite)?.focus({ preventScroll: true });
  };

  if (vorher !== nachher && !erstesMal && !ruhig && document.startViewTransition) document.startViewTransition(wechsel);
  else wechsel();
}

/* ---------- Start ---------- */

addEventListener('hashchange', () => zeigeSeite());
// Ändert sich der Korb auf der Bestellseite, stimmt dort sonst die Summe nicht mehr
addEventListener('korb', () => { if (document.body.dataset.seite === 'bestellung' && location.hash === '#bestellung') zeigeSeite(); });
zeigeSeite(true);
