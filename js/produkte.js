// Alle Produkte und Preise stehen nur hier.
// Fotos: img/<id>-<holz>-<seite>.webp, zum Beispiel img/organizer-nussbaum-1.webp

export const hoelzer = {
  'nussbaum': 'Nussbaum',
  'eiche-dunkel': 'Eiche dunkel',
};

export const produkte = [
  {
    id: 'organizer',
    name: 'Organizer',
    preis: 49,
    kurz: 'Ein flaches Tablett aus massivem Holz, in dem Telefon, Notizbuch und Stifte ihren festen Platz haben.',
    text: [
      'Der Organizer ist aus einem einzigen Stück Holz gefräst. Fünf Mulden halten Telefon, Notizbuch, Stifte und Kleinteile getrennt.',
      'Alle Kanten sind gerundet, innen wie außen. So nehmen Sie jedes Teil leicht heraus. Unter dem Telefon liegt Filz.',
    ],
    alt: 'Organizer mit Telefon, Notizbuch, Füller und Ring',
    daten: [
      ['Maße', '36 × 20 × 1,9 cm'],
      ['Material', { 'nussbaum': 'Massiver Nussbaum, Filz', 'eiche-dunkel': 'Massive dunkle Eiche, Filz' }],
      ['Notizbuch', 'bis Format A6'],
      ['Telefon', 'bis 17 cm Länge'],
    ],
    hinweis: 'Telefon, Notizbuch, Füller und Ring gehören nicht zum Lieferumfang.',
  },
  {
    id: 'handballenauflage',
    name: 'Handballenauflage',
    preis: 89,
    kurz: 'Ein weiches Lederpolster in einem schmalen Holzrahmen, auf dem Ihre Hände beim Tippen ruhen.',
    text: [
      'Der Boden und der schmale Rand sind aus massivem Holz. Darin liegt ein Polster aus genarbtem Leder, rundum mit einer sichtbaren Naht.',
      'Zur Tastatur hin steigt die Auflage leicht an. Sie ist nur zwei Zentimeter hoch und passt deshalb auch vor ein Notebook.',
    ],
    alt: 'Handballenauflage vor einer Tastatur',
    daten: [
      ['Maße', '44 × 9 × 2 cm'],
      ['Material', { 'nussbaum': 'Massiver Nussbaum, graphitfarbenes Leder', 'eiche-dunkel': 'Massive dunkle Eiche, schwarzes Leder' }],
      ['Passt zu', 'Tastatur oder Notebook'],
    ],
    hinweis: 'Die Tastatur gehört nicht zum Lieferumfang.',
  },
  {
    id: 'monitorstaender',
    name: 'Monitorständer',
    preis: 189,
    kurz: 'Hebt den Bildschirm an und schafft darunter Platz für Tastatur, Notizbuch und Kleinteile.',
    text: [
      'Links liegt ein offenes Fach mit Filzboden, rechts eine Schublade mit Messingknopf. In die Mitte schieben Sie eine kompakte Tastatur.',
      'Unter der Vorderkante sitzen zwei Lichtleisten. Sie werfen warmes Licht auf den Tisch und bekommen ihren Strom über ein Kabel vom PC.',
    ],
    alt: 'Monitorständer mit Bildschirm, Tastatur und Notizbuch',
    daten: [
      ['Maße', '60 × 22 × 11 cm'],
      ['Material', { 'nussbaum': 'Massiver Nussbaum, Filz, Messing', 'eiche-dunkel': 'Massive dunkle Eiche, Filz, Messing' }],
      ['Mittelfach', '30,8 cm breit, 9,5 cm hoch'],
      ['Licht', 'Zwei Leisten, warmweiß'],
    ],
    hinweis: 'Bildschirm, Tastatur und Notizbuch gehören nicht zum Lieferumfang.',
  },
];

export const produkt = id => produkte.find(p => p.id === id);
export const euro = betrag => betrag.toLocaleString('de-DE') + ' €';
