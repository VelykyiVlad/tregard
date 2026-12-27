import { euro } from './produkte.js';
import { $, vorlage, lies, merke } from './hilfe.js';
import { korbInhalt, summe, zeile, leere } from './korb.js';
import { sende, vorschau } from './einstellungen.js';

const code = () => new URLSearchParams(location.search).get('c') || '';

function uebersicht(teil, artikel) {
  $('.liste', teil).replaceChildren(...artikel.map(zeile));
  $('.summe', teil).textContent = euro(summe(artikel));
}

/* ---------- Bestellseite ---------- */

// Dieselben Regeln prüft Make noch einmal. Links sind nirgends erlaubt,
// sonst könnten Fremde über das Formular Werbung verschicken.
const link = /[<>@]|\/\/|www|\.[a-z]{2}/i;
const regeln = {
  name: w => !w ? 'Bitte geben Sie Ihren Namen ein.'
    : link.test(w) || /[/:=+]/.test(w) ? 'Bitte geben Sie nur Ihren Namen ein, ohne Links und Sonderzeichen.' : '',
  email: w => /^[\w%+-]+(\.[\w%+-]+)*@([a-z\d]([a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i.test(w) ? '' : 'Bitte geben Sie eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.de.',
  strasse: w => !w ? 'Bitte geben Sie Straße und Hausnummer ein.'
    : link.test(w) ? 'Bitte geben Sie nur Straße und Hausnummer ein, ohne Links.' : '',
  plz: w => /^\d{5}$/.test(w) ? '' : 'Bitte 5 Ziffern eingeben.',
  ort: w => !w ? 'Bitte geben Sie den Ort ein.'
    : link.test(w) ? 'Bitte geben Sie nur den Ort ein, ohne Links.' : '',
};

let eingaben = {}; // bleibt erhalten, wenn man die Seite kurz verlässt

export function bestellseite() {
  const artikel = korbInhalt();
  if (!artikel.length) return vorlage('vorlage-nichts');

  const teil = vorlage('vorlage-bestellung'), form = $('form', teil), knopf = $('.absenden', teil);
  const felder = Object.keys(regeln).map(name => form.elements[name]);
  uebersicht(teil, artikel);

  const pruefe = feld => {
    const fehler = regeln[feld.name](feld.value.trim());
    feld.setAttribute('aria-invalid', Boolean(fehler));
    $(`#fehler-${feld.name}`, teil).textContent = fehler;
    return !fehler;
  };
  felder.forEach(feld => {
    feld.value = eingaben[feld.name] || '';
    feld.addEventListener('input', () => {
      eingaben[feld.name] = feld.value;
      if (feld.getAttribute('aria-invalid') === 'true') pruefe(feld);
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (knopf.disabled) return;
    const falsch = felder.filter(feld => !pruefe(feld));
    if (falsch.length) return falsch[0].focus();

    const werte = Object.fromEntries(felder.map(f => [f.name, f.value.trim()]));
    const bestellt = korbInhalt();
    knopf.disabled = true;
    knopf.textContent = 'Wird gesendet …';
    $('.sendefehler', teil).textContent = '';
    try {
      // Preise schickt die Website nicht mit: Make rechnet mit seiner eigenen Preisliste.
      await sende({ typ: 'bestellung', ...werte, artikel: JSON.stringify(bestellt), website: form.elements.website.value });
      merke('sessionStorage', 'tregard-danke', { name: werte.name, artikel: bestellt });
      eingaben = {};
      location.hash = 'danke';
      leere();
    } catch {
      $('.sendefehler', teil).textContent = 'Die Bestellung konnte nicht gesendet werden. Ihr Warenkorb und Ihre Angaben sind noch da. Bitte prüfen Sie die Verbindung und versuchen Sie es noch einmal.';
      knopf.disabled = false;
      knopf.textContent = 'Demo-Bestellung absenden';
    }
  });
  return teil;
}

/* ---------- Nach dem Absenden ---------- */

export function dankeseite() {
  const daten = lies('sessionStorage', 'tregard-danke');
  if (!daten) return vorlage('vorlage-nichts');
  const teil = vorlage('vorlage-danke');
  $('.wer', teil).textContent = daten.name;
  $('.echt', teil).hidden = vorschau;
  $('.vorschau', teil).hidden = !vorschau;
  uebersicht(teil, daten.artikel);
  return teil;
}

/* ---------- Link aus der ersten E-Mail: Bestellung bestätigen ---------- */

export function bestaetigung() {
  const teil = vorlage('vorlage-bestaetigung');
  const zeige = stand => { teil.dataset.stand = stand; };
  const los = async () => {
    if (!code() && !vorschau) return zeige('ohne-code');
    zeige('laeuft');
    try { await sende({ typ: 'bestaetigung', code: code() }); zeige('fertig'); } catch { zeige('fehler'); }
  };
  $('.nochmal', teil).addEventListener('click', los);
  los();
  return teil;
}

/* ---------- Sterne aus der zweiten E-Mail: Bewertung ---------- */

export function bewertung() {
  const teil = vorlage('vorlage-bewertung'), form = $('form', teil), knopf = $('.absenden', teil);
  if (!code() && !vorschau) { teil.dataset.stand = 'ohne-code'; return teil; }
  const sterne = new URLSearchParams(location.search).get('s');
  const gewaehlt = [...form.elements.sterne].find(s => s.value === sterne);
  if (gewaehlt) gewaehlt.checked = true;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (knopf.disabled) return;
    const fehler = $('.sendefehler', teil);
    fehler.textContent = '';
    if (!form.elements.sterne.value) { fehler.textContent = 'Bitte wählen Sie 1 bis 5 Sterne.'; return; }
    knopf.disabled = true;
    try {
      await sende({ typ: 'bewertung', code: code(), sterne: form.elements.sterne.value, kommentar: form.elements.kommentar.value.trim() });
      teil.dataset.stand = 'fertig';
      $('h1', teil).focus();
    } catch {
      fehler.textContent = 'Die Bewertung konnte nicht gesendet werden. Bitte versuchen Sie es noch einmal.';
      knopf.disabled = false;
    }
  });
  return teil;
}
