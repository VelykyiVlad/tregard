// Adresse des Make-Webhooks, der Bestellung, Bestätigung und Bewertung annimmt.
// Sie ist öffentlich sichtbar. Deshalb prüft Make alle Angaben noch einmal selbst.
const adresse = 'https://hook.eu1.make.com/5c4c7nukeq0qp62dfl9a2adexwmv0ii5';

// Gesendet wird nur auf der veröffentlichten Website. Überall sonst läuft sie als Vorschau: Es wird nichts gesendet.
export const webhook = location.hostname === 'velykyivlad.github.io' ? adresse : '';
export const vorschau = !webhook;

// Schickt Daten an Make. Nur die Antwort „ok“ heißt, dass alles gespeichert ist;
// lehnt Make etwas ab, antwortet es mit einem anderen Text.
export async function sende(daten) {
  if (vorschau) {
    await new Promise(fertig => setTimeout(fertig, 700));
    return;
  }
  const antwort = await fetch(webhook, {
    method: 'POST',
    body: new URLSearchParams(daten),
    signal: AbortSignal.timeout(30000),
  });
  if (!antwort.ok || await antwort.text() !== 'ok') throw new Error('Make antwortet mit ' + antwort.status);
}
