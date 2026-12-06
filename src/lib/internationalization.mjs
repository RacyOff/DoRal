import { generatedHrTranslations } from './hr-generated-translations.mjs';
import { decode } from 'entities';

const ORIGIN = 'https://doral.si';

export const hrTranslations = new Map([
  ...generatedHrTranslations,
  ['Home', 'Početna'],
  ['Home - DO-RAL d.o.o.', 'Početna - DO-RAL d.o.o.'],
  ['References - DO-RAL d.o.o.', 'Reference - DO-RAL d.o.o.'],
  ['Brochures and flyers - DO-RAL d.o.o.', 'Brošure i letci - DO-RAL d.o.o.'],
  ['Slovenščina', 'Slovenski'],
  ['Paints and coatings', 'Boje i premazi'],
  ['Paints and coatings for wood', 'Boje i premazi za drvo'],
  ['Paints and coatings for metal', 'Boje i premazi za metal'],
  ['Wood', 'Drvo'],
  ['Metal', 'Metal'],
  ['Internal coatings', 'Unutarnji premazi'],
  ['Interior coatings', 'Unutarnji premazi'],
  ['Interior protection', 'Zaštita unutarnjih površina'],
  ['External coatings', 'Vanjski premazi'],
  ['Exterior coatings', 'Vanjski premazi'],
  ['Exterior protection', 'Zaštita vanjskih površina'],
  ['General use', 'Opća uporaba'],
  ['Acrylic coatings', 'Akrilni premazi'],
  ['Water based coatings', 'Premazi na bazi vode'],
  ['Water-based coatings', 'Premazi na bazi vode'],
  ['Polyurethane coatings', 'Poliuretanski premazi'],
  ['Polyurethane acrylic coatings', 'Poliuretansko-akrilni premazi'],
  ['Mix system', 'Sustav miješanja'],
  ['Solvents and additives', 'Otapala i dodatci'],
  ['Challenging surfaces', 'Zahtjevne površine'],
  ['Oils', 'Ulja'],
  ['Special products', 'Posebni proizvodi'],
  ['Doors', 'Vrata'],
  ['Windows', 'Prozori'],
  ['Wooden houses, balconies, canopies and garden furniture', 'Drvene kuće, balkoni, nadstrešnice i vrtni namještaj'],
  ['Solvent materials Pullex', 'Materijali na bazi otapala Pullex'],
  ['Water materials Lignovit', 'Materijali na bazi vode Lignovit'],
  ['Constructions', 'Konstrukcije'],
  ['Energetics', 'Energetika'],
  ['Oil industry', 'Naftna industrija'],
  ['Passive fire protection', 'Pasivna protupožarna zaštita'],
  ['Fire protection for wood', 'Protupožarna zaštita drva'],
  ['Ship program', 'Brodarski program'],
  ['Shipping programme', 'Brodarski program'],
  ['Aviation programs', 'Zrakoplovni programi'],
  ['Transport, mechanical engineering, mining', 'Transport, strojarstvo i rudarstvo'],
  ['Transport, engineering, mining', 'Transport, strojarstvo i rudarstvo'],
  ['Choose a coating category', 'Odaberite vrstu premaza'],
  ['Brochures, product flyers and colour charts for interior and exterior wood protection.', 'Brošure, letci proizvoda i karte boja za zaštitu drva u interijeru i eksterijeru.'],
  ['Industrial brochures and product flyers for corrosion and passive fire protection of metal.', 'Industrijske brošure i letci proizvoda za zaštitu metala od korozije i pasivnu protupožarnu zaštitu.'],
  ['View all', 'Pogledajte sve'],
  ['Wooden facade', 'Drvena fasada'],
  ['Protective coatings on a metal structure', 'Zaštitni premazi na metalnoj konstrukciji'],
  ['Brochures and flyers', 'Brošure i letci'],
  ['BROCHURES AND FLYERS', 'BROŠURE I LETCI'],
  ['Brochures', 'Brošure'],
  ['Flyers', 'Letci'],
  ['Colour charts', 'Karte boja'],
  ['Color-chart cards', 'Karte boja'],
  ['References', 'Reference'],
  ['Our references', 'Naše reference'],
  ['Contact', 'Kontakt'],
  ['Contact - DO-RAL d.o.o.', 'Kontakt - DO-RAL d.o.o.'],
  ['Menu', 'Izbornik'],
  ['Products search', 'Pretraživanje proizvoda'],
  ['PROFESSIONAL', 'PROFESIONALNE'],
  ['PAINTS AND COATINGS', 'BOJE I PREMAZI'],
  ['WOOD', 'DRVO'],
  ['Custom solutions', 'Rješenja po mjeri'],
  ['Permanent stock of coatings', 'Stalna zaliha premaza'],
  ['Flexible delivery', 'Fleksibilna dostava'],
  ['Own color machines', 'Vlastiti strojevi za nijansiranje'],
  ['Who we cooperate with', 'S kim surađujemo'],
  ['We cooperate with global giants of color coatings', 'Surađujemo sa svjetskim liderima u proizvodnji premaza'],
  ['Coatings for wood', 'Premazi za drvo'],
  ['Coatings for metal', 'Premazi za metal'],
  ['for wood', 'za drvo'],
  ['Fire protection', 'Protupožarna zaštita'],
  ['Exterior coatings\nfor wood', 'Vanjski premazi\nza drvo'],
  ['OFFER', 'PONUDA'],
  ['Offer', 'Ponuda'],
  ['Check our range\nof coatings for metal', 'Pogledajte našu ponudu\npremaza za metal'],
  ['Check our range', 'Pogledajte našu ponudu'],
  ['of coatings for metal', 'premaza za metal'],
  ['SEE MORE', 'SAZNAJTE VIŠE'],
  ['About us', 'O nama'],
  ['Who we are and\nwhat we do', 'Tko smo i\nšto radimo'],
  ['Who we are and', 'Tko smo i'],
  ['what we do', 'što radimo'],
  ['ALL REFERENCES', 'SVE REFERENCE'],
  ['Details', 'Detalji'],
  ['Previous', 'Prethodno'],
  ['Next', 'Sljedeće'],
  ['FROM A TO Z', 'OD A DO Ž'],
  ['TURNKEY PROJECTS', 'PROJEKTI PO PRINCIPU KLJUČ U RUKE'],
  ['Advice on suitable coating', 'Savjetovanje o odgovarajućem premazu'],
  ['Choosing the right shade', 'Odabir odgovarajuće nijanse'],
  ['Technical help', 'Tehnička podrška'],
  ['Testing and reporting', 'Ispitivanje i izvještavanje'],
  ['Help in choosing the right painting contractor', 'Pomoć pri odabiru odgovarajućeg izvođača'],
  ['Completed\nprojects', 'Završenih\nprojekata'],
  ['Completed', 'Završenih'],
  ['projects', 'projekata'],
  ['Years of\ntradition', 'Godina\ntradicije'],
  ['Years of', 'Godina'],
  ['tradition', 'tradicije'],
  ['Team\nmembers', 'Članova\ntima'],
  ['Team', 'Članova'],
  ['members', 'tima'],
  ['Liters of wood paint', 'Litara boje za drvo'],
  ['Liters of metal paint', 'Litara boje za metal'],
  ['sold in 2024', 'prodano 2024.'],
  ['sold in 2025', 'prodano 2025.'],
  ['already 23 years', 'već 23 godine'],
  ['for 23 years', 'već 23 godine'],
  ['We have successfully completed', 'Uspješno smo završili'],
  ['more than 1,000 projects', 'više od 1.000 projekata'],
  ['View PDF', 'Pogledajte PDF'],
  ['Main menu', 'Glavni izbornik'],
  ['Reference', 'Reference'],
  ['Follow us', 'Pratite nas'],
  ['All rights reserved.', 'Sva prava pridržana.'],
  ['Terms and conditions', 'Opći uvjeti poslovanja'],
  ['Made by', 'Izrada'],
  ['View more', 'Saznajte više'],
  ['Download', 'Preuzmi'],
  ['Read more', 'Saznajte više'],
  ['Related products', 'Povezani proizvodi'],
  ['Product description', 'Opis proizvoda'],
  ['Description', 'Opis'],
  ['Advantages', 'Prednosti'],
  ['Categories', 'Kategorije'],
  ['Category', 'Kategorija'],
  ['Dry matter (in %)', 'Suha tvar (u %)'],
  ['Gloss', 'Sjaj'],
  ['high gloss', 'visoki sjaj'],
  ['Specific weight', 'Specifična težina'],
  ['Packaging', 'Pakiranje'],
  ['Key properties', 'Ključne značajke'],
  ['Properties', 'Svojstva'],
  ['Intended use', 'Namjena'],
  ['Application and documentation', 'Primjena i dokumentacija'],
  ['Product details', 'Detalji proizvoda'],
  ['Use', 'Primjena'],
  ['Substrate', 'Podloga'],
  ['Fire performance', 'Reakcija na požar'],
  ['Manufacturer', 'Proizvođač'],
  ['Important:', 'Važno:'],
  ['Brochure (PDF)', 'Brošura (PDF)'],
  ['Technical data sheet (PDF)', 'Tehnički list (PDF)'],
  ['We are here for you.', 'Tu smo za vas.'],
  ['TELEPHONE', 'TELEFON'],
  ['DO-RAL store', 'TRGOVINA DO-RAL'],
  ['MAIL', 'E-POŠTA'],
  ['director', 'direktor'],
  ['technical support – coatings for metal', 'tehnička podrška – premazi za metal'],
  ['customer manager for metal,\nadministration', 'voditeljica kupaca za metal,\nadministracija'],
  ['administrator of buyers for wood,', 'administratorica kupaca za drvo,'],
  ['technical support – Wood coatings', 'tehnička podrška – premazi za drvo'],
  ['head of technology – wood coating', 'voditelj tehnologije – premazi za drvo'],
  ['warehouse and mixing facilities', 'skladište i mješaonica'],
  ['Company information:', 'Podatci o tvrtki:'],
  ['Tax number:', 'Porezni broj:'],
  ['Registration number:', 'Matični broj:'],
  ['Send enquiry', 'Pošaljite upit'],
  ['SEND AN INQUIRY', 'POŠALJITE UPIT'],
  ['Your First and Last name', 'Ime i prezime'],
  ['Your email address', 'Vaša adresa e-pošte'],
  ['Message:', 'Poruka:'],
  ['Accept', 'Prihvati'],
  ['Save Settings', 'Spremi postavke'],
  ['Enable All', 'Omogući sve'],
  ['Close GDPR Cookie Settings', 'Zatvori postavke kolačića'],
  ['Privacy Overview', 'Pregled privatnosti'],
  ['Strictly Necessary Cookies', 'Nužni kolačići'],
  ['Cookie Policy', 'Pravila o kolačićima'],
  ['Enable or Disable Cookies', 'Omogući ili onemogući kolačiće'],
  ['We are using cookies to give you the best experience on our website.', 'Upotrebljavamo kolačiće kako bismo vam pružili najbolje iskustvo na našoj web-stranici.'],
  ['You can find out more about which cookies we are using or switch them off in', 'Više o kolačićima koje upotrebljavamo ili o njihovu isključivanju možete saznati u'],
  ['settings', 'postavkama'],
  ['More information about our', 'Više informacija o našim'],
  ['All rights reserved.', 'Sva prava pridržana.'],
  ['Our', 'Naši'],
  ['and', 'i'],
  ['Flyer (DE)', 'Letak (DE)'],
  ['GDPR Cookie banner', 'Obavijest o GDPR kolačićima'],
  ['Base', 'Baza'],
  ['System', 'Sustav'],
  ['boja-lingovit-interior-UV100', 'Lignovit Interior UV 100 – boja za drvo'],
  ['colour-pulex-impragbnier-grund-cantica-1024x1024', 'Pullex Imprägnier-Grund – impregnacija za drvo'],
  ['Primer i završni premaz', 'Temeljni i završni premaz'],
  ['Primer PGFC456 izrađen je na bazi raznih smola i titan dioksida. Uglavnom se koristi za vrata, namještaj i MDF ploče.', 'Temeljni premaz PGFC456 izrađen je na bazi različitih smola i titanijeva dioksida. Najčešće se upotrebljava za vrata, namještaj i MDF ploče.'],
  ['Transparent sistemski premaz za ulazna vrata – 2k', 'Prozirni sustavni premaz za ulazna vrata – 2K'],
  ['Transparent sistemski premaz za ulazna vrata 2k', 'Prozirni sustavni premaz za ulazna vrata – 2K'],
  ['Choose from transparent coatings and impregnation systems for professional fire protection of interior wooden surfaces. The range includes NORFLAM® W310, NORFLAM® TP, NORFLAM® W101 and ADLER Pyrolan.', 'Odaberite prozirne premaze i impregnacijske sustave za profesionalnu protupožarnu zaštitu unutarnjih drvenih površina. Ponuda uključuje NORFLAM® W310, NORFLAM® TP, NORFLAM® W101 i ADLER Pyrolan.'],
  ['fire performance up to B-s1, d0 according to EN 13501-1', 'razred reakcije na požar do B-s1, d0 prema normi EN 13501-1'],
  ['for spruce, larch, cedar, Douglas fir and interior CLT', 'za smreku, ariš, cedar, duglaziju i CLT u interijerima'],
  ['very low VOC and water-borne formulation', 'vrlo nizak sadržaj HOS-a i formulacija na bazi vode'],
  ['suitable for industrial, on-site and off-site treatment', 'prikladno za industrijsku obradu te obradu na gradilištu i izvan njega'],
  ['Transparent coloured protection for interior and exterior wooden surfaces.', 'Prozirni obojeni premaz za zaštitu unutarnjih i vanjskih drvenih površina.'],
  ['Colourless transparent protection for interior wooden surfaces.', 'Bezbojni prozirni premaz za zaštitu unutarnjih drvenih površina.'],
  ['Water-based, boron-free impregnation for improving the fire behaviour of wood.', 'Impregnacija na bazi vode bez bora za poboljšanje reakcije drva na požar.'],
  ['OFFICIAL TREET WEBSITE', 'SLUŽBENA MREŽNA STRANICA TREET'],
  ['Exterior fire protection must combine documented fire performance with resistance to weathering. NORFLAM® W310 is intended for solid-wood cladding and panelling, while NORFLAM® W313 is formulated for thermally modified timber used indoors or outdoors.', 'Vanjska protupožarna zaštita mora objediniti dokumentiranu reakciju na požar i otpornost na vremenske utjecaje. NORFLAM® W310 namijenjen je oblogama i panelima od masivnog drva, dok je NORFLAM® W313 formuliran za toplinski modificirano drvo koje se upotrebljava u interijerima i eksterijerima.'],
  ['Selection guide', 'Vodič za odabir'],
  ['NORFLAM® W310 for spruce, larch, cedar and Douglas fir', 'NORFLAM® W310 za smreku, ariš, cedar i duglaziju'],
  ['W310 for exterior and interior cladding, panelling and slats', 'W310 za vanjske i unutarnje obloge, panele i letvice'],
  ['NORFLAM® W313 for thermally modified spruce and pine', 'NORFLAM® W313 za toplinski modificiranu smreku i bor'],
  ['W313 for interior and exterior cladding, panelling and slats', 'W313 za unutarnje i vanjske obloge, panele i letvice'],
  // Shared Croatian UI and accessibility labels.
  ['Menu Toggle', 'Otvori ili zatvori izbornik'],
  ['Recent Posts', 'Nedavne objave'],
  ["There’s no content to show here yet.", 'Još nema sadržaja za prikaz.'],
  ["There's no content to show here yet.", 'Još nema sadržaja za prikaz.'],
  ['Shop order', 'Redoslijed proizvoda'],
  ['Sort by average rating', 'Poredaj po prosječnoj ocjeni'],
  ['Sort by latest', 'Poredaj po najnovijem'],
  ['Sort by popularity', 'Poredaj po popularnosti'],
  ['Toggle fullscreen', 'Uključi ili isključi prikaz preko cijelog zaslona'],
  ['Zoom in', 'Uvećaj'],
  ['Zoom out', 'Umanji'],
  ['out of 5', 'od 5'],
  ['Rated 0 out of 5', 'Ocijenjeno 0 od 5'],
  ['Showing 1–18 of 99 results', 'Prikazano 1–18 od 99 rezultata'],
  ['Showing 19–36 of 99 results', 'Prikazano 19–36 od 99 rezultata'],
  ['Showing 37–54 of 99 results', 'Prikazano 37–54 od 99 rezultata'],
  ['Showing 55–72 of 99 results', 'Prikazano 55–72 od 99 rezultata'],
  ['Showing 73–90 of 99 results', 'Prikazano 73–90 od 99 rezultata'],
  ['Showing 91–99 of 99 results', 'Prikazano 91–99 od 99 rezultata'],
  ['- Page 2 of 6 - DO-RAL d.o.o.', '- Stranica 2 od 6 - DO-RAL d.o.o.'],
  ['- Page 3 of 6 - DO-RAL d.o.o.', '- Stranica 3 od 6 - DO-RAL d.o.o.'],
  ['- Page 4 of 6 - DO-RAL d.o.o.', '- Stranica 4 od 6 - DO-RAL d.o.o.'],
  ['- Page 5 of 6 - DO-RAL d.o.o.', '- Stranica 5 od 6 - DO-RAL d.o.o.'],
  ['- Page 6 of 6 - DO-RAL d.o.o.', '- Stranica 6 od 6 - DO-RAL d.o.o.'],

  // Aviation landing page.
  ['Aviation program', 'Zrakoplovni program'],
  ['Aviation program – DO-RAL d.o.o.', 'Zrakoplovni program – DO-RAL d.o.o.'],
  ['A story of engineering courage', 'Priča o inženjerskoj hrabrosti'],
  ['Certified coating systems for aviation', 'Certificirani sustavi premaza za zrakoplovstvo'],
  ['DO-RAL is the official representative for AkzoNobel Aerospace Coatings. We provide qualified coating systems, technical guidance and support in selecting products for demanding aviation applications.', 'DO-RAL je službeni zastupnik za AkzoNobel Aerospace Coatings. Pružamo kvalificirane sustave premaza, tehničko savjetovanje i podršku pri odabiru proizvoda za zahtjevne primjene u zrakoplovstvu.'],
  ['AkzoNobel Aerospace qualified products list', 'Popis kvalificiranih proizvoda AkzoNobel Aerospace'],
  ['Browse the current Q4 2025 catalogue directly on the page or open the PDF in a separate tab.', 'Aktualni katalog za četvrto tromjesečje 2025. pregledajte izravno na stranici ili otvorite PDF u zasebnoj kartici.'],
  ['OPEN CATALOGUE (PDF)', 'OTVORI KATALOG (PDF)'],
  ['AkzoNobel Aerospace Coatings Q4 2025 catalogue', 'Katalog AkzoNobel Aerospace Coatings za četvrto tromjesečje 2025.'],

  // Contact, privacy policy and general terms.
  ['Operator information:', 'Podaci o voditelju obrade:'],
  ['Other data', 'Ostali podaci'],
  ['Purposes of personal data processing', 'Svrhe obrade osobnih podataka'],
  ['Personal data retention periods', 'Razdoblja čuvanja osobnih podataka'],
  ['Unless requested by:', 'Osim ako ih ne zatraže:'],
  ['Ensuring security', 'Osiguravanje sigurnosti'],
  ['How we obtain personal data', 'Kako prikupljamo osobne podatke'],
  ['Google fonts', 'Google fontovi'],
  ['authorized institutions, if required by law (court, etc.)', 'ovlaštene institucije, ako je to propisano zakonom (sud itd.)'],
  ['211 Pohorski Bataljon Street', 'Ulica Pohorskega bataljona 211'],
  ['211 Pohorski Bataljona Street, 1000 Ljubljana', 'Ulica Pohorskega bataljona 211, 1000 Ljubljana'],
  ['Tax number: SI46203338', 'Porezni broj: SI46203338'],
  ['Registration number: 1946102000', 'Matični broj: 1946102000'],
  ['Phone: 059 335 340', 'Telefon: 059 335 340'],
  ['PE (store, warehouse),', 'Poslovna jedinica (trgovina, skladište),'],
  ['DO-RAL SHOP', 'TRGOVINA DO-RAL'],

  // Slovenian remnants in forms, references and product data.
  ['Pošljite povpraševanje', 'Pošaljite upit'],
  ['Vaš email naslov', 'Vaša adresa e-pošte'],
  ['Vaše ime in priimek', 'Vaše ime i prezime'],
  ['Vaše sporočilo:', 'Vaša poruka:'],
  ['Razmerje mešanja', 'Omjer miješanja'],
  ['Odprti čas mešanice', 'Vrijeme upotrebljivosti mješavine'],
  ['Video posnetek', 'Videozapis'],
  ['Odprte hiše', 'Otvorene kuće'],
  ['Odprte hiše Slovenije', 'Otvorene kuće Slovenije'],
  ['Spletna stran Gužič – Trplan Arhitekti', 'Web-stranica Gužič – Trplan Arhitekti'],
  ['premazi Lignovit in Aquawood', 'premazi Lignovit i Aquawood'],

  // Remaining generic product and portfolio terminology.
  ['0- none', '0 – nema'],
  ['2 sprays', '2 nanosa prskanjem'],
  ['It does not mix', 'Ne miješa se'],
  ['it is not', 'nije'],
  ['lignin stabilisation', 'stabilizacija lignina'],
  ['stabilization of lignin', 'stabilizacija lignina'],
  ['Medium-layer stain', 'Srednjeslojna lazura'],
  ['Metallic stain', 'Metalizirana lazura'],
  ['own laboratories', 'vlastiti laboratoriji'],
  ['paint booth', 'lakirnica'],
  ['sales showroom', 'prodajni salon'],
  ['poorer UV stability', 'slabija UV postojanost'],
  ['Pure acetone – 99.9%', 'Čisti aceton – 99,9 %'],
  ['Special cleaner', 'Posebno sredstvo za čišćenje'],
  ['Stain to protect external surfaces', 'Lazura za zaštitu vanjskih površina'],
  ['Step 1: Adler top-cleaner', '1. korak: Adler Top-Cleaner'],
  ['Tool cleaning', 'Čišćenje alata'],
  ['unapproved additional topcoats must not be applied', 'ne smiju se nanositi neodobreni dodatni završni premazi'],
  ['Universal matte stain 3 in 1', 'Univerzalna mat lazura 3 u 1'],
  ['up to B-s1, d0', 'do B-s1, d0'],
  ['We dispose of:', 'Zbrinjavamo:'],
  ['Pflegenset contains:', 'Komplet Pflegenset sadržava:'],
  ['Pyrolan Expand forms a heat-insulating foam layer', 'Pyrolan Expand stvara toplinski izolacijski sloj pjene'],
  ['quick grinding', 'brzo brušenje'],
  ['Self-polymerising copolymer', 'Samopolimerizirajući kopolimer'],
  ['Year of manufacture', 'Godina proizvodnje'],
  ['Year of manufacture:', 'Godina proizvodnje:'],
  ['Year completed', 'Godina završetka'],
  ['Year completed:', 'Godina završetka:'],
  ['Project', 'Projekt'],
  ['Project:', 'Projekt:'],
  ['Location', 'Lokacija'],
  ['Location:', 'Lokacija:'],
  ['Send an inquiry', 'Pošaljite upit'],
  ['Your message:', 'Vaša poruka:'],
  ['Katowice Organ', 'Orgulje Katowice'],
  ['Lignovit and Aquawood coatings', 'Premazi Lignovit i Aquawood'],
  ['DO-RAL © 2026. All rights reserved.', 'DO-RAL © 2026. Sva prava pridržana.'],
  ['Search...', 'Pretraži...'],
  ['Open Houses', 'Otvorene kuće'],
  ['Open House Slovenia', 'Otvorene kuće Slovenije'],
  ['Pot life', 'Vrijeme uporabe smjese'],
  ['Thinner', 'Razrjeđivač'],
  ['Your first and last name', 'Ime i prezime'],
  ['Gužič–Trplan Architects website', 'Web-stranica arhitekata Gužič – Trplan'],
  ['Jože Pučnik Airport', 'Zračna luka Jože Pučnik'],
  ['Organs Katowice – Opus 400', 'Orgulje Katowice – Opus 400'],
  ['Ventilation systems', 'Ventilacijski sustavi'],
  ['Agricultural machinery', 'Poljoprivredni strojevi'],
  ['Transportation', 'Transport'],
  ['Tags', 'Oznake'],
  ['Default sorting', 'Zadano razvrstavanje'],
  ['Creative solutions', 'Kreativna rješenja'],
  ['Zoom in/out', 'Uvećaj ili umanji'],
  ['Čas sušenja', 'Vrijeme sušenja'],
  ['Cleaning cloth', 'Krpa za čišćenje'],
  ['Covering stain in RAL or NCS shades', 'Pokrivna lazura u nijansama RAL ili NCS'],
  ['B-s1, d0 in an approved system', 'B-s1, d0 u odobrenom sustavu'],
  ['15 m2/l, 2 applications', '15 m²/l, 2 nanosa'],
  ['15-20 m2/l, 2 applications', '15–20 m²/l, 2 nanosa'],
  ['8-12 m2/l, 2 applications', '8–12 m²/l, 2 nanosa'],
  ['easy processing, good stability', 'jednostavna obrada, dobra stabilnost'],
  ['excellent filling properties', 'izvrsna svojstva zapunjavanja'],
  ['extremely good filling power', 'iznimno dobra moć zapunjavanja'],
  ['good charging power', 'dobra moć zapunjavanja'],
  ['good grinding', 'dobro brušenje'],
  ['Soft matt', 'Nježni mat'],
  ['vimeo Video Player', 'Vimeo reproduktor videozapisa'],
  ['Showing 1&ndash;18 of 99 results', 'Prikazano 1–18 od 99 rezultata'],
  ['Showing 19&ndash;36 of 99 results', 'Prikazano 19–36 od 99 rezultata'],
  ['Showing 37&ndash;54 of 99 results', 'Prikazano 37–54 od 99 rezultata'],
  ['Showing 55&ndash;72 of 99 results', 'Prikazano 55–72 od 99 rezultata'],
  ['Showing 73&ndash;90 of 99 results', 'Prikazano 73–90 od 99 rezultata'],
  ['Showing 91&ndash;99 of 99 results', 'Prikazano 91–99 od 99 rezultata'],

  // Reference labels and page titles that include punctuation or the site suffix.
  [': Agricultural machinery', ': Poljoprivredni strojevi'],
  [': Apartmaji Privillage – Stare', ': Apartmani Privillage – Stare'],
  ['Apartmaji Privillage – Stare', 'Apartmani Privillage – Stare'],
  ['Apartmaji Privillage - Stare - DO-RAL d.o.o.', 'Apartmani Privillage - Stare - DO-RAL d.o.o.'],
  [': Konstrukcija Mahle', ': Konstrukcija Mahle'],
  [': Letališče Jožeta Pučnika', ': Zračna luka Jože Pučnik'],
  [': Orgle Katowice', ': Orgulje Katowice'],
  [': premazi Lignovit in Aquawood', ': premazi Lignovit i Aquawood'],
  [': Ventilacijski sistemi', ': Ventilacijski sustavi'],
  ['Agricultural machinery - DO-RAL d.o.o.', 'Poljoprivredni strojevi - DO-RAL d.o.o.'],
  ['Challenging surfaces - DO-RAL d.o.o.', 'Zahtjevne površine - DO-RAL d.o.o.'],
  ['Constructions - DO-RAL d.o.o.', 'Konstrukcije - DO-RAL d.o.o.'],
  ['Energetics - DO-RAL d.o.o.', 'Energetika - DO-RAL d.o.o.'],
  ['Intergenerational Center Bled', 'Međugeneracijski centar Bled'],
  ['Intergenerational Center Bled - DO-RAL d.o.o.', 'Međugeneracijski centar Bled - DO-RAL d.o.o.'],
  ['Jože Pučnik Airport - DO-RAL d.o.o.', 'Zračna luka Jože Pučnik - DO-RAL d.o.o.'],
  ['Lesko Windows', 'Prozori Lesko'],
  ['Oil industry - DO-RAL d.o.o.', 'Naftna industrija - DO-RAL d.o.o.'],
  ['Oils - DO-RAL d.o.o.', 'Ulja - DO-RAL d.o.o.'],
  ['Organs Katowice – Opus 400 - DO-RAL d.o.o.', 'Orgulje Katowice – Opus 400 - DO-RAL d.o.o.'],
  ['Orglarstvo Škrabl (Organ Building Škrabl)', 'Orguljarstvo Škrabl'],
  ['Ship program - DO-RAL d.o.o.', 'Brodarski program - DO-RAL d.o.o.'],
  ['Transport, mechanical engineering, mining - DO-RAL d.o.o.', 'Transport, strojarstvo i rudarstvo - DO-RAL d.o.o.'],
  ['Transportation - DO-RAL d.o.o.', 'Transport - DO-RAL d.o.o.'],
  ['Ventilation systems - DO-RAL d.o.o.', 'Ventilacijski sustavi - DO-RAL d.o.o.'],
  ['barva-pullex-3-in-1', 'boja-pullex-3-u-1'],
]);

const phraseTranslations = [
  ['Our company has been dealing with consulting and sales of professional coating systems for more than 23 years.', 'Naša se tvrtka više od 23 godine bavi savjetovanjem i prodajom profesionalnih sustava premaza.'],
  ['During this time, we have successfully completed more than 650 projects and established ourselves as one of the leading companies in the field of professional paints and coatings in our country.', 'U tom smo razdoblju uspješno završili više od 1.000 projekata i etablirali se kao jedna od vodećih tvrtki na području profesionalnih boja i premaza u regiji.'],
  ['During this time, we have successfully completed more than 1,000 projects and established ourselves as one of the leading companies in the field of professional paints and coatings in our country.', 'U tom smo razdoblju uspješno završili više od 1.000 projekata i etablirali se kao jedna od vodećih tvrtki na području profesionalnih boja i premaza u regiji.'],
  ['is a leading global supplier of high-performance coatings for commercial, military and general aviation. Its certified systems are designed for demanding conditions, long service life and reliable protection of aircraft surfaces.', 'vodeći je svjetski dobavljač visokoučinkovitih premaza za komercijalno, vojno i opće zrakoplovstvo. Njegovi certificirani sustavi namijenjeni su zahtjevnim uvjetima, dugom vijeku trajanja i pouzdanoj zaštiti površina zrakoplova.'],
  ['DO-RAL is the official representative of AkzoNobel Aerospace Coatings and provides professional support in selecting the appropriate coating system.', 'DO-RAL je službeni zastupnik za AkzoNobel Aerospace Coatings i pruža stručnu podršku pri odabiru odgovarajućeg sustava premaza.'],
  ['In our varied sales program, you can find both', 'U našoj raznovrsnoj ponudi pronaći ćete'],
  ['coatings for anti-corrosion and fire protection, as well as protective and decorative coatings for coastal and marine structures.', 'premaze za zaštitu od korozije i požara te zaštitne i dekorativne premaze za obalne i pomorske objekte.'],
  ['is a Tyrolean manufacturer of paints and coatings for wood, which found inspiration for its products in the extreme climatic conditions of the Alps. For 40 years, it has been offering its customers innovative and high-quality solutions for the protection of wooden surfaces that are resistant, stable and long-lasting.', 'tirolski je proizvođač boja i premaza za drvo, nadahnut ekstremnim klimatskim uvjetima Alpa. Već 40 godina kupcima nudi inovativna i kvalitetna rješenja za otpornu, stabilnu i dugotrajnu zaštitu drvenih površina.'],
  ['Wood can be affected by many external factors, so we must ensure that it remains healthy and attractive. We offer a wide range of varnishes and coatings for all exterior wooden surfaces.', 'Na drvo utječu brojni vanjski čimbenici, stoga ga treba održavati zdravim i privlačnim. Nudimo širok izbor lakova i premaza za sve vanjske drvene površine.'],
  ['products will keep your wooden house looking like new.', 'proizvodi pomoći će da vaša drvena kuća izgleda kao nova.'],
  ['Wooden furniture brings a homely atmosphere to any home.', 'Drveni namještaj unosi toplinu u svaki dom.'],
  ['With furniture varnishes', 'Lakovi za namještaj'],
  ['we ensure that the physical and mechanical properties of the wood are improved, the furniture is given a modern look and you get the style and colour you wanted.', 'poboljšavaju fizička i mehanička svojstva drva, daju namještaju moderan izgled te omogućuju željeni stil i nijansu.'],
  ['Explore our range of fire protection coatings for interior and exterior wooden surfaces. Choose a coating system suited to your project and the intended use of the wood.', 'Istražite našu ponudu protupožarnih premaza za unutarnje i vanjske drvene površine. Odaberite sustav premaza prilagođen projektu i namjeni drva.'],
  ['All metals need protection to preserve their unchanged appearance and desired properties.', 'Svi metali trebaju zaštitu kako bi zadržali nepromijenjen izgled i željena svojstva.'],
  ['In our sales program of the manufacturer', 'U našoj ponudi proizvođača'],
  [', you can find anti-corrosive and decorative coatings for the entire metal industry.', 'pronaći ćete antikorozivne i dekorativne premaze za cijelu metalnu industriju.'],
  ['In our company, we help you implement your entire project. This includes assistance in choosing the right coating and color shade, advice on the appropriate painting system, technical supervision of the project, together with all necessary documentation such as certificates, technical and safety data sheets and a final report prepared by our ‘in-house’ FROSIO inspector (Level 3).', 'U našoj tvrtki pomažemo vam ostvariti cijeli projekt. To uključuje pomoć pri odabiru odgovarajućeg premaza i nijanse, savjetovanje o sustavu bojanja, tehnički nadzor projekta te svu potrebnu dokumentaciju, poput certifikata, tehničkih i sigurnosnih listova te završnog izvješća našeg FROSIO inspektora 3. razine.'],
  ['We are using cookies to give you the best experience on our website.', 'Upotrebljavamo kolačiće kako bismo vam pružili najbolje iskustvo na našoj web-stranici.'],
  ['Strictly Necessary Cookie should be enabled at all times so that we can save your preferences for cookie settings.', 'Nužni kolačić treba uvijek biti omogućen kako bismo mogli spremiti vaše postavke kolačića.'],
  ['If you disable this cookie, we will not be able to save your preferences. This means that every time you visit this website you will need to enable or disable cookies again.', 'Ako onemogućite ovaj kolačić, nećemo moći spremiti vaše postavke. To znači da ćete pri svakom posjetu stranici ponovno morati omogućiti ili onemogućiti kolačiće.'],
  ['This website uses cookies so that we can provide you with the best user experience possible. Cookie information is stored in your browser and performs functions such as recognising you when you return to our website and helping our team to understand which sections of the website you find most interesting and useful.', 'Ova web-stranica upotrebljava kolačiće kako bismo vam pružili najbolje moguće korisničko iskustvo. Podatci o kolačićima pohranjuju se u pregledniku i omogućuju prepoznavanje pri ponovnom posjetu te nam pomažu razumjeti koji su vam dijelovi stranice najzanimljiviji i najkorisniji.'],
  ['Two-component polyurethane topcoat that ensures long-term durability.', 'Dvokomponentni poliuretanski završni premaz koji osigurava dugotrajnu postojanost.'],
  ['Read more about', 'Saznajte više o'],
  ['High Build', 'visoka moć zapunjavanja'],
  ['Our', 'Naši'],
  ['polyasparatic tehnologija', 'poliasparaginska tehnologija'],
  ['udjelom krutine', 'udjelom krutih tvari'],
  ['međufaza/završna obrada', 'međupremaz/završni premaz'],
  ['prozirnom lazuri', 'prozirnom lazurom'],
  ['preporučamo', 'preporučujemo'],
  ['preporuča se', 'preporučuje se'],
  ['napada insekticida', 'napada kukaca'],
  ['uslijed djelovanja fungicida', 'koju uzrokuju gljivice'],
  ['iu interijerima', 'i u interijerima'],
  ['specijalna', 'posebna'],
  ['izuzetno', 'iznimno'],
  ['špricati', 'nanositi prskanjem'],
  ['satin-sjaj', 'satenski sjaj'],
  ['antique', 'starinski'],
  ['airless raspršivačem', 'bezračnim raspršivačem'],
  ['impregnacijom pod vakuumom', 'vakuumsko-tlačnom impregnacijom'],
  ['Primer ', 'Temeljni premaz '],
  ['Transparent sistemski premaz', 'Prozirni sustavni premaz'],
  ['GDPR Cookie banner', 'Obavijest o GDPR kolačićima'],
  ['boja-lingovit-interior-UV100', 'Lignovit Interior UV 100 – boja za drvo'],
  ['Tabela boja Lignovit Interior', 'Karta boja Lignovit Interior'],
  ['Lignovit-Color-STQ_5343_100491__R10(1)', 'Lignovit Color STQ – boja za drvo'],
  ['izuzetnu', 'iznimnu'],
  ['međupremaz/završni premaz preko', 'međupremaz ili završni premaz preko'],
  ['može specificirati', 'može navesti u specifikaciji'],
];

const embeddedProductTranslations = [...hrTranslations].filter(([from, to]) =>
  from !== to && from.length >= 5 && from.length <= 110 &&
  /\b(?:coat|varnish|primer|enamel|maintenance set|for dipping|for spraying|topcoat|aqueous coating|polyurethane white base)\b/i.test(from)
);

function pathOnly(value) {
  if (!value) return null;
  try { return new URL(value, ORIGIN).pathname; } catch { return null; }
}

function findAlternate(html, language) {
  const tags = html.match(/<link\b[^>]*\brel=["']alternate["'][^>]*>/gi) ?? [];
  for (const tag of tags) {
    const hreflang = tag.match(/\bhreflang=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (hreflang === language) return pathOnly(tag.match(/\bhref=["']([^"']+)["']/i)?.[1]);
  }
  return null;
}

function languagePaths(html, route) {
  const sourceSl = findAlternate(html, 'sl');
  const sourceEn = findAlternate(html, 'en');
  const currentIsHr = route.startsWith('/hr/');
  const sl = sourceSl ?? (route.startsWith('/en/') ? '/' : currentIsHr ? '/' : route);
  const en = sourceEn ?? (route.startsWith('/en/') ? route : currentIsHr ? route.replace(/^\/hr\//, '/en/') : '/en/');
  const hr = en === '/en/' ? '/hr/' : en.replace(/^\/en\//, '/hr/');
  return { sl, en, hr };
}

export function translateValue(value) {
  const rawTrimmed = value.trim();
  const normalized = rawTrimmed.replace(/\r\n/g, '\n');
  const decoded = decode(normalized);
  const collapsed = decoded.replace(/\s+/g, ' ');
  const exact = hrTranslations.get(normalized) ?? hrTranslations.get(decoded) ?? hrTranslations.get(collapsed);
  let translated = exact == null ? value : value.replace(rawTrimmed, exact);
  for (const [from, to] of phraseTranslations) translated = translated.replaceAll(from, to);
  for (const [from, to] of embeddedProductTranslations) translated = translated.replaceAll(from, to);
  return translated;
}

const englishLeftoverTranslations = new Map([
  ['Letališče Jožeta Pučnika', 'Jože Pučnik Airport'],
  ['Okna Lesko', 'Lesko Windows'],
  ['Orgle Katowice', 'Katowice Organ'],
  ['Pošljite povpraševanje', 'Send an inquiry'],
  ['Vaše sporočilo:', 'Your message:'],
  ['premazi Lignovit in Aquawood', 'Lignovit and Aquawood coatings'],
  ['Ventilacijski sistemi', 'Ventilation systems'],
  ['Čas sušenja', 'Drying time'],
  ['Išči...', 'Search...'],
  ['Odprte hiše Slovenije', 'Open House Slovenia'],
  ['Odprte hiše', 'Open Houses'],
  ['Odprti čas mešanice', 'Pot life'],
  ['Razmerje mešanja', 'Mixing ratio'],
  ['Razredčilo', 'Thinner'],
  ['Spletna stran Gužič – Trplan Arhitekti', 'Gužič–Trplan Architects website'],
  ['Vaš email naslov', 'Your email address'],
  ['Vaše ime in priimek', 'Your first and last name'],
]);

const slovenianLeftoverTranslations = new Map([
  ['Close GDPR Cookie Settings', 'Zapri nastavitve piškotkov'],
  ['Products search', 'Iskanje izdelkov'],
  ['Search', 'Iskanje'],
  ['Previous', 'Nazaj'],
  ['Next', 'Naprej'],
  ['olje verzije SQ: je pripravljeno za brizganje, zato je idealna rešitev za industrijsko proizvodnjo oken Wood / ALU', 'olje različice SQ: je pripravljeno za brizganje, zato je idealna rešitev za industrijsko proizvodnjo leseno-aluminijastih oken'],
  ['Transparentni premaz za wood – alu okna', 'Transparentni premaz za leseno-aluminijasta okna'],
]);

function translateEnglishLeftovers(html) {
  for (const [from, to] of englishLeftoverTranslations) html = html.replaceAll(from, to);
  return html;
}

function translateSlovenianLeftovers(html) {
  for (const [from, to] of slovenianLeftoverTranslations) html = html.replaceAll(from, to);
  return html;
}

function translateCroatian(html) {
  html = html.replace(/<html\b([^>]*)\blang=["'][^"']+["']([^>]*)>/i, '<html$1lang="hr-HR"$2>');
  html = html.replaceAll('/en/', '/hr/').replaceAll('\\/en\\/', '\\/hr\\/');
  html = html
    .replaceAll('Aviation program – DO-RAL d.o.o.', 'Zrakoplovni program – DO-RAL d.o.o.')
    .replaceAll('Apartmaji Privillage - Stare - DO-RAL d.o.o.', 'Apartmani Privillage - Stare - DO-RAL d.o.o.')
    .replaceAll('&quot;step_next_label&quot;:&quot;Next&quot;', '&quot;step_next_label&quot;:&quot;Sljedeće&quot;')
    .replaceAll('&quot;step_previous_label&quot;:&quot;Previous&quot;', '&quot;step_previous_label&quot;:&quot;Prethodno&quot;');
  html = html.replaceAll('"inLanguage":"en-US"', '"inLanguage":"hr-HR"').replaceAll('"current_lang":"en"', '"current_lang":"hr"').replaceAll('"voice_search_lang":"en-US"', '"voice_search_lang":"hr-HR"');
  const scriptUiTranslations = [
    ['"shareOnFacebook":"Share on Facebook"', '"shareOnFacebook":"Podijeli na Facebooku"'],
    ['"shareOnTwitter":"Share on Twitter"', '"shareOnTwitter":"Podijeli na Twitteru"'],
    ['"pinIt":"Pin it"', '"pinIt":"Spremi na Pinterest"'],
    ['"download":"Download"', '"download":"Preuzmi"'],
    ['"downloadImage":"Download image"', '"downloadImage":"Preuzmi sliku"'],
    ['"fullscreen":"Fullscreen"', '"fullscreen":"Cijeli zaslon"'],
    ['"zoom":"Zoom"', '"zoom":"Uvećaj"'],
    ['"share":"Share"', '"share":"Podijeli"'],
    ['"playVideo":"Play Video"', '"playVideo":"Pokreni video"'],
    ['"previous":"Previous"', '"previous":"Prethodno"'],
    ['"next":"Next"', '"next":"Sljedeće"'],
    ['"close":"Close"', '"close":"Zatvori"'],
    ['"post":"Post"', '"post":"Objava"'],
    ['"page":"Page"', '"page":"Stranica"'],
    ['"vendor":"Vendor"', '"vendor":"Dobavljač"'],
    ['"product_plu":"Products"', '"product_plu":"Proizvodi"'],
    ['"post_plu":"Posts"', '"post_plu":"Objave"'],
    ['"page_plu":"Pages"', '"page_plu":"Stranice"'],
    ['"vendor_plu":"Vendors"', '"vendor_plu":"Dobavljači"'],
    ['"sale_badge":"Sale"', '"sale_badge":"Akcija"'],
    ['"vendor_sold_by":"Sold by:"', '"vendor_sold_by":"Prodaje:"'],
    ['"featured_badge":"Featured"', '"featured_badge":"Istaknuto"'],
    ['"read_more":"continue reading"', '"read_more":"Nastavi čitati"'],
    ['"no_results":"\\"Ni zadetkov\\""', '"no_results":"\\"Nema rezultata\\""'],
    ['"no_results_default":"No results"', '"no_results_default":"Nema rezultata"'],
    ['"show_more":"Poglej vse izdelke"', '"show_more":"Prikaži sve proizvode"'],
    ['"show_more_details":"Poglej vse izdelke"', '"show_more_details":"Prikaži sve proizvode"'],
    ['"search_placeholder":"I\\u0161\\u010di..."', '"search_placeholder":"Pretraži..."'],
    ['"search_hist":"Your search history"', '"search_hist":"Povijest pretraživanja"'],
    ['"search_hist_clear":"Clear"', '"search_hist_clear":"Očisti"'],
    ['"tax_product_cat_plu":"Categories"', '"tax_product_cat_plu":"Kategorije"'],
    ['"tax_product_cat":"Category"', '"tax_product_cat":"Kategorija"'],
    ['"tax_product_tag_plu":"Tags"', '"tax_product_tag_plu":"Oznake"'],
    ['"tax_product_tag":"Tag"', '"tax_product_tag":"Oznaka"'],
  ];
  for (const [from, to] of scriptUiTranslations) html = html.replaceAll(from, to);
  html = html.replace(/>([^<>]+)</g, (match, text) => `>${translateValue(text)}<`);
  html = html.replace(/\b(title|alt|placeholder|aria-label|content)=(['"])(.*?)\2/gi, (match, attr, quote, value) => `${attr}=${quote}${translateValue(value)}${quote}`);
  return html;
}

function removeLegacyLanguageSelectors(html) {
  return html
    .replace(/<li\b[^>]*class=["'][^"']*\bwpml-ls-(?:item|menu-item)\b[^"']*["'][^>]*>[\s\S]*?<\/li>\s*/gi, '')
    .replace(/<li\b[^>]*class=["'][^"']*\belementor-icon-list-item\b[^"']*["'][^>]*>[\s\S]*?<\/li>\s*/gi, item =>
      /<span\b[^>]*class=["'][^"']*\belementor-icon-list-text\b[^"']*["'][^>]*>\s*(?:English|Slovenski|SlovenĹˇÄŤina|Slovenščina|Hrvatski)\s*<\/span>/i.test(item) ? '' : item
    );
}

function absolute(pathname) {
  return `${ORIGIN}${pathname}`;
}

function localizeLegacySharedLinks(html, language) {
  if (language === 'sl') return html;
  const prefix = language === 'hr' ? '/hr' : '/en';
  html = html
    .replaceAll('href="/#premazi"', `href="${prefix}/#premazi"`)
    .replaceAll('href="/brosure-in-letaki/"', `href="${prefix}/brochures-and-flyers/"`)
    .replaceAll('href="/reference/"', `href="${prefix}/references/"`)
    .replaceAll('href="/izdelek/puridur-saphir-33560/"', `href="${prefix}/product/puridur-saphir-33560/"`)
    .replaceAll('href="/izdelek/pullex-silverwood/"', `href="${prefix}/product/pullex-silverwood/"`);
  return html;
}

function seoDescription(language) {
  if (language === 'hr') return 'Profesionalne boje i premazi za drvo i metal. Stručno savjetovanje, tehnička podrška i pouzdana rješenja tvrtke DO-RAL.';
  if (language === 'en') return 'Professional paints and coatings for wood and metal, backed by expert advice, technical support and reliable solutions from DO-RAL.';
  return 'Profesionalne barve in premazi za les in kovino s strokovnim svetovanjem, tehnično podporo in zanesljivimi rešitvami DO-RAL.';
}

function languageSwitcher(paths, current) {
  const items = [
    ['sl', 'SL', 'Slovenščina', paths.sl],
    ['en', 'EN', 'English', paths.en],
    ['hr', 'HR', 'Hrvatski', paths.hr],
  ];
  return `<nav class="doral-language-switcher" aria-label="${current === 'hr' ? 'Odabir jezika' : current === 'en' ? 'Language selection' : 'Izbira jezika'}">${items.map(([lang, short, label, href]) => `<a href="${href}" lang="${lang}" hreflang="${lang}" data-language-choice="${lang}"${current === lang ? ' aria-current="page"' : ''}><span aria-hidden="true">${short}</span><span class="screen-reader-text">${label}</span></a>`).join('')}</nav>`;
}

export function enhanceInternationalPage(source, route, { croatian = false } = {}) {
  const paths = languagePaths(source, route);
  const language = croatian ? 'hr' : route.startsWith('/en/') ? 'en' : 'sl';
  const internationalSource = language === 'sl' ? translateSlovenianLeftovers(source) : translateEnglishLeftovers(source);
  let html = removeLegacyLanguageSelectors(croatian ? translateCroatian(internationalSource) : internationalSource);
  html = localizeLegacySharedLinks(html, language);
  const canonicalPath = language === 'hr' ? paths.hr : language === 'en' ? paths.en : paths.sl;
  const alternates = `<link rel="canonical" href="${absolute(canonicalPath)}">
<link rel="alternate" hreflang="sl" href="${absolute(paths.sl)}">
<link rel="alternate" hreflang="en" href="${absolute(paths.en)}">
<link rel="alternate" hreflang="hr" href="${absolute(paths.hr)}">
<link rel="alternate" hreflang="x-default" href="${absolute(paths.en)}">`;
  const locale = language === 'hr' ? 'hr_HR' : language === 'en' ? 'en_US' : 'sl_SI';
  const description = seoDescription(language);
  const organization = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${ORIGIN}/#organization`, name: 'DO-RAL d.o.o.', url: ORIGIN, email: 'info@doral.si', telephone: '+38659335340', address: { '@type': 'PostalAddress', streetAddress: 'Kidričeva cesta 94', postalCode: '4220', addressLocality: 'Škofja Loka', addressCountry: 'SI' } });
  html = html.replace(/<link\b[^>]*(?:\brel=["']canonical["']|\bhreflang=)[^>]*>\s*/gi, '');
  html = html.replace(/<link\b[^>]*type=["']application\/rss\+xml["'][^>]*>\s*/gi, '');
  html = html.replace(/<script\b[^>]*class=["'][^"']*yoast-schema-graph[^"']*["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<meta\b[^>]*(?:\bname=["'](?:description|robots|twitter:card)["']|\bproperty=["']og:(?:url|locale|description)["'])[^>]*>\s*/gi, '');
  html = html.replace('</head>', `${alternates}
<meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta property="og:url" content="${absolute(canonicalPath)}">
<meta property="og:locale" content="${locale}">
<meta property="og:description" content="${description}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${organization}</script>
</head>`);
  const switcher = languageSwitcher(paths, language);
  html = html.replace('</body>', `${switcher}<script src="/language-routing.js" defer></script></body>`);
  return html;
}
