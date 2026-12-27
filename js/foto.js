import { produkte, hoelzer } from './produkte.js';
import { $, ruhig, vorlage } from './hilfe.js';

// Gewähltes Holz und gezeigte Seite je Produkt. Karussell und Detailseite teilen sich diese Auswahl.
export const wahl = Object.fromEntries(produkte.map(p => [p.id, { holz: 'nussbaum', seite: 1 }]));

const quelle = (p, holz, seite) => `img/${p.id}-${holz}-${seite}`;

function neuesBild(p, { holz, seite }) {
  const bild = new Image();
  bild.draggable = false;
  bild.sizes = '(max-width: 860px) 100vw, 62vw';
  bild.srcset = `${quelle(p, holz, seite)}-m.webp 1200w, ${quelle(p, holz, seite)}.webp 2400w`;
  bild.src = `${quelle(p, holz, seite)}-m.webp`;
  bild.alt = `${p.alt}, ${hoelzer[holz]}`;
  return bild;
}

// Legt das neue Foto über das alte und blendet weich um.
async function zeigeFoto(rahmen, p, drehen = false) {
  const auftrag = rahmen.auftrag = (rahmen.auftrag || 0) + 1;
  const bild = neuesBild(p, wahl[p.id]);
  try { await bild.decode(); } catch { /* Foto fehlt: altes Foto bleibt */ return; }
  if (auftrag !== rahmen.auftrag) return; // inzwischen wurde etwas anderes gewählt
  const alte = [...rahmen.querySelectorAll('img')];
  rahmen.append(bild);
  if (ruhig || !alte.length) return alte.forEach(b => b.remove());
  if (drehen) rahmen.animate(
    [{ filter: 'brightness(1)' }, { filter: 'brightness(.45)', offset: .4 }, { filter: 'brightness(1)' }],
    { duration: 900, easing: 'ease-in-out' });
  await bild.animate([{ opacity: 0 }, { opacity: 1 }],
    { duration: drehen ? 520 : 650, delay: drehen ? 140 : 0, fill: 'backwards', easing: 'ease-in-out' }).finished;
  alte.forEach(b => b.remove());
}

export function holzwahl(p, gruppe) {
  const feld = vorlage('vorlage-holz');
  for (const [id, titel] of Object.entries(hoelzer)) {
    const knopf = vorlage('vorlage-holz-knopf');
    const eingabe = $('input', knopf);
    eingabe.name = gruppe;
    eingabe.value = id;
    eingabe.checked = wahl[p.id].holz === id;
    $('img', knopf).src = `img/holz-${id}.webp`;
    $('span', knopf).textContent = titel;
    feld.append(knopf);
  }
  feld.addEventListener('change', e => {
    wahl[p.id].holz = e.target.value;
    aktualisiere(p);
  });
  return feld;
}

export function foto(p) {
  const teil = vorlage('vorlage-foto');
  const rahmen = $('.rahmen', teil);
  const drehen = () => {
    wahl[p.id].seite = wahl[p.id].seite === 1 ? 2 : 1;
    aktualisiere(p, true);
  };
  rahmen.setAttribute('aria-label', `${p.name} drehen`);
  rahmen.addEventListener('click', drehen);
  $('.drehen', teil).addEventListener('click', drehen);
  zeigeFoto(rahmen, p);
  return teil;
}

// Bringt alle sichtbaren Teile eines Produkts auf den Stand der Auswahl.
function aktualisiere(p, drehen = false) {
  document.querySelectorAll(`[data-produkt="${p.id}"]`).forEach(teil => {
    const rahmen = $('.rahmen', teil);
    if (rahmen) zeigeFoto(rahmen, p, drehen);
    teil.querySelectorAll('.holz input').forEach(e => { e.checked = e.value === wahl[p.id].holz; });
    const material = $('[data-material]', teil);
    if (material) material.textContent = p.daten.find(d => d[0] === 'Material')[1][wahl[p.id].holz];
  });
}
