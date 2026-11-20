const P = (id, q = 70) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=${q}`;

/** Veritas-style book categories: id range (inclusive), testament and a header photo. */
export const BOOK_GROUPS = [
  { key: 'ley', es: 'La Ley', en: 'The Law', t: 'AT', from: 1, to: 5, photo: P('photo-1464822759023-fed622ff2c3b') },
  { key: 'historia', es: 'Historia', en: 'History', t: 'AT', from: 6, to: 17, photo: P('photo-1506744038136-46273834b3fb') },
  { key: 'poesia', es: 'Poesía y Sabiduría', en: 'Poetry & Wisdom', t: 'AT', from: 18, to: 22, photo: P('photo-1505118380757-91f5f5632de0') },
  { key: 'mayores', es: 'Profetas Mayores', en: 'Major Prophets', t: 'AT', from: 23, to: 27, photo: P('photo-1419242902214-272b3f66ee7a') },
  { key: 'menores', es: 'Profetas Menores', en: 'Minor Prophets', t: 'AT', from: 28, to: 39, photo: P('photo-1500382017468-9049fed747ef') },
  { key: 'evangelios', es: 'Evangelios', en: 'Gospels', t: 'NT', from: 40, to: 43, photo: P('photo-1507525428034-b723cf961d3e') },
  { key: 'hechos', es: 'Hechos', en: 'Acts', t: 'NT', from: 44, to: 44, photo: P('photo-1441974231531-c6227db76b6e') },
  { key: 'pablo', es: 'Cartas de Pablo', en: 'Letters of Paul', t: 'NT', from: 45, to: 57, photo: P('photo-1490750967868-88aa4486c946') },
  { key: 'generales', es: 'Cartas Generales', en: 'General Letters', t: 'NT', from: 58, to: 65, photo: P('photo-1464822759023-fed622ff2c3b') },
  { key: 'apocalipsis', es: 'Apocalipsis', en: 'Revelation', t: 'NT', from: 66, to: 66, photo: P('photo-1419242902214-272b3f66ee7a') },
];