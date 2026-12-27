// Kleine Helfer für alle Dateien
export const $ = (auswahl, wo = document) => wo.querySelector(auswahl);
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Kopie einer <template>-Vorlage aus index.html
export const vorlage = id => $('#' + id).content.firstElementChild.cloneNode(true);

// Speicher des Browsers. Ist er gesperrt, läuft die Website ohne Merken weiter.
export function lies(speicher, name) {
  try { return JSON.parse(window[speicher].getItem(name)); } catch { return null; }
}
export function merke(speicher, name, wert) {
  try { window[speicher].setItem(name, JSON.stringify(wert)); } catch { /* gesperrt */ }
}
