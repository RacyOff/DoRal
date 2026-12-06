const team = [
  ['Dominik Zupan', 'direktor', 'Director', '041 270 273', 'dominik.zupan@doral.si'],
  ['Herman Kopač', 'komercialno – tehnični predstavnik', 'Commercial and technical representative', '040 561 600', 'herman.kopac@doral.si'],
  ['Nina Kovač', 'skrbnik kupcev za kovino, administracija', 'Customer support for metal coatings, administration', '040 343 601', 'nina.kovac@doral.si'],
  ['Špela Ferlan', 'skrbnik kupcev za les, administracija', 'Customer support for wood coatings, administration', '040 812 412', 'spela.ferlan@doral.si'],
  ['Luka Kurnik', 'tehnična podpora – premazi za les', 'Technical support for wood coatings', '040 417 100', 'luka.kurnik@doral.si'],
  ['Klemen Štremfelj', 'vodja tehnologije barv za les', 'Head of wood coating technology', '040 812 412', 'klemen.stremfelj@doral.si'],
  ['Viktor Gerdun', 'tehnologija – kovina', 'Metal coating technology', '051 666 105', 'viktor.gerdun@doral.si'],
];

const phoneIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.69A2 2 0 0 1 22 16.92z"/></svg>';
const mailIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';

function contacts(phone, email) {
  if (!phone && !email) return '';
  return `<div class="doral-team-card__contacts">${phone ? `<a href="tel:+386${phone.replaceAll(' ', '').slice(1)}">${phoneIcon}<span>${phone}</span></a>` : ''}${email ? `<a href="mailto:${email}">${mailIcon}<span>${email}</span></a>` : ''}</div>`;
}

export function teamCards(english) {
  return `<section class="doral-team" aria-labelledby="doral-team-title">
    <div class="doral-hitri-kontakti__naslov"><span class="doral-hitri-kontakti__oznaka">${english ? 'Our team' : 'Naša ekipa'}</span><h2 id="doral-team-title">${english ? 'Get in touch with our team.' : 'Spoznajte našo ekipo.'}</h2><span class="doral-hitri-kontakti__crta" aria-hidden="true"></span></div>
    <div class="doral-team__grid">${team.map(([name, role, enRole, phone, email]) => `<article class="doral-team-card${name === 'Viktor Gerdun' ? ' doral-team-card--viktor' : ''}"><h3>${name}</h3><p class="doral-team-card__role">${english ? enRole : role}</p>${contacts(phone, email)}</article>`).join('\n')}
    <article class="doral-team-card doral-team-card--warehouse"><div><h3>${english ? 'Warehouse' : 'Skladišče'}</h3><p class="doral-team-card__role">Robert Valant, Blaž Kusetić</p></div>${contacts('040 343 601', 'skladisce@doral.si')}</article>
    </div>
  </section>`;
}
