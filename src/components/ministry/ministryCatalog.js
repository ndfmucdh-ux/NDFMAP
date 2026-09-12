export const MINISTRY_CATALOG = [
  { id: 'superkids', name: 'Nación Kids', href: '/nacion-kids', ages: '0–10 años', minAge: 0, maxAge: 10, description: 'Fe, creatividad y cuidado para los más pequeños, junto a sus familias.', logo: 'https://media.base44.com/images/public/69d3233a0a95b78e1102b256/29ba37a4f_9C396F86-6928-4E70-84A7-ABA73202CEAC.PNG' },
  { id: 'generacion-de-fe', name: 'Generación de Fe', href: '/generacion-de-fe', ages: '11–13 años', minAge: 11, maxAge: 13, description: 'Un espacio para preguntar, construir amistades y descubrir tu identidad en el Padre.' },
  { id: 'youthverse', name: 'Next Gen', href: '/next-gen', ages: '14–21 años', minAge: 14, maxAge: 21, description: 'Jóvenes que crecen en fe, encuentran comunidad y sirven con propósito.', logo: 'https://media.base44.com/images/public/69d3233a0a95b78e1102b256/afe1d54a2_1F8AB0D2-B028-4F13-86DB-43B3E5EDDAB02.PNG' },
  { id: 'next-level', name: 'Next Level', href: '/next-level', ages: '21–29 años', minAge: 21, maxAge: 29, description: 'Acompañamiento y comunidad para vivir la fe en las decisiones de la vida adulta.' },
  { id: 'hijos-del-rey', name: 'K-Mens', href: '/k-mens', ages: 'Hombres', description: 'Hombres que caminan juntos con integridad, fe y servicio.' },
  { id: 'hijas-del-rey', name: 'K-Womens', href: '/k-womens', ages: 'Mujeres', description: 'Mujeres que se acompañan para crecer, servir y vivir su propósito.' },
];
export const ministryIdentity = value => MINISTRY_CATALOG.find(m => m.id === value || m.href === value || '/' + m.id === value);