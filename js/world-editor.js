/* MF 2.9.16 R2 Rural Football World. Browser UI only, no payment or remote service.
   Club/competition aliases never replace simulation keys. Real rural place names, fictional club identities. */
(() => {
'use strict';
const NS='worldEditor2913', VERSION=1;
// Generated from GeoNames, CC BY 4.0. See catalog/README.md.
// BEGIN GENERATED GEONAMES ALIASES
const geographic = new Map([
  ["FC Snagov", "AFC Viscri"],
  ["FC Bran", "AFC Ciocănești"],
  ["FC Corbeanca", "FC Șirnea"],
  ["FC Chiajna", "FC Peștera"],
  ["FC Mogoșoaia", "FC Măgura"],
  ["FC Tunari", "FC Gărâna"],
  ["FC Berceni", "FC Luncani"],
  ["FC Clinceni", "FC Moieciu de Sus"],
  ["FC Cernica", "AFC Fundata"],
  ["FC Șelimbăr", "AFC Sânpetru"],
  ["FC Rășinari", "FC Poiana Mărului"],
  ["FC Praid", "FC Micloșoara"],
  ["FC Săpânța", "FC Mălâncrav"],
  ["FC Costinești", "FC Criț"],
  ["FC Jurilovca", "FC Meșendorf"],
  ["FC Roșia Montană", "FC Cloașterf"],
  ["FC Moara Vlăsiei", "FC Scărișoara"],
  ["FC Balotești", "FC Poieni"],
  ["FC Ciolpani", "FC Mânăstireni"],
  ["FC Brănești", "FC Roșia"],
  ["FC Domnești", "FC Sibiel"],
  ["FC Ciorogârla", "FC Săcel"],
  ["FC Jilava", "FC Porumbacu de Sus"],
  ["FC Agigea", "AFC Corbi"],
  ["FC Cumpăna", "FC Nucșoara"],
  ["FC Tuzla", "FC Rucăr"],
  ["FC Murighiol", "FC Dâmbovicioara"],
  ["FC Bârsana", "FC Dragoslavele"],
  ["FC Putna", "FC Nămăești"],
  ["FC Sucevița", "FC Mățău"],
  ["FC Cacica", "AFC Săpânța"],
  ["FC Moieciu", "FC Breb"],
  ["FC Fundata", "FC Șurdești"],
  ["FC Prejmer", "FC Glod"],
  ["FC Hărman", "FC Sârbi"],
  ["FC Biertan", "FC Budești"],
  ["FC Viscri", "FC Dobric"],
  ["FC Rimetea", "FC Colibița"],
  ["FC Afumați", "FC Moldovița"],
  ["FC Dascălu", "FC Marginea"],
  ["FC Dobroești", "FC Pojorâta"],
  ["FC Glina", "FC Letea"],
  ["FC Gruiu", "FC Caraorman"],
  ["FC Periș", "FC Sfântu Gheorghe"],
  ["FC Vidra", "FC Crișan"],
  ["FC Cornetu", "FC Mila 23"],
  ["FC Copăceni", "FC Dunavățu de Jos"],
  ["FC Găneasa", "FC Enisala"],
  ["FC Cucuteni", "FC Greci"],
  ["FC Corbi", "FC Jieni"],
  ["FC Lerești", "FC Arefu"],
  ["FC Densuș", "FC Sohodol"],
  ["FC Ciocănești", "FC Sat-Șugatag"],
  ["FC Botiza", "FC Rucăreni"],
  ["FC Poiana Stampei", "FC Cocoreni"],
  ["FC Vama", "FC Clit"],
  ["FC Mănăstirea Humorului", "FC Ciocănari"],
  ["FC Sânpetru", "FC Buda"],
  ["FC Cristian", "FC Cosmeștii-Vale"],
  ["FC Sadu", "FC Vânători"],
  ["FC Vama Buzăului", "FC Valea Borcutului"],
  ["FC Sâmbăta de Sus", "FC Păltineni"],
  ["Bibury FC", "FC Cowfold"],
  ["Castle Combe FC", "FC Sampford Peverell"],
  ["Adlestrop FC", "FC Butterwick"],
  ["Aldsworth FC", "FC Wingham"],
  ["Amberley FC", "FC Lavendon"],
  ["Ampney Crucis FC", "FC Biddenden"],
  ["Ascott-under-Wychwood FC", "FC Arne"],
  ["Asthall FC", "FC Wymeswold"],
  ["Bledington FC", "FC Trimdon Grange"],
  ["Blockley FC", "FC Bere Regis"],
  ["Bourton-on-the-Hill FC", "FC Winkleigh"],
  ["Broad Campden FC", "FC Flookburgh"],
  ["Chadlington FC", "FC Ancaster"],
  ["Chalford FC", "FC Ninfield"],
  ["Chedworth FC", "FC Brandesburton"],
  ["Churchill FC", "FC Shadoxhurst"],
  ["Clanfield FC", "FC Cameley"],
  ["Colesbourne FC", "FC Haughley"],
  ["Coln St Aldwyns FC", "FC Dalston"],
  ["Combe FC", "FC Buxton"],
  ["Compton Abdale FC", "FC Burwash"],
  ["Daglingworth FC", "FC Beer"],
  ["Donnington FC", "FC North Duffield"],
  ["Dumbleton FC", "FC Heddon on the Wall"],
  ["Duntisbourne Abbots FC", "FC Great Gransden"],
  ["Duntisbourne Leer FC", "FC Clarborough"],
  ["Duntisbourne Rouse FC", "FC Cottingham"],
  ["Eastleach FC", "FC Netheravon"],
  ["Ebrington FC", "FC Byfield"],
  ["Filkins FC", "FC West Horsley"],
  ["Frampton on Severn FC", "FC Bacton"],
  ["Great Rissington FC", "FC Scissett"],
  ["Great Tew FC", "FC Appleton Thorn"],
  ["Guiting Power FC", "FC Silverdale"],
  ["Ilmington FC", "FC Pirton"],
  ["Kelmscott FC", "FC Marazion"],
  ["Kemble FC", "FC Belbroughton"],
  ["Little Rissington FC", "FC Brent Knoll"],
  ["Longborough FC", "FC Babworth"],
  ["Lower Slaughter FC", "FC Newton Ferrers"],
  ["Bourton-on-the-Water FC", "FC Maiden Newton"],
  ["Stow-on-the-Wold FC", "FC Orsett"],
  ["Upper Slaughter FC", "FC Garsington"],
  ["Chipping Campden FC", "FC Abbotskerswell"],
  ["Patones CF", "FC Orcheta"],
  ["Abejar CF", "FC Los Arcos"],
  ["Adradas CF", "FC Llano del Beal"],
  ["Alconaba CF", "FC El Pedernoso"],
  ["Alcubilla de Avellaneda CF", "FC Luintra"],
  ["Alcubilla de las Peñas CF", "FC San Pedro"],
  ["Aldealafuente CF", "FC Mataporquera"],
  ["Aldealices CF", "FC Oltza"],
  ["Aldealpozo CF", "FC Ourol"],
  ["Aldealseñor CF", "FC Islantilla"],
  ["Aldehuela de Periáñez CF", "FC Urbanización Todosol"],
  ["Las Aldehuelas CF", "FC San Martín de Elines"],
  ["Alentisque CF", "FC Bolbaite"],
  ["Aliud CF", "FC Ríolobos"],
  ["Almajano CF", "FC La Haba"],
  ["Almaluez CF", "FC Vilaxoán"],
  ["Almarza CF", "FC Torà de Riubregós"],
  ["Almazul CF", "FC Fonollosa"],
  ["Almenar de Soria CF", "FC La Fuliola"],
  ["Alpanseque CF", "FC S'Agaró"],
  ["Arancón CF", "FC Fuencaliente"],
  ["Arenillas CF", "FC Cruïlles"],
  ["Arévalo de la Sierra CF", "FC Albocàsser"],
  ["Ausejo de la Sierra CF", "FC Montemolín"],
  ["Baraona CF", "FC Sariego"],
  ["Barca CF", "FC El Casar de Escalona"],
  ["Barcones CF", "FC Las Palas"],
  ["Bayubas de Abajo CF", "FC Rosalejo"],
  ["Bayubas de Arriba CF", "FC Establiments"],
  ["Beratón CF", "FC El Ronquillo"],
  ["Blacos CF", "FC Huerta del Rey"],
  ["Bliecos CF", "FC Casatejada"],
  ["Borjabad CF", "FC Somozas"],
  ["Borobia CF", "FC Gelsa"],
  ["Buberos CF", "FC Bellcaire d'Urgell"],
  ["Buitrago CF", "FC Ventas con Peña Aguilera"],
  ["Cabrejas del Campo CF", "FC Sant Julià de Cerdanyola"],
  ["Cabrejas del Pinar CF", "FC Villoría"],
  ["Calatañazor CF", "FC Costacabana"],
  ["Caltojar CF", "FC Los Martínez"],
  ["Albarracín CF", "FC Pulgar"],
  ["Aínsa CF", "FC Quartell"],
  ["AC Castelmezzano", "FC Selvatelle"],
  ["AC Calascio", "FC Dese"],
  ["AC Canistro", "FC Vallonga"],
  ["AC Accettura", "FC Borgo Massano"],
  ["AC Ginestra", "FC Loreto Stazione"],
  ["AC Pietrapertosa", "FC Cerratina"],
  ["AC Rapone", "FC Montelarco"],
  ["AC Caccuri", "FC Casine"],
  ["AC Castelsilano", "FC Capodarco"],
  ["AC Cerisano", "FC Loreggiola"],
  ["AC Crucoli", "FC Glorie"],
  ["AC Ferruzzano", "FC Campofiorenzo-California"],
  ["AC Fiumefreddo Bruzio", "FC Sfaranda"],
  ["AC Gerace", "FC Progetto Case Coppito 3"],
  ["AC Monasterace", "FC Porcellengo"],
  ["AC Morano Calabro", "FC Oscano"],
  ["AC Pazzano", "FC Fornole"],
  ["AC Riace", "FC Montesardo"],
  ["AC Roghudi", "FC Cerasolo"],
  ["AC Roseto Capo Spulico", "FC Guinzano"],
  ["AC San Demetrio Corone", "FC Villa Caldari"],
  ["AC Santa Severina", "FC Scaltenigo"],
  ["AC Scilla", "FC Saletto-San Bartolomeo"],
  ["AC Sellia", "FC Borzano"],
  ["AC Stilo", "FC Salionze"],
  ["AC Atena Lucana", "FC Valle San Bartolomeo"],
  ["AC Caselle in Pittari", "FC Vigatto"],
  ["AC Castello del Matese", "FC Ronta"],
  ["AC Castelpoto", "FC La Rosa"],
  ["AC Chiusano di San Domenico", "FC Fanano"],
  ["AC Circello", "FC Sparta'"],
  ["AC Conca della Campania", "FC Mezzano Inferiore"],
  ["AC Letino", "FC Corgeno"],
  ["AC Montefusco", "FC Berzantina"],
  ["AC Pietraroja", "FC Sacca"],
  ["AC Pisciotta", "FC Franche"],
  ["AC Pollica", "FC Cannizzaro-Favara"],
  ["AC Ruviano", "FC Quarata"],
  ["AC San Mauro Cilento", "FC Pessione"],
  ["AC Sant'Arcangelo Trimonte", "FC Marsure"],
  ["FC Ramsau bei Berchtesgaden", "FC Bütthard"],
  ["FC Ainring", "FC Bühren"],
  ["FC Anger", "FC Tutow"],
  ["FC Bayerisch Gmain", "FC Leuchtenberg"],
  ["FC Schneizlreuth", "FC Demen"],
  ["FC Thundorf", "FC Altefähr"],
  ["FC Feldkirchen", "FC Reichardtswerben"],
  ["FC Perach", "FC Ottenstein"],
  ["FC Straß", "FC Schochwitz"],
  ["FC Ulrichshögl", "FC Görzig"],
  ["FC Adelstetten", "FC Unseburg"],
  ["FC Bicheln", "FC Klein Gusborn"],
  ["FC Bruch", "FC Heinrichs"],
  ["FC Gessenhart", "FC Volkstedt"],
  ["FC Hammerau", "FC Sulzfeld am Main"],
  ["FC Hausmoning", "FC Gersdorf"],
  ["FC Heidenpoint", "FC Templiner Vorstadt"],
  ["FC Thundorfer Mühle", "FC Wolferode"],
  ["FC Wenig", "FC Radegast"],
  ["FC Wiesbach", "FC Pretzier"],
  ["FC Winkeln", "FC Steinheid"],
  ["FC Aufham", "FC Hörselgau"],
  ["FC Höglwörth", "FC Frickenhausen"],
  ["FC Steinhögl", "FC Cochstedt"],
  ["FC Vachenlueg", "FC Brunn"],
  ["FC Hadermarkt", "FC Wustrow"],
  ["FC Hainham", "FC Sulzdorf"],
  ["FC Högl", "FC Frankenheim"],
  ["FC Holzhausen", "FC Beesenstedt"],
  ["FC Irlberg", "FC Lichtenhain"],
  ["FC Jechling", "FC Untergriesheim"],
  ["FC Moosbacherau", "FC Oberscheinfeld"],
  ["FC Prasting", "FC Groß Miltzow"],
  ["FC Reitberg", "FC Hüpede"],
  ["FC Stockham", "FC Brandshagen"],
  ["FC Stoißberg", "FC Tarnow"],
  ["FC Gordes", "FC Sarreinsming"],
  ["FC Aiguèze", "FC Portieux"],
  ["FC Ainhoa", "FC Montfaucon"],
  ["FC Angles-sur-l'Anglin", "FC Jussy"],
  ["FC Ansouis", "FC Boué"],
  ["FC Apremont-sur-Allier", "FC Villedômer"],
  ["FC Arlempdes", "FC Saint-Arnoult"],
  ["FC Ars-en-Ré", "FC Pontrieux"],
  ["FC Aubeterre-sur-Dronne", "FC Marcilly-sur-Eure"],
  ["FC Autoire", "FC Lamothe-Montravel"],
  ["FC Auvillar", "FC La Bohalle"],
  ["FC Balazuc", "FC Gumbrechtshoffen"],
  ["FC Barfleur", "FC Guarbecque"],
  ["FC Bargème", "FC Chacé"],
  ["FC Baume-les-Messieurs", "FC Cars"],
  ["FC Belcastel", "FC Tessé-la-Madeleine"],
  ["FC Bergheim", "FC Saint-Rémy-en-Mauges"],
  ["FC Beuvron-en-Auge", "FC Saint-Paul-de-Jarrat"],
  ["FC Beynac-et-Cazenac", "FC Saint-Jean-de-Losne"],
  ["FC Blangy-le-Château", "FC Saint-Amand-sur-Sèvre"],
  ["FC Blesle", "FC Pérignat-sur-Allier"],
  ["FC Bonneval-sur-Arc", "FC Montréal"],
  ["FC Brousse-le-Château", "FC Messigny-et-Vantoux"],
  ["FC Bruniquel", "FC Luitré"],
  ["FC Camon", "FC Les Peintures"],
  ["FC Candes-Saint-Martin", "FC Gilette"],
  ["FC Capdenac-le-Haut", "FC Clères"],
  ["FC Cardaillac", "FC Burnhaupt-le-Bas"],
  ["FC Carennac", "FC Blausasc"],
  ["FC Castelnau-de-Montmiral", "FC Wihr-au-Val"],
  ["FC Castelnaud-la-Chapelle", "FC Vignot"],
  ["FC Castelnou", "FC Saint-Paul-de-Varax"],
  ["FC Charroux", "FC Saint-Jean-de-Gonville"],
  ["FC Château-Chalon", "FC Le Minihic-sur-Rance"],
  ["FC Châteauneuf", "FC Lassy"],
  ["FC Coaraze", "FC Fleurey-sur-Ouche"],
  ["FC Monsanto", "FC Beringel"],
  ["FC Piódão", "FC Ervedosa do Douro"],
  ["FC Sortelha", "FC Espargo"],
  ["FC Marialva", "FC Castelo Branco"],
  ["FC Castelo Novo", "FC Ota"],
  ["FC Belmonte", "FC Fonte Bastardo"],
  ["FC Linhares da Beira", "FC Gandra"],
  ["FC Almeida", "FC Montalvo"],
  ["FC Castelo Rodrigo", "FC Montalvinho"],
  ["FC Idanha-a-Velha", "FC Santa Bárbara"],
  ["FC Trancoso", "FC Comporta"],
  ["FC Talasnal", "FC Tadim"],
  ["FC Alderridge POR", "FC Sobreposta"],
  ["FC Brinridge POR", "FC Aldeia de Joanes"],
  ["FC Cavorridge POR", "FC Foz do Arelho"],
  ["FC Dalenridge POR", "FC Vestiaria"],
  ["FC Eldridge POR", "FC Cobre"],
  ["FC Faronridge POR", "FC São Marcos da Serra"],
  ["FC Galenridge POR", "FC Salvada"],
  ["FC Havenridge POR", "FC Samil"],
  ["FC Iverridge POR", "FC Almograve"],
  ["FC Jorinridge POR", "FC Sermonde"],
  ["FC Kalenridge POR", "FC Feteira"],
  ["FC Liorridge POR", "FC Boaventura"],
  ["FC Marinridge POR", "FC Cabeça Gorda"],
  ["FC Navorridge POR", "FC Alqueidão da Serra"],
  ["FC Orvenridge POR", "FC Mariz"],
  ["FC Pelorridge POR", "FC Porto Covo"],
  ["FC Quarinridge POR", "FC Manta Rota"],
  ["FC Rivenridge POR", "FC Campinas"],
  ["FC Solenridge POR", "FC Serra de El-Rei"],
  ["FC Tavorridge POR", "FC Ulgueira"],
  ["FC Uldenridge POR", "FC Vila Seca"],
  ["FC Varenridge POR", "FC Rio Mau"],
  ["FC Wexridge POR", "FC Nariz"],
  ["FC Yarenridge POR", "FC Cabanas de Tavira"],
  ["SV Alderhaven NED", "FC Nieuw-Wehl"],
  ["SV Brinhaven NED", "FC Nieuw-Roden"],
  ["SV Cavorhaven NED", "FC Heusden"],
  ["SV Dalenhaven NED", "FC De Kieviet"],
  ["SV Eldhaven NED", "FC Westerlee"],
  ["SV Faronhaven NED", "FC Loosbroek"],
  ["SV Galenhaven NED", "FC Hollum"],
  ["SV Havenhaven NED", "FC Vijlen"],
  ["SV Iverhaven NED", "FC Ulrum"],
  ["SV Jorinhaven NED", "FC Sint Joost"],
  ["SV Kalenhaven NED", "FC Hooge Mierde"],
  ["SV Liorhaven NED", "FC Handel"],
  ["SV Marinhaven NED", "FC Emst"],
  ["SV Navorhaven NED", "FC Zoutelande"],
  ["SV Orvenhaven NED", "FC Huis ter Heide"],
  ["SV Pelorhaven NED", "FC Beltrum"],
  ["SV Quarinhaven NED", "FC Beek gem Montferland"],
  ["SV Rivenhaven NED", "FC Westeneng"],
  ["SV Solenhaven NED", "FC Steensel"],
  ["SV Tavorhaven NED", "FC Schoondijke"],
  ["SV Uldenhaven NED", "FC Klein-Zundert"],
  ["SV Varenhaven NED", "FC Heerle"],
  ["SV Wexhaven NED", "FC Garderen"],
  ["SV Yarenhaven NED", "FC Usquert"],
  ["SV Zorinhaven NED", "FC Schermerhorn"],
  ["SV Alderholm NED", "FC Rockanje"],
  ["SV Brinholm NED", "FC Nieuwveen"],
  ["SV Cavorholm NED", "FC Neerkant"],
  ["SV Dalenholm NED", "FC Hollandsche Rading"],
  ["SV Eldholm NED", "FC Brouwershaven"],
  ["SV Faronholm NED", "FC Beers"],
  ["SV Galenholm NED", "FC Abcoven"],
  ["SV Havenholm NED", "FC Westwoud"],
  ["SV Iverholm NED", "FC Waarder"],
  ["SV Jorinholm NED", "FC t Loo"],
  ["SV Kalenholm NED", "FC Oldehove"],
  ["SV Liorholm NED", "FC Nes"],
  ["SV Marinholm NED", "FC Lippenhuizen"],
  ["FC Alderholm BEL", "FC Slins"],
  ["FC Brinholm BEL", "FC Daverdisse"],
  ["FC Cavorholm BEL", "FC Kersbeek-Miskom"],
  ["FC Dalenholm BEL", "FC Hognoul"],
  ["FC Eldholm BEL", "FC Woesten"],
  ["FC Faronholm BEL", "FC Pottes"],
  ["FC Galenholm BEL", "FC Papignies"],
  ["FC Havenholm BEL", "FC Orgeo"],
  ["FC Iverholm BEL", "FC Sart-Bernard"],
  ["FC Jorinholm BEL", "FC Recht"],
  ["FC Kalenholm BEL", "FC Awirs"],
  ["FC Liorholm BEL", "FC Nederhasselt"],
  ["FC Marinholm BEL", "FC Huissignies"],
  ["FC Navorholm BEL", "FC Viersel"],
  ["FC Orvenholm BEL", "FC Snaaskerke"],
  ["FC Pelorholm BEL", "FC Corroy-le-Château"],
  ["FC Quarinholm BEL", "FC Woumen"],
  ["FC Rivenholm BEL", "FC Villers-Poterie"],
  ["FC Solenholm BEL", "FC Péronnes"],
  ["FC Tavorholm BEL", "FC Keiem"],
  ["FC Uldenholm BEL", "FC Hamipré"],
  ["FC Varenholm BEL", "FC Ressegem"],
  ["FC Wexholm BEL", "FC Vliermaalroot"],
  ["FC Yarenholm BEL", "FC Hollain"],
  ["FC Zorinholm BEL", "FC Maubray"],
  ["FC Aldershore BEL", "FC Grand-Halleux"],
  ["FC Brinshore BEL", "FC Mortier"],
  ["FC Cavorshore BEL", "FC Namêche"],
  ["FC Dalenshore BEL", "FC Westouter"],
  ["FC Eldshore BEL", "FC Rollegem-Kapelle"],
  ["FC Faronshore BEL", "FC Koninksem"],
  ["FC Galenshore BEL", "FC Haulchin"],
  ["Şirincespor", "FC Çengilli"],
  ["Cumalıkızıkspor", "FC Fettahlı"],
  ["Adatepespor", "FC Evci"],
  ["Birgispor", "FC Çakmak"],
  ["Mustafapaşaspor", "FC Balçıkhisar"],
  ["Uçhisarspor", "FC Gözlükuyu"],
  ["Göremespor", "FC Çalpınar"],
  ["Sığacıkspor", "FC Habibfaki"],
  ["Aldershore TURspor", "FC Emirdoğan"],
  ["Brinshore TURspor", "FC Düzce"],
  ["Cavorshore TURspor", "FC Kümbetli"],
  ["Dalenshore TURspor", "FC Selimiye"],
  ["Eldshore TURspor", "FC Mustafalar"],
  ["Faronshore TURspor", "FC Köprübașı"],
  ["Galenshore TURspor", "FC Çamlık"],
  ["Havenshore TURspor", "FC Șatırlı"],
  ["Ivershore TURspor", "FC Petekkaya"],
  ["Jorinshore TURspor", "FC Günindi"],
  ["Kalenshore TURspor", "FC Esenpınar"],
  ["Liorshore TURspor", "FC Kataro"],
  ["Marinshore TURspor", "FC Kırıkdağ"],
  ["Navorshore TURspor", "FC Ulupınar"],
  ["Orvenshore TURspor", "FC Kașlıca"],
  ["Pelorshore TURspor", "FC Eșme"],
  ["Quarinshore TURspor", "FC Gazi"],
  ["Rivenshore TURspor", "FC Karakesek"],
  ["Solenshore TURspor", "FC Sevinç"],
  ["Tavorshore TURspor", "FC Kovanlık"],
  ["Uldenshore TURspor", "FC Çetince"],
  ["Varenshore TURspor", "FC Koramanlar"],
  ["Wexshore TURspor", "FC Kovalı"],
  ["Yarenshore TURspor", "FC Boğazören"],
  ["Zorinshore TURspor", "FC Gündeș"],
  ["Alderpark TURspor", "FC Çatağıl"],
  ["Brinpark TURspor", "FC Mağaralı"],
  ["Cavorpark TURspor", "FC Güllübahçe"],
  ["Dalenpark TURspor", "FC Çevrimova"],
  ["Eldpark TURspor", "FC Erdoğmuș"],
  ["SK Alderpark CZE", "FC Lomnice"],
  ["SK Brinpark CZE", "FC Veltruby"],
  ["SK Cavorpark CZE", "FC Hostouň"],
  ["SK Dalenpark CZE", "FC Petrov"],
  ["SK Eldpark CZE", "FC Otaslavice"],
  ["SK Faronpark CZE", "FC Lenešice"],
  ["SK Galenpark CZE", "FC Bořitov"],
  ["SK Havenpark CZE", "FC Mukařov"],
  ["SK Iverpark CZE", "FC Bořetice"],
  ["SK Jorinpark CZE", "FC Sadov"],
  ["SK Kalenpark CZE", "FC Křepice"],
  ["SK Liorpark CZE", "FC Habry"],
  ["SK Marinpark CZE", "FC Věrovany"],
  ["SK Navorpark CZE", "FC Ševětín"],
  ["SK Orvenpark CZE", "FC Březová"],
  ["SK Pelorpark CZE", "FC Středokluky"],
  ["SK Quarinpark CZE", "FC Dolní Lhota"],
  ["SK Rivenpark CZE", "FC Dlouhá Třebová"],
  ["SK Solenpark CZE", "FC Příkazy"],
  ["SK Tavorpark CZE", "FC Pecka"],
  ["SK Uldenpark CZE", "FC Církvice"],
  ["SK Varenpark CZE", "FC Miřetice"],
  ["SK Wexpark CZE", "FC Zbraslav"],
  ["SK Yarenpark CZE", "FC Velký Beranov"],
  ["SK Zorinpark CZE", "FC Morávka"],
  ["SK Aldermark CZE", "FC Želešice"],
  ["SK Brinmark CZE", "FC Oskava"],
  ["SK Cavormark CZE", "FC Horní Lideč"],
  ["SK Dalenmark CZE", "FC Chuchelná"],
  ["SK Eldmark CZE", "FC Samotíšky"],
  ["SK Faronmark CZE", "FC Úhonice"],
  ["SK Galenmark CZE", "FC Kovářská"],
  ["AO Aldermark GRE", "FC Géfyra"],
  ["AO Brinmark GRE", "FC Monastiráki"],
  ["AO Cavormark GRE", "FC Itéa"],
  ["AO Dalenmark GRE", "FC Pithári"],
  ["AO Eldmark GRE", "FC Pásion"],
  ["AO Faronmark GRE", "FC Perivóli"],
  ["AO Galenmark GRE", "FC Loutrós"],
  ["AO Havenmark GRE", "FC Arkoúdi"],
  ["AO Ivermark GRE", "FC Diavatós"],
  ["AO Jorinmark GRE", "FC Lithakiá"],
  ["AO Kalenmark GRE", "FC Epitálio"],
  ["AO Liormark GRE", "FC Argyropoúli"],
  ["AO Marinmark GRE", "FC Royítika"],
  ["AO Navormark GRE", "FC Kríkellos"],
  ["AO Orvenmark GRE", "FC Pappadátes"],
  ["AO Pelormark GRE", "FC Kalýves Polygýrou"],
  ["AO Quarinmark GRE", "FC Arfará"],
  ["AO Rivenmark GRE", "FC Moúlki"],
  ["AO Solenmark GRE", "FC Chalkiádes"],
  ["AO Tavormark GRE", "FC Iráklion"],
  ["AO Uldenmark GRE", "FC Geráki"],
  ["AO Varenmark GRE", "FC Avlón"],
  ["AO Wexmark GRE", "FC Kalós Agrós"],
  ["AO Yarenmark GRE", "FC Neochorópoulo"],
  ["AO Zorinmark GRE", "FC Potamiá"],
  ["AO Alderlane GRE", "FC Avlonárion"],
  ["AO Brinlane GRE", "FC Drépanon"],
  ["AO Cavorlane GRE", "FC Néa Éfesos"],
  ["AO Dalenlane GRE", "FC Patrída"],
  ["AO Eldlane GRE", "FC Prínos"],
  ["AO Faronlane GRE", "FC Katastárion"],
  ["AO Galenlane GRE", "FC Perivolákion"],
  ["AO Havenlane GRE", "FC Adámas"],
  ["AO Iverlane GRE", "FC Vári"],
  ["KS Białowieża", "FC Wola Jachowa"],
  ["KS Zalipie", "FC Wizna"],
  ["KS Chochołów", "FC Trzciana"],
  ["KS Łącko", "FC Stanisławice"],
  ["KS Koniaków", "FC Ryczywół"],
  ["KS Istebna", "FC Rogów"],
  ["KS Lipnica Murowana", "FC Nowe Sioło"],
  ["KS Kruszyniany", "FC Lipnica"],
  ["KS Bohoniki", "FC Łazy"],
  ["KS Wąchock", "FC Łajski"],
  ["KS Alderlane POL", "FC Krasnopol"],
  ["KS Brinlane POL", "FC Komarówka Podlaska"],
  ["KS Cavorlane POL", "FC Jasionów"],
  ["KS Dalenlane POL", "FC Wymiarki"],
  ["KS Eldlane POL", "FC Waganiec"],
  ["KS Faronlane POL", "FC Tarnówka"],
  ["KS Galenlane POL", "FC Sypniewo"],
  ["KS Havenlane POL", "FC Starowa Góra"],
  ["KS Iverlane POL", "FC Ostrowite"],
  ["KS Jorinlane POL", "FC Łubowo"],
  ["KS Kalenlane POL", "FC Kamienica"],
  ["KS Liorlane POL", "FC Czarnożyły"],
  ["KS Marinlane POL", "FC Rutki-Kossaki"],
  ["KS Navorlane POL", "FC Rokiciny-Kolonia"],
  ["KS Orvenlane POL", "FC Legnickie Pole"],
  ["KS Pelorlane POL", "FC Ostroszowice"],
  ["KS Quarinlane POL", "FC Psary"],
  ["KS Rivenlane POL", "FC Smęgorzów"],
  ["KS Solenlane POL", "FC Jastrząb"],
  ["KS Tavorlane POL", "FC Dalachów"],
  ["KS Uldenlane POL", "FC Choczewo"],
  ["KS Varenlane POL", "FC Wielka Wieś"],
  ["KS Wexlane POL", "FC Gorzyce"],
  ["KS Yarenlane POL", "FC Młodzieszyn"],
  ["KS Zorinlane POL", "FC Przodkowo"],
  ["KS Alderford POL", "FC Zabłocie"],
  ["Alderford DEN BK", "FC Klitmøller"],
  ["Brinford DEN BK", "FC Væggerløse"],
  ["Cavorford DEN BK", "FC Vester-Skerninge"],
  ["Dalenford DEN BK", "FC Vorbasse"],
  ["Eldford DEN BK", "FC Tisvilde"],
  ["Faronford DEN BK", "FC Tylstrup"],
  ["Galenford DEN BK", "FC Søllested"],
  ["Havenford DEN BK", "FC Nørre Nebel"],
  ["Iverford DEN BK", "FC Holeby"],
  ["Jorinford DEN BK", "FC Nysted"],
  ["Kalenford DEN BK", "FC Uldum"],
  ["Liorford DEN BK", "FC Kvistgård"],
  ["Marinford DEN BK", "FC Brenderup"],
  ["Navorford DEN BK", "FC Skodsborg"],
  ["Orvenford DEN BK", "FC Vemb"],
  ["Pelorford DEN BK", "FC Ålbæk"],
  ["Quarinford DEN BK", "FC Kirke-Esbønderup"],
  ["Rivenford DEN BK", "FC Store Merløse"],
  ["Solenford DEN BK", "FC Nørager"],
  ["Tavorford DEN BK", "FC Assens"],
  ["Uldenford DEN BK", "FC Bredebro"],
  ["Varenford DEN BK", "FC Tistrup"],
  ["Wexford DEN BK", "FC Agerskov"],
  ["Yarenford DEN BK", "FC Troense"],
  ["Reine IL", "FC Herre"],
  ["Henningsvær IL", "FC Hemnesberget"],
  ["Å IL", "FC Rubbestadneset"],
  ["Flåm IL", "FC Larkollen"],
  ["Undredal IL", "FC Åneby"],
  ["Balestrand IL", "FC Lindås"],
  ["Geiranger IL", "FC Sande"],
  ["Borgund IL", "FC Skoger"],
  ["Alderfield NOR IL", "FC Eike"],
  ["Brinfield NOR IL", "FC Lunde"],
  ["Cavorfield NOR IL", "FC Leirsund"],
  ["Dalenfield NOR IL", "FC Frogner"],
  ["Eldfield NOR IL", "FC Syfteland"],
  ["Faronfield NOR IL", "FC Tomra"],
  ["Galenfield NOR IL", "FC Dombås"],
  ["Havenfield NOR IL", "FC Neskollen"],
  ["Iverfield NOR IL", "FC Eide"],
  ["Jorinfield NOR IL", "FC Å i Åfjord"],
  ["Kalenfield NOR IL", "FC Åros"],
  ["Liorfield NOR IL", "FC Kolvereid"],
  ["Marinfield NOR IL", "FC Knappstad"],
  ["Navorfield NOR IL", "FC Vigeland"],
  ["Orvenfield NOR IL", "FC Berger"],
  ["Pelorfield NOR IL", "FC Vestbygd"],
  ["Quarinfield NOR IL", "FC Glomfjord"],
  ["Rivenfield NOR IL", "FC Bjerkvik"],
  ["Solenfield NOR IL", "FC Reinsvoll"],
  ["Tavorfield NOR IL", "FC Tysvær"],
  ["Uldenfield NOR IL", "FC Sandsli"],
  ["Varenfield NOR IL", "FC Lundamo"],
  ["Wexfield NOR IL", "FC Skreia"],
  ["Yarenfield NOR IL", "FC Fjellfoten"],
  ["FC Grimentz", "FC Uerkheim"],
  ["FC Mürren", "FC Kleinlützel"],
  ["FC Gimmelwald", "FC Boncourt"],
  ["FC Lauterbrunnen", "FC Salmsach"],
  ["FC Kandersteg", "FC Malvaglia"],
  ["FC Andermatt", "FC Ferenbalm"],
  ["FC Morcote", "FC Fontenais"],
  ["FC Guarda", "FC Bellmund"],
  ["FC Splügen", "FC Schönenbuch"],
  ["FC Soglio", "FC Leibstadt"],
  ["FC Vrin", "FC Bäretswil"],
  ["FC Evolène", "FC Aristau"],
  ["FC Triesenberg", "FC Perroy"],
  ["FC Alderbridge SUI", "FC Linden"],
  ["FC Brinbridge SUI", "FC Ramsen"],
  ["FC Cavorbridge SUI", "FC Oberhelfenschwil"],
  ["FC Dalenbridge SUI", "FC Matzendorf"],
  ["FC Eldbridge SUI", "FC Frauenkappelen"],
  ["FC Faronbridge SUI", "FC Seeberg"],
  ["FC Galenbridge SUI", "FC Hadlikon"],
  ["FC Havenbridge SUI", "FC Les Ponts-de-Martel"],
  ["FC Iverbridge SUI", "FC Schachen"],
  ["SV Hallstatt", "FC Sankt Martin im Mühlkreis"],
  ["SV Alpbach", "FC Hof"],
  ["SV Dürnstein", "FC Mellau"],
  ["SV Heiligenblut", "FC Bergern"],
  ["SV Lech", "FC Ortgraben"],
  ["SV Zell am Ziller", "FC Hofkirchen im Traunkreis"],
  ["SV Obertauern", "FC Altlichtenberg"],
  ["SV Ramsau am Dachstein", "FC Winzendorf"],
  ["SV Wagrain", "FC Langenstein"],
  ["SV Sankt Gilgen", "FC Ledenitzen"],
  ["SV Mauterndorf", "FC Viechtwang"],
  ["SV Galtür", "FC Persenbeug"],
  ["SV Aldermarch AUT", "FC Döbriach"],
  ["SV Brinmarch AUT", "FC Freidorf an der Laßnitz"],
  ["SV Cavormarch AUT", "FC Eggendorf"],
  ["SV Dalenmarch AUT", "FC Gmünd"],
  ["SV Eldmarch AUT", "FC Mitterberghütten"],
  ["SV Faronmarch AUT", "FC Niederschöckl"],
  ["SV Galenmarch AUT", "FC Launsdorf"],
  ["SV Havenmarch AUT", "FC Eberstalzell"],
  ["SV Ivermarch AUT", "FC Neumarkt im Mühlkreis"],
  ["SV Jorinmarch AUT", "FC Taugl"],
  ["SV Kalenmarch AUT", "FC Erpfendorf"],
  ["SV Liormarch AUT", "FC Möllbrücke"],
  ["SV Marinmarch AUT", "FC Mittertreffling"],
  ["SV Navormarch AUT", "FC Drassburg"],
  ["SV Orvenmarch AUT", "FC Bergham"],
  ["SV Pelormarch AUT", "FC Niederbreitenbach"],
  ["FC Alderview ISR", "FC H̱erut"],
  ["FC Brinview ISR", "FC H̱ulda"],
  ["FC Cavorview ISR", "FC Bustan HaGalil"],
  ["FC Dalenview ISR", "FC Be'er Ganim"],
  ["FC Eldview ISR", "FC Berekhya"],
  ["FC Faronview ISR", "FC Nitsane ‘Oz"],
  ["FC Galenview ISR", "FC Tsofit"],
  ["FC Havenview ISR", "FC Tsrufa"],
  ["FC Iverview ISR", "FC Nir Tsvi"],
  ["FC Jorinview ISR", "FC Mikhmoret"],
  ["FC Kalenview ISR", "FC H̱emed"],
  ["FC Liorview ISR", "FC Giv‘at H̱ayyim Iẖud"],
  ["FC Marinview ISR", "FC Sde Warburg"],
  ["FC Navorview ISR", "FC Tal Shaẖar"],
  ["FC Orvenview ISR", "FC Shave Tsiyyon"],
  ["FC Pelorview ISR", "FC Mishmar Ha‘Emeq"],
  ["FC Quarinview ISR", "FC Giv‘at Ye‘arim"],
  ["FC Rivenview ISR", "FC Biẕẕaron"],
  ["FC Solenview ISR", "FC Mazor"],
  ["FC Tavorview ISR", "FC Yif‘at"],
  ["FC Uldenview ISR", "FC Mabbu‘im"],
  ["FC Varenview ISR", "FC Tel ‘Adashim"],
  ["FC Wexview ISR", "FC Giv‘ati"],
  ["FC Yarenview ISR", "FC ‘En Ayyala"],
  ["FC Zorinview ISR", "FC Umm el Quṭūf"],
  ["FC Aldercrest ISR", "FC ‘Atsmon Segev"],
  ["FC Brincrest ISR", "FC Kfar Bilu"],
  ["FC Cavorcrest ISR", "FC Tirat Yehuda"],
  ["FC Dalencrest ISR", "FC Yinnon"],
  ["FC Eldcrest ISR", "FC Bne Dror"],
  ["Luss FC", "FC Kilcreggan"],
  ["Plockton FC", "FC Brora"],
  ["Crail FC", "FC Boddam"],
  ["Culross FC", "FC Rosehearty"],
  ["Ballater FC", "FC Millport"],
  ["Braemar FC", "FC Ardrishaig"],
  ["Tobermory FC", "FC Portknockie"],
  ["Killin FC", "FC Dunkeld"],
  ["Aldercrest SCO FC", "FC Bankfoot"],
  ["Brincrest SCO FC", "FC Ratho Station"],
  ["Cavorcrest SCO FC", "FC Seafield"],
  ["Dalencrest SCO FC", "FC Coalburn"],
  ["Eldcrest SCO FC", "FC Allanton"],
  ["Faroncrest SCO FC", "FC Springside"],
  ["Galencrest SCO FC", "FC Rosneath"],
  ["Havencrest SCO FC", "FC Waterfoot"],
  ["Ivercrest SCO FC", "FC Macmerry"],
  ["Jorincrest SCO FC", "FC Kinloss"],
  ["Kalencrest SCO FC", "FC Carmunnock"],
  ["Liorcrest SCO FC", "FC Aberchirder"],
  ["Marincrest SCO FC", "FC Bellsbank"],
  ["Navorcrest SCO FC", "FC Slamannan"],
  ["NK Motovun", "FC Oštarije"],
  ["NK Grožnjan", "FC Jablanovec"],
  ["NK Hum", "FC Bistrinci"],
  ["NK Rastoke", "FC Selce"],
  ["NK Bale", "FC Gornje Vratno"],
  ["NK Kumrovec", "FC Cerić"],
  ["NK Trakošćan", "FC Ladimirevci"],
  ["NK Oprtalj", "FC Ždralovi"],
  ["NK Lubenice", "FC Slobodnica"],
  ["NK Krapanj", "FC Reka"],
  ["NK Stari Grad", "FC Novo Selo Rok"],
  ["NK Vrbnik", "FC Nedeljanec"],
  ["NK Aldervale CRO", "FC Kućan Marof"],
  ["NK Brinvale CRO", "FC Krasica"],
  ["NK Cavorvale CRO", "FC Cernik"],
  ["NK Dalenvale CRO", "FC Komletinci"],
  ["NK Eldvale CRO", "FC Kozinščak"],
  ["NK Faronvale CRO", "FC Hrašćica"],
  ["NK Galenvale CRO", "FC Vidovci"],
  ["NK Havenvale CRO", "FC Rovinjsko Selo"],
  ["NK Ivervale CRO", "FC Zadvorsko"],
  ["NK Jorinvale CRO", "FC Prigorje Brdovečko"],
  ["FC Aldermere CYP", "FC Kakopetriá"],
  ["FC Brinmere CYP", "FC Meneou"],
  ["FC Cavormere CYP", "FC Peléndri"],
  ["FC Dalenmere CYP", "FC Kofínou"],
  ["FC Eldmere CYP", "FC Parekklisha"],
  ["FC Faronmere CYP", "FC Pyrgos"],
  ["FC Galenmere CYP", "FC Alámpra"],
  ["FC Havenmere CYP", "FC Káto Pýrgos"],
  ["FC Ivermere CYP", "FC Pýla"],
  ["FC Jorinmere CYP", "FC Mosfilotí"],
  ["FC Kalenmere CYP", "FC Aredioú"],
  ["FC Liormere CYP", "FC Mámmari"],
  ["FC Marinmere CYP", "FC Erími"],
  ["FC Navormere CYP", "FC Troúlloi"],
  ["FC Orvenmere CYP", "FC Pissoúri"],
  ["FC Pelormere CYP", "FC Argáka"],
  ["FC Quarinmere CYP", "FC Psevdás"],
  ["FC Rivenmere CYP", "FC Kálo Chorió"],
  ["FC Solenmere CYP", "FC Péra"],
  ["FC Tavormere CYP", "FC Tsáda"],
  ["FC Uldenmere CYP", "FC Kyperoúnta"],
  ["FC Varenmere CYP", "FC Méniko"],
  ["FC Wexmere CYP", "FC Tersefánou"],
  ["FC Yarenmere CYP", "FC Páchna"],
  ["FC Zorinmere CYP", "FC Leonárisso"],
  ["FC Alderbrook CYP", "FC Klírou"],
  ["FC Brinbrook CYP", "FC Páno Léfkara"],
  ["FC Cavorbrook CYP", "FC Tála"],
  ["FC Dalenbrook CYP", "FC Ergátes"],
  ["FC Eldbrook CYP", "FC Tími"],
  ["FK Alderbrook SRB", "FC Bosut"],
  ["FK Brinbrook SRB", "FC Tabanović"],
  ["FK Cavorbrook SRB", "FC Žujince"],
  ["FK Dalenbrook SRB", "FC Mihajlovo"],
  ["FK Eldbrook SRB", "FC Taraš"],
  ["FK Faronbrook SRB", "FC Surduk"],
  ["FK Galenbrook SRB", "FC Uzveće"],
  ["FK Havenbrook SRB", "FC Čokešina"],
  ["FK Iverbrook SRB", "FC Jazovo"],
  ["FK Jorinbrook SRB", "FC Sokolovo Brdo"],
  ["FK Kalenbrook SRB", "FC Stari Lec"],
  ["FK Liorbrook SRB", "FC Borča"],
  ["FK Marinbrook SRB", "FC Sinošević"],
  ["FK Navorbrook SRB", "FC Vlajkovac"],
  ["FK Orvenbrook SRB", "FC Janošik"],
  ["FK Pelorbrook SRB", "FC Joševa"],
  ["FK Quarinbrook SRB", "FC Petkovica"],
  ["FK Rivenbrook SRB", "FC Banatski Dvor"],
  ["FK Solenbrook SRB", "AFC Dobrić"],
  ["FK Tavorbrook SRB", "FC Mala Ivanča"],
  ["FK Uldenbrook SRB", "FC Konak"],
  ["FK Varenbrook SRB", "FC Mali Požarevac"],
  ["FK Wexbrook SRB", "FC Rumska"],
  ["FK Yarenbrook SRB", "FC Adorjan"],
  ["FK Zorinbrook SRB", "FC Rudnik"],
  ["FK Aldermoor SRB", "FC Kozjak"],
  ["FK Brinmoor SRB", "FC Lagja e Poshtme"],
  ["FK Cavormoor SRB", "FC Ljukovo"],
  ["FK Dalenmoor SRB", "FC Bogosavac"],
  ["FK Eldmoor SRB", "FC Kuštilj"],
  ["FK Faronmoor SRB", "FC Metković"],
  ["FK Galenmoor SRB", "FC Laznica"],
  ["Aldermoor SWE IF", "FC Örsundsbro"],
  ["Brinmoor SWE IF", "FC Smygehamn"],
  ["Cavormoor SWE IF", "FC Täfteå"],
  ["Dalenmoor SWE IF", "FC Näsum"],
  ["Eldmoor SWE IF", "FC Smögen"],
  ["Faronmoor SWE IF", "FC Mörtnäs"],
  ["Galenmoor SWE IF", "FC Reftele"],
  ["Havenmoor SWE IF", "FC Mjällby"],
  ["Ivermoor SWE IF", "FC Västra Hagen"],
  ["Jorinmoor SWE IF", "FC Åsbro"],
  ["Kalenmoor SWE IF", "FC Kvänum"],
  ["Liormoor SWE IF", "FC Gantofta"],
  ["Marinmoor SWE IF", "FC Styrsö"],
  ["Navormoor SWE IF", "FC Sturkö"],
  ["Orvenmoor SWE IF", "FC Siljansnäs"],
  ["Pelormoor SWE IF", "FC Hestra"],
  ["Quarinmoor SWE IF", "FC Diseröd"],
  ["Rivenmoor SWE IF", "FC Degeberga"],
  ["Solenmoor SWE IF", "FC Ärla"],
  ["Tavormoor SWE IF", "FC Ramnäs"],
  ["Uldenmoor SWE IF", "FC Svärdsjö"],
  ["Varenmoor SWE IF", "FC Bor"],
  ["Wexmoor SWE IF", "FC Roknäs"],
  ["Yarenmoor SWE IF", "FC Skivarp"],
  ["Zorinmoor SWE IF", "FC Köpingebro"],
  ["Aldergrove SWE IF", "FC Åmotfors"],
  ["Bringrove SWE IF", "FC Målilla"],
  ["Cavorgrove SWE IF", "FC Löberöd"],
  ["Dalengrove SWE IF", "FC Norra Åsum"],
  ["Eldgrove SWE IF", "FC Torup"],
  ["Farongrove SWE IF", "FC Timmernabben"],
  ["Galengrove SWE IF", "FC Björneborg"],
  ["Aldergrove HUN SE", "FC Borota"],
  ["Bringrove HUN SE", "FC Apaj"],
  ["Cavorgrove HUN SE", "FC Súr"],
  ["Dalengrove HUN SE", "FC Sióagárd"],
  ["Eldgrove HUN SE", "FC Alsóörs"],
  ["Farongrove HUN SE", "FC Nádasd"],
  ["Galengrove HUN SE", "FC Alsópáhok"],
  ["Havengrove HUN SE", "FC Bánhorváti"],
  ["Ivergrove HUN SE", "FC Soltszentimre"],
  ["Joringrove HUN SE", "FC Bácsborsód"],
  ["Kalengrove HUN SE", "FC Pély"],
  ["Liorgrove HUN SE", "FC Nagykarácsony"],
  ["Maringrove HUN SE", "FC Dédestapolcsány"],
  ["Navorgrove HUN SE", "FC Rém"],
  ["Orvengrove HUN SE", "FC Páhi"],
  ["Pelorgrove HUN SE", "FC Őr"],
  ["Quaringrove HUN SE", "FC Hangony"],
  ["Rivengrove HUN SE", "FC Balatonberény"],
  ["Solengrove HUN SE", "FC Dunaegyháza"],
  ["Tavorgrove HUN SE", "FC Bezenye"],
  ["Uldengrove HUN SE", "FC Nógrád"],
  ["Varengrove HUN SE", "FC Zebegény"],
  ["Wexgrove HUN SE", "FC Pácin"],
  ["Yarengrove HUN SE", "FC Dömös"],
  ["Zoringrove HUN SE", "FC Tabdi"],
  ["Alderfell HUN SE", "FC Szakmár"],
  ["Brinfell HUN SE", "FC Andocs"],
  ["Cavorfell HUN SE", "FC Bácsszőlős"],
  ["FK Alderfell UKR", "FC Desna"],
  ["FK Brinfell UKR", "FC Holiatyn"],
  ["FK Cavorfell UKR", "FC Mala Byihan"],
  ["FK Dalenfell UKR", "FC Maryanivka"],
  ["FK Eldfell UKR", "FC Lavky"],
  ["FK Faronfell UKR", "FC Metalist"],
  ["FK Galenfell UKR", "FC Kardashynka"],
  ["FK Havenfell UKR", "FC Tavriia"],
  ["FK Iverfell UKR", "FC Solone"],
  ["FK Jorinfell UKR", "FC Dolishniy Shepit"],
  ["FK Kalenfell UKR", "FC Artemivka"],
  ["FK Liorfell UKR", "FC Nova Dolyna"],
  ["FK Marinfell UKR", "FC Pidhorodnye"],
  ["FK Navorfell UKR", "FC Novohorivka"],
  ["FK Orvenfell UKR", "FC Berezova Luka"],
  ["FK Pelorfell UKR", "FC Ternuvate"],
  ["FK Quarinfell UKR", "FC Ostrivne"],
  ["FK Rivenfell UKR", "FC Zuivtsi"],
  ["FK Solenfell UKR", "FC Zhuravlykha"],
  ["FK Tavorfell UKR", "FC Hrabove"],
  ["FK Uldenfell UKR", "FC Zhuravychi"],
  ["FK Varenfell UKR", "FC Velyka Buda"],
  ["FK Wexfell UKR", "FC Polyanetske"],
  ["FK Yarenfell UKR", "FC Pomichna"],
  ["FK Zorinfell UKR", "FC Hirnytske"],
  ["FK Alderbay UKR", "FC Bronytsia"],
  ["FK Brinbay UKR", "FC Sofiyivka"],
  ["FK Cavorbay UKR", "FC Dihtiari"],
  ["FK Dalenbay UKR", "FC Husiatyn"],
  ["FK Eldbay UKR", "FC Zhovte"],
  ["FK Faronbay UKR", "FC Hreblia"],
  ["FK Galenbay UKR", "FC Malorichenske"],
  ["NK Štanjel", "FC Topolšica"],
  ["NK Lipica", "FC Deskle"],
  ["NK Bohinjska Bistrica", "FC Černelavci"],
  ["NK Stara Fužina", "FC Prvačina"],
  ["NK Brezje", "FC Zgornje Pirniče"],
  ["NK Žirovnica", "FC Hotinja Vas"],
  ["NK Kobarid", "FC Šmartno pri Slovenj Gradcu"],
  ["NK Drežnica", "FC Razvanje"],
  ["NK Alderbay SVN", "FC Trnovlje pri Celju"],
  ["NK Brinbay SVN", "FC Moste"],
  ["NK Cavorbay SVN", "FC Hrvatini"],
  ["NK Dalenbay SVN", "FC Bistrica ob Dravi"],
  ["NK Eldbay SVN", "FC Pobegi"],
  ["NK Faronbay SVN", "FC Bresternica"],
  ["NK Galenbay SVN", "FC Gotovlje"],
  ["NK Havenbay SVN", "FC Rogoza"],
  ["NK Iverbay SVN", "FC Seča"],
  ["NK Jorinbay SVN", "FC Zgornja Polskava"],
  ["NK Kalenbay SVN", "FC Spodnje Škofije"],
  ["NK Liorbay SVN", "FC Bilje"],
  ["NK Marinbay SVN", "FC Izlake"],
  ["NK Navorbay SVN", "FC Mojstrana"],
  ["NK Orvenbay SVN", "FC Šmarca"],
  ["NK Pelorbay SVN", "FC Pragersko"],
  ["NK Quarinbay SVN", "FC Šempas"],
  ["NK Rivenbay SVN", "FC Krog"],
  ["FK Alderridge AZE", "FC Beshinji Zobujug"],
  ["FK Brinridge AZE", "FC Așağı Küngüt"],
  ["FK Cavorridge AZE", "FC Qabaqçöl"],
  ["FK Dalenridge AZE", "FC Vank"],
  ["FK Eldridge AZE", "FC Bucaq"],
  ["FK Faronridge AZE", "FC Dașüz"],
  ["FK Galenridge AZE", "FC Gamzali"],
  ["FK Havenridge AZE", "FC Alabashli"],
  ["FK Iverridge AZE", "FC Gilgilçay"],
  ["FK Jorinridge AZE", "FC Bahar"],
  ["FK Kalenridge AZE", "FC Chaikenary"],
  ["FK Liorridge AZE", "FC Basgal"],
  ["FK Marinridge AZE", "FC Ashaghi Aghjakand"],
  ["FK Navorridge AZE", "FC Soyugbulag"],
  ["FK Orvenridge AZE", "FC Samad Vurghun"],
  ["FK Pelorridge AZE", "FC Birinji Zobujug"],
  ["FK Quarinridge AZE", "FC Orjonikidze"],
  ["FK Rivenridge AZE", "FC Nadil"],
  ["FK Solenridge AZE", "FC Sumbatan-diza"],
  ["FK Tavorridge AZE", "FC Puta"],
  ["FK Uldenridge AZE", "FC Alvand"],
  ["FK Varenridge AZE", "FC Çobansığnaq"],
  ["FC Kovachevitsa", "FC Gara Hitrino"],
  ["FC Leshten", "FC Polenitsa"],
  ["FC Shiroka Laka", "FC Madzharovo"],
  ["FC Zheravna", "FC Banite"],
  ["FC Arbanasi", "FC Pliska"],
  ["FC Bozhentsi", "FC Bata"],
  ["FC Bansko", "FC Mineralni Bani"],
  ["FC Alderhaven BUL", "FC Vetrino"],
  ["FC Brinhaven BUL", "FC Bolyarovo"],
  ["FC Cavorhaven BUL", "FC Balgarevo"],
  ["FC Dalenhaven BUL", "FC Lesichovo"],
  ["FC Eldhaven BUL", "FC Chavdar"],
  ["FC Faronhaven BUL", "FC Komuniga"],
  ["FC Galenhaven BUL", "FC Venets"],
  ["FC Havenhaven BUL", "FC Senovo"],
  ["FC Iverhaven BUL", "FC Sheynovo"],
  ["FC Jorinhaven BUL", "FC Seliminovo"],
  ["FC Kalenhaven BUL", "FC Hadzhidimitrovo"],
  ["FC Liorhaven BUL", "FC Klisura"],
  ["FC Marinhaven BUL", "FC Kiten"],
  ["FC Navorhaven BUL", "FC Ahtopol"],
  ["FC Orvenhaven BUL", "FC Gorna Malina"],
  ["FC Pelorhaven BUL", "FC Kaolinovo"],
  ["FC Quarinhaven BUL", "FC Strumyani"],
  ["FC Rivenhaven BUL", "FC Antonovo"],
  ["FC Solenhaven BUL", "FC Gyovren"],
  ["FC Tavorhaven BUL", "FC Rupite"],
  ["FC Uldenhaven BUL", "FC Bratya Daskalovi"],
  ["FC Varenhaven BUL", "FC Shipka"],
  ["FC Wexhaven BUL", "FC Nikola-Kozlevo"],
  ["FC Yarenhaven BUL", "FC Podgumer"],
  ["FC Zorinhaven BUL", "FC Bliznatsi"],
  ["FC Alderholm BUL", "FC Kranevo"],
  ["FC Brinholm BUL", "FC Kolarovo"],
  ["FC Cavorholm BUL", "FC Anton"],
  ["FC Dalenholm BUL", "FC Klimentovo"],
  ["FK Alderholm SVK", "FC Chminianska Nová Ves"],
  ["FK Brinholm SVK", "FC Bošáca"],
  ["FK Cavorholm SVK", "FC Pravenec"],
  ["FK Dalenholm SVK", "FC Tureň"],
  ["FK Eldholm SVK", "FC Kavečany"],
  ["FK Faronholm SVK", "FC Cigeľ"],
  ["FK Galenholm SVK", "FC Farná"],
  ["FK Havenholm SVK", "FC Vlkanová"],
  ["FK Iverholm SVK", "FC Modrany"],
  ["FK Jorinholm SVK", "FC Svätý Anton"],
  ["FK Kalenholm SVK", "FC Brekov"],
  ["FK Liorholm SVK", "FC Pribylina"],
  ["FK Marinholm SVK", "FC Čilizská Radvaň"],
  ["FK Navorholm SVK", "FC Čáry"],
  ["FK Orvenholm SVK", "FC Ráztočno"],
  ["FK Pelorholm SVK", "FC Trebatice"],
  ["FK Quarinholm SVK", "FC Nové Sady"],
  ["FK Rivenholm SVK", "FC Horný Bar"],
  ["FK Solenholm SVK", "FC Hájske"],
  ["FK Tavorholm SVK", "FC Kolta"],
  ["FK Uldenholm SVK", "FC Čechynce"],
  ["FK Varenholm SVK", "FC Gemerská Hôrka"],
  ["FK Wexholm SVK", "FC Žirany"],
  ["FK Yarenholm SVK", "FC Opoj"],
  ["FK Zorinholm SVK", "FC Ľubietová"],
  ["FK Aldershore SVK", "FC Jablonové"],
  ["FK Brinshore SVK", "FC Predmier"],
  ["FK Cavorshore SVK", "FC Vištuk"],
  ["FK Aldershore KAZ", "FC Mynaral"],
  ["FK Brinshore KAZ", "FC Dzhambul"],
  ["FK Cavorshore KAZ", "FC Shubarköl"],
  ["FK Dalenshore KAZ", "FC Birlestik"],
  ["FK Eldshore KAZ", "FC Suykbulak"],
  ["FK Faronshore KAZ", "FC Koktal"],
  ["FK Galenshore KAZ", "FC Khantau"],
  ["FK Havenshore KAZ", "FC Tasty"],
  ["FK Ivershore KAZ", "FC Verkhniye Kayrakty"],
  ["FK Jorinshore KAZ", "FC Khorgos"],
  ["FK Kalenshore KAZ", "FC Belköl"],
  ["FK Liorshore KAZ", "FC Kyzylzhar"],
  ["FK Marinshore KAZ", "FC Belogorskiy"],
  ["FK Navorshore KAZ", "FC Boko"],
  ["FK Orvenshore KAZ", "FC Altynemel"],
  ["FK Pelorshore KAZ", "FC Say-Otes"],
  ["FK Quarinshore KAZ", "FC Volodarskoye"],
  ["FK Rivenshore KAZ", "FC Lepsi"],
  ["FK Solenshore KAZ", "FC Qarsaqbay"],
  ["FK Tavorshore KAZ", "FC Lugansk"],
  ["FK Uldenshore KAZ", "FC Gülshat"],
  ["FK Varenshore KAZ", "FC Ognyovka"],
  ["FK Wexshore KAZ", "FC Sevastopol’"],
  ["FK Yarenshore KAZ", "FC Biikzhal"],
  ["FK Zorinshore KAZ", "FC Akbakay"],
  ["FK Alderpark KAZ", "FC Zaporozhye"],
  ["FK Brinpark KAZ", "FC Zhanama"],
  ["FK Cavorpark KAZ", "FC Baychunas"],
  ["FK Dalenpark KAZ", "FC Umirzak"],
  ["FK Eldpark KAZ", "FC Mulaly"],
  ["FC Butuceni", "FC Pervomaisc"],
  ["FC Trebujeni", "AFC Ivancea"],
  ["FC Ivancea", "FC Plopi"],
  ["FC Căpriana", "FC Ciocîlteni"],
  ["FC Saharna", "FC Chiriet-Lunga"],
  ["FC Țipova", "FC Piatra"],
  ["FC Cobani", "FC Brăviceni"],
  ["FC Pohrebea", "FC Pohrebeni"],
  ["FC Alderpark MDA", "FC Seliște"],
  ["FC Brinpark MDA", "FC Step-Soci"],
  ["FC Cavorpark MDA", "FC Chiperceni"],
  ["FC Dalenpark MDA", "FC Lucășeuca"],
  ["FC Eldpark MDA", "FC Pelivan"],
  ["FC Faronpark MDA", "FC Congazcicul de Sus"],
  ["FC Galenpark MDA", "FC Dolna"],
  ["FC Havenpark MDA", "FC Bugeac"],
  ["FC Iverpark MDA", "FC Etulia"],
  ["FC Jorinpark MDA", "FC Popeștii de Sus"],
  ["FC Kalenpark MDA", "FC Cucuruzeni"],
  ["FC Liorpark MDA", "FC Joltai"],
  ["FK Aldermark ARM", "FC Saratak"],
  ["FK Brinmark ARM", "FC Bardzrashen"],
  ["FK Cavormark ARM", "FC Norashen"],
  ["FK Dalenmark ARM", "FC Aruch"],
  ["FK Eldmark ARM", "FC Abovyan"],
  ["FK Faronmark ARM", "FC Aghavnadzor"],
  ["FK Galenmark ARM", "FC Mayisyan"],
  ["FK Havenmark ARM", "FC Shahumyan"],
  ["FK Ivermark ARM", "FC Sarigyugh"],
  ["FK Jorinmark ARM", "FC Saralanj"],
  ["FK Kalenmark ARM", "FC Nizami"],
  ["FK Liormark ARM", "FC Voskevan"],
  ["FK Marinmark ARM", "FC Agarakadzor"],
  ["FK Navormark ARM", "FC Gogaran"],
  ["FK Orvenmark ARM", "FC Ashnak"],
  ["FK Pelormark ARM", "FC Brnakot"],
  ["FK Quarinmark ARM", "FC Narek"],
  ["FK Rivenmark ARM", "FC Tsaghkalanj"],
  ["FK Solenmark ARM", "FC Yelpin"],
  ["FK Tavormark ARM", "FC Tsaghkaber"],
  ["FK Uldenmark ARM", "FC Haykavan"],
  ["FK Varenmark ARM", "FC Khachaghbyur"],
  ["FK Wexmark ARM", "FC Ranchpar"],
  ["FK Yarenmark ARM", "FC Tsiatsan"],
  ["Doolin FC", "FC Dromiskin"],
  ["Cong FC", "FC Kilbeggan"],
  ["Adare FC", "FC Foxford"],
  ["Roundstone FC", "FC Oughterard"],
  ["Sneem FC", "FC Castlemartyr"],
  ["Baltimore FC", "FC Ballybay"],
  ["Allihies FC", "FC Ramelton"],
  ["Eyeries FC", "FC Ballisodare"],
  ["Alderlane IRL FC", "FC Ballygar"],
  ["Brinlane IRL FC", "FC Watergrasshill"],
  ["Cavorlane IRL FC", "FC Lismore"],
  ["Dalenlane IRL FC", "FC Stradbally"],
  ["Eldlane IRL FC", "FC Ballysadare"],
  ["Faronlane IRL FC", "FC Claregalway"],
  ["Galenlane IRL FC", "FC Ballybunnion"],
  ["Havenlane IRL FC", "FC Killybegs"],
  ["Iverlane IRL FC", "FC Slane"],
  ["Jorinlane IRL FC", "FC Belturbet"],
  ["Kalenlane IRL FC", "FC Killucan"],
  ["Liorlane IRL FC", "FC Portraine"],
  ["FK Alderford BIH", "FC Šički Brod"],
  ["FK Brinford BIH", "FC Krupa na Vrbasu"],
  ["FK Cavorford BIH", "FC Mramor Novi"],
  ["FK Dalenford BIH", "FC Mihatovići"],
  ["FK Eldford BIH", "FC Balatun"],
  ["FK Faronford BIH", "FC Gorica"],
  ["FK Galenford BIH", "FC Donja Trnova"],
  ["FK Havenford BIH", "FC Popovi"],
  ["FK Iverford BIH", "FC Jezero"],
  ["FK Jorinford BIH", "FC Lug"],
  ["FK Kalenford BIH", "FC Pasci Donji"],
  ["FK Liorford BIH", "FC Polje-Bijela"],
  ["FK Marinford BIH", "FC Zabrđe"],
  ["FK Navorford BIH", "FC Tutnjevac"],
  ["FK Orvenford BIH", "FC Obodnica Donja"],
  ["FK Pelorford BIH", "FC Roško Polje"],
  ["FK Quarinford BIH", "FC Brodac-Gornji"],
  ["FK Rivenford BIH", "FC Ugljevička Obrijež"],
  ["FK Solenford BIH", "FC Lončari"],
  ["FK Tavorford BIH", "FC Dvorovi"],
  ["FK Uldenford BIH", "FC Bosanski Kobaš"],
  ["FK Varenford BIH", "FC Kojčinovac"],
  ["FK Wexford BIH", "FC Kongora"],
  ["FK Yarenford BIH", "FC Počitelj"],
  ["FK Zorinford BIH", "FC Lužani Bosanski"],
  ["FK Alderfield BIH", "FC Stari Ugljevik"],
  ["FK Alderfield LAT", "FC Ainaži"],
  ["FK Brinfield LAT", "FC Sabile"],
  ["FK Cavorfield LAT", "FC Cesvaine"],
  ["FK Dalenfield LAT", "FC Vilce"],
  ["FK Eldfield LAT", "FC Valdemārpils"],
  ["FK Faronfield LAT", "FC Ugāle"],
  ["FK Galenfield LAT", "FC Seda"],
  ["FK Havenfield LAT", "FC Stende"],
  ["FK Iverfield LAT", "FC Jaunaglona"],
  ["FK Jorinfield LAT", "FC Liezēre"],
  ["FK Kalenfield LAT", "FC Jaunpils"],
  ["FK Liorfield LAT", "FC Engure"],
  ["FK Marinfield LAT", "FC Ēdole"],
  ["FK Navorfield LAT", "FC Zaķumuiža"],
  ["FK Orvenfield LAT", "FC Dundaga"],
  ["FK Pelorfield LAT", "FC Pilsrundāle"],
  ["FK Quarinfield LAT", "FC Aglona"],
  ["FK Rivenfield LAT", "FC Ošupe"],
  ["FK Solenfield LAT", "FC Skrunda"],
  ["FK Tavorfield LAT", "FC Silene"],
  ["FK Uldenfield LAT", "FC Piltene"],
  ["FK Varenfield LAT", "FC Staicele"],
  ["FK Wexfield LAT", "FC Roja"],
  ["FK Yarenfield LAT", "FC Kalngale"],
  ["Alderbridge FIN IF", "FC Auttoinen"],
  ["Brinbridge FIN IF", "FC Hakkila"],
  ["Cavorbridge FIN IF", "FC Suodenniemi"],
  ["Dalenbridge FIN IF", "FC Saarenkylä"],
  ["Eldbridge FIN IF", "FC Virojoki"],
  ["Faronbridge FIN IF", "FC Myllymäki"],
  ["Galenbridge FIN IF", "FC Vanhakartano"],
  ["Havenbridge FIN IF", "FC Sumiainen"],
  ["Iverbridge FIN IF", "FC Kiikoinen"],
  ["Jorinbridge FIN IF", "FC Kimpinen"],
  ["Kalenbridge FIN IF", "FC Jokiniemi"],
  ["Liorbridge FIN IF", "FC Gumböle"],
  ["Marinbridge FIN IF", "FC Lapinkylä"],
  ["Navorbridge FIN IF", "FC Laihia"],
  ["Orvenbridge FIN IF", "FC Nuijamaa"],
  ["Pelorbridge FIN IF", "FC Vierumäki"],
  ["Quarinbridge FIN IF", "FC Nivavaara"],
  ["Rivenbridge FIN IF", "FC Ojakkala"],
  ["Solenbridge FIN IF", "FC Sammatti"],
  ["Tavorbridge FIN IF", "FC Monninkylä"],
  ["Uldenbridge FIN IF", "FC Vähäheikkilä"],
  ["Varenbridge FIN IF", "FC Liljendal"],
  ["Gjógv IF", "FC Vágur"],
  ["Saksun IF", "FC Vestmanna"],
  ["Tjørnuvík IF", "FC Við Sjógv"],
  ["Kirkjubøur IF", "FC Sørvágur"],
  ["Gasadalur IF", "FC Saltangará"],
  ["Bøur IF", "FC Leirvík"],
  ["Funningur IF", "FC Strendur"],
  ["Oyndarfjørður IF", "FC Toftir"],
  ["Aldermarch FRO IF", "FC Kollafjørður"],
  ["Brinmarch FRO IF", "FC Skáli"],
  ["Cavormarch FRO IF", "FC Norðragøta"],
  ["Dalenmarch FRO IF", "FC Ytri Skáli"],
  ["Eldmarch FRO IF", "FC Kvívík"],
  ["Faronmarch FRO IF", "FC Runavík"],
  ["Galenmarch FRO IF", "FC Trongisvágur"],
  ["Havenmarch FRO IF", "FC Syðrugøta"],
  ["Ivermarch FRO IF", "FC Glyvrar"],
  ["Jorinmarch FRO IF", "AFC Nes"],
  ["Kalenmarch FRO IF", "FC Søldarfjørður"],
  ["Liormarch FRO IF", "FC Sumba"],
  ["FK Alderview KOS", "FC Čabra"],
  ["FK Brinview KOS", "FC Papraqan"],
  ["FK Cavorview KOS", "FC Lëbushë"],
  ["FK Dalenview KOS", "FC Laplje Selo"],
  ["FK Eldview KOS", "FC Kosuriq"],
  ["FK Faronview KOS", "FC Lumbardhi"],
  ["FK Galenview KOS", "FC Lluka e Eperme"],
  ["FK Havenview KOS", "FC Lloqan"],
  ["FK Iverview KOS", "FC Cerrcë"],
  ["FK Jorinview KOS", "FC Gjinoc"],
  ["FK Kalenview KOS", "FC Leshan"],
  ["FK Liorview KOS", "FC Pasjane"],
  ["FK Marinview KOS", "FC Gračanica"],
  ["FK Navorview KOS", "FC Lybeniq"],
  ["FK Orvenview KOS", "FC Zhabari i Epërm"],
  ["FK Pelorview KOS", "FC Donja Budriga"],
  ["FK Quarinview KOS", "FC Buqan"],
  ["FK Rivenview KOS", "FC Broboniq"],
  ["FK Solenview KOS", "FC Peqan"],
  ["FK Tavorview KOS", "FC Lluka e Poshtme"],
  ["FK Uldenview KOS", "FC Shaptej"],
  ["FK Varenview KOS", "FC Gllogjan"],
  ["FK Wexview KOS", "FC Ljušta"],
  ["FK Yarenview KOS", "FC Hade"],
  ["FK Zorinview KOS", "FC Graboc"],
  ["FK Aldercrest KOS", "FC Irzniq"],
  ["FK Brincrest KOS", "FC Prekolluk"],
  ["FK Cavorcrest KOS", "FC Bostane"],
  ["FK Dalencrest KOS", "FC Suvi Do"],
  ["FK Eldcrest KOS", "FC Hade e Re"],
  ["Vík FC", "FC Dalvík"],
  ["Skógar FC", "FC Reyðarfjörður"],
  ["Húsafell FC", "FC Stykkishólmur"],
  ["Hólar FC", "FC Garður"],
  ["Hofsós FC", "FC Siglufjörður"],
  ["Borgarfjörður Eystri FC", "FC Neskaupstaður"],
  ["Reykholt FC", "FC Hvolsvöllur"],
  ["Flúðir FC", "FC Eskifjörður"],
  ["Aldercrest ISL FC", "FC Vogar"],
  ["Brincrest ISL FC", "FC Ólafsvík"],
  ["Cavorcrest ISL FC", "FC Laugar"],
  ["Dalencrest ISL FC", "FC Sandgerði"],
  ["Eldcrest ISL FC", "FC Bolungarvík"],
  ["Faroncrest ISL FC", "FC Höfn"],
  ["Galencrest ISL FC", "FC Blönduós"],
  ["Havencrest ISL FC", "FC Grundarfjörður"],
  ["Ivercrest ISL FC", "FC Hella"],
  ["Jorincrest ISL FC", "FC Flúðir"],
  ["Kalencrest ISL FC", "FC Ólafsfjörður"],
  ["Liorcrest ISL FC", "FC Vík í Mýrdal"],
  ["Marincrest ISL FC", "FC Borgarnes"],
  ["Navorcrest ISL FC", "FC Patreksfjörður"],
  ["Orvencrest ISL FC", "FC Vopnafjörður"],
  ["Pelorcrest ISL FC", "FC Seyðisfjörður"],
  ["FK Aldervale MKD", "FC Crnilište"],
  ["FK Brinvale MKD", "FC Dobarce"],
  ["FK Cavorvale MKD", "FC Jankovec"],
  ["FK Dalenvale MKD", "FC Vladimirovo"],
  ["FK Eldvale MKD", "FC Capari"],
  ["FK Faronvale MKD", "FC Miladinovci"],
  ["FK Galenvale MKD", "FC Grčec"],
  ["FK Havenvale MKD", "FC Desovo"],
  ["FK Ivervale MKD", "FC Kosel"],
  ["FK Jorinvale MKD", "FC Krušopek"],
  ["FK Kalenvale MKD", "FC Dolno Količani"],
  ["FK Liorvale MKD", "FC Monospitovo"],
  ["FK Marinvale MKD", "FC Logovardi"],
  ["FK Navorvale MKD", "FC Sedlarevo"],
  ["FK Orvenvale MKD", "FC Vraneštica"],
  ["FK Pelorvale MKD", "FC Beranci"],
  ["FK Quarinvale MKD", "FC Bukovik"],
  ["FK Rivenvale MKD", "FC Tuin"],
  ["FK Solenvale MKD", "FC Gradec"],
  ["FK Tavorvale MKD", "FC Bučin"],
  ["FK Uldenvale MKD", "FC Dolno Orizari"],
  ["FK Varenvale MKD", "FC Ljubin"],
  ["FK Wexvale MKD", "FC Bogomila"],
  ["FK Yarenvale MKD", "FC Sekirnik"],
  ["FK Zorinvale MKD", "FC Grnčari"],
  ["FK Aldermere MKD", "FC Lisičani"],
  ["FK Brinmere MKD", "FC Orashac"],
  ["FK Cavormere MKD", "FC Lukovo"],
  ["FK Ushguli", "FC Anaklia"],
  ["FK Shatili", "FC Shemokmedi"],
  ["FK Omalo", "FC Ts’inubani"],
  ["FK Juta", "FC Shorapani"],
  ["FK Dartlo", "FC Kojori"],
  ["FK Stepantsminda", "FC Kelasuri"],
  ["FK Sighnaghi", "FC Ach’andara"],
  ["FK Aldermere GEO", "FC Orsant’ia"],
  ["FK Brinmere GEO", "FC Ureki"],
  ["FK Cavormere GEO", "FC Akvara"],
  ["FK Dalenmere GEO", "FC Zemo-Barghebi"],
  ["FK Eldmere GEO", "FC Pasanauri"],
  ["FK Faronmere GEO", "FC Jvari"],
  ["FK Galenmere GEO", "FC Zemo Gulripshi"],
  ["FK Havenmere GEO", "FC Tsikhisdziri"],
  ["FK Ivermere GEO", "FC Aghaiani"],
  ["FK Jorinmere GEO", "FC Lidzava"],
  ["FK Kalenmere GEO", "FC Nasaguri"],
  ["FK Liormere GEO", "FC Zovreti"],
  ["FK Marinmere GEO", "FC Bak’urianis Andezit’i"],
  ["FK Alderbrook BLR", "FC Asvieja"],
  ["FK Brinbrook BLR", "FC Dukora"],
  ["FK Cavorbrook BLR", "FC Timkovichi"],
  ["FK Dalenbrook BLR", "FC Kryvichy"],
  ["FK Eldbrook BLR", "FC Luhavaya Slabada"],
  ["FK Faronbrook BLR", "FC Znamenka"],
  ["FK Galenbrook BLR", "FC Novosel’ye"],
  ["FK Havenbrook BLR", "FC Nasilava"],
  ["FK Iverbrook BLR", "FC Ramanavichy"],
  ["FK Jorinbrook BLR", "FC Atolina"],
  ["FK Kalenbrook BLR", "FC Sarachy"],
  ["FK Liorbrook BLR", "FC Khal’ch"],
  ["FK Marinbrook BLR", "FC Azyartso"],
  ["FK Navorbrook BLR", "FC Antopal’"],
  ["FK Orvenbrook BLR", "FC Vishow"],
  ["FK Pelorbrook BLR", "FC Kholopenichi"],
  ["FK Quarinbrook BLR", "FC Nyakhachava"],
  ["FK Rivenbrook BLR", "FC Kamyanyuki"],
  ["FK Solenbrook BLR", "FC Hlusha"],
  ["FK Tavorbrook BLR", "FC Lyeskawka"],
  ["FK Uldenbrook BLR", "FC Sonechny"],
  ["FK Varenbrook BLR", "FC Asnyezhytsy"],
  ["FK Wexbrook BLR", "FC Peramoga"],
  ["FK Yarenbrook BLR", "FC Damachava"],
  ["FK Zorinbrook BLR", "FC Khatsyezhyna"],
  ["FK Aldermoor BLR", "FC Karanyowka"],
  ["FK Brinmoor BLR", "FC Indura"],
  ["FK Cavormoor BLR", "FC Mosar"],
  ["FK Dalenmoor BLR", "FC Kamyennyya Lavy"],
  ["FK Eldmoor BLR", "FC Hotsk"],
  ["FK Faronmoor BLR", "FC Hyeranyony"],
  ["FK Galenmoor BLR", "FC Druja"],
  ["FK Havenmoor BLR", "FC Dzisna"],
  ["FK Ivermoor BLR", "FC Bobr"],
  ["FK Aldermoor LTU", "FC Žagarė"],
  ["FK Brinmoor LTU", "FC Žemaičių Naumiestis"],
  ["FK Cavormoor LTU", "FC Daugai"],
  ["FK Dalenmoor LTU", "FC Mastaiciai"],
  ["FK Eldmoor LTU", "FC Obeliai"],
  ["FK Faronmoor LTU", "FC Karmėlava"],
  ["FK Galenmoor LTU", "FC Matuizos"],
  ["FK Havenmoor LTU", "FC Kulautuva"],
  ["FK Ivermoor LTU", "FC Ramygala"],
  ["FK Jorinmoor LTU", "FC Plateliai"],
  ["FK Kalenmoor LTU", "FC Senieji Trakai"],
  ["FK Liormoor LTU", "FC Senoji Varėna"],
  ["FK Marinmoor LTU", "FC Baltoji Vokė"],
  ["FK Navormoor LTU", "FC Leipalingis"],
  ["FK Orvenmoor LTU", "FC Jieznas"],
  ["FK Pelormoor LTU", "FC Papilė"],
  ["FK Quarinmoor LTU", "FC Aukstadvaris"],
  ["FK Rivenmoor LTU", "FC Pandėlys"],
  ["FK Solenmoor LTU", "FC Merkinė"],
  ["FK Tavormoor LTU", "FC Varniai"],
  ["FK Uldenmoor LTU", "FC Veisiejai"],
  ["FK Varenmoor LTU", "FC Butrimonys"],
  ["FK Wexmoor LTU", "FC Šėta"],
  ["FK Yarenmoor LTU", "FC Noreikiškės"],
  ["FK Zorinmoor LTU", "FC Baisogala"],
  ["FK Aldergrove LTU", "FC Virbalis"],
  ["FC Theth", "FC Dushnik"],
  ["FC Valbonë", "FC Duhanas"],
  ["FC Dhërmi", "FC Kopliku i Siperm"],
  ["FC Qeparo", "FC Samaticë"],
  ["FC Vuno", "FC Havaleas"],
  ["FC Lin", "FC Kurbnesh"],
  ["FC Voskopoje", "FC Moravë"],
  ["FC Dardhë", "FC Vukatanë"],
  ["FC Aldergrove ALB", "FC Qereshnik"],
  ["FC Bringrove ALB", "FC Çlirim"],
  ["FC Cavorgrove ALB", "FC Pobrat"],
  ["FC Dalengrove ALB", "FC Allambres"],
  ["FC Eldgrove ALB", "FC Krastë"],
  ["FC Farongrove ALB", "FC Starovë"],
  ["FC Galengrove ALB", "FC Aliaj"],
  ["FC Havengrove ALB", "FC Kodër-Vorë"],
  ["FC Ivergrove ALB", "FC Gegë"],
  ["FC Joringrove ALB", "FC Lapardha Dy"],
  ["FC Kalengrove ALB", "FC Magjatë"],
  ["FC Liorgrove ALB", "FC Rërëz"],
  ["FC Maringrove ALB", "FC Reps"],
  ["FC Navorgrove ALB", "FC Goraj"],
  ["FC Alderfell MLT", "FC Baħar iċ-Ċagħaq"],
  ["FC Brinfell MLT", "FC Qala"],
  ["FC Cavorfell MLT", "FC Għasri"],
  ["FC Dalenfell MLT", "FC Manikata"],
  ["FC Eldfell MLT", "FC Santa Katarina"],
  ["FC Faronfell MLT", "FC Marsalforn"],
  ["FC Galenfell MLT", "FC Dwejra"],
  ["FC Havenfell MLT", "FC Xlendi"],
  ["FC Iverfell MLT", "FC Gebla"],
  ["FC Jorinfell MLT", "FC Wileg"],
  ["FC Kalenfell MLT", "FC Ghonoq"],
  ["FC Liorfell MLT", "FC Debba"],
  ["FC Marinfell MLT", "FC Pawluzzu"],
  ["FC Navorfell MLT", "FC Rosa"],
  ["FC Orvenfell MLT", "FC Comino"],
  ["FC Pelorfell MLT", "FC Mġarr"],
  ["FC Quarinfell MLT", "FC Żonqor"],
  ["FC Rivenfell MLT", "FC Iż-Żebbiegħ"],
  ["FC Solenfell MLT", "FC Xrobb il-Għaġin"],
  ["FC Tavorfell MLT", "FC Wied l-Arkata"],
  ["FC Uldenfell MLT", "FC Wied Għammieq"],
  ["FC Varenfell MLT", "FC Wied Fulija"],
  ["FC Wexfell MLT", "FC Wardija Crossroads"],
  ["FC Yarenfell MLT", "FC Tas-Santi"],
  ["FC Zorinfell MLT", "FC Tas-Salvatur"],
  ["FC Alderbay MLT", "FC Ta’ San Niklaw"],
  ["FC Brinbay MLT", "FC Ta’ San Ġwakkin"],
  ["FC Cavorbay MLT", "FC Ta’ Qali"],
  ["FC Alderbay LUX", "FC Nospelt"],
  ["FC Brinbay LUX", "FC Müllendorf"],
  ["FC Cavorbay LUX", "FC Bettange-sur-Mess"],
  ["FC Dalenbay LUX", "FC Beringen"],
  ["FC Eldbay LUX", "FC Kleinbettingen"],
  ["FC Faronbay LUX", "FC Bofferdange"],
  ["FC Galenbay LUX", "FC Gilsdorf"],
  ["FC Havenbay LUX", "FC Pontpierre"],
  ["FC Iverbay LUX", "FC Bivange"],
  ["FC Jorinbay LUX", "FC Moutfort"],
  ["FC Kalenbay LUX", "FC Noertzange"],
  ["FC Liorbay LUX", "FC Warken"],
  ["FC Marinbay LUX", "FC Reckange"],
  ["FC Navorbay LUX", "FC Brouch"],
  ["FC Orvenbay LUX", "FC Bergem"],
  ["FC Pelorbay LUX", "FC Heisdorf"],
  ["FC Quarinbay LUX", "FC Hagen"],
  ["FC Rivenbay LUX", "FC Schouweiler"],
  ["FC Solenbay LUX", "FC Oetrange"],
  ["FC Tavorbay LUX", "FC Eschdorf"],
  ["FC Uldenbay LUX", "FC Crauthem"],
  ["FC Varenbay LUX", "FC Greiveldange"],
  ["FC Wexbay LUX", "FC Mensdorf"],
  ["FC Yarenbay LUX", "FC Ehnen"],
  ["FC Zorinbay LUX", "FC Peppange"],
  ["FC Alderridge LUX", "FC Rameldange"],
  ["FC Brinridge LUX", "FC Aspelt"],
  ["FC Cavorridge LUX", "FC Canach"],
  ["FC Dalenridge LUX", "FC Hellange"],
  ["FC Eldridge LUX", "FC Berchem"],
  ["FC Faronridge LUX", "FC Schrassig"],
  ["FC Galenridge LUX", "FC Olm"],
  ["FK Alderridge MNE", "FC Prčanj"],
  ["FK Brinridge MNE", "FC Spuž"],
  ["FK Cavorridge MNE", "FC Goričani"],
  ["FK Dalenridge MNE", "FC Lipci"],
  ["FK Eldridge MNE", "FC Mataguži"],
  ["FK Faronridge MNE", "FC Petrovac na Moru"],
  ["FK Galenridge MNE", "FC Stari Bar"],
  ["FK Havenridge MNE", "FC Prnjavor"],
  ["FK Iverridge MNE", "FC Vranj"],
  ["FK Jorinridge MNE", "FC Bečići"],
  ["FK Kalenridge MNE", "FC Mojanovići"],
  ["FK Liorridge MNE", "FC Mrčevac"],
  ["FK Marinridge MNE", "FC Pešca"],
  ["FK Navorridge MNE", "FC Sutomore"],
  ["FK Orvenridge MNE", "FC Bijelo Polje"],
  ["FK Pelorridge MNE", "FC Donja Lastva"],
  ["FK Quarinridge MNE", "FC Muo"],
  ["FK Rivenridge MNE", "FC Baošići"],
  ["FK Solenridge MNE", "FC Botun"],
  ["FK Tavorridge MNE", "FC Perast"],
  ["Beddgelert FC", "FC Tregarth"],
  ["Betws-y-Coed FC", "FC Borth"],
  ["Portmeirion FC", "FC Talgarth"],
  ["Llanberis FC", "FC Gronant"],
  ["Llangrannog FC", "FC Fochriw"],
  ["Aberdaron FC", "FC Letterston"],
  ["Solva FC", "FC Treuddyn"],
  ["Rhayader FC", "FC Blaengwynfi"],
  ["Alderhaven WAL FC", "FC Deiniolen"],
  ["Brinhaven WAL FC", "FC Guilsfield"],
  ["Cavorhaven WAL FC", "FC Tregaron"],
  ["Dalenhaven WAL FC", "FC Caerwent"],
  ["Eldhaven WAL FC", "FC Cemaes Bay"],
  ["Faronhaven WAL FC", "FC Raglan"],
  ["Galenhaven WAL FC", "FC Four Crosses"],
  ["Havenhaven WAL FC", "FC Wenvoe"],
  ["Iverhaven WAL FC", "FC Govilon"],
  ["Jorinhaven WAL FC", "FC Pontyates"],
  ["Kalenhaven WAL FC", "FC Llanerchymedd"],
  ["Liorhaven WAL FC", "FC Grovesend"],
  ["Marinhaven WAL FC", "FC Beaumaris"],
  ["Navorhaven WAL FC", "FC Llandysul"],
  ["Orvenhaven WAL FC", "FC Bedlinog"],
  ["Pelorhaven WAL FC", "FC Pencader"],
  ["Quarinhaven WAL FC", "FC Pont Rhyd-y-cyff"],
  ["Rivenhaven WAL FC", "FC Marchwiel"],
  ["Solenhaven WAL FC", "FC Talysarn"],
  ["Tavorhaven WAL FC", "FC Llanilar"],
  ["FC Alderholm EST", "FC Püünsi"],
  ["FC Brinholm EST", "FC Võhma"],
  ["FC Cavorholm EST", "FC Viiratsi"],
  ["FC Dalenholm EST", "FC Pärnu-Jaagupi"],
  ["FC Eldholm EST", "FC Koeru"],
  ["FC Faronholm EST", "FC Audru"],
  ["FC Galenholm EST", "FC Soinaste"],
  ["FC Havenholm EST", "FC Aseri"],
  ["FC Iverholm EST", "FC Vana-Antsla"],
  ["FC Jorinholm EST", "FC Uuemõisa"],
  ["FC Kalenholm EST", "FC Rae"],
  ["FC Liorholm EST", "FC Viimsi"],
  ["FC Marinholm EST", "FC Turba"],
  ["FC Navorholm EST", "FC Kohtla-Nõmme"],
  ["FC Orvenholm EST", "FC Puhja"],
  ["FC Pelorholm EST", "FC Orissaare"],
  ["FC Quarinholm EST", "FC Sauga"],
  ["FC Rivenholm EST", "FC Riisipere"],
  ["FC Solenholm EST", "FC Ülenurme"],
  ["FC Tavorholm EST", "FC Karksi-Nuia"],
  ["Bushmills FC", "FC Bushmills"],
  ["Cushendun FC", "FC Glenariff"],
  ["Cushendall FC", "FC Kircubbin"],
  ["Glenarm FC", "FC Ballinamallard"],
  ["Portballintrae FC", "FC Moy"],
  ["Broughshane FC", "FC Portglenone"],
  ["Hillsborough FC", "FC Garvagh"],
  ["Greyabbey FC", "FC Fintona"],
  ["Aldershore NIR FC", "FC Cushendall"],
  ["Brinshore NIR FC", "FC Crossmaglen"],
  ["Cavorshore NIR FC", "FC Moneymore"],
  ["Dalenshore NIR FC", "FC Carnlough"],
  ["Eldshore NIR FC", "FC Magheralin"],
  ["Faronshore NIR FC", "FC Annahilt"],
  ["Galenshore NIR FC", "FC Doagh"],
  ["Havenshore NIR FC", "FC Newtownstewart"],
  ["Ivershore NIR FC", "FC Castlerock"],
  ["Jorinshore NIR FC", "FC Fivemiletown"],
  ["Kalenshore NIR FC", "FC Dunloy"],
  ["Liorshore NIR FC", "FC Dundrum"],
  ["Marinshore NIR FC", "FC Glenavy"],
  ["Navorshore NIR FC", "FC Bellaghy"],
  ["Orvenshore NIR FC", "FC Aughnacloy"],
  ["Pelorshore NIR FC", "FC Greyabbey"],
  ["FC Catalan Bay", "AFC Catalan Bay"],
  ["FC Alderpark GIB", "FC Waterport"],
  ["FC Brinpark GIB", "AFC Rosia"],
  ["FC Cavorpark GIB", "FC Laguna Estate"],
  ["FC Dalenpark GIB", "FC Sandpits"],
  ["FC Eldpark GIB", "FC Upper Town"],
  ["FC Faronpark GIB", "FC Town Area"],
  ["FC Galenpark GIB", "FC South District"],
  ["FC Havenpark GIB", "FC Reclamation Areas"],
  ["FC Iverpark GIB", "FC Gibraltar"],
  ["FC Ordino", "FC Vila"],
  ["FC Pal", "AFC Arinsal"],
  ["FC Arinsal", "FC Les Bons"],
  ["FC Llorts", "FC Aixirivall"],
  ["FC El Serrat", "AFC Anyós"],
  ["FC Anyós", "AFC El Tarter"],
  ["FC Sispony", "FC La Cortinada"],
  ["FC Xixerella", "AFC Sispony"],
  ["FC Nagol", "AFC Soldeu"],
  ["FC Aixovall", "FC l'Aldosa"],
  ["FC Aubinyà", "FC Erts"],
  ["FC Juberri", "FC Puiol del Piu"],
  ["FC Fontaneda", "FC Incles"],
  ["FC Bixessarri", "AFC Ransol"],
  ["FC Ransol", "FC Sornàs"],
  ["FC Soldeu", "AFC Llorts"],
  ["FC El Tarter", "AFC El Serrat"],
  ["FC Canillo", "AFC Pal"],
  ["AC Acquaviva", "FC Murata"],
  ["AC Borgo Maggiore", "FC Falciano"],
  ["AC Chiesanuova", "FC Fiorina"],
  ["AC Domagnano", "FC Cailungo"],
  ["AC Faetano", "FC Ventoso"],
  ["AC Fiorentino", "FC Torraccia"],
  ["AC Montegiardino", "FC Gualdicciolo"],
  ["AC Serravalle", "FC Santa Mustiola"],
  ["AC Dogana", "FC Cerbaiola"],
  ["AC Falciano", "FC Casole"],
  ["AC Cailungo", "FC Cà Rigo"],
  ["AC Murata", "FC Piandivello"],
  ["AC Fiorina", "FC Lesignano"],
  ["AC Torraccia", "FC Monte Giardino"],
  ["AC Gualdicciolo", "FC Poggio di Chiesanuova"],
  ["AC Galazzano", "FC Faetano"],
  ["FK Suzdal", "FC Yushkozero"],
  ["FK Kizhi", "FC Teribërka"],
  ["FK Vyatskoye", "FC Zyuzel’skiy"],
  ["FK Teriberka", "FC Urik"],
  ["FK Kimzha", "FC Perfilovo"],
  ["FK Kinerma", "FC Mugun"],
  ["FK Izborsk", "FC Lyalichi"],
  ["FK Bolshiye Koty", "FC Algatuy"],
  ["FK Alderford RUS", "FC Londoko"],
  ["FK Brinford RUS", "FC Petrovskiy"],
  ["FK Cavorford RUS", "FC Novyy Ropsk"],
  ["FK Dalenford RUS", "FC Izumrud"],
  ["FK Eldford RUS", "FC Petro-Slavyanka"],
  ["FK Faronford RUS", "FC Mikulino"],
  ["FK Galenford RUS", "FC Vilovatovo"],
  ["FK Havenford RUS", "FC Snezhnogorsk"],
  ["FK Iverford RUS", "FC Shtykovo"],
  ["FK Jorinford RUS", "FC Popova"],
  ["FK Kalenford RUS", "FC Zamishevo"],
  ["FK Liorford RUS", "FC Mnogoudobnoye"],
  ["FK Marinford RUS", "FC Leonidovo"],
  ["FK Navorford RUS", "FC Parma"],
  ["FK Orvenford RUS", "FC Sitniki"],
  ["FK Pelorford RUS", "FC Novy"],
  ["FK Quarinford RUS", "FC Tungor"],
  ["FK Rivenford RUS", "FC Mordino"],
  ["FK Solenford RUS", "FC Zhankhoteko"],
  ["FK Tavorford RUS", "FC Iogach"],
  ["FK Uldenford RUS", "FC Umanskiy"],
  ["FK Varenford RUS", "FC Privolzhskoye"],
  ["FK Wexford RUS", "FC Selishche"],
  ["FK Yarenford RUS", "FC Bol’shoye Gryzlovo"],
  ["FK Zorinford RUS", "FC Filimonki"],
  ["FK Alderfield RUS", "FC Sylva"],
  ["Amarantina FC", "FC Engenho Velho"],
  ["Antônio Pereira FC", "FC Miguel Leão"],
  ["Cachoeira do Campo FC", "FC Nova Aliança do Ivaí"],
  ["Engenheiro Correia FC", "FC São Sebastião do Rio Preto"],
  ["Glaura FC", "FC Jardim Olinda"],
  ["Lavras Novas FC", "FC Carlos Gomes"],
  ["Miguel Burnier FC", "FC Tupanci do Sul"],
  ["Rodrigo Silva FC", "FC Uru"],
  ["Santa Rita de Ouro Preto FC", "FC Oliveira de Fátima"],
  ["Santo Antônio do Leite FC", "FC Lagoa Santa"],
  ["São Bartolomeu FC", "FC Grupiara"],
  ["Santo Antônio do Salto FC", "FC Baixa do QuinQuim"],
  ["Três Barras da Estrada Real FC", "FC Lagoa do Sal"],
  ["Milho Verde FC", "FC Cachoeira de Goiás"],
  ["São Gonçalo do Rio das Pedras FC", "FC Guabiju"],
  ["Vila Deputado Augusto Clementino FC", "FC União da Serra"],
  ["Pedro Lessa FC", "FC André da Rocha"],
  ["Capivari FC", "FC Paiva"],
  ["Bandeirantes FC", "FC Flora Rica"],
  ["Cachoeira do Brumado FC", "FC Montauri"],
  ["Camargos FC", "FC Vila Punaú"],
  ["Cláudio Manoel FC", "FC Zabelê"],
  ["Furquim FC", "FC Santa Tereza"],
  ["Monsenhor Horta FC", "FC Pinheiro"],
  ["Trancoso FC", "FC Cedro do Abaeté"],
  ["Caraíva FC", "FC Porto Vera Cruz"],
  ["Penedo FC", "FC Consolação"],
  ["Visconde de Mauá FC", "FC Chapada de Areia"],
  ["São Jorge FC", "FC Ponte Preta"],
  ["Capão FC", "FC Araguainha"],
  ["Lençóis FC", "FC Sucupira"],
  ["Itaúnas FC", "FC Passabém"],
  ["Alderfield BRA FC", "FC Dirce Reis"],
  ["Brinfield BRA FC", "FC Ipueiras"],
  ["Cavorfield BRA FC", "FC Santa Salete"],
  ["Dalenfield BRA FC", "FC Santiago do Sul"],
  ["Eldfield BRA FC", "FC Fernão"],
  ["Faronfield BRA FC", "FC Canudos do Vale"],
  ["Galenfield BRA FC", "FC Floriano Peixoto"],
  ["Havenfield BRA FC", "FC Barra Bonita"],
  ["CA Villa Traful", "FC Pronunciamiento"],
  ["CA Altamira", "FC Embajador Martini"],
  ["CA Bahía San Blas", "FC Puerto Leoni"],
  ["CA Los Pocitos", "FC San Gustavo"],
  ["CA Beruti", "FC Carmensa"],
  ["CA Copetonas", "FC Las Ovejas"],
  ["CA Barker", "FC Costasacate"],
  ["CA Carlos Keen", "FC Ingeniero Giagnoni"],
  ["CA Crotto", "FC Quirós"],
  ["CA Azcuénaga", "FC El Nihuil"],
  ["CA Dufaur", "FC Tabossi"],
  ["CA Gouin", "FC Coronel Baigorria"],
  ["CA Purmamarca", "FC Villa Escolar"],
  ["CA San Francisco de Alfarcito", "FC Las Mojarras"],
  ["CA Camarones", "FC Dalmacio Vélez"],
  ["CA Moisés Ville", "FC Santa Anita"],
  ["CA La Carolina", "FC Las Flores"],
  ["CA Isla Martín García", "FC Siján"],
  ["CA La Angelita", "FC San Antonio de Litín"],
  ["CA Concepción del Yaguareté Corá", "FC Barrio Sadop"],
  ["CA Villa Tulumba", "FC Tres Capones"],
  ["CA Mar de las Pampas", "FC Coronel Mollinedo"],
  ["CA Puerto Pirámides", "FC Puerto Delicia"],
  ["CA Zenón Pereyra", "FC Tres de Mayo"],
  ["CA Villa General Belgrano", "FC Los Blancos"],
  ["CA La Cumbrecita", "FC Los Conquistadores"],
  ["CA Cachi", "FC Río Pico"],
  ["CA Iruya", "FC Fortín Olavarría"],
  ["CA Tilcara", "FC La Maruja"],
  ["CA Humahuaca", "FC El Arañado"],
  ["CA Tafí del Valle", "FC Arata"],
  ["CA San Javier", "FC Loreto"],
  ["CA Alderbridge ARG", "FC Uriburu"],
  ["CA Brinbridge ARG", "FC Ceibas"],
  ["CA Cavorbridge ARG", "FC Nuestra Señora de Talavera"],
  ["CA Dalenbridge ARG", "FC Misión Chaqueña"],
  ["CA Eldbridge ARG", "FC Gato Colorado"],
  ["CA Faronbridge ARG", "FC Lomas de Vallejos"],
  ["CA Galenbridge ARG", "FC Villa Las Pirquitas"],
  ["CA Havenbridge ARG", "FC Banderaló"],
  ["CA Iverbridge ARG", "FC Piquillín"],
  ["CA Jorinbridge ARG", "FC General Alvear"],
  ["CA Kalenbridge ARG", "FC Herlitzka"],
  ["CA Liorbridge ARG", "FC Alijilán"],
  ["CA Marinbridge ARG", "FC Colonia Libertad"],
  ["CA Navorbridge ARG", "FC Puerta de Corral Quemado"],
  ["CA Orvenbridge ARG", "FC Chorotis"],
  ["CA Pelorbridge ARG", "FC Cerro Corá"],
  ["CA Quarinbridge ARG", "FC Lapachito"],
  ["CA Rivenbridge ARG", "FC Garruchos"],
  ["CA Solenbridge ARG", "FC Cavanagh"],
  ["CA Tavorbridge ARG", "FC Nazareno"],
  ["CA Uldenbridge ARG", "FC Barrio Costa Oeste"],
  ["CA Varenbridge ARG", "FC La Cesira"],
  ["CA Wexbridge ARG", "FC Mechita"],
  ["CA Yarenbridge ARG", "FC Italó"],
  ["CA Zorinbridge ARG", "FC La Tordilla"],
  ["CA Aldermarch ARG", "FC Conscripto Bernardi"],
  ["CA Brinmarch ARG", "FC Mártires"],
  ["CA Cavormarch ARG", "FC Villa Reducción"],
  ["CA Dalenmarch ARG", "FC Villa San Justo"],
  ["CA Eldmarch ARG", "FC Aldea San Antonio"],
  ["CA Faronmarch ARG", "FC Santa María"],
  ["CA Galenmarch ARG", "FC Alta Italia"],
  ["CA Havenmarch ARG", "FC Mutquin"],
  ["CA Ivermarch ARG", "FC Iglesia"],
  ["CA Cabo Polonio", "FC Juanicó"],
  ["CA Punta del Diablo", "FC Cardal"],
  ["CA Aguas Dulces", "FC Rafael Perazza"],
  ["CA Valizas", "FC Puimayen"],
  ["CA Garzón", "FC Alejandro Gallinal"],
  ["CA Villa Serrana", "FC Villa Sara"],
  ["CA Santa Ana", "FC General Enrique Martínez"],
  ["CA Las Cañas", "FC Porvenir"],
  ["CA Aldermarch URU", "FC Pueblo Sequeira"],
  ["CA Brinmarch URU", "FC San Antonio"],
  ["CA Cavormarch URU", "FC Pueblo Centenario"],
  ["CA Dalenmarch URU", "FC Santiago Vázquez"],
  ["CA Eldmarch URU", "FC Villa Soriano"],
  ["CA Faronmarch URU", "FC Tupambaé"],
  ["CA Galenmarch URU", "FC Puntas de Valdéz"],
  ["CA Havenmarch URU", "FC La Floresta"],
  ["CA Ivermarch URU", "FC Santa Bernardina"],
  ["CA Jorinmarch URU", "FC Piedras Coloradas"],
  ["CA Kalenmarch URU", "FC Costa Azul"],
  ["CA Liormarch URU", "FC Aceguá"],
  ["CA Marinmarch URU", "FC Blanquillo"],
  ["CA Navormarch URU", "FC Santa Catalina"],
  ["CA Orvenmarch URU", "FC Estación Porvenir"],
  ["CA Pelormarch URU", "FC Aguas Corrientes"],
  ["CA Quarinmarch URU", "FC Tambores"],
  ["CA Rivenmarch URU", "FC Curtina"],
  ["CA Solenmarch URU", "FC La Paloma"],
  ["CA Tavormarch URU", "FC Cuareim"],
  ["CA Uldenmarch URU", "FC Velázquez"],
  ["CA Varenmarch URU", "FC Miguelete"],
  ["FC Barichara", "FC Los Santos"],
  ["FC Jardín", "FC Nunchía"],
  ["FC Guatapé", "FC Santa Cruz del Islote"],
  ["FC Salento", "FC Santa Rosalia"],
  ["FC Filandia", "FC La Capilla"],
  ["FC Monguí", "FC Frías"],
  ["FC Cucunubá", "FC Puerto Bogotá"],
  ["FC Mompox", "FC Tres Esquinas"],
  ["FC Alderview COL", "FC Albania"],
  ["FC Brinview COL", "FC Granada"],
  ["FC Cavorview COL", "FC Campo Alegre"],
  ["FC Dalenview COL", "FC Combita"],
  ["FC Eldview COL", "FC Tibacuy"],
  ["FC Faronview COL", "FC El Dorado"],
  ["FC Galenview COL", "FC San Fernando"],
  ["FC Havenview COL", "FC San Felipe"],
  ["FC Iverview COL", "FC La Pedrera"],
  ["FC Jorinview COL", "FC Santa Helena"],
  ["FC Kalenview COL", "FC Arboleda"],
  ["FC Liorview COL", "FC El Peñón"],
  ["FC Marinview COL", "FC Capurganá"],
  ["FC Navorview COL", "FC Ubalá"],
  ["FC Orvenview COL", "FC San Cayetano"],
  ["FC Pelorview COL", "FC Laureles"],
  ["FC Quarinview COL", "FC Barrio San Luis"],
  ["FC Rivenview COL", "FC La Chorrera"],
  ["FC Solenview COL", "FC Pacoa"],
  ["FC Tavorview COL", "FC Puerto Nariño"],
  ["FC Uldenview COL", "FC Buenos Aires"],
  ["FC Varenview COL", "FC El Carmen"],
  ["FC Wexview COL", "FC Cubarral"],
  ["FC Yarenview COL", "FC Juradó"],
  ["FC Zorinview COL", "FC Heliconia"],
  ["FC Aldercrest COL", "FC The Mountain"],
  ["FC Brincrest COL", "FC La Cumbre"],
  ["FC Cavorcrest COL", "FC Santacruz"],
  ["FC Pomaire", "FC Sierra Gorda"],
  ["FC Putre", "FC Lago Verde"],
  ["FC Toconao", "FC La Tirana"],
  ["FC Socaire", "FC Palena"],
  ["FC Camarones", "FC Paredones"],
  ["FC Chiu Chiu", "FC General Lagos"],
  ["FC Chapiquiña", "FC María Pinto"],
  ["FC Caspana", "FC Lago Ranco"],
  ["FC Aldercrest CHI", "AFC Camarones"],
  ["FC Brincrest CHI", "FC Chanavayita"],
  ["FC Cavorcrest CHI", "FC Baquedano"],
  ["FC Dalencrest CHI", "FC Matilla"],
  ["FC Eldcrest CHI", "FC Quilleco"],
  ["FC Faroncrest CHI", "FC Pirque"],
  ["FC Galencrest CHI", "FC Palmilla"],
  ["FC Havencrest CHI", "FC Marchihue"],
  ["FC Ivercrest CHI", "FC Futaleufú"],
  ["FC Jorincrest CHI", "FC Tirúa"],
  ["FC Kalencrest CHI", "FC Lolol"],
  ["FC Liorcrest CHI", "FC Coya"],
  ["FC Marincrest CHI", "FC Petorca"],
  ["FC Navorcrest CHI", "FC Olivar"],
  ["FC Orvencrest CHI", "FC San Nicolás"],
  ["FC Pelorcrest CHI", "FC Melipeuco"],
  ["FC Quarincrest CHI", "FC Cochrane"],
  ["FC Rivencrest CHI", "FC San Ignacio"],
  ["FC Solencrest CHI", "FC Yerbas Buenas"],
  ["FC Tavorcrest CHI", "FC Chaitén"],
  ["FC Uldencrest CHI", "FC Perquenco"],
  ["FC Varencrest CHI", "FC Lonquimay"],
  ["FC Wexcrest CHI", "FC Río Negro"],
  ["FC Yarencrest CHI", "FC Quilaco"],
  ["Real de Catorce CF", "FC Cuauhtémoc"],
  ["Suytunchén CF", "FC Colonia Juárez"],
  ["Yaxché Casares CF", "FC Potrerillo"],
  ["Cheumán CF", "FC Venustiano Carranza"],
  ["Chalmuch CF", "FC La Libertad"],
  ["Dzibilchaltún CF", "FC Ranchito de Castro"],
  ["Dzidzilché CF", "FC Guaymitas"],
  ["Dzoyaxché CF", "FC El Jagüey"],
  ["Hunxectamán CF", "FC Lagunillas"],
  ["Kikteil CF", "FC General Francisco Villa"],
  ["Noc Ac CF", "FC Laguna Seca"],
  ["Petac CF", "FC Cucuchucho"],
  ["Sac-Nicté CF", "FC Cotorina"],
  ["San Antonio Hool CF", "FC Nuevo Vallarta"],
  ["San Ignacio Tesip CF", "FC La Soledad"],
  ["Santa María Chi CF", "FC La Calera (Nacimientos)"],
  ["Aldervale MEX CF", "FC San Cristóbal"],
  ["Brinvale MEX CF", "FC Itzamatitlán"],
  ["Cavorvale MEX CF", "FC San Pablo Atotonilco"],
  ["Dalenvale MEX CF", "FC Ignacio Zaragoza"],
  ["Eldvale MEX CF", "FC Joljá"],
  ["Faronvale MEX CF", "FC La Sardina"],
  ["Galenvale MEX CF", "FC Las Lomas"],
  ["Havenvale MEX CF", "FC Los Bahuises"],
  ["Ivervale MEX CF", "FC Jolochero 2da. Sección"],
  ["Jorinvale MEX CF", "FC San Vicente Coyotepec"],
  ["Kalenvale MEX CF", "FC Santo Domingo Chihuitán"],
  ["Liorvale MEX CF", "FC Sabaneta"],
  ["Marinvale MEX CF", "FC Zumpango"],
  ["Navorvale MEX CF", "FC La Reforma"],
  ["Orvenvale MEX CF", "FC Hacienda de la Bolsa"],
  ["Pelorvale MEX CF", "FC Álvaro Obregón (Santa Cruz)"],
  ["Quarinvale MEX CF", "FC Benito Juárez"],
  ["Rivenvale MEX CF", "FC El Tulín"],
  ["Peacham SC", "FC Waldo"],
  ["Burke Hollow SC", "FC Sarcoxie"],
  ["East Hardwick SC", "FC Buffalo"],
  ["East Lyndon SC", "FC Maharishi Vedic City"],
  ["East Ryegate SC", "FC Brownfield"],
  ["East St. Johnsbury SC", "FC Easton"],
  ["Lower Waterford SC", "FC Belmont"],
  ["Lyndon Corner SC", "FC Hagaman"],
  ["Mackville SC", "FC Harbor Isle"],
  ["McIndoe Falls SC", "FC ‘Ōma‘o"],
  ["Passumpsic SC", "FC Po‘ipū"],
  ["Ryegate Corner SC", "FC Kodiak Station"],
  ["South Kirby SC", "FC Long Creek"],
  ["South Ryegate SC", "FC Paradis"],
  ["St. Johnsbury Center SC", "FC Taylorsville"],
  ["Upper Waterford SC", "FC Wetherington"],
  ["Stowe SC", "FC Oceana"],
  ["Woodstock SC", "FC Kurtistown"],
  ["Grafton SC", "FC Sunnyside"],
  ["Manchester Center SC", "FC Rock Hall"],
  ["Waitsfield SC", "FC Vardaman"],
  ["Warren SC", "FC Boaz"],
  ["Dorset SC", "FC Hudson Lake"],
  ["Weston SC", "FC Broadalbin"],
  ["Chester SC", "FC Bunkerville"],
  ["Newfane SC", "FC Killian"],
  ["Aldermere USA SC", "FC Cedar Point"],
  ["Brinmere USA SC", "FC Roland"],
  ["Cavormere USA SC", "FC Inverness"],
  ["Dalenmere USA SC", "FC Kittredge"],
  ["Eldmere USA SC", "FC Geary"],
  ["Faronmere USA SC", "FC Breckenridge"],
  ["Galenmere USA SC", "FC Hebron"],
  ["Havenmere USA SC", "FC Vinco"],
  ["Ivermere USA SC", "FC Enosburg Falls"],
  ["Jorinmere USA SC", "FC Sea Ranch"],
  ["Kalenmere USA SC", "FC Shandon"],
  ["Liormere USA SC", "FC Keeler Farm"],
  ["Marinmere USA SC", "FC Duenweg"],
  ["Navormere USA SC", "FC Leesburg"],
  ["Orvenmere USA SC", "FC Palm Valley"],
  ["Pelormere USA SC", "FC Wallis"],
  ["Quarinmere USA SC", "FC Farmingdale"],
  ["Rivenmere USA SC", "FC Conashaugh Lakes"],
  ["Solenmere USA SC", "FC West Leechburg"],
  ["Tavormere USA SC", "FC Lower Lake"],
  ["Uldenmere USA SC", "FC Mountain View"],
  ["Varenmere USA SC", "FC Woodbury Center"],
  ["Wexmere USA SC", "FC Black Point-Green Point"],
  ["Yarenmere USA SC", "FC Enigma"],
  ["Zorinmere USA SC", "FC Calverton Park"],
  ["Alderbrook USA SC", "FC Reno"],
  ["Brinbrook USA SC", "FC Okarche"],
  ["Cavorbrook USA SC", "FC Aurora"],
  ["Peggy’s Cove FC", "FC Port Hood"],
  ["Lunenburg FC", "FC Saint-Siméon"],
  ["Baddeck FC", "FC Alberton"],
  ["Mabou FC", "FC Wilkie"],
  ["Chéticamp FC", "FC Lamèque"],
  ["Victoria-by-the-Sea FC", "FC Youbou"],
  ["Tadoussac FC", "FC Wendover"],
  ["Elora FC", "FC Saint-Alexandre"],
  ["Aldermoor CRC FC", "FC Ángeles"],
  ["Brinmoor CRC FC", "FC Paquera"],
  ["Cavormoor CRC FC", "FC Bijagua"],
  ["Dalenmoor CRC FC", "FC Esquipulas"],
  ["Eldmoor CRC FC", "FC Sámara"],
  ["Faronmoor CRC FC", "FC Palmichal"],
  ["Galenmoor CRC FC", "FC Pacayas"],
  ["Havenmoor CRC FC", "FC Capellades"],
  ["Ivermoor CRC FC", "FC Jiménez"],
  ["Jorinmoor CRC FC", "FC Pejivalle"],
  ["Kalenmoor CRC FC", "FC Nandayure"],
  ["Liormoor CRC FC", "FC Florencia"],
  ["Marinmoor CRC FC", "FC Macacona"],
  ["Navormoor CRC FC", "FC La Fortuna"],
  ["Orvenmoor CRC FC", "FC Sixaola"],
  ["Pelormoor CRC FC", "FC Hojancha"],
  ["Quarinmoor CRC FC", "FC Laguna"],
  ["Rivenmoor CRC FC", "FC Cahuita"],
  ["Solenmoor CRC FC", "FC Pital"],
  ["Tavormoor CRC FC", "FC Santiago"],
  ["Uldenmoor CRC FC", "FC Roxana"],
  ["Varenmoor CRC FC", "FC La Suiza"],
  ["Wexmoor CRC FC", "FC Tucurrique"],
  ["Yarenmoor CRC FC", "FC Belén"],
  ["Zorinmoor CRC FC", "FC Salitral"],
  ["Aldergrove CRC FC", "FC Poco Sol"],
  ["Bringrove CRC FC", "FC Uvita"],
  ["Cavorgrove CRC FC", "AFC San Ignacio"],
  ["Aldergrove HON FC", "FC Zopilotepe"],
  ["Bringrove HON FC", "FC Guarizama"],
  ["Cavorgrove HON FC", "FC Cofradía"],
  ["Dalengrove HON FC", "FC San Diego"],
  ["Eldgrove HON FC", "FC San Lucas"],
  ["Farongrove HON FC", "FC Las Vegas"],
  ["Galengrove HON FC", "AFC San Nicolás"],
  ["Havengrove HON FC", "FC La Trinidad"],
  ["Ivergrove HON FC", "FC El Juncal"],
  ["Joringrove HON FC", "FC El Cubolero"],
  ["Kalengrove HON FC", "FC La Virtud"],
  ["Liorgrove HON FC", "FC La Playona"],
  ["Maringrove HON FC", "FC Travesía"],
  ["Navorgrove HON FC", "FC Humuya"],
  ["Orvengrove HON FC", "FC Camalote"],
  ["Pelorgrove HON FC", "FC Los Planes"],
  ["Quaringrove HON FC", "FC El Olivar"],
  ["Rivengrove HON FC", "FC Bejuco"],
  ["Solengrove HON FC", "FC El Puente"],
  ["Tavorgrove HON FC", "FC Concordia"],
  ["Uldengrove HON FC", "FC Taujica"],
  ["Varengrove HON FC", "FC Francia"],
  ["Wexgrove HON FC", "FC Oropéndolas"],
  ["Yarengrove HON FC", "FC Potrerillos"],
  ["Zoringrove HON FC", "FC Mangulile"],
  ["Alderfell HON FC", "FC El Porvenir"],
  ["Brinfell HON FC", "FC Ojos de Agua"],
  ["Cavorfell HON FC", "FC Auka"],
  ["Dalenfell HON FC", "FC San Matías"],
  ["Eldfell HON FC", "FC Nombre de Jesús"],
  ["AS Imlil", "FC Aghmat"],
  ["AS Abadou", "FC M'Nabha"],
  ["AS Aghbar", "FC Ounagha"],
  ["AS Aït Aadel", "FC Tmourghout"],
  ["AS Aït Faska", "FC N'zalat"],
  ["AS Aït Hkim Aït Yzid", "FC Tafetachte"],
  ["AS Aït Sidi Daoud", "FC Had Hrara"],
  ["AS Amghras", "FC Oued el Himer"],
  ["AS Anougal", "FC Jebel Tiskaouine"],
  ["AS Asni", "FC Karia"],
  ["AS Azgour", "FC Naima"],
  ["AS Dar Jamaa", "FC Tnine Sidi Lyamani"],
  ["AS Ghmate", "FC Messeïed"],
  ["AS Ighil", "FC Tah"],
  ["AS Iguerferouane", "FC Akhfennir"],
  ["AS Ijoukak", "FC Mokrisset"],
  ["AS Alderfell MAR", "FC Tizi Ouzli"],
  ["AS Brinfell MAR", "FC Taïneste"],
  ["AS Cavorfell MAR", "FC Had Abdallah Rhiat"],
  ["AS Dalenfell MAR", "FC Tighza"],
  ["AS Eldfell MAR", "FC Oulad Amrane"],
  ["AS Faronfell MAR", "FC Tlet Ighoud"],
  ["AS Galenfell MAR", "FC Tamassint"],
  ["AS Havenfell MAR", "FC Mahroun"],
  ["AS Iverfell MAR", "FC Sebt El Maarif"],
  ["AS Jorinfell MAR", "FC Boubker"],
  ["AS Kalenfell MAR", "FC Ait Khallouf"],
  ["AS Liorfell MAR", "FC Tlet Sidi Bouguedra"],
  ["AS Marinfell MAR", "FC Aç-çahrij"],
  ["AS Navorfell MAR", "FC Imlili"],
  ["AS Orvenfell MAR", "FC Bni Hadifa"],
  ["AS Pelorfell MAR", "FC Oulad Saïd"],
  ["Tunis SC", "FC Taba"],
  ["Abhit SC", "FC Șaqqārah"],
  ["Abjij SC", "FC Abū Șīr"],
  ["Abu Dinqash SC", "FC Zāwyat Umm ar Rakham"],
  ["Abu Jandir SC", "FC Munshāt ‘Alī Āghā"],
  ["Abu Junshu SC", "FC Makadi Bay"],
  ["Abu Kisah SC", "FC Saint Catherine"],
  ["Abu Salih SC", "FC Qașr al Farāfirah"],
  ["Abu Sir Difinnu SC", "FC Nuwaybi‘a"],
  ["Al Ajamiyin SC", "FC Abu Simbel"],
  ["Al Alam SC", "FC Naẖal Diqla"],
  ["Al Amiriyah SC", "FC 1 ‘Ezbet Haṣ Sâlib"],
  ["Aslan SC", "FC Zurqān"],
  ["Al Aziziyah SC", "FC ‘Izbat Zūr Abū al Layl"],
  ["Fidimin SC", "FC Zinnārah"],
  ["Qasr Qarun SC", "FC Zunayn"],
  ["Alderbay EGY SC", "FC Zumrān an Nakhl"],
  ["Brinbay EGY SC", "FC Zahrah"],
  ["Cavorbay EGY SC", "FC ‘Izbat Zuhayr"],
  ["Dalenbay EGY SC", "FC Zufaytat Mashtūl"],
  ["Eldbay EGY SC", "FC Zubaydah"],
  ["Faronbay EGY SC", "FC Zarnīkh"],
  ["Galenbay EGY SC", "FC ‘Izbat Zayyān"],
  ["Havenbay EGY SC", "FC Zawyet Sa‘d Abû Shu‘eib"],
  ["Iverbay EGY SC", "FC Zāwiyat Umm Ḩusayn"],
  ["Jorinbay EGY SC", "FC Zāwiyat Sīdī Sanad"],
  ["Kalenbay EGY SC", "FC Zāwyat Sīdī Mūsá"],
  ["Liorbay EGY SC", "FC Sīdī Ghāzī"],
  ["Marinbay EGY SC", "FC Zāwīyat Sīdī Barānī"],
  ["Navorbay EGY SC", "FC Zāwiyat Shammās"],
  ["Orvenbay EGY SC", "FC Zāwiyat Șaqr"],
  ["Pelorbay EGY SC", "FC Zāwiyat Sālim"],
  ["Quarinbay EGY SC", "FC Zāwiyat Razīn"],
  ["Rivenbay EGY SC", "FC Zāwiyat Jarwān"],
  ["Solenbay EGY SC", "FC Zāwiyat Nu‘aym"],
  ["Tavorbay EGY SC", "FC Zāwiyat Nābit"],
  ["Nieu-Bethesda FC", "FC Santombe"],
  ["Hogsback FC", "FC Ocean Drive-In"],
  ["Rhodes FC", "FC Thusang"],
  ["Thornhill FC", "FC Philandersbron"],
  ["Leipoldtville FC", "FC Loss"],
  ["Elands Bay FC", "FC Gravelotte"],
  ["Graafwater FC", "FC Bulwer"],
  ["Coffee Bay FC", "FC Hlalanathi"],
  ["Chintsa FC", "FC Ngagane"],
  ["Qolora Mouth FC", "FC Saint Lucia"],
  ["Haga-Haga FC", "FC Steelpoort"],
  ["Rietbron FC", "FC Hugenote"],
  ["Klipplaat FC", "FC KwaGingindlovu"],
  ["Wupperthal FC", "FC Kragbron"],
  ["Salem FC", "FC Herolds Bay"],
  ["Krakeelrivier FC", "FC KaNdengeza"],
  ["FC Alderridge RSA", "FC Louis Trichardt Airforce Base"],
  ["FC Brinridge RSA", "FC Pearly Beach"],
  ["FC Cavorridge RSA", "FC Bosoord"],
  ["FC Dalenridge RSA", "FC Sabi-Sand Game Reserve"],
  ["FC Eldridge RSA", "FC Wemmershoek"],
  ["FC Faronridge RSA", "FC Louieville"],
  ["FC Galenridge RSA", "FC Yzerfontein"],
  ["FC Havenridge RSA", "FC Hogsback"],
  ["FC Iverridge RSA", "FC Felixton"],
  ["FC Jorinridge RSA", "FC Sizanane"],
  ["FC Kalenridge RSA", "FC Leeupoort"],
  ["FC Liorridge RSA", "FC Marloth Park"],
  ["FC Marinridge RSA", "FC Mamello"],
  ["FC Navorridge RSA", "FC Elandshoek"],
  ["FC Orvenridge RSA", "FC Rietbron"],
  ["FC Pelorridge RSA", "FC Rivoni"],
  ["FC Alderhaven NGA", "FC Koko"],
  ["FC Brinhaven NGA", "FC Nyan"],
  ["FC Cavorhaven NGA", "FC Alari-Isadan"],
  ["FC Dalenhaven NGA", "FC Tube"],
  ["FC Eldhaven NGA", "FC Atan"],
  ["FC Faronhaven NGA", "FC Ilogbo"],
  ["FC Galenhaven NGA", "FC Ichemidiara Commuity"],
  ["FC Havenhaven NGA", "FC Banki"],
  ["FC Iverhaven NGA", "FC Sraki"],
  ["FC Jorinhaven NGA", "FC Sadigo"],
  ["FC Kalenhaven NGA", "FC Moudi"],
  ["FC Liorhaven NGA", "FC Mardia"],
  ["FC Marinhaven NGA", "FC Bourha Ouango"],
  ["FC Navorhaven NGA", "FC Zwabo"],
  ["FC Orvenhaven NGA", "FC Zuzu"],
  ["FC Pelorhaven NGA", "FC Zuyel"],
  ["FC Quarinhaven NGA", "FC Zuwo"],
  ["FC Rivenhaven NGA", "FC Zuwel"],
  ["FC Solenhaven NGA", "FC Zuwai"],
  ["FC Tavorhaven NGA", "FC Zuwa"],
  ["FC Uldenhaven NGA", "FC Zuturu Mugu"],
  ["FC Varenhaven NGA", "FC Zutungi"],
  ["FC Wexhaven NGA", "FC Zuru Kuduk"],
  ["FC Yarenhaven NGA", "FC Zuru"],
  ["FC Zorinhaven NGA", "FC Zurmuku"],
  ["FC Alderholm NGA", "FC Zurgum"],
  ["FC Brinholm NGA", "FC Zurfi"],
  ["FC Cavorholm NGA", "FC New Zurak"],
  ["FC Dalenholm NGA", "FC Zura Birmari"],
  ["FC Eldholm NGA", "FC Zura"],
  ["FC Faronholm NGA", "FC Zuturu Bogo"],
  ["FC Galenholm NGA", "FC Zuntu"],
  ["FC Havenholm NGA", "FC Zunkudi"],
  ["FC Iverholm NGA", "FC Zungwe"],
  ["FC Jorinholm NGA", "FC Zungur"],
  ["FC Kalenholm NGA", "FC Zungunba"],
  ["FC Liorholm NGA", "FC Zungoro"],
  ["FC Marinholm NGA", "FC Zunfur"],
  ["FC Navorholm NGA", "FC Zuna"],
  ["FC Orvenholm NGA", "FC Zun"],
  ["AS Alderholm ALG", "FC Metarfa"],
  ["AS Brinholm ALG", "FC Timokten"],
  ["AS Cavorholm ALG", "FC Oulad Aïssa"],
  ["AS Dalenholm ALG", "FC Tsabit"],
  ["AS Eldholm ALG", "FC Tamest"],
  ["AS Faronholm ALG", "FC Talmine"],
  ["AS Galenholm ALG", "FC Charouine"],
  ["AS Havenholm ALG", "FC Ksar Kaddour"],
  ["AS Iverholm ALG", "FC Rouachdia"],
  ["AS Jorinholm ALG", "FC Deldoul"],
  ["AS Kalenholm ALG", "FC Bouda"],
  ["AS Liorholm ALG", "FC Ababsa"],
  ["AS Marinholm ALG", "FC Sraoulia"],
  ["AS Navorholm ALG", "FC Sidi Harrat Benaissa"],
  ["AS Orvenholm ALG", "FC Cheaïbia"],
  ["AS Pelorholm ALG", "FC Zaouia Benameur"],
  ["AS Quarinholm ALG", "FC Zaouia"],
  ["AS Rivenholm ALG", "FC Tarhit Ouled Hellal"],
  ["AS Solenholm ALG", "FC Fatis"],
  ["AS Tavorholm ALG", "FC Sali"],
  ["AS Uldenholm ALG", "FC Smala"],
  ["AS Varenholm ALG", "FC Akabli"],
  ["AS Wexholm ALG", "FC Tit"],
  ["AS Yarenholm ALG", "FC Tidmaine"],
  ["AS Zorinholm ALG", "FC In Zghmir"],
  ["AS Aldershore ALG", "FC Timiaouine"],
  ["AS Brinshore ALG", "FC Tamentit"],
  ["AS Cavorshore ALG", "FC Barbouche"],
  ["AS Dalenshore ALG", "FC Draa Klalouche"],
  ["AS Eldshore ALG", "FC I-n-Ezzane"],
  ["AS Faronshore ALG", "FC Anāy"],
  ["AS Galenshore ALG", "FC Zrîbet Ka’ba Rhzêl"],
  ["AS Havenshore ALG", "FC Zrîbet Ben Ouaar"],
  ["AS Ivershore ALG", "FC Zekara"],
  ["AS Jorinshore ALG", "FC Zraoui"],
  ["AS Kalenshore ALG", "FC Zraïa"],
  ["AS Liorshore ALG", "FC Zra el Mial"],
  ["AS Marinshore ALG", "FC Zraa el Hadjer"],
  ["AS Navorshore ALG", "FC Zoui"],
  ["AS Orvenshore ALG", "FC Zouggara"],
  ["AS Pelorshore ALG", "FC Zoudj el Beghal"],
  ["AS Quarinshore ALG", "FC Zoubiria"],
  ["AS Rivenshore ALG", "FC Zoubia"],
  ["AS Solenshore ALG", "FC Zouaoudja"],
  ["AS Tavorshore ALG", "FC Zouaoua"],
  ["AS Uldenshore ALG", "FC Zonka"],
  ["AS Varenshore ALG", "FC Douar Kaddour Ben Yahia"],
  ["AS Wexshore ALG", "FC Zitouna"],
  ["FC Shirakawa", "FC Nihonbashi-Kayabachō"],
  ["FC Shinshinotsu", "FC Imai"],
  ["FC Shimamaki", "AFC Shimukappu"],
  ["FC Makkari", "FC Zaisho"],
  ["FC Rusutsu", "FC Kasagi"],
  ["FC Kamoenai", "FC Umeda"],
  ["FC Akaigawa", "FC Kusano"],
  ["FC Shimukappu", "FC Ajiharacho"],
  ["FC Otoineppu", "FC Shirasawa"],
  ["FC Shosanbetsu", "FC Seki"],
  ["FC Sarufutsu", "AFC Shosanbetsu"],
  ["FC Nishiokoppe", "FC Shimonakatsukawa"],
  ["FC Nakasatsunai", "FC Koshima"],
  ["FC Sarabetsu", "FC Nagatoyomachi"],
  ["FC Tsurui", "FC Ashigakubo"],
  ["FC Yomogita", "FC Yamatohama"],
  ["FC Biei", "FC Horokanai"],
  ["FC Higashikawa", "FC Hōji"],
  ["FC Niseko", "FC Ubuyama"],
  ["FC Takayama", "FC Iheya"],
  ["FC Tsumago", "FC Tarama"],
  ["FC Magome", "FC Nagata"],
  ["FC Ogimachi", "FC Mitsushima"],
  ["FC Ouchi-juku", "FC Kanda-awajichō"],
  ["FC Aldershore JPN", "FC Kawai"],
  ["FC Brinshore JPN", "AFC Akaigawa"],
  ["FC Cavorshore JPN", "FC Funagatōge"],
  ["FC Dalenshore JPN", "FC Nishiawakura"],
  ["FC Eldshore JPN", "FC Takahara"],
  ["FC Faronshore JPN", "FC Miyashita"],
  ["FC Galenshore JPN", "FC Kitagawa"],
  ["FC Havenshore JPN", "FC Otomo"],
  ["FC Ivershore JPN", "FC Shikitsu"],
  ["FC Jorinshore JPN", "AFC Nishiokoppe"],
  ["FC Kalenshore JPN", "FC Tsukabaru"],
  ["FC Liorshore JPN", "FC Hayakawa"],
  ["FC Marinshore JPN", "FC Ogawa"],
  ["FC Navorshore JPN", "FC Izena"],
  ["FC Orvenshore JPN", "FC Yasuoka"],
  ["FC Pelorshore JPN", "FC Toyone"],
  ["Hahoe FC", "FC Haegok"],
  ["Yangdong FC", "FC Pup’o-ri"],
  ["Hajang FC", "FC Baengnyeongdo"],
  ["Nogok FC", "FC Yongi"],
  ["Miro FC", "FC Tokusan-ri"],
  ["Gagok FC", "FC Songch’ŏl-li"],
  ["Singi FC", "FC Sanwŏl-li"],
  ["Hwachon FC", "FC Yuyu"],
  ["Duchon FC", "FC Yutujeong"],
  ["Naechon FC", "FC Yutangchon"],
  ["Seoseok FC", "FC Yusuam"],
  ["Bukbang FC", "FC Yusu"],
  ["Gangnim FC", "FC Yusong-ni"],
  ["Mitan FC", "FC Yusindong"],
  ["Bangnim FC", "FC Yusil"],
  ["Bongpyeong FC", "FC Yusang-dong"],
  ["Alderpark KOR FC", "FC Yusan"],
  ["Brinpark KOR FC", "FC Yuryang-ni"],
  ["Cavorpark KOR FC", "FC Yurwŏl-li"],
  ["Dalenpark KOR FC", "FC Yurŏ-ri"],
  ["Eldpark KOR FC", "FC Yunoe-ri"],
  ["Faronpark KOR FC", "FC Yung-ni"],
  ["Galenpark KOR FC", "FC Yumong-ni"],
  ["Havenpark KOR FC", "FC Yuma-ri"],
  ["Iverpark KOR FC", "FC Yuldong"],
  ["Jorinpark KOR FC", "FC Yultong-ni"],
  ["FC Aldermark CHN", "FC Zhujiachang"],
  ["FC Brinmark CHN", "FC Dabaizhuang"],
  ["FC Cavormark CHN", "FC Lantian"],
  ["FC Dalenmark CHN", "FC Zhuzhoujiang Miaozuxiang"],
  ["FC Eldmark CHN", "FC Daixi"],
  ["FC Faronmark CHN", "FC Shangcang"],
  ["FC Galenmark CHN", "FC Beilizigu"],
  ["FC Havenmark CHN", "FC Sanweicun"],
  ["FC Ivermark CHN", "FC Yonghe"],
  ["FC Jorinmark CHN", "FC Erwangzhuang"],
  ["FC Kalenmark CHN", "FC Nanmuping"],
  ["FC Liormark CHN", "FC Penguanzhuang"],
  ["FC Marinmark CHN", "FC Dahuangpu"],
  ["FC Navormark CHN", "FC Yaoshi"],
  ["FC Orvenmark CHN", "FC Huai’an Shequ"],
  ["FC Pelormark CHN", "FC Sigaozhuang"],
  ["FC Quarinmark CHN", "FC Gaowu"],
  ["FC Rivenmark CHN", "FC Heilangkou"],
  ["FC Solenmark CHN", "FC Liangyaping"],
  ["FC Tavormark CHN", "FC Qimeng"],
  ["FC Uldenmark CHN", "FC Beicaicun"],
  ["FC Varenmark CHN", "FC Yatunpu"],
  ["FC Wexmark CHN", "FC Gangdong"],
  ["FC Yarenmark CHN", "FC Ruoshui"],
  ["FC Zorinmark CHN", "FC Dongshan Dongzuxiang"],
  ["FC Alderlane CHN", "FC Lizhuangzi"],
  ["FC Brinlane CHN", "FC Zhongshang Garden"],
  ["FC Cavorlane CHN", "FC Zhenhaicun"],
  ["FC Dalenlane CHN", "FC Dongjituo"],
  ["FC Eldlane CHN", "FC Xiajiang"],
  ["FC Faronlane CHN", "FC Chabaihu"],
  ["FC Galenlane CHN", "FC Zhongfang"],
  ["FC Alderlane KSA", "FC Udhailiyah"],
  ["FC Brinlane KSA", "FC Wed Alnkil"],
  ["FC Cavorlane KSA", "FC Ain AlBaraha"],
  ["FC Dalenlane KSA", "FC Shaybah"],
  ["FC Eldlane KSA", "FC Alrmtheiah"],
  ["FC Faronlane KSA", "FC Qahbat Āl ‘Īthī"],
  ["FC Galenlane KSA", "FC Badr al-Janūb"],
  ["FC Havenlane KSA", "FC Ar Rayn"],
  ["FC Iverlane KSA", "FC Ash-Shaqīq"],
  ["FC Jorinlane KSA", "FC Ash Shamli"],
  ["FC Kalenlane KSA", "FC Al Ḩulwah"],
  ["FC Liorlane KSA", "FC Yadamah"],
  ["FC Marinlane KSA", "FC Al ‘Ulayīn"],
  ["FC Navorlane KSA", "FC Qițābir"],
  ["FC Orvenlane KSA", "FC Al Ma‘āyin"],
  ["FC Pelorlane KSA", "FC Umm an Narb"],
  ["FC Quarinlane KSA", "FC Rahwān"],
  ["FC Rivenlane KSA", "FC Maḩāțah"],
  ["FC Solenlane KSA", "FC Al Ma‘ārīf"],
  ["FC Tavorlane KSA", "FC Zurayghiț"],
  ["FC Uldenlane KSA", "FC Zurayb"],
  ["FC Varenlane KSA", "FC Zumayqah"],
  ["FC Wexlane KSA", "FC Zubārat Rashīd"],
  ["FC Yarenlane KSA", "FC Az Zirāb"],
  ["FC Zorinlane KSA", "FC Az Zaymah"],
  ["FC Alderford KSA", "FC Az Zawr"],
  ["FC Brinford KSA", "FC Zarqān"],
  ["FC Cavorford KSA", "FC Zarghaț"],
  ["FC Dalenford KSA", "FC Zikhriț"],
  ["FC Eldford KSA", "FC Zamrat ‘Aqabah"],
  ["FC Faronford KSA", "FC Z̧almā’"],
  ["FC Galenford KSA", "FC Z̧alim"],
  ["FC Havenford KSA", "FC Zakhmīyah"],
  ["FC Iverford KSA", "FC Z̧ahrān"],
  ["FC Jorinford KSA", "FC Z̧āhir"],
  ["FC Kalenford KSA", "FC Za‘farānah"],
  ["FC Alderford IRN", "FC Andabīl"],
  ["FC Brinford IRN", "FC Vānlūjeq"],
  ["FC Cavorford IRN", "FC Khalaf Țāḩūneh"],
  ["FC Dalenford IRN", "FC Alek"],
  ["FC Eldford IRN", "FC Pahlavān Koshī"],
  ["FC Faronford IRN", "FC Boneh Kenār"],
  ["FC Galenford IRN", "FC Vādān"],
  ["FC Havenford IRN", "FC Zakīābād"],
  ["FC Iverford IRN", "FC Tūtlī-ye Kūchak"],
  ["FC Jorinford IRN", "FC Zāvīyeh-e Ḩasan Khān"],
  ["FC Kalenford IRN", "FC Qarah Moșallá"],
  ["FC Liorford IRN", "FC Kandor"],
  ["FC Marinford IRN", "FC Chīnī Jān"],
  ["FC Navorford IRN", "FC Pelārat"],
  ["FC Orvenford IRN", "FC Tork Kolā"],
  ["FC Pelorford IRN", "FC Borzeshābād"],
  ["FC Quarinford IRN", "FC Lazūr"],
  ["FC Rivenford IRN", "FC Deh Ḩasan"],
  ["FC Solenford IRN", "FC Yolmeh Khandān"],
  ["FC Tavorford IRN", "FC Kānī Sūr"],
  ["FC Uldenford IRN", "FC Ebrāhīmābād-e ‘Olyā"],
  ["FC Varenford IRN", "FC Lown-e Sādāt"],
  ["FC Wexford IRN", "FC Savād Jān"],
  ["FC Yarenford IRN", "FC Ney Tappeh"],
  ["FC Zorinford IRN", "FC Ḩey"],
  ["FC Alderfield IRN", "FC Shamsābād-e Borzū"],
  ["FC Brinfield IRN", "FC Mazgā"],
  ["FC Cavorfield IRN", "FC Dehshīr"],
  ["FC Dalenfield IRN", "FC Najaf"],
  ["FC Eldfield IRN", "FC Āshān"],
  ["FC Faronfield IRN", "FC Kerīq"],
  ["FC Galenfield IRN", "FC Berīs"],
  ["FC Havenfield IRN", "FC Bahrām"],
  ["FC Iverfield IRN", "FC Bālā Aḩmad Kolā"],
  ["Gundaroo FC", "FC Toogoolawah"],
  ["Binalong FC", "FC Kandos"],
  ["Bookham FC", "FC Hawks Nest"],
  ["Bowning FC", "FC Quindalup"],
  ["Sutton FC", "FC Evandale"],
  ["Wee Jasper FC", "FC Sharon"],
  ["Burrinjuck FC", "FC Mount Macedon"],
  ["Wallaroo FC", "FC Wundowie"],
  ["Murrumbateman FC", "FC Kingston South East"],
  ["Bredbo FC", "FC Coraki"],
  ["Dalgety FC", "FC Babinda"],
  ["Delegate FC", "FC Chewton"],
  ["Numeralla FC", "FC Benaraby"],
  ["Bibbenluke FC", "FC Puckapunyal"],
  ["Cathcart FC", "FC Airlie Beach"],
  ["Jerangle FC", "FC Bywong"],
  ["Tilba Tilba FC", "FC San Remo"],
  ["Central Tilba FC", "FC Rushworth"],
  ["Berrima FC", "FC Moolap"],
  ["Kangaroo Valley FC", "FC Keith"],
  ["Wollombi FC", "FC Milingimbi"],
  ["Milton FC", "FC Cherbourg"],
  ["Moruya FC", "FC Coleambally"],
  ["Braidwood FC", "FC Karumba"],
  ["Alderfield AUS FC", "FC Holmesville"],
  ["Brinfield AUS FC", "FC Kurrajong Heights"],
  ["Cavorfield AUS FC", "FC Waterview Heights"],
  ["Dalenfield AUS FC", "FC Wandong"],
  ["Eldfield AUS FC", "FC Mission Beach"],
  ["Faronfield AUS FC", "FC Lockyer"],
  ["Ōkārito AFC", "FC Patea"],
  ["Ōtira AFC", "FC Waimauku"],
  ["Ikamatua AFC", "FC Opua"],
  ["Tōtara Flat AFC", "FC Arthurs Point"],
  ["Ahaura AFC", "FC Waikouaiti"],
  ["Ngahere AFC", "FC Runanga"],
  ["Jacksons AFC", "FC Ohinemutu"],
  ["Whataroa AFC", "FC Oneroa"],
  ["Harihari AFC", "FC Ngunguru"],
  ["Punakaiki AFC", "FC Pirongia"],
  ["Moana AFC", "FC Burnham"],
  ["Ruatapu AFC", "FC Rawene"],
  ["Kaniere AFC", "FC Mangawhai"],
  ["Bruce Bay AFC", "FC Haruru"],
  ["Haast AFC", "FC Harewood"],
  ["Fox Glacier AFC", "FC Rapaura"],
  ["Akaroa AFC", "FC Hicks Bay"],
  ["Arrowtown AFC", "FC Washdyke"],
  ["Glenorchy AFC", "FC Weston"],
  ["Clyde AFC", "FC Waipu"],
  ["Cardrona AFC", "FC Maketu"],
  ["Naseby AFC", "FC Raupunga"],
  ["St Bathans AFC", "FC Kirwee"],
  ["Ophir AFC", "FC Hanmer Springs"],
  ["Hampden AFC", "FC Waitoa"],
  ["Owaka AFC", "FC Takaka"],
  ["FC Navala", "FC Yavusania"],
  ["FC Viseisei", "FC Yavuna"],
  ["FC Nabukaluka", "FC Yavulo"],
  ["FC Namosi", "FC Yavu"],
  ["FC Vuna", "FC Yavitu"],
  ["FC Somosomo", "FC Yasawairara"],
  ["FC Aldermarch FIJ", "FC Yasawa"],
  ["FC Brinmarch FIJ", "FC Arovudi"],
  ["FC Cavormarch FIJ", "FC Yaroi"],
  ["FC Dalenmarch FIJ", "FC Yaro Settlement"],
  ["FC Eldmarch FIJ", "FC Yaro"],
  ["FC Faronmarch FIJ", "FC Yarawa Settlement"],
  ["FC Galenmarch FIJ", "FC Yanuya"],
  ["FC Havenmarch FIJ", "FC Yanuca"],
  ["FC Ivermarch FIJ", "FC Yaqaga"],
  ["FC Jorinmarch FIJ", "FC Yadua"],
  ["FC Kalenmarch FIJ", "FC Yalobi"],
  ["FC Liormarch FIJ", "FC Yaloku Settlement"],
  ["FC Auki", "FC Chinatown"],
  ["FC Gizo", "AFC Munda"],
  ["FC Munda", "FC Zongga"],
  ["FC Noro", "FC Ziata"],
  ["FC Tulagi", "FC Zavare"],
  ["FC Buala", "FC Zaru"],
  ["FC Alderview SOL", "FC Zarepe"],
  ["FC Brinview SOL", "FC Zambanarungga"],
  ["FC Cavorview SOL", "FC Yandina"],
  ["FC Dalenview SOL", "FC Wawarioke"],
  ["FC Eldview SOL", "FC Waropara"],
  ["FC Faronview SOL", "FC Waro’ai"],
  ["FC Kokoda", "FC Silo Number 1"],
  ["FC Kundiawa", "FC Lelefiru"],
  ["FC Goroka", "FC Namatanai"],
  ["FC Wabag", "FC Finschhafen"],
  ["FC Tari", "FC Bereina"],
  ["FC Lufa", "FC Porgera"],
  ["FC Aldercrest PNG", "FC Kandrian"],
  ["FC Brincrest PNG", "FC Olsobip"],
  ["FC Cavorcrest PNG", "FC Samarai"],
  ["FC Dalencrest PNG", "FC Londolovit"],
]);
// END GENERATED GEONAMES ALIASES
// Alpha 4 presentation aliases; locality provenance remains in catalog/geonames-v1.tsv.
const nationalIdentity = new Map([
  [
    "Bibury FC",
    "Cowfold United"
  ],
  [
    "Castle Combe FC",
    "Sampford Peverell Town"
  ],
  [
    "Adlestrop FC",
    "Butterwick Athletic"
  ],
  [
    "Aldsworth FC",
    "Wingham Rovers"
  ],
  [
    "Amberley FC",
    "Lavendon United"
  ],
  [
    "Ampney Crucis FC",
    "Biddenden Town"
  ],
  [
    "Ascott-under-Wychwood FC",
    "Arne Athletic"
  ],
  [
    "Asthall FC",
    "Wymeswold Rovers"
  ],
  [
    "Bledington FC",
    "Trimdon Grange United"
  ],
  [
    "Blockley FC",
    "Bere Regis Town"
  ],
  [
    "Bourton-on-the-Hill FC",
    "Winkleigh Athletic"
  ],
  [
    "Broad Campden FC",
    "Flookburgh Rovers"
  ],
  [
    "Chadlington FC",
    "Ancaster United"
  ],
  [
    "Chalford FC",
    "Ninfield Town"
  ],
  [
    "Chedworth FC",
    "Brandesburton Athletic"
  ],
  [
    "Churchill FC",
    "Shadoxhurst Rovers"
  ],
  [
    "Clanfield FC",
    "Cameley United"
  ],
  [
    "Colesbourne FC",
    "Haughley Town"
  ],
  [
    "Coln St Aldwyns FC",
    "Dalston Athletic"
  ],
  [
    "Combe FC",
    "Buxton Rovers"
  ],
  [
    "Compton Abdale FC",
    "Burwash United"
  ],
  [
    "Daglingworth FC",
    "Beer Town"
  ],
  [
    "Donnington FC",
    "North Duffield Athletic"
  ],
  [
    "Dumbleton FC",
    "Heddon on the Wall Rovers"
  ],
  [
    "Duntisbourne Abbots FC",
    "Great Gransden United"
  ],
  [
    "Duntisbourne Leer FC",
    "Clarborough Town"
  ],
  [
    "Duntisbourne Rouse FC",
    "Cottingham Athletic"
  ],
  [
    "Eastleach FC",
    "Netheravon Rovers"
  ],
  [
    "Ebrington FC",
    "Byfield United"
  ],
  [
    "Filkins FC",
    "West Horsley Town"
  ],
  [
    "Frampton on Severn FC",
    "Bacton Athletic"
  ],
  [
    "Great Rissington FC",
    "Scissett Rovers"
  ],
  [
    "Great Tew FC",
    "Appleton Thorn United"
  ],
  [
    "Guiting Power FC",
    "Silverdale Town"
  ],
  [
    "Ilmington FC",
    "Pirton Athletic"
  ],
  [
    "Kelmscott FC",
    "Marazion Rovers"
  ],
  [
    "Kemble FC",
    "Belbroughton United"
  ],
  [
    "Little Rissington FC",
    "Brent Knoll Town"
  ],
  [
    "Longborough FC",
    "Babworth Athletic"
  ],
  [
    "Lower Slaughter FC",
    "Newton Ferrers Rovers"
  ],
  [
    "Bourton-on-the-Water FC",
    "Maiden Newton United"
  ],
  [
    "Stow-on-the-Wold FC",
    "Orsett Town"
  ],
  [
    "Upper Slaughter FC",
    "Garsington Athletic"
  ],
  [
    "Chipping Campden FC",
    "Abbotskerswell Rovers"
  ],
  [
    "Patones CF",
    "CD Orcheta"
  ],
  [
    "Abejar CF",
    "UD Los Arcos"
  ],
  [
    "Adradas CF",
    "Deportivo Llano del Beal"
  ],
  [
    "Alconaba CF",
    "CD El Pedernoso"
  ],
  [
    "Alcubilla de Avellaneda CF",
    "UD Luintra"
  ],
  [
    "Alcubilla de las Peñas CF",
    "Deportivo San Pedro"
  ],
  [
    "Aldealafuente CF",
    "CD Mataporquera"
  ],
  [
    "Aldealices CF",
    "UD Oltza"
  ],
  [
    "Aldealpozo CF",
    "Deportivo Ourol"
  ],
  [
    "Aldealseñor CF",
    "CD Islantilla"
  ],
  [
    "Aldehuela de Periáñez CF",
    "UD Urbanización Todosol"
  ],
  [
    "Las Aldehuelas CF",
    "Deportivo San Martín de Elines"
  ],
  [
    "Alentisque CF",
    "CD Bolbaite"
  ],
  [
    "Aliud CF",
    "UD Ríolobos"
  ],
  [
    "Almajano CF",
    "Deportivo La Haba"
  ],
  [
    "Almaluez CF",
    "CD Vilaxoán"
  ],
  [
    "Almarza CF",
    "UD Torà de Riubregós"
  ],
  [
    "Almazul CF",
    "Deportivo Fonollosa"
  ],
  [
    "Almenar de Soria CF",
    "CD La Fuliola"
  ],
  [
    "Alpanseque CF",
    "UD S'Agaró"
  ],
  [
    "Arancón CF",
    "Deportivo Fuencaliente"
  ],
  [
    "Arenillas CF",
    "CD Cruïlles"
  ],
  [
    "Arévalo de la Sierra CF",
    "UD Albocàsser"
  ],
  [
    "Ausejo de la Sierra CF",
    "Deportivo Montemolín"
  ],
  [
    "Baraona CF",
    "CD Sariego"
  ],
  [
    "Barca CF",
    "UD El Casar de Escalona"
  ],
  [
    "Barcones CF",
    "Deportivo Las Palas"
  ],
  [
    "Bayubas de Abajo CF",
    "CD Rosalejo"
  ],
  [
    "Bayubas de Arriba CF",
    "UD Establiments"
  ],
  [
    "Beratón CF",
    "Deportivo El Ronquillo"
  ],
  [
    "Blacos CF",
    "CD Huerta del Rey"
  ],
  [
    "Bliecos CF",
    "UD Casatejada"
  ],
  [
    "Borjabad CF",
    "Deportivo Somozas"
  ],
  [
    "Borobia CF",
    "CD Gelsa"
  ],
  [
    "Buberos CF",
    "UD Bellcaire d'Urgell"
  ],
  [
    "Buitrago CF",
    "Deportivo Ventas con Peña Aguilera"
  ],
  [
    "Cabrejas del Campo CF",
    "CD Sant Julià de Cerdanyola"
  ],
  [
    "Cabrejas del Pinar CF",
    "UD Villoría"
  ],
  [
    "Calatañazor CF",
    "Deportivo Costacabana"
  ],
  [
    "Caltojar CF",
    "CD Los Martínez"
  ],
  [
    "Albarracín CF",
    "UD Pulgar"
  ],
  [
    "Aínsa CF",
    "Deportivo Quartell"
  ],
  [
    "AC Castelmezzano",
    "ASD Selvatelle"
  ],
  [
    "AC Calascio",
    "AC Dese"
  ],
  [
    "AC Canistro",
    "US Vallonga"
  ],
  [
    "AC Accettura",
    "ASD Borgo Massano"
  ],
  [
    "AC Ginestra",
    "AC Loreto Stazione"
  ],
  [
    "AC Pietrapertosa",
    "US Cerratina"
  ],
  [
    "AC Rapone",
    "ASD Montelarco"
  ],
  [
    "AC Caccuri",
    "AC Casine"
  ],
  [
    "AC Castelsilano",
    "US Capodarco"
  ],
  [
    "AC Cerisano",
    "ASD Loreggiola"
  ],
  [
    "AC Crucoli",
    "AC Glorie"
  ],
  [
    "AC Ferruzzano",
    "US Campofiorenzo-California"
  ],
  [
    "AC Fiumefreddo Bruzio",
    "ASD Sfaranda"
  ],
  [
    "AC Gerace",
    "AC Progetto Case Coppito 3"
  ],
  [
    "AC Monasterace",
    "US Porcellengo"
  ],
  [
    "AC Morano Calabro",
    "ASD Oscano"
  ],
  [
    "AC Pazzano",
    "AC Fornole"
  ],
  [
    "AC Riace",
    "US Montesardo"
  ],
  [
    "AC Roghudi",
    "ASD Cerasolo"
  ],
  [
    "AC Roseto Capo Spulico",
    "AC Guinzano"
  ],
  [
    "AC San Demetrio Corone",
    "US Villa Caldari"
  ],
  [
    "AC Santa Severina",
    "ASD Scaltenigo"
  ],
  [
    "AC Scilla",
    "AC Saletto-San Bartolomeo"
  ],
  [
    "AC Sellia",
    "US Borzano"
  ],
  [
    "AC Stilo",
    "ASD Salionze"
  ],
  [
    "AC Atena Lucana",
    "AC Valle San Bartolomeo"
  ],
  [
    "AC Caselle in Pittari",
    "US Vigatto"
  ],
  [
    "AC Castello del Matese",
    "ASD Ronta"
  ],
  [
    "AC Castelpoto",
    "AC La Rosa"
  ],
  [
    "AC Chiusano di San Domenico",
    "US Fanano"
  ],
  [
    "AC Circello",
    "ASD Sparta'"
  ],
  [
    "AC Conca della Campania",
    "AC Mezzano Inferiore"
  ],
  [
    "AC Letino",
    "US Corgeno"
  ],
  [
    "AC Montefusco",
    "ASD Berzantina"
  ],
  [
    "AC Pietraroja",
    "AC Sacca"
  ],
  [
    "AC Pisciotta",
    "US Franche"
  ],
  [
    "AC Pollica",
    "ASD Cannizzaro-Favara"
  ],
  [
    "AC Ruviano",
    "AC Quarata"
  ],
  [
    "AC San Mauro Cilento",
    "US Pessione"
  ],
  [
    "AC Sant'Arcangelo Trimonte",
    "ASD Marsure"
  ],
  [
    "FC Ramsau bei Berchtesgaden",
    "SV Bütthard"
  ],
  [
    "FC Ainring",
    "TSV Bühren"
  ],
  [
    "FC Anger",
    "VfB Tutow"
  ],
  [
    "FC Bayerisch Gmain",
    "SV Leuchtenberg"
  ],
  [
    "FC Schneizlreuth",
    "TSV Demen"
  ],
  [
    "FC Thundorf",
    "VfB Altefähr"
  ],
  [
    "FC Feldkirchen",
    "SV Reichardtswerben"
  ],
  [
    "FC Perach",
    "TSV Ottenstein"
  ],
  [
    "FC Straß",
    "VfB Schochwitz"
  ],
  [
    "FC Ulrichshögl",
    "SV Görzig"
  ],
  [
    "FC Adelstetten",
    "TSV Unseburg"
  ],
  [
    "FC Bicheln",
    "VfB Klein Gusborn"
  ],
  [
    "FC Bruch",
    "SV Heinrichs"
  ],
  [
    "FC Gessenhart",
    "TSV Volkstedt"
  ],
  [
    "FC Hammerau",
    "VfB Sulzfeld am Main"
  ],
  [
    "FC Hausmoning",
    "SV Gersdorf"
  ],
  [
    "FC Heidenpoint",
    "TSV Templiner Vorstadt"
  ],
  [
    "FC Thundorfer Mühle",
    "VfB Wolferode"
  ],
  [
    "FC Wenig",
    "SV Radegast"
  ],
  [
    "FC Wiesbach",
    "TSV Pretzier"
  ],
  [
    "FC Winkeln",
    "VfB Steinheid"
  ],
  [
    "FC Aufham",
    "SV Hörselgau"
  ],
  [
    "FC Höglwörth",
    "TSV Frickenhausen"
  ],
  [
    "FC Steinhögl",
    "VfB Cochstedt"
  ],
  [
    "FC Vachenlueg",
    "SV Brunn"
  ],
  [
    "FC Hadermarkt",
    "TSV Wustrow"
  ],
  [
    "FC Hainham",
    "VfB Sulzdorf"
  ],
  [
    "FC Högl",
    "SV Frankenheim"
  ],
  [
    "FC Holzhausen",
    "TSV Beesenstedt"
  ],
  [
    "FC Irlberg",
    "VfB Lichtenhain"
  ],
  [
    "FC Jechling",
    "SV Untergriesheim"
  ],
  [
    "FC Moosbacherau",
    "TSV Oberscheinfeld"
  ],
  [
    "FC Prasting",
    "VfB Groß Miltzow"
  ],
  [
    "FC Reitberg",
    "SV Hüpede"
  ],
  [
    "FC Stockham",
    "TSV Brandshagen"
  ],
  [
    "FC Stoißberg",
    "VfB Tarnow"
  ],
  [
    "FC Gordes",
    "AS Sarreinsming"
  ],
  [
    "FC Aiguèze",
    "US Portieux"
  ],
  [
    "FC Ainhoa",
    "SC Montfaucon"
  ],
  [
    "FC Angles-sur-l'Anglin",
    "AS Jussy"
  ],
  [
    "FC Ansouis",
    "US Boué"
  ],
  [
    "FC Apremont-sur-Allier",
    "SC Villedômer"
  ],
  [
    "FC Arlempdes",
    "AS Saint-Arnoult"
  ],
  [
    "FC Ars-en-Ré",
    "US Pontrieux"
  ],
  [
    "FC Aubeterre-sur-Dronne",
    "SC Marcilly-sur-Eure"
  ],
  [
    "FC Autoire",
    "AS Lamothe-Montravel"
  ],
  [
    "FC Auvillar",
    "US La Bohalle"
  ],
  [
    "FC Balazuc",
    "SC Gumbrechtshoffen"
  ],
  [
    "FC Barfleur",
    "AS Guarbecque"
  ],
  [
    "FC Bargème",
    "US Chacé"
  ],
  [
    "FC Baume-les-Messieurs",
    "SC Cars"
  ],
  [
    "FC Belcastel",
    "AS Tessé-la-Madeleine"
  ],
  [
    "FC Bergheim",
    "US Saint-Rémy-en-Mauges"
  ],
  [
    "FC Beuvron-en-Auge",
    "SC Saint-Paul-de-Jarrat"
  ],
  [
    "FC Beynac-et-Cazenac",
    "AS Saint-Jean-de-Losne"
  ],
  [
    "FC Blangy-le-Château",
    "US Saint-Amand-sur-Sèvre"
  ],
  [
    "FC Blesle",
    "SC Pérignat-sur-Allier"
  ],
  [
    "FC Bonneval-sur-Arc",
    "AS Montréal"
  ],
  [
    "FC Brousse-le-Château",
    "US Messigny-et-Vantoux"
  ],
  [
    "FC Bruniquel",
    "SC Luitré"
  ],
  [
    "FC Camon",
    "AS Les Peintures"
  ],
  [
    "FC Candes-Saint-Martin",
    "US Gilette"
  ],
  [
    "FC Capdenac-le-Haut",
    "SC Clères"
  ],
  [
    "FC Cardaillac",
    "AS Burnhaupt-le-Bas"
  ],
  [
    "FC Carennac",
    "US Blausasc"
  ],
  [
    "FC Castelnau-de-Montmiral",
    "SC Wihr-au-Val"
  ],
  [
    "FC Castelnaud-la-Chapelle",
    "AS Vignot"
  ],
  [
    "FC Castelnou",
    "US Saint-Paul-de-Varax"
  ],
  [
    "FC Charroux",
    "SC Saint-Jean-de-Gonville"
  ],
  [
    "FC Château-Chalon",
    "AS Le Minihic-sur-Rance"
  ],
  [
    "FC Châteauneuf",
    "US Lassy"
  ],
  [
    "FC Coaraze",
    "SC Fleurey-sur-Ouche"
  ],
  [
    "FC Monsanto",
    "GD Beringel"
  ],
  [
    "FC Piódão",
    "SC Ervedosa do Douro"
  ],
  [
    "FC Sortelha",
    "AD Espargo"
  ],
  [
    "FC Marialva",
    "GD Castelo Branco"
  ],
  [
    "FC Castelo Novo",
    "SC Ota"
  ],
  [
    "FC Belmonte",
    "AD Fonte Bastardo"
  ],
  [
    "FC Linhares da Beira",
    "GD Gandra"
  ],
  [
    "FC Almeida",
    "SC Montalvo"
  ],
  [
    "FC Castelo Rodrigo",
    "AD Montalvinho"
  ],
  [
    "FC Idanha-a-Velha",
    "GD Santa Bárbara"
  ],
  [
    "FC Trancoso",
    "SC Comporta"
  ],
  [
    "FC Talasnal",
    "AD Tadim"
  ],
  [
    "FC Alderridge POR",
    "GD Sobreposta"
  ],
  [
    "FC Brinridge POR",
    "SC Aldeia de Joanes"
  ],
  [
    "FC Cavorridge POR",
    "AD Foz do Arelho"
  ],
  [
    "FC Dalenridge POR",
    "GD Vestiaria"
  ],
  [
    "FC Eldridge POR",
    "SC Cobre"
  ],
  [
    "FC Faronridge POR",
    "AD São Marcos da Serra"
  ],
  [
    "FC Galenridge POR",
    "GD Salvada"
  ],
  [
    "FC Havenridge POR",
    "SC Samil"
  ],
  [
    "FC Iverridge POR",
    "AD Almograve"
  ],
  [
    "FC Jorinridge POR",
    "GD Sermonde"
  ],
  [
    "FC Kalenridge POR",
    "SC Feteira"
  ],
  [
    "FC Liorridge POR",
    "AD Boaventura"
  ],
  [
    "FC Marinridge POR",
    "GD Cabeça Gorda"
  ],
  [
    "FC Navorridge POR",
    "SC Alqueidão da Serra"
  ],
  [
    "FC Orvenridge POR",
    "AD Mariz"
  ],
  [
    "FC Pelorridge POR",
    "GD Porto Covo"
  ],
  [
    "FC Quarinridge POR",
    "SC Manta Rota"
  ],
  [
    "FC Rivenridge POR",
    "AD Campinas"
  ],
  [
    "FC Solenridge POR",
    "GD Serra de El-Rei"
  ],
  [
    "FC Tavorridge POR",
    "SC Ulgueira"
  ],
  [
    "FC Uldenridge POR",
    "AD Vila Seca"
  ],
  [
    "FC Varenridge POR",
    "GD Rio Mau"
  ],
  [
    "FC Wexridge POR",
    "SC Nariz"
  ],
  [
    "FC Yarenridge POR",
    "AD Cabanas de Tavira"
  ],
  [
    "SV Alderhaven NED",
    "VV Nieuw-Wehl"
  ],
  [
    "SV Brinhaven NED",
    "SV Nieuw-Roden"
  ],
  [
    "SV Cavorhaven NED",
    "RKSV Heusden"
  ],
  [
    "SV Dalenhaven NED",
    "VV De Kieviet"
  ],
  [
    "SV Eldhaven NED",
    "SV Westerlee"
  ],
  [
    "SV Faronhaven NED",
    "RKSV Loosbroek"
  ],
  [
    "SV Galenhaven NED",
    "VV Hollum"
  ],
  [
    "SV Havenhaven NED",
    "SV Vijlen"
  ],
  [
    "SV Iverhaven NED",
    "RKSV Ulrum"
  ],
  [
    "SV Jorinhaven NED",
    "VV Sint Joost"
  ],
  [
    "SV Kalenhaven NED",
    "SV Hooge Mierde"
  ],
  [
    "SV Liorhaven NED",
    "RKSV Handel"
  ],
  [
    "SV Marinhaven NED",
    "VV Emst"
  ],
  [
    "SV Navorhaven NED",
    "SV Zoutelande"
  ],
  [
    "SV Orvenhaven NED",
    "RKSV Huis ter Heide"
  ],
  [
    "SV Pelorhaven NED",
    "VV Beltrum"
  ],
  [
    "SV Quarinhaven NED",
    "SV Beek gem Montferland"
  ],
  [
    "SV Rivenhaven NED",
    "RKSV Westeneng"
  ],
  [
    "SV Solenhaven NED",
    "VV Steensel"
  ],
  [
    "SV Tavorhaven NED",
    "SV Schoondijke"
  ],
  [
    "SV Uldenhaven NED",
    "RKSV Klein-Zundert"
  ],
  [
    "SV Varenhaven NED",
    "VV Heerle"
  ],
  [
    "SV Wexhaven NED",
    "SV Garderen"
  ],
  [
    "SV Yarenhaven NED",
    "RKSV Usquert"
  ],
  [
    "SV Zorinhaven NED",
    "VV Schermerhorn"
  ],
  [
    "SV Alderholm NED",
    "SV Rockanje"
  ],
  [
    "SV Brinholm NED",
    "RKSV Nieuwveen"
  ],
  [
    "SV Cavorholm NED",
    "VV Neerkant"
  ],
  [
    "SV Dalenholm NED",
    "SV Hollandsche Rading"
  ],
  [
    "SV Eldholm NED",
    "RKSV Brouwershaven"
  ],
  [
    "SV Faronholm NED",
    "VV Beers"
  ],
  [
    "SV Galenholm NED",
    "SV Abcoven"
  ],
  [
    "SV Havenholm NED",
    "RKSV Westwoud"
  ],
  [
    "SV Iverholm NED",
    "VV Waarder"
  ],
  [
    "SV Jorinholm NED",
    "SV t Loo"
  ],
  [
    "SV Kalenholm NED",
    "RKSV Oldehove"
  ],
  [
    "SV Liorholm NED",
    "VV Nes"
  ],
  [
    "SV Marinholm NED",
    "SV Lippenhuizen"
  ],
  [
    "Amarantina FC",
    "Engenho Velho EC"
  ],
  [
    "Antônio Pereira FC",
    "Miguel Leão AC"
  ],
  [
    "Cachoeira do Campo FC",
    "Nova Aliança do Ivaí FC"
  ],
  [
    "Engenheiro Correia FC",
    "São Sebastião do Rio Preto EC"
  ],
  [
    "Glaura FC",
    "Jardim Olinda AC"
  ],
  [
    "Lavras Novas FC",
    "Carlos Gomes FC"
  ],
  [
    "Miguel Burnier FC",
    "Tupanci do Sul EC"
  ],
  [
    "Rodrigo Silva FC",
    "Uru AC"
  ],
  [
    "Santa Rita de Ouro Preto FC",
    "Oliveira de Fátima FC"
  ],
  [
    "Santo Antônio do Leite FC",
    "Lagoa Santa EC"
  ],
  [
    "São Bartolomeu FC",
    "Grupiara AC"
  ],
  [
    "Santo Antônio do Salto FC",
    "Baixa do QuinQuim FC"
  ],
  [
    "Três Barras da Estrada Real FC",
    "Lagoa do Sal EC"
  ],
  [
    "Milho Verde FC",
    "Cachoeira de Goiás AC"
  ],
  [
    "São Gonçalo do Rio das Pedras FC",
    "Guabiju FC"
  ],
  [
    "Vila Deputado Augusto Clementino FC",
    "União da Serra EC"
  ],
  [
    "Pedro Lessa FC",
    "André da Rocha AC"
  ],
  [
    "Capivari FC",
    "Paiva FC"
  ],
  [
    "Bandeirantes FC",
    "Flora Rica EC"
  ],
  [
    "Cachoeira do Brumado FC",
    "Montauri AC"
  ],
  [
    "Camargos FC",
    "Vila Punaú FC"
  ],
  [
    "Cláudio Manoel FC",
    "Zabelê EC"
  ],
  [
    "Furquim FC",
    "Santa Tereza AC"
  ],
  [
    "Monsenhor Horta FC",
    "Pinheiro FC"
  ],
  [
    "Trancoso FC",
    "Cedro do Abaeté EC"
  ],
  [
    "Caraíva FC",
    "Porto Vera Cruz AC"
  ],
  [
    "Penedo FC",
    "Consolação FC"
  ],
  [
    "Visconde de Mauá FC",
    "Chapada de Areia EC"
  ],
  [
    "São Jorge FC",
    "Ponte Preta AC"
  ],
  [
    "Capão FC",
    "Araguainha FC"
  ],
  [
    "Lençóis FC",
    "Sucupira EC"
  ],
  [
    "Itaúnas FC",
    "Passabém AC"
  ],
  [
    "Alderfield BRA FC",
    "Dirce Reis FC"
  ],
  [
    "Brinfield BRA FC",
    "Ipueiras EC"
  ],
  [
    "Cavorfield BRA FC",
    "Santa Salete AC"
  ],
  [
    "Dalenfield BRA FC",
    "Santiago do Sul FC"
  ],
  [
    "Eldfield BRA FC",
    "Fernão EC"
  ],
  [
    "Faronfield BRA FC",
    "Canudos do Vale AC"
  ],
  [
    "Galenfield BRA FC",
    "Floriano Peixoto FC"
  ],
  [
    "Havenfield BRA FC",
    "Barra Bonita EC"
  ],
  [
    "CA Villa Traful",
    "CA Pronunciamiento"
  ],
  [
    "CA Altamira",
    "CS Embajador Martini"
  ],
  [
    "CA Bahía San Blas",
    "Deportivo Puerto Leoni"
  ],
  [
    "CA Los Pocitos",
    "CA San Gustavo"
  ],
  [
    "CA Beruti",
    "CS Carmensa"
  ],
  [
    "CA Copetonas",
    "Deportivo Las Ovejas"
  ],
  [
    "CA Barker",
    "CA Costasacate"
  ],
  [
    "CA Carlos Keen",
    "CS Ingeniero Giagnoni"
  ],
  [
    "CA Crotto",
    "Deportivo Quirós"
  ],
  [
    "CA Azcuénaga",
    "CA El Nihuil"
  ],
  [
    "CA Dufaur",
    "CS Tabossi"
  ],
  [
    "CA Gouin",
    "Deportivo Coronel Baigorria"
  ],
  [
    "CA Purmamarca",
    "CA Villa Escolar"
  ],
  [
    "CA San Francisco de Alfarcito",
    "CS Las Mojarras"
  ],
  [
    "CA Camarones",
    "Deportivo Dalmacio Vélez"
  ],
  [
    "CA Moisés Ville",
    "CA Santa Anita"
  ],
  [
    "CA La Carolina",
    "CS Las Flores"
  ],
  [
    "CA Isla Martín García",
    "Deportivo Siján"
  ],
  [
    "CA La Angelita",
    "CA San Antonio de Litín"
  ],
  [
    "CA Concepción del Yaguareté Corá",
    "CS Barrio Sadop"
  ],
  [
    "CA Villa Tulumba",
    "Deportivo Tres Capones"
  ],
  [
    "CA Mar de las Pampas",
    "CA Coronel Mollinedo"
  ],
  [
    "CA Puerto Pirámides",
    "CS Puerto Delicia"
  ],
  [
    "CA Zenón Pereyra",
    "Deportivo Tres de Mayo"
  ],
  [
    "CA Villa General Belgrano",
    "CA Los Blancos"
  ],
  [
    "CA La Cumbrecita",
    "CS Los Conquistadores"
  ],
  [
    "CA Cachi",
    "Deportivo Río Pico"
  ],
  [
    "CA Iruya",
    "CA Fortín Olavarría"
  ],
  [
    "CA Tilcara",
    "CS La Maruja"
  ],
  [
    "CA Humahuaca",
    "Deportivo El Arañado"
  ],
  [
    "CA Tafí del Valle",
    "CA Arata"
  ],
  [
    "CA San Javier",
    "CS Loreto"
  ],
  [
    "CA Alderbridge ARG",
    "Deportivo Uriburu"
  ],
  [
    "CA Brinbridge ARG",
    "CA Ceibas"
  ],
  [
    "CA Cavorbridge ARG",
    "CS Nuestra Señora de Talavera"
  ],
  [
    "CA Dalenbridge ARG",
    "Deportivo Misión Chaqueña"
  ],
  [
    "CA Eldbridge ARG",
    "CA Gato Colorado"
  ],
  [
    "CA Faronbridge ARG",
    "CS Lomas de Vallejos"
  ],
  [
    "CA Galenbridge ARG",
    "Deportivo Villa Las Pirquitas"
  ],
  [
    "CA Havenbridge ARG",
    "CA Banderaló"
  ],
  [
    "CA Iverbridge ARG",
    "CS Piquillín"
  ],
  [
    "CA Jorinbridge ARG",
    "Deportivo General Alvear"
  ],
  [
    "CA Kalenbridge ARG",
    "CA Herlitzka"
  ],
  [
    "CA Liorbridge ARG",
    "CS Alijilán"
  ],
  [
    "CA Marinbridge ARG",
    "Deportivo Colonia Libertad"
  ],
  [
    "CA Navorbridge ARG",
    "CA Puerta de Corral Quemado"
  ],
  [
    "CA Orvenbridge ARG",
    "CS Chorotis"
  ],
  [
    "CA Pelorbridge ARG",
    "Deportivo Cerro Corá"
  ],
  [
    "CA Quarinbridge ARG",
    "CA Lapachito"
  ],
  [
    "CA Rivenbridge ARG",
    "CS Garruchos"
  ],
  [
    "CA Solenbridge ARG",
    "Deportivo Cavanagh"
  ],
  [
    "CA Tavorbridge ARG",
    "CA Nazareno"
  ],
  [
    "CA Uldenbridge ARG",
    "CS Barrio Costa Oeste"
  ],
  [
    "CA Varenbridge ARG",
    "Deportivo La Cesira"
  ],
  [
    "CA Wexbridge ARG",
    "CA Mechita"
  ],
  [
    "CA Yarenbridge ARG",
    "CS Italó"
  ],
  [
    "CA Zorinbridge ARG",
    "Deportivo La Tordilla"
  ],
  [
    "CA Aldermarch ARG",
    "CA Conscripto Bernardi"
  ],
  [
    "CA Brinmarch ARG",
    "CS Mártires"
  ],
  [
    "CA Cavormarch ARG",
    "Deportivo Villa Reducción"
  ],
  [
    "CA Dalenmarch ARG",
    "CA Villa San Justo"
  ],
  [
    "CA Eldmarch ARG",
    "CS Aldea San Antonio"
  ],
  [
    "CA Faronmarch ARG",
    "Deportivo Santa María"
  ],
  [
    "CA Galenmarch ARG",
    "CA Alta Italia"
  ],
  [
    "CA Havenmarch ARG",
    "CS Mutquin"
  ],
  [
    "CA Ivermarch ARG",
    "Deportivo Iglesia"
  ],
  [
    "FC Shirakawa",
    "Nihonbashi-Kayabachō FC"
  ],
  [
    "FC Shinshinotsu",
    "Imai SC"
  ],
  [
    "FC Makkari",
    "Zaisho FC"
  ],
  [
    "FC Rusutsu",
    "Kasagi SC"
  ],
  [
    "FC Akaigawa",
    "Kusano FC"
  ],
  [
    "FC Shimukappu",
    "Ajiharacho SC"
  ],
  [
    "FC Shosanbetsu",
    "Seki FC"
  ],
  [
    "FC Sarufutsu",
    "Shosanbetsu SC"
  ],
  [
    "FC Nakasatsunai",
    "Koshima FC"
  ],
  [
    "FC Sarabetsu",
    "Nagatoyomachi SC"
  ],
  [
    "FC Yomogita",
    "Yamatohama FC"
  ],
  [
    "FC Biei",
    "Horokanai SC"
  ],
  [
    "FC Niseko",
    "Ubuyama FC"
  ],
  [
    "FC Takayama",
    "Iheya SC"
  ],
  [
    "FC Magome",
    "Nagata FC"
  ],
  [
    "FC Ogimachi",
    "Mitsushima SC"
  ],
  [
    "FC Aldershore JPN",
    "Kawai FC"
  ],
  [
    "FC Brinshore JPN",
    "Akaigawa SC"
  ],
  [
    "FC Dalenshore JPN",
    "Nishiawakura FC"
  ],
  [
    "FC Eldshore JPN",
    "Takahara SC"
  ],
  [
    "FC Galenshore JPN",
    "Kitagawa FC"
  ],
  [
    "FC Havenshore JPN",
    "Otomo SC"
  ],
  [
    "FC Jorinshore JPN",
    "Nishiokoppe FC"
  ],
  [
    "FC Kalenshore JPN",
    "Tsukabaru SC"
  ],
  [
    "FC Marinshore JPN",
    "Ogawa FC"
  ],
  [
    "FC Navorshore JPN",
    "Izena SC"
  ],
  [
    "FC Pelorshore JPN",
    "Toyone FC"
  ]
]);
for(const [key,label] of nationalIdentity) geographic.set(key,label);
// BEGIN EXPANSION IDENTITY
const expansionIdentity = [
  [
    "ENG Regional 3-01",
    "Cowfold Wanderers"
  ],
  [
    "ENG Regional 3-02",
    "Sampford Peverell Wanderers"
  ],
  [
    "ENG Regional 3-03",
    "Butterwick Wanderers"
  ],
  [
    "ENG Regional 3-04",
    "Wingham Wanderers"
  ],
  [
    "ENG Regional 3-05",
    "Lavendon Wanderers"
  ],
  [
    "ENG Regional 3-06",
    "Biddenden Wanderers"
  ],
  [
    "ENG Regional 3-07",
    "Arne Wanderers"
  ],
  [
    "ENG Regional 3-08",
    "Wymeswold Wanderers"
  ],
  [
    "ENG Regional 3-09",
    "Trimdon Grange Wanderers"
  ],
  [
    "ENG Regional 3-10",
    "Bere Regis Wanderers"
  ],
  [
    "ENG Regional 3-11",
    "Winkleigh Wanderers"
  ],
  [
    "ENG Regional 3-12",
    "Flookburgh Wanderers"
  ],
  [
    "ENG Regional 4-01",
    "Ancaster Wanderers"
  ],
  [
    "ENG Regional 4-02",
    "Ninfield Wanderers"
  ],
  [
    "ENG Regional 4-03",
    "Brandesburton Wanderers"
  ],
  [
    "ENG Regional 4-04",
    "Shadoxhurst Wanderers"
  ],
  [
    "ENG Regional 4-05",
    "Cameley Wanderers"
  ],
  [
    "ENG Regional 4-06",
    "Haughley Wanderers"
  ],
  [
    "ENG Regional 4-07",
    "Dalston Wanderers"
  ],
  [
    "ENG Regional 4-08",
    "Buxton Wanderers"
  ],
  [
    "ENG Regional 4-09",
    "Burwash Wanderers"
  ],
  [
    "ENG Regional 4-10",
    "Beer Wanderers"
  ],
  [
    "ENG Regional 4-11",
    "North Duffield Wanderers"
  ],
  [
    "ENG Regional 4-12",
    "Heddon on the Wall Wanderers"
  ],
  [
    "ENG Regional 5-01",
    "Great Gransden Wanderers"
  ],
  [
    "ENG Regional 5-02",
    "Clarborough Wanderers"
  ],
  [
    "ENG Regional 5-03",
    "Cottingham Wanderers"
  ],
  [
    "ENG Regional 5-04",
    "Netheravon Wanderers"
  ],
  [
    "ENG Regional 5-05",
    "Byfield Wanderers"
  ],
  [
    "ENG Regional 5-06",
    "West Horsley Wanderers"
  ],
  [
    "ENG Regional 5-07",
    "Bacton Wanderers"
  ],
  [
    "ENG Regional 5-08",
    "Scissett Wanderers"
  ],
  [
    "ENG Regional 5-09",
    "Appleton Thorn Wanderers"
  ],
  [
    "ENG Regional 5-10",
    "Silverdale Wanderers"
  ],
  [
    "ENG Regional 5-11",
    "Pirton Wanderers"
  ],
  [
    "ENG Regional 5-12",
    "Marazion Wanderers"
  ],
  [
    "ENG Regional 6-01",
    "Belbroughton Wanderers"
  ],
  [
    "ENG Regional 6-02",
    "Brent Knoll Wanderers"
  ],
  [
    "ENG Regional 6-03",
    "Babworth Wanderers"
  ],
  [
    "ENG Regional 6-04",
    "Newton Ferrers Wanderers"
  ],
  [
    "ENG Regional 6-05",
    "Maiden Newton Wanderers"
  ],
  [
    "ENG Regional 6-06",
    "Orsett Wanderers"
  ],
  [
    "ENG Regional 6-07",
    "Garsington Wanderers"
  ],
  [
    "ENG Regional 6-08",
    "Abbotskerswell Wanderers"
  ],
  [
    "ENG Regional 6-09",
    "Cowfold County"
  ],
  [
    "ENG Regional 6-10",
    "Sampford Peverell County"
  ],
  [
    "ENG Regional 6-11",
    "Butterwick County"
  ],
  [
    "ENG Regional 6-12",
    "Wingham County"
  ],
  [
    "GER Regional 3-01",
    "SG Bütthard"
  ],
  [
    "GER Regional 3-02",
    "SG Bühren"
  ],
  [
    "GER Regional 3-03",
    "SG Tutow"
  ],
  [
    "GER Regional 3-04",
    "SG Leuchtenberg"
  ],
  [
    "GER Regional 3-05",
    "SG Demen"
  ],
  [
    "GER Regional 3-06",
    "SG Altefähr"
  ],
  [
    "GER Regional 3-07",
    "SG Reichardtswerben"
  ],
  [
    "GER Regional 3-08",
    "SG Ottenstein"
  ],
  [
    "GER Regional 3-09",
    "SG Schochwitz"
  ],
  [
    "GER Regional 3-10",
    "SG Görzig"
  ],
  [
    "GER Regional 3-11",
    "SG Unseburg"
  ],
  [
    "GER Regional 3-12",
    "SG Klein Gusborn"
  ],
  [
    "GER Regional 4-01",
    "SG Heinrichs"
  ],
  [
    "GER Regional 4-02",
    "SG Volkstedt"
  ],
  [
    "GER Regional 4-03",
    "SG Sulzfeld am Main"
  ],
  [
    "GER Regional 4-04",
    "SG Gersdorf"
  ],
  [
    "GER Regional 4-05",
    "SG Templiner Vorstadt"
  ],
  [
    "GER Regional 4-06",
    "SG Wolferode"
  ],
  [
    "GER Regional 4-07",
    "SG Radegast"
  ],
  [
    "GER Regional 4-08",
    "SG Pretzier"
  ],
  [
    "GER Regional 4-09",
    "SG Steinheid"
  ],
  [
    "GER Regional 4-10",
    "SG Hörselgau"
  ],
  [
    "GER Regional 4-11",
    "SG Frickenhausen"
  ],
  [
    "GER Regional 4-12",
    "SG Cochstedt"
  ],
  [
    "ESP Regional 3-01",
    "CF Orcheta"
  ],
  [
    "ESP Regional 3-02",
    "CF Los Arcos"
  ],
  [
    "ESP Regional 3-03",
    "CF Llano del Beal"
  ],
  [
    "ESP Regional 3-04",
    "CF El Pedernoso"
  ],
  [
    "ESP Regional 3-05",
    "CF Luintra"
  ],
  [
    "ESP Regional 3-06",
    "CF San Pedro"
  ],
  [
    "ESP Regional 3-07",
    "CF Mataporquera"
  ],
  [
    "ESP Regional 3-08",
    "CF Oltza"
  ],
  [
    "ESP Regional 3-09",
    "CF Ourol"
  ],
  [
    "ESP Regional 3-10",
    "CF Islantilla"
  ],
  [
    "ESP Regional 3-11",
    "CF Urbanización Todosol"
  ],
  [
    "ESP Regional 3-12",
    "CF San Martín de Elines"
  ],
  [
    "ESP Regional 4-01",
    "CF Bolbaite"
  ],
  [
    "ESP Regional 4-02",
    "CF Ríolobos"
  ],
  [
    "ESP Regional 4-03",
    "CF La Haba"
  ],
  [
    "ESP Regional 4-04",
    "CF Vilaxoán"
  ],
  [
    "ESP Regional 4-05",
    "CF Torà de Riubregós"
  ],
  [
    "ESP Regional 4-06",
    "CF Fonollosa"
  ],
  [
    "ESP Regional 4-07",
    "CF La Fuliola"
  ],
  [
    "ESP Regional 4-08",
    "CF S'Agaró"
  ],
  [
    "ESP Regional 4-09",
    "CF Fuencaliente"
  ],
  [
    "ESP Regional 4-10",
    "CF Cruïlles"
  ],
  [
    "ESP Regional 4-11",
    "CF Albocàsser"
  ],
  [
    "ESP Regional 4-12",
    "CF Montemolín"
  ],
  [
    "ITA Regional 3-01",
    "US Selvatelle"
  ],
  [
    "ITA Regional 3-02",
    "US Dese"
  ],
  [
    "ITA Regional 3-03",
    "AS Vallonga"
  ],
  [
    "ITA Regional 3-04",
    "US Borgo Massano"
  ],
  [
    "ITA Regional 3-05",
    "US Loreto Stazione"
  ],
  [
    "ITA Regional 3-06",
    "AS Cerratina"
  ],
  [
    "ITA Regional 3-07",
    "US Montelarco"
  ],
  [
    "ITA Regional 3-08",
    "US Casine"
  ],
  [
    "ITA Regional 3-09",
    "AS Capodarco"
  ],
  [
    "ITA Regional 3-10",
    "US Loreggiola"
  ],
  [
    "ITA Regional 3-11",
    "US Glorie"
  ],
  [
    "ITA Regional 3-12",
    "AS Campofiorenzo-California"
  ],
  [
    "ITA Regional 4-01",
    "US Sfaranda"
  ],
  [
    "ITA Regional 4-02",
    "US Progetto Case Coppito 3"
  ],
  [
    "ITA Regional 4-03",
    "AS Porcellengo"
  ],
  [
    "ITA Regional 4-04",
    "US Oscano"
  ],
  [
    "ITA Regional 4-05",
    "US Fornole"
  ],
  [
    "ITA Regional 4-06",
    "AS Montesardo"
  ],
  [
    "ITA Regional 4-07",
    "US Cerasolo"
  ],
  [
    "ITA Regional 4-08",
    "US Guinzano"
  ],
  [
    "ITA Regional 4-09",
    "AS Villa Caldari"
  ],
  [
    "ITA Regional 4-10",
    "US Scaltenigo"
  ],
  [
    "ITA Regional 4-11",
    "US Saletto-San Bartolomeo"
  ],
  [
    "ITA Regional 4-12",
    "AS Borzano"
  ],
  [
    "FRA Regional 3-01",
    "ES Sarreinsming"
  ],
  [
    "FRA Regional 3-02",
    "ES Portieux"
  ],
  [
    "FRA Regional 3-03",
    "ES Montfaucon"
  ],
  [
    "FRA Regional 3-04",
    "ES Jussy"
  ],
  [
    "FRA Regional 3-05",
    "ES Boué"
  ],
  [
    "FRA Regional 3-06",
    "ES Villedômer"
  ],
  [
    "FRA Regional 3-07",
    "ES Saint-Arnoult"
  ],
  [
    "FRA Regional 3-08",
    "ES Pontrieux"
  ],
  [
    "FRA Regional 3-09",
    "ES Marcilly-sur-Eure"
  ],
  [
    "FRA Regional 3-10",
    "ES Lamothe-Montravel"
  ],
  [
    "FRA Regional 3-11",
    "ES La Bohalle"
  ],
  [
    "FRA Regional 3-12",
    "ES Gumbrechtshoffen"
  ],
  [
    "FRA Regional 4-01",
    "ES Guarbecque"
  ],
  [
    "FRA Regional 4-02",
    "ES Chacé"
  ],
  [
    "FRA Regional 4-03",
    "ES Cars"
  ],
  [
    "FRA Regional 4-04",
    "ES Tessé-la-Madeleine"
  ],
  [
    "FRA Regional 4-05",
    "ES Saint-Rémy-en-Mauges"
  ],
  [
    "FRA Regional 4-06",
    "ES Saint-Paul-de-Jarrat"
  ],
  [
    "FRA Regional 4-07",
    "ES Saint-Jean-de-Losne"
  ],
  [
    "FRA Regional 4-08",
    "ES Saint-Amand-sur-Sèvre"
  ],
  [
    "FRA Regional 4-09",
    "ES Pérignat-sur-Allier"
  ],
  [
    "FRA Regional 4-10",
    "ES Montréal"
  ],
  [
    "FRA Regional 4-11",
    "ES Messigny-et-Vantoux"
  ],
  [
    "FRA Regional 4-12",
    "ES Luitré"
  ],
  [
    "BRA Regional 3-01",
    "Engenho Velho AC"
  ],
  [
    "BRA Regional 3-02",
    "Miguel Leão EC"
  ],
  [
    "BRA Regional 3-03",
    "Nova Aliança do Ivaí EC"
  ],
  [
    "BRA Regional 3-04",
    "São Sebastião do Rio Preto AC"
  ],
  [
    "BRA Regional 3-05",
    "Jardim Olinda EC"
  ],
  [
    "BRA Regional 3-06",
    "Carlos Gomes EC"
  ],
  [
    "BRA Regional 3-07",
    "Tupanci do Sul AC"
  ],
  [
    "BRA Regional 3-08",
    "Uru EC"
  ],
  [
    "BRA Regional 3-09",
    "Oliveira de Fátima EC"
  ],
  [
    "BRA Regional 3-10",
    "Lagoa Santa AC"
  ],
  [
    "BRA Regional 3-11",
    "Grupiara EC"
  ],
  [
    "BRA Regional 3-12",
    "Baixa do QuinQuim EC"
  ],
  [
    "BRA Regional 4-01",
    "Lagoa do Sal AC"
  ],
  [
    "BRA Regional 4-02",
    "Cachoeira de Goiás EC"
  ],
  [
    "BRA Regional 4-03",
    "Guabiju EC"
  ],
  [
    "BRA Regional 4-04",
    "União da Serra AC"
  ],
  [
    "BRA Regional 4-05",
    "André da Rocha EC"
  ],
  [
    "BRA Regional 4-06",
    "Paiva EC"
  ],
  [
    "BRA Regional 4-07",
    "Flora Rica AC"
  ],
  [
    "BRA Regional 4-08",
    "Montauri EC"
  ],
  [
    "BRA Regional 4-09",
    "Vila Punaú EC"
  ],
  [
    "BRA Regional 4-10",
    "Zabelê AC"
  ],
  [
    "BRA Regional 4-11",
    "Santa Tereza EC"
  ],
  [
    "BRA Regional 4-12",
    "Pinheiro EC"
  ],
  [
    "ARG Regional 3-01",
    "CS Pronunciamiento"
  ],
  [
    "ARG Regional 3-02",
    "CA Embajador Martini"
  ],
  [
    "ARG Regional 3-03",
    "CA Puerto Leoni"
  ],
  [
    "ARG Regional 3-04",
    "CS San Gustavo"
  ],
  [
    "ARG Regional 3-05",
    "CA Carmensa"
  ],
  [
    "ARG Regional 3-06",
    "CA Las Ovejas"
  ],
  [
    "ARG Regional 3-07",
    "CS Costasacate"
  ],
  [
    "ARG Regional 3-08",
    "CA Ingeniero Giagnoni"
  ],
  [
    "ARG Regional 3-09",
    "CA Quirós"
  ],
  [
    "ARG Regional 3-10",
    "CS El Nihuil"
  ],
  [
    "ARG Regional 3-11",
    "CA Tabossi"
  ],
  [
    "ARG Regional 3-12",
    "CA Coronel Baigorria"
  ],
  [
    "ARG Regional 4-01",
    "CS Villa Escolar"
  ],
  [
    "ARG Regional 4-02",
    "CA Las Mojarras"
  ],
  [
    "ARG Regional 4-03",
    "CA Dalmacio Vélez"
  ],
  [
    "ARG Regional 4-04",
    "CS Santa Anita"
  ],
  [
    "ARG Regional 4-05",
    "CA Las Flores"
  ],
  [
    "ARG Regional 4-06",
    "CA Siján"
  ],
  [
    "ARG Regional 4-07",
    "CS San Antonio de Litín"
  ],
  [
    "ARG Regional 4-08",
    "CA Barrio Sadop"
  ],
  [
    "ARG Regional 4-09",
    "CA Tres Capones"
  ],
  [
    "ARG Regional 4-10",
    "CS Coronel Mollinedo"
  ],
  [
    "ARG Regional 4-11",
    "CA Puerto Delicia"
  ],
  [
    "ARG Regional 4-12",
    "CA Tres de Mayo"
  ],
  [
    "POR Regional 3-01",
    "AD Beringel"
  ],
  [
    "POR Regional 3-02",
    "AD Ervedosa do Douro"
  ],
  [
    "POR Regional 3-03",
    "GD Espargo"
  ],
  [
    "POR Regional 3-04",
    "AD Castelo Branco"
  ],
  [
    "POR Regional 3-05",
    "AD Ota"
  ],
  [
    "POR Regional 3-06",
    "GD Fonte Bastardo"
  ],
  [
    "POR Regional 3-07",
    "AD Gandra"
  ],
  [
    "POR Regional 3-08",
    "AD Montalvo"
  ],
  [
    "POR Regional 3-09",
    "GD Montalvinho"
  ],
  [
    "POR Regional 3-10",
    "AD Santa Bárbara"
  ],
  [
    "POR Regional 3-11",
    "AD Comporta"
  ],
  [
    "POR Regional 3-12",
    "GD Tadim"
  ],
  [
    "NED Regional 3-01",
    "SV Nieuw-Wehl"
  ],
  [
    "NED Regional 3-02",
    "VV Nieuw-Roden"
  ],
  [
    "NED Regional 3-03",
    "SV Heusden"
  ],
  [
    "NED Regional 3-04",
    "SV De Kieviet"
  ],
  [
    "NED Regional 3-05",
    "VV Westerlee"
  ],
  [
    "NED Regional 3-06",
    "SV Loosbroek"
  ],
  [
    "NED Regional 3-07",
    "SV Hollum"
  ],
  [
    "NED Regional 3-08",
    "VV Vijlen"
  ],
  [
    "NED Regional 3-09",
    "SV Ulrum"
  ],
  [
    "NED Regional 3-10",
    "SV Sint Joost"
  ],
  [
    "NED Regional 3-11",
    "VV Hooge Mierde"
  ],
  [
    "NED Regional 3-12",
    "SV Handel"
  ],
  [
    "JPN Regional 3-01",
    "Nihonbashi-Kayabachō SC"
  ],
  [
    "JPN Regional 3-02",
    "Imai United"
  ],
  [
    "JPN Regional 3-03",
    "Shimukappu SC"
  ],
  [
    "JPN Regional 3-04",
    "Zaisho SC"
  ],
  [
    "JPN Regional 3-05",
    "Kasagi United"
  ],
  [
    "JPN Regional 3-06",
    "Umeda SC"
  ],
  [
    "JPN Regional 3-07",
    "Kusano SC"
  ],
  [
    "JPN Regional 3-08",
    "Ajiharacho United"
  ],
  [
    "JPN Regional 3-09",
    "Shirasawa SC"
  ],
  [
    "JPN Regional 3-10",
    "Seki SC"
  ],
  [
    "JPN Regional 3-11",
    "Shosanbetsu United"
  ],
  [
    "JPN Regional 3-12",
    "Shimonakatsukawa SC"
  ]
];
for(const [key,label] of expansionIdentity) geographic.set(key,label);
// END EXPANSION IDENTITY
// Real rural place names; club identities and simulation remain fictional.
// This catalog is presentation-only; the array order is tied to the existing WORLD/RO_LISTS keys.
const catalog={
 ROU:["FC Biertan","FC Viscri","FC Săpânța","FC Ciocănești","FC Rimetea","FC Câlnic","FC Breb","FC Botiza","FC Prislop","FC Densuș","FC Măldărești","FC Cucuteni","FC Corbi","FC Lerești","FC Fundata","FC Jurilovca","FC Alma","FC Giacăș","FC Șmig","FC Alțina","FC Benești","FC Ghijasa de Sus","FC Apoldu de Jos","FC Sângătin","FC Arpașu de Jos","FC Arpașu de Sus","FC Noul Român","FC Ațel","FC Dupuș","FC Axente Sever","FC Agârbiciu","FC Șoala","FC Bazna","FC Boian","FC Velț","FC Bârghiș","FC Apoș","FC Ighișu Vechi","FC Pelișor","FC Vecerd","FC Zlagna","FC Dârlos","FC Curciu","FC Gura Râului","FC Hoghilag","FC Prod","FC Valchid","FC Iacobeni","FC Movile","FC Netuș","FC Noiștat","FC Stejărișu","FC Jina","FC Laslea","FC Mălâncrav","FC Nou Săsesc","FC Roandola","FC Loamneș","FC Alămor","FC Armeni","FC Hașag","FC Sădinca"],
 ENG:["Bibury FC","Castle Combe FC","Adlestrop FC","Aldsworth FC","Amberley FC","Ampney Crucis FC","Ascott-under-Wychwood FC","Asthall FC","Bledington FC","Blockley FC","Bourton-on-the-Hill FC","Broad Campden FC","Chadlington FC","Chalford FC","Chedworth FC","Churchill FC","Clanfield FC","Colesbourne FC","Coln St Aldwyns FC","Combe FC","Compton Abdale FC","Daglingworth FC","Donnington FC","Dumbleton FC","Duntisbourne Abbots FC","Duntisbourne Leer FC","Duntisbourne Rouse FC","Eastleach FC","Ebrington FC","Filkins FC","Frampton on Severn FC","Great Rissington FC","Great Tew FC","Guiting Power FC","Ilmington FC","Kelmscott FC","Kemble FC","Little Rissington FC","Longborough FC","Lower Slaughter FC"],
 ESP:["Patones CF","Abejar CF","Adradas CF","Alconaba CF","Alcubilla de Avellaneda CF","Alcubilla de las Peñas CF","Aldealafuente CF","Aldealices CF","Aldealpozo CF","Aldealseñor CF","Aldehuela de Periáñez CF","Las Aldehuelas CF","Alentisque CF","Aliud CF","Almajano CF","Almaluez CF","Almarza CF","Almazul CF","Almenar de Soria CF","Alpanseque CF","Arancón CF","Arenillas CF","Arévalo de la Sierra CF","Ausejo de la Sierra CF","Baraona CF","Barca CF","Barcones CF","Bayubas de Abajo CF","Bayubas de Arriba CF","Beratón CF","Blacos CF","Bliecos CF","Borjabad CF","Borobia CF","Buberos CF","Buitrago CF","Cabrejas del Campo CF","Cabrejas del Pinar CF","Calatañazor CF","Caltojar CF"],
 ITA:["AC Castelmezzano","AC Calascio","AC Canistro","AC Accettura","AC Ginestra","AC Pietrapertosa","AC Rapone","AC Caccuri","AC Castelsilano","AC Cerisano","AC Crucoli","AC Ferruzzano","AC Fiumefreddo Bruzio","AC Gerace","AC Monasterace","AC Morano Calabro","AC Pazzano","AC Riace","AC Roghudi","AC Roseto Capo Spulico","AC San Demetrio Corone","AC Santa Severina","AC Scilla","AC Sellia","AC Stilo","AC Atena Lucana","AC Caselle in Pittari","AC Castello del Matese","AC Castelpoto","AC Chiusano di San Domenico","AC Circello","AC Conca della Campania","AC Letino","AC Montefusco","AC Pietraroja","AC Pisciotta","AC Pollica","AC Ruviano","AC San Mauro Cilento","AC Sant'Arcangelo Trimonte"],
 GER:["FC Ramsau bei Berchtesgaden","FC Ainring","FC Anger","FC Bayerisch Gmain","FC Schneizlreuth","FC Thundorf","FC Feldkirchen","FC Perach","FC Straß","FC Ulrichshögl","FC Adelstetten","FC Bicheln","FC Bruch","FC Gessenhart","FC Hammerau","FC Hausmoning","FC Heidenpoint","FC Thundorfer Mühle","FC Wenig","FC Wiesbach","FC Winkeln","FC Aufham","FC Höglwörth","FC Steinhögl","FC Vachenlueg","FC Hadermarkt","FC Hainham","FC Högl","FC Holzhausen","FC Irlberg","FC Jechling","FC Moosbacherau","FC Prasting","FC Reitberg","FC Stockham","FC Stoißberg"],
 FRA:["FC Gordes","FC Aiguèze","FC Ainhoa","FC Angles-sur-l'Anglin","FC Ansouis","FC Apremont-sur-Allier","FC Arlempdes","FC Ars-en-Ré","FC Aubeterre-sur-Dronne","FC Autoire","FC Auvillar","FC Balazuc","FC Barfleur","FC Bargème","FC Baume-les-Messieurs","FC Belcastel","FC Bergheim","FC Beuvron-en-Auge","FC Beynac-et-Cazenac","FC Blangy-le-Château","FC Blesle","FC Bonneval-sur-Arc","FC Brousse-le-Château","FC Bruniquel","FC Camon","FC Candes-Saint-Martin","FC Capdenac-le-Haut","FC Cardaillac","FC Carennac","FC Castelnau-de-Montmiral","FC Castelnaud-la-Chapelle","FC Castelnou","FC Charroux","FC Château-Chalon","FC Châteauneuf","FC Coaraze"],
 BRA:["Amarantina FC","Antônio Pereira FC","Cachoeira do Campo FC","Engenheiro Correia FC","Glaura FC","Lavras Novas FC","Miguel Burnier FC","Rodrigo Silva FC","Santa Rita de Ouro Preto FC","Santo Antônio do Leite FC","São Bartolomeu FC","Santo Antônio do Salto FC","Três Barras da Estrada Real FC","Milho Verde FC","São Gonçalo do Rio das Pedras FC","Vila Deputado Augusto Clementino FC","Pedro Lessa FC","Capivari FC","Bandeirantes FC","Cachoeira do Brumado FC","Camargos FC","Cláudio Manoel FC","Furquim FC","Monsenhor Horta FC"],
 ARG:["CA Villa Traful","CA Altamira","CA Bahía San Blas","CA Los Pocitos","CA Beruti","CA Copetonas","CA Barker","CA Carlos Keen","CA Crotto","CA Azcuénaga","CA Dufaur","CA Gouin","CA Purmamarca","CA San Francisco de Alfarcito","CA Camarones","CA Moisés Ville","CA La Carolina","CA Isla Martín García","CA La Angelita","CA Concepción del Yaguareté Corá","CA Villa Tulumba","CA Mar de las Pampas","CA Puerto Pirámides","CA Zenón Pereyra"],
 MEX:["Real de Catorce CF","Suytunchén CF","Yaxché Casares CF","Cheumán CF","Chalmuch CF","Dzibilchaltún CF","Dzidzilché CF","Dzoyaxché CF","Hunxectamán CF","Kikteil CF","Noc Ac CF","Petac CF","Sac-Nicté CF","San Antonio Hool CF","San Ignacio Tesip CF","Santa María Chi CF"],
 USA:["Peacham SC","Burke Hollow SC","East Hardwick SC","East Lyndon SC","East Ryegate SC","East St. Johnsbury SC","Lower Waterford SC","Lyndon Corner SC","Mackville SC","McIndoe Falls SC","Passumpsic SC","Ryegate Corner SC","South Kirby SC","South Ryegate SC","St. Johnsbury Center SC","Upper Waterford SC"],
 JPN:["FC Shirakawa","FC Shinshinotsu","FC Shimamaki","FC Makkari","FC Rusutsu","FC Kamoenai","FC Akaigawa","FC Shimukappu","FC Otoineppu","FC Shosanbetsu","FC Sarufutsu","FC Nishiokoppe","FC Nakasatsunai","FC Sarabetsu","FC Tsurui","FC Yomogita"],
 KOR:["Hahoe FC","Yangdong FC","Hajang FC","Nogok FC","Miro FC","Gagok FC","Singi FC","Hwachon FC","Duchon FC","Naechon FC","Seoseok FC","Bukbang FC","Gangnim FC","Mitan FC","Bangnim FC","Bongpyeong FC"],
 MAR:["AS Imlil","AS Abadou","AS Aghbar","AS Aït Aadel","AS Aït Faska","AS Aït Hkim Aït Yzid","AS Aït Sidi Daoud","AS Amghras","AS Anougal","AS Asni","AS Azgour","AS Dar Jamaa","AS Ghmate","AS Ighil","AS Iguerferouane","AS Ijoukak"],
 EGY:["Tunis SC","Abhit SC","Abjij SC","Abu Dinqash SC","Abu Jandir SC","Abu Junshu SC","Abu Kisah SC","Abu Salih SC","Abu Sir Difinnu SC","Al Ajamiyin SC","Al Alam SC","Al Amiriyah SC","Aslan SC","Al Aziziyah SC","Fidimin SC","Qasr Qarun SC"],
 RSA:["Nieu-Bethesda FC","Hogsback FC","Rhodes FC","Thornhill FC","Leipoldtville FC","Elands Bay FC","Graafwater FC","Coffee Bay FC","Chintsa FC","Qolora Mouth FC","Haga-Haga FC","Rietbron FC","Klipplaat FC","Wupperthal FC","Salem FC","Krakeelrivier FC"],
 AUS:["Gundaroo FC","Binalong FC","Bookham FC","Bowning FC","Sutton FC","Wee Jasper FC","Burrinjuck FC","Wallaroo FC","Murrumbateman FC","Bredbo FC","Dalgety FC","Delegate FC","Numeralla FC","Bibbenluke FC","Cathcart FC","Jerangle FC"],
 NZL:["Ōkārito AFC","Ōtira AFC","Ikamatua AFC","Tōtara Flat AFC","Ahaura AFC","Ngahere AFC","Jacksons AFC","Whataroa AFC","Harihari AFC","Punakaiki AFC","Moana AFC","Ruatapu AFC","Kaniere AFC","Bruce Bay AFC","Haast AFC","Fox Glacier AFC"]
};
// Keep the previous fictional labels of non-playable countries; use a neutral FC prefix.
const neutral=['FC ',['Alder','Fern','Hazel','Willow','Clover','Birch','Ash','Heather'],[' Hollow',' Glen',' Brook',' Farm',' Meadow',' Ridge',' Vale',' Hamlet'],''];
const rural=new Map(), codes=new Map(), collisions=[];
for(const l of LEGACY_WORLD_2917){
 const code=l[1], list=catalog[code];
 const rows=code==='ROU'?LEGACY_RO_2917.flat().map(x=>x[0]):[...l[4],...(l[5]?.[2]||[])];
 const unique=[...new Set(rows)];
 if(list&&list.length!==unique.length)throw Error('Catalog rural nealiniat: '+code);
 unique.forEach((original,i)=>{const [prefix,a,b,sep]=neutral;const local=list?list[i]:prefix+a[i%a.length]+sep+b[Math.floor(i/a.length)%b.length]+(i>=a.length*b.length?' '+(Math.floor(i/(a.length*b.length))+1):'')+' '+code;if(rural.has(original)){collisions.push(original);return;}rural.set(original,local);codes.set(original,code);});
}
const competitions=['Liga 1','Liga 2','Liga 3','Liga 4','Cupa națională','Supercupa','Liga de Elită','Cupa Federațiilor','Cupa Orizont'];
const safeName=v=>typeof v==='string'&&v.trim().length>=2&&v.trim().length<=48&&!/[\x00-\x1f\x7f<>"`\u202a-\u202e\u2066-\u2069]/u.test(v);
const cleanName=v=>{if(!safeName(v))throw Error('Introdu un nume de 2–48 caractere, fără caractere de control sau marcaje HTML.');return v.trim().normalize('NFC');};
const own=(o,k)=>o&&Object.hasOwn(o,k);
const keyValid=k=>typeof k==='string'&&k.length<=120&&!['__proto__','constructor','prototype'].includes(k);
function editorData(s,create=false){if(!s)return null;if(!s[NS]&&create)s[NS]={v:VERSION,rural:false,clubs:{},competitions:{},custom:false,simulation:false};return s[NS]||null;}
function validEditor(s){const x=editorData(s);if(!x)return;if(x.v!==VERSION||typeof x.rural!=='boolean'||typeof x.custom!=='boolean'||typeof x.simulation!=='boolean')throw Error('Metadate World Editor invalide');for(const [field,limit] of [['clubs',3400],['competitions',competitions.length]]){const o=x[field];if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length>limit)throw Error('Editor: listă invalidă');for(const [k,v] of Object.entries(o)){if(!keyValid(k)||!safeName(v)||(field==='competitions'&&!competitions.includes(k)))throw Error('Editor: denumire invalidă');}}}
const baseValidate=validateSave;validateSave=function(s){baseValidate(s);validEditor(s);MFStudio.historyValid(s);};
function foundedName(s){return s&&!s.takeover?s.teams[0]?.name:null;}
function defaultClubLabel(s,n){
 const x=editorData(s);
 if(s?.geographyVersion===1&&n!==foundedName(s))return geographic.get(n)||n;
 return (x?.rural?rural.get(n):null)||n;
}
function displayClub(s,n){
 const x=editorData(s);
 return own(x?.clubs,n)?x.clubs[n]:defaultClubLabel(s,n);
}
// Presentation-only abbreviations; don't modify hashes, keys or team records.
const baseCrest=crest;crest=function(id,size){const name=teamName(id),label=displayClub(state,name),html=baseCrest(id,size);return label===name?html:html.replace('>'+esc(initials(name))+'</text>','>'+esc(initials(label))+'</text>');};
const baseBadge=clubBadge174;clubBadge174=function(name,unknown){const label=displayClub(state,name),html=baseBadge(name,unknown);return label===name?html:html.replace('>'+esc(initials(name))+'</span>','>'+esc(initials(label))+'</span>').replace('title="'+esc(name)+'"','title="'+esc(label)+'"').replace('aria-label="'+esc(name)+'"','aria-label="'+esc(label)+'"');};
// Editor metadata is stored inside career, never in the purchase flag.
const baseNew=newGame;newGame=function(...args){baseNew(...args);editorData(state,true).rural=state.world2917!==1;save();};
// Session-only demo; not a commercial entitlement.
const hasPro=()=>MFStudio.hasPro();
let studioProduct=null;
globalThis.mfHasProDemo=()=>hasPro()||MFStudio.hasAdvanced();
function allowed(scope='editor'){if(MFStudio.catalogOnly)throw Error('Editorul este suspendat.');if(studioProduct?!MFStudio.hasProduct(studioProduct):['tools','long'].includes(scope)?!(hasPro()||MFStudio.hasAdvanced()):!hasPro())throw Error('Activează dreptul corespunzător din MF Store.');if(!state)throw Error('Deschide mai întâi o carieră.');if((state.live&&scope!=='long')||seasonWorker176||diagWorker29)throw Error('Încheie meciul sau simularea înainte de editare.');if(noSave)throw Error('Salvarea nu este disponibilă în acest mod.');assertWriter2915();}
function aliases(s,base){
 const x=editorData(s),m=new Map(base),founded=foundedName(s);
 if(s?.geographyVersion===1&&founded)m.delete(founded);
 if(x){for(const [k,v] of Object.entries(x.clubs))m.set(k,v);for(const [k,v] of Object.entries(x.competitions))m.set(k,v);}
 return m;
}
const rxEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function compileMapper(m){if(!m.size)return null;const terms=[...m.keys()].filter(k=>k&&keyValid(k)&&m.get(k)!==k).sort((a,b)=>b.length-a.length);if(!terms.length)return null;const rx=new RegExp('(?<![\\p{L}\\p{N}])(?:'+terms.map(rxEscape).join('|')+')(?![\\p{L}\\p{N}])','gu');return text=>text.replace(rx,k=>m.get(k));}
const geographicMapper=compileMapper(geographic),ruralMapper=compileMapper(rural);
function makeMapper(s,wizard=false){
 if(wizard)return geographicMapper;
 const x=editorData(s),geo=s?.geographyVersion===1;
 const base=geo?geographic:x?.rural?rural:null;
 const custom=x&&(Object.keys(x.clubs).length||Object.keys(x.competitions).length);
 if(custom||(geo&&geographic.has(foundedName(s))))return compileMapper(aliases(s,base));
 return geo?geographicMapper:x?.rural?ruralMapper:null;
}
let mapper=null;
const seen=new WeakMap();
function applyTree(root,map=mapper){if(!root||!map)return;const change=n=>{const el=n.parentElement;if(!el||el.closest('script,style,textarea,input,[contenteditable], [data-mf-editor]'))return;const prev=seen.get(n);const source=prev&&prev.last===n.data?prev.source:n.data;const next=map(source);if(next!==n.data){if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.value;n.data=next;}seen.set(n,{source,last:next});};if(root.nodeType===3){change(root);return;}const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())change(walker.currentNode);}
const roots=()=>['view','top','playbar'].map(id=>document.getElementById(id)).filter(Boolean);
const observer=new MutationObserver(records=>{if(!mapper)return;observer.disconnect();try{for(const r of records){if(r.type==='characterData')applyTree(r.target);else for(const node of r.addedNodes)applyTree(node);}}finally{observe();}});
function observe(){if(!mapper)return;for(const root of roots())observer.observe(root,{childList:true,subtree:true,characterData:true});}
function refreshMapper(){observer.disconnect();mapper=makeMapper(state,!state&&!!setup171);for(const root of roots())applyTree(root);observe();}
// Preserve home slot labels per career, including old careers, instead of mapping all home text.
globalThis.mfSlotName2913=(s,n)=>editorData(s)||s.geographyVersion===1?displayClub(s,n):!s.fictional&&s.takeover?(LEGACY_BRANDS[hashHue(n)]||n):n;
const baseSummary=transferSummary2912;transferSummary2912=function(s){const tpl=document.createElement('template');tpl.innerHTML=baseSummary(s);const m=makeMapper(s);if(m)applyTree(tpl.content,m);return tpl.innerHTML;};
const baseRender=render;render=function(){observer.disconnect();baseRender();refreshMapper();if(state){const badge=document.getElementById('mfweBadge');if(badge)badge.remove();const x=editorData(state);{const b=document.createElement('small');b.id='mfweBadge';b.className='mfwe-badge';b.textContent=x?.simulation?'CARIERĂ SANDBOX · PERSONALIZATĂ':x?.custom?'CARIERĂ AUTENTICĂ · IDENTITATE PERSONALIZATĂ':'CARIERĂ AUTENTICĂ';document.getElementById('subline')?.after(b);}}};
const searchName=value=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('ro');
function clubList(){return [...state.teams,...state.foreign].sort((a,b)=>(a.country||state.country).localeCompare(b.country||state.country,'ro')||a.div-b.div||displayClub(state,a.name).localeCompare(displayClub(state,b.name),'ro'));}
function players(t){return t.id===0?[...state.squad,...(state.youth||[])]:t.sq||[];}
function findClub(id){return id===''?null:T(Number(id));}
function occupied(p){return !!(p.loanIn||(state.loans||[]).some(l=>l.p?.id===p.id)||(state.market||[]).some(q=>q.id===p.id)||(state.offers||[]).some(q=>q.pid===p.id||q.player===p.id||q.playerId===p.id)||(delegation241().pending||[]).some(q=>JSON.stringify(q).includes('"'+p.id+'"')));}

function aliasEdit(field,key,before,next,value,subject){
 const current=editorData(state)?.[field];
 if(value===null?!own(current,key):before===next)return null;
 return {
  subject, changes:[['Denumire',before,next]], summary:'Salvat local: '+next+'.',
  apply(){
   const data=editorData(state,true);
   if(value===null)delete data[field][key];
   else data[field][key]=value;
   data.custom=true;
  },
  verify(saved){
   const entries=editorData(saved)?.[field];
   return value===null?!own(entries,key):own(entries,key)&&entries[key]===value;
  }
 };
}
function planNameEdit(mode,teamId,compKey,value){
 if(mode==='competition'){
  if(!competitions.includes(compKey))throw Error('Competiție invalidă.');
  const before=editorData(state)?.competitions[compKey]||compKey;
  const next=value===null?compKey:cleanName(value);
  return aliasEdit('competitions',compKey,before,next,value===null?null:next,compKey);
 }
 const t=findClub(teamId);
 if(!t||!keyValid(t.name))throw Error('Club indisponibil.');
 const all=[...state.teams,...state.foreign];
 if(all.filter(c=>c.name===t.name).length!==1)throw Error('Acest club nu poate fi redenumit în siguranță.');
 const before=displayClub(state,t.name);
 const next=value===null?defaultClubLabel(state,t.name):cleanName(value);
 if(all.some(c=>c!==t&&searchName(displayClub(state,c.name))===searchName(next)))throw Error('Există deja un club cu acest nume.');
 return aliasEdit('clubs',t.name,before,next,value===null?null:next,before);
}
function planPlayerEdit(id,pid,name,ovr,pot,extras={}){
 const t=findClub(id),p=t&&players(t).find(q=>q.id===pid);
 if(!p)throw Error('Jucător indisponibil.');
 const n=cleanName(name),rating=Number(ovr),potential=Number(pot),min=t.id===0?20:40,max=99;
 if(String(ovr).trim()===''||String(pot).trim()==='')throw Error('Completează ratingul și potențialul.');
 if(occupied(p))throw Error('Jucător implicat în piață, împrumut sau decizie staff. Încheie operațiunea înainte de editare.');
 if(!Number.isInteger(rating)||rating<min||rating>max||!Number.isInteger(potential)||potential<rating||potential>99)throw Error(`Rating ${min}–${max}; potențial între rating și 99.`);
 if(rural.has(n)||competitions.includes(n))throw Error('Acest nume este rezervat. Alege alt nume.');
 const junior=t.id===0&&state.youth?.includes(p);
 const age=extras.age===undefined?p.age:MFStudio.safeInt(extras.age,Math.min(junior?14:16,p.age),Math.max(junior?18:45,p.age),'Vârstă');
 const senior=(t.id!==0||state.squad.includes(p))&&!p.loanIn;
 const wage=senior&&extras.wage!==undefined?MFStudio.safeInt(extras.wage,0,Math.max(10000000,p.wage),'Salariu săptămânal'):p.wage;
 const cy=senior&&extras.cy!==undefined?MFStudio.safeInt(extras.cy,0,Math.max(10,p.cy||0),'Durată contract'):p.cy;
 const fields=[['Nume',p.name,n],['Rating',p.ovr,rating],['Potențial',p.pot,potential],['Vârstă',p.age,age],['Salariu / săpt.',p.wage,wage],['Ani contract',p.cy,cy]];
 const baseKeys=Object.keys(ATTRS[p.pos]);const offsets={...p.at};const tactical={...p.extra};
 let baseChanged=false,extraChanged=false;
 for(const k of baseKeys){if(extras.attrs?.[k]===undefined)continue;const val=MFStudio.safeInt(extras.attrs[k],-Math.max(30,Math.abs(p.at?.[k]||0)),Math.max(30,Math.abs(p.at?.[k]||0)),ATTR_NAME[k]);if(val!==(p.at?.[k]||0)){baseChanged=true;offsets[k]=val;}}
 if(baseChanged){const mean=baseKeys.reduce((a,k)=>a+(offsets[k]||0)*ATTRS[p.pos][k],0);for(const k of baseKeys){offsets[k]=Math.round((offsets[k]||0)-mean);if(Math.abs(offsets[k])>Math.max(30,Math.abs(p.at?.[k]||0)))throw Error('Abaterile de bază sunt prea mari după recentrare. Redu diferențele.');fields.push([ATTR_NAME[k]+' · abatere OVR',p.at?.[k]||0,offsets[k]]);}}
 for(const k of Object.keys(EX_NAMES)){if(extras.tactical?.[k]===undefined)continue;const prev=p.extra?.[k]??((hashHue(p.id+k)%19)-9),val=MFStudio.safeInt(extras.tactical[k],-Math.max(30,Math.abs(prev)),Math.max(30,Math.abs(prev)),EX_NAMES[k]);if(val!==prev){extraChanged=true;tactical[k]=val;fields.push([EX_NAMES[k]+' · abatere OVR',prev,val]);}}
 const simulation=fields.slice(1).some(([,a,b])=>a!==b);
 const changes=fields.filter(([,before,after])=>before!==after);
 if(!changes.length)return null;
 if(simulation&&state.fired)throw Error('Nu edita simularea unui club după demitere.');
 let expectedValue;
 return {
  subject:p.name, changes, simulation, summary:'Salvat local: '+n+'.',
  apply(){
   p.name=n;
   if(simulation){
    const oldWage=p.wage;p.ovr=rating;p.pot=potential;p.age=age;
    if(senior){p.wage=wage;p.cy=cy;if(t.id===0&&wage!==oldWage)noteWages178('Studio · jucători',oldWage,wage);}
    if(baseChanged)p.at=offsets;
    if(extraChanged){stableExtra(p,t.cc||activeCode());Object.assign(p.extra,tactical);}
    reprice(p);if(t.id!==0){p.rel=rating-t.base;syncAISquad(t);}
   }
   expectedValue=p.value;
   const data=editorData(state,true);
   data.custom=true;
   if(simulation)data.simulation=true;
  },
  verify(saved){
   const team=[...saved.teams,...saved.foreign].find(x=>x.id===t.id);
   const roster=t.id===0?[...saved.squad,...(saved.youth||[])]:team?.sq||[];
   const q=roster.find(x=>x.id===pid);
   return q?.name===n&&q.ovr===rating&&q.pot===potential&&q.age===age&&q.value===expectedValue&&(!senior||q.wage===wage&&q.cy===cy)&&(!baseChanged||baseKeys.every(k=>q.at?.[k]===offsets[k]))&&(!extraChanged||Object.entries(tactical).every(([k,v])=>q.extra?.[k]===v));
  }
 };
}
function planResetNames(){
 const data=editorData(state);
 if(!data)return null;
 const counts=[['Cluburi',Object.keys(data.clubs).length],['Competiții',Object.keys(data.competitions).length]];
 const changes=counts.filter(([,count])=>count).map(([label,count])=>[label,count+' personalizate','Denumiri implicite']);
 if(!changes.length)return null;
 return {
  subject:'Denumirile carierei', changes, summary:'Salvat local. Denumirile au fost resetate.',
  apply(){data.clubs={};data.competitions={};},
  verify(saved){
   const entries=editorData(saved);
   return !!entries&&!Object.keys(entries.clubs).length&&!Object.keys(entries.competitions).length;
  }
 };
}

// All changes use the existing confirmed-save path. Never alter the normal match engine.
function sandboxPlan(subject,changes,apply,verify,simulation=true){
 changes=changes.filter(([,a,b])=>a!==b);if(!changes.length)return null;
 if(simulation&&state.fired)throw Error('Nu edita simularea unui club după demitere.');
 return {subject,changes,simulation,summary:'Salvat local: '+subject+'.',apply(){apply();const meta=editorData(state,true);meta.custom=true;if(simulation)meta.simulation=true;},verify(saved){return !!saved.worldEditor2913?.custom&&(!simulation||saved.worldEditor2913.simulation)&&verify(saved);}};
}
function planFinanceEdit(values){
 const c=state.club,budget=MFStudio.safeInt(values.budget,Math.min(-1000000000,Math.floor(c.budget)),Math.max(10000000000,Math.ceil(c.budget)),'Sold'),oldDebt=c.debt||0,debt=MFStudio.safeInt(values.debt,0,Math.max(10000000000,oldDebt),'Credit bancar');
 const owner=values.owner;if(!Object.hasOwn(OWNER178,owner))throw Error('Proprietar invalid.');
 if(debt!==oldDebt&&(c.stadiumDebt178>0||(c.recovery27?.principal||0)>0||(c.recovery27?.interestDue||0)>0||c.recovery27?.active))throw Error('Datoria dedicată stadionului sau redresării nu poate fi editată. Folosește mecanismele normale.');
 return sandboxPlan('Finanțele clubului',[['Sold',c.budget,budget],['Credit bancar',oldDebt,debt],['Proprietar',c.ownerType178||'business',owner]],()=>{
  if(debt!==oldDebt){c.debt=debt;logFin('Studio Sandbox · credit',{loan:debt-oldDebt});}
  const delta=budget-c.budget;if(delta!==0)logFin('Studio Sandbox · ajustare capital',delta>0?{equity:delta}:{owner:delta});c.ownerType178=owner;
 },saved=>saved.club.budget===budget&&(saved.club.debt||0)===debt&&saved.club.ownerType178===owner);
}
function planSponsorEdit04(values){
 const c=state.club,old=c.sponsor||sponsorOffers(c.fans)[0],name=cleanName(values.name),weekly=MFStudio.safeInt(values.weekly,0,100000000,'Sumă pe etapă'),win=MFStudio.safeInt(values.win,0,100000000,'Bonus victorie'),top3=MFStudio.safeInt(values.top3,0,1000000000,'Bonus top 3'),top5=MFStudio.safeInt(values.top5,0,1000000000,'Bonus top 5');
 if(top5>top3)throw Error('Bonusul pentru top 5 nu poate depăși bonusul top 3.');
 const next={type:top3||top5?'clasare':win?'victorii':'fix',label:'Contract Sandbox',name,weekly,win,top3,top5};
 return sandboxPlan('Contract sponsor',[['Sponsor',c.sponsor?.name||'Nesemnat',name],['Sumă / etapă',c.sponsor?.weekly||0,weekly],['Bonus victorie',c.sponsor?.win||0,win],['Bonus top 3',c.sponsor?.top3||0,top3],['Bonus top 5',c.sponsor?.top5||0,top5]],()=>{c.sponsor=next;},saved=>Object.keys(next).every(k=>saved.club.sponsor?.[k]===next[k]));
}
function planAIClubEdit04(values){
 const t=findClub(values.club);if(!t||t.id===0)throw Error('Alege un club AI.');if(recoveryDebt27(t)>0||c1AIPrincipal(t)>0||t.c1Credit?.arrears||t.stadiumDebt178>0)throw Error('Clubul are finanțare dedicată sau redresare activă.');
 const specs=[['money','Numerar',0,1e10],['debt','Datorie',0,1e10],['rep','Reputație',0,100],['capacity','Capacitate stadion',100,100000],['training','Antrenamente',1,5],['academy','Academie',1,5]],next={};
 for(const [k,l,min,max] of specs)next[k]=MFStudio.safeInt(values[k],Math.min(min,Math.floor(t[k]||0)),Math.max(max,Math.ceil(t[k]||0)),l);
 if(!Object.hasOwn(OWNER178,values.owner))throw Error('Proprietar invalid.');next.ownerType178=values.owner;
 return sandboxPlan('Club AI · '+t.name,[...specs.map(([k,l])=>[l,t[k]||0,next[k]]),['Proprietar',t.ownerType178||'business',next.ownerType178]],()=>Object.assign(t,next),saved=>{const q=[...saved.teams,...saved.foreign].find(x=>x.id===t.id);return q&&Object.keys(next).every(k=>q[k]===next[k]);});
}
function planManagerEdit(values){
 const m=state.managerCareer,rep=MFStudio.safeInt(values.rep,0,100,'Reputație'),conf=MFStudio.safeInt(values.conf,0,100,'Încredere'),name=cleanName(values.name);
 if(state.fired)throw Error('Folosește opțiunile normale ale carierei după demitere.');
 return sandboxPlan('Profil manager',[['Nume',m.name,name],['Reputație',m.rep,rep],['Încredere',state.board.conf,conf]],()=>{m.name=name;m.rep=rep;state.board.conf=conf;},saved=>saved.managerCareer.name===name&&saved.managerCareer.rep===rep&&saved.board.conf===conf,rep!==m.rep||conf!==state.board.conf);
}
function planStaffEdit(values){
 const c=state.club,k=values.key;if(!Object.hasOwn(STAFF,k))throw Error('Post invalid.');
 if(c.recovery27?.active)throw Error('Încheie redresarea înainte de editarea staffului.');
 const old=c.staff[k]||0,lvl=MFStudio.safeInt(values.level,0,5,'Nivel staff');
 const rec=c.staffPeople?.[k],prevName=rec?.name||'—',name=lvl&&String(values.name||'').trim()?cleanName(values.name):null;
 const prevUntil=rec?.until26??0,until=lvl?state.season+MFStudio.safeInt(values.years,1,5,'Ani contract')-1:0;
 const oldWage=staffWage(old,k),newWage=staffWage(lvl,k);
 return sandboxPlan(STAFF[k].name,[['Nivel',old,lvl],['Salariu / săpt.',oldWage,newWage],['Nume',prevName,lvl?(name||prevName):'—'],['Contract până în sezonul',prevUntil,until]],()=>{
  c.staff[k]=lvl;c.staffPeople??={};if(lvl){const p=staffRecord26(k);if(name)p.name=name;p.until26=until;p.contract=until-state.season+1;}else delete c.staffPeople[k];
  if(oldWage!==newWage)noteWages178('Studio · staff',oldWage,newWage);
 },saved=>(saved.club.staff[k]||0)===lvl&&(lvl?(!name||saved.club.staffPeople[k]?.name===name)&&saved.club.staffPeople[k]?.until26===until:!saved.club.staffPeople?.[k]));
}
const studioFacilities=[['capacity','Capacitate stadion',100,100000],['trainingLvl','Antrenamente',1,5],['academyLvl','Academie',1,5],['scoutLvl','Scouting',1,5],['medical','Centru medical',0,5],['vip','Loje VIP',0,5],['shop','Magazin',0,5]];
function planFacilityEdit(values){
 const c=state.club,next={};for(const [k,label,min,max] of studioFacilities){next[k]=MFStudio.safeInt(values[k],Math.min(min,c[k]||0),Math.max(max,c[k]||0),label);if(next[k]!==c[k]&&state.projects?.some(p=>p.field===k||(k==='capacity'&&p.key==='stadium')))throw Error('Există o lucrare în curs pentru '+label+'.');}
 if(c.recovery27?.active)throw Error('Încheie redresarea înainte de editarea facilităților.');
 return sandboxPlan('Infrastructură',studioFacilities.map(([k,label])=>[label,c[k]||0,next[k]]),()=>Object.assign(c,next),saved=>Object.keys(next).every(k=>(saved.club[k]||0)===next[k]));
}
function planCreatePlayer(values){
 const youth=values.target==='youth';if(!youth&&values.target!=='senior')throw Error('Destinație invalidă.');const list=youth?state.youth:state.squad;
 if(list.length>=(youth?8:24))throw Error('Lotul a atins limita disponibilă.');
 if(state.seasonOver||state.fired)throw Error('Începe un sezon activ înainte de a crea un jucător.');
 const name=cleanName(values.name),pos=values.pos;if(!Object.hasOwn(ATTRS,pos))throw Error('Post invalid.');
 const age=MFStudio.safeInt(values.age,youth?14:16,youth?18:39,'Vârstă'),ovr=MFStudio.safeInt(values.rating,20,99,'Rating'),pot=MFStudio.safeInt(values.pot,ovr,99,'Potențial'),wage=MFStudio.safeInt(values.wage,0,10000000,'Salariu');let id=null;
 return sandboxPlan('Jucător creat · '+name,[['Destinație','—',youth?'Academie':'Lot principal'],['Nume','—',name],['Post','—',pos],['Vârstă','—',age],['Rating','—',ovr],['Potențial','—',pot],['Salariu','—',wage]],()=>{
  const p=makePlayer(pos,ovr,age);id=p.id;p.name=name;p.pot=pot;p.wage=wage;reprice(p);stableExtra(p);if(youth){p.youth=true;if(pot>=95)p.talent='gen';}else{p.cy=3;noteWages178('Studio · jucători',0,wage);}list.push(p);
 },saved=>!!(youth?saved.youth:saved.squad).find(p=>p.id===id&&p.name===name&&p.ovr===ovr&&p.pot===pot&&p.wage===wage));
}
function studioScenarioEligible(){return state.season===1&&state.stepN===0&&!state.history?.length&&!state.seasonOver&&!state.fired&&!state.live&&!state.club.recovery27?.active&&!state.projects?.length;}
function planScenarioEdit(text){
 if(!studioScenarioEligible())throw Error('Șabloanele se aplică numai înaintea primei etape a unei cariere noi, fără lucrări sau redresare în curs.');
 const x=MFStudio.parseScenario(text),c=state.club,m=state.managerCareer;
 const changes=[['Sold',c.budget,x.budget],['Proprietar',c.ownerType178||'business',x.owner],['Antrenamente',c.trainingLvl,x.training],['Academie',c.academyLvl,x.academy],['Scouting',c.scoutLvl,x.scouting],['Reputație',m.rep,x.reputation],['Încredere',state.board.conf,x.confidence]];
 return sandboxPlan('Șablon · '+x.name,changes,()=>{const delta=x.budget-c.budget;if(delta)logFin('Studio Sandbox · capital inițial',delta>0?{equity:delta}:{owner:delta});c.ownerType178=x.owner;c.trainingLvl=x.training;c.academyLvl=x.academy;c.scoutLvl=x.scouting;m.rep=x.reputation;state.board.conf=x.confidence;},saved=>saved.club.budget===x.budget&&saved.club.ownerType178===x.owner&&saved.club.trainingLvl===x.training&&saved.club.academyLvl===x.academy&&saved.club.scoutLvl===x.scouting&&saved.managerCareer.rep===x.reputation&&saved.board.conf===x.confidence);
}
// MON-03: constrained, explicitly Sandbox-only world changes.
function worldStartMON03(){return studioScenarioEligible()&&state.week===0&&!state.offers?.length&&!delegation241().pending.length;}
function editableClubMON03(t){return !!t&&t.id>0&&t.id<100&&t.div>1&&!t.euroGuarantee179;}
function newClubEligibleMON03(t){return editableClubMON03(t)&&!state.loans.some(l=>l.club===t.id)&&!state.market.some(p=>p.sourceId===t.id||p.loanSource===t.id)&&!(t.sq||[]).some(occupied);}
function requireWorldStartMON03(){if(!worldStartMON03())throw Error('Disponibil numai în S1 înaintea primului meci, fără oferte sau aprobări restante.');}
function planClubCreateMON03(values){
 requireWorldStartMON03();const t=findClub(values.replace);if(!newClubEligibleMON03(t))throw Error('Alege un club AI eligibil dintr-o ligă inferioară, fără operațiuni active.');
 const name=cleanName(values.name);const names=[...state.teams,...state.foreign].flatMap(x=>[x.name,displayClub(state,x.name)]);
 if(names.some(n=>searchName(n)===searchName(name))||rural.has(name)||competitions.includes(name))throw Error('Numele este deja utilizat sau rezervat.');
 const rating=MFStudio.safeInt(values.rating,40,Math.min(94,DIVS[t.div].avg+8),'Nivel inițial'),cash=MFStudio.safeInt(values.cash,0,10000000,'Capital inițial');
 const oldName=t.name,id=t.id,key=t.clubKey176||((t.cc||activeCode())+'|'+t.name);let ids=[];
 return sandboxPlan('Club creat · '+name,[['Loc în univers',oldName,name],['Lot seniori','Lot anterior','22 jucători noi'],['Nivel orientativ',t.str,rating],['Numerar',t.money,cash]],()=>{
  const alias=editorData(state)?.clubs;if(alias&&Object.hasOwn(alias,oldName))delete alias[oldName];
  const fresh={id,name,div:t.div,cc:t.cc,country:t.country,bias:0,str:rating,anchor:rating,money:cash,clubKey176:key,academy:Math.max(1,Math.min(3,t.academy||1)),training:Math.max(1,Math.min(3,t.training||1)),capacity:Math.max(100,Math.min(30000,t.capacity||2000)),rep:rating,debt:0};
  for(const k of Object.keys(t))delete t[k];Object.assign(t,fresh);aiInit(t);genAISquad(t);initialPayroll179(t.sq,estimatedAIRevenue178(t),.54);t.startPayroll178=true;ids=t.sq.map(p=>p.id);
  setAIExpectations178();state.board.obj=ownerObjective178(makeObjective());state.board.start25=boardSnapshot25();
 },saved=>{const x=saved.teams[id];return x?.name===name&&x.money===cash&&x.clubKey176===key&&x.sq.length===22&&ids.every(pid=>x.sq.some(p=>p.id===pid));});
}
function planLeagueSwapMON03(values){
 requireWorldStartMON03();const a=findClub(values.from),b=findClub(values.to);if(!editableClubMON03(a)||!editableClubMON03(b)||a.id===b.id||a.div===b.div)throw Error('Alege două cluburi AI din ligi inferioare diferite.');
 const ad=a.div,bd=b.div,aid=a.id,bid=b.id;
 return sandboxPlan('Componența ligilor',[ [a.name,'Liga '+ad,'Liga '+bd],[b.name,'Liga '+bd,'Liga '+ad] ],()=>{
  a.div=bd;b.div=ad;state.fixtures=makeAllFixtures();state.table=emptyTable();state.cup=buildCup();setAIExpectations178();state.board.obj=ownerObjective178(makeObjective());state.board.start25=boardSnapshot25();pickRival();
 },saved=>saved.teams[aid]?.div===bd&&saved.teams[bid]?.div===ad&&Object.values(saved.table).every(r=>r.p===0));
}
// MON-05: expand actual regular domestic leagues by pairs. Fixed split leagues are protected.
function planWorldBuilder05(values){
 requireWorldStartMON03();const div=MFStudio.safeInt(values.div,1,4,'Liga'),code=activeCode();if(!domesticDivs().includes(div)||splitTier006(code,div))throw Error('Alege o ligă cu format regulat. Grupele fixe sunt protejate.');
 const count=divIds(div).length,add=MFStudio.safeInt(values.add,0,4,'Cluburi noi'),legs=MFStudio.safeInt(values.legs,2,4,'Manșe'),prize=MFStudio.safeInt(values.prize,0,1000000000,'Fond premii');
 if(![0,2,4].includes(add)||![2,4].includes(legs)||count+add>32||(count+add)%2||count+add<8||legs*(count+add-1)>96||state.teams.length+add>90||state.foreign.length+state.teams.length+add>3208)throw Error('Configurație în afara limitelor validate: număr par 8–32, maximum 96 etape.');
 const prefix=add?cleanName(values.prefix):'',rating=MFStudio.safeInt(values.rating,40,Math.min(94,DIVS[div].avg+8),'Nivel'),cash=MFStudio.safeInt(values.cash,0,10000000,'Capital');const names=Array.from({length:add},(_,i)=>prefix+' '+(i+1));const used=new Set([...state.teams,...state.foreign].map(t=>searchName(t.name)));if(names.some(n=>n.length>48||used.has(searchName(n))))throw Error('Denumire de club existentă sau prea lungă.');
 const key=code+':'+div,prior=worldRule05(code,div),oldPrize=prior?.prize??DIVS[div].prizes.reduce((a,b)=>a+b,0),oldLegs=prior?.legs??2;
 return sandboxPlan('World Builder · Liga '+div,[['Cluburi',count,count+add],['Manșe',oldLegs,legs],['Fond premii',oldPrize,prize],['Cluburi noi','—',names.join(', ')||'—']],()=>{
  const rule={count:count+add,legs,prize};(state.mfWorld05??={v:1,rules:{}}).rules[key]=rule;
  for(const name of names){const t={id:state.teams.length,name,div,cc:code,country:state.country,bias:0,str:rating,anchor:rating,money:cash,clubKey176:code+'|'+name,academy:1,training:1,capacity:2000,rep:rating,debt:0};state.teams.push(t);aiInit(t);genAISquad(t);initialPayroll179(t.sq,estimatedAIRevenue178(t),.54);t.startPayroll178=true;}
  state.fixtures=makeAllFixtures();state.table=emptyTable();state.cup=buildCup();setAIExpectations178();state.board.obj=ownerObjective178(makeObjective());state.board.start25=boardSnapshot25();pickRival();
 },saved=>saved.mfWorld05?.rules[key]?.count===count+add&&saved.mfWorld05.rules[key].legs===legs&&saved.mfWorld05.rules[key].prize===prize&&names.every(n=>saved.teams.some(t=>t.name===n&&t.sq?.length===22)));
}
function planCompetition05(values){requireWorldStartMON03();const code=activeCode(),entrants=values.entrants,percent=MFStudio.safeInt(values.percent,0,500,'Premii cupă (%)'),exchange=MFStudio.safeInt(values.exchange,0,3,'Promovări');if(!['all','top2'].includes(entrants))throw Error('Participanți invalizi.');if(exchange&&(code==='ROU'||WORLD_CLOSED_2917.has(code)||![1,2].every(d=>divIds(d).length>=8)))throw Error('Schimbul de divizii este protejat pentru acest campionat.');const previous=worldCup05(),oldExchange=state.mfWorld05?.exchange?.[code]||0;return sandboxPlan('Reguli competiții · '+state.country,[['Participanți cupă',previous?.entrants||'all',entrants],['Premii cupă (%)',previous?.percent??100,percent],['Promovări directe',oldExchange||'standard',exchange||'standard']],()=>{const w=state.mfWorld05??={v:1,rules:{}};(w.cups??={})[code]={entrants,percent};if(exchange)(w.exchange??={})[code]=exchange;else if(w.exchange)delete w.exchange[code];state.cup=buildCup();state.board.obj=ownerObjective178(makeObjective());state.board.start25=boardSnapshot25();},saved=>saved.mfWorld05?.cups?.[code]?.entrants===entrants&&saved.mfWorld05.cups[code].percent===percent&&(saved.mfWorld05.exchange?.[code]||0)===exchange);}
function transferRosterMON03(t){return t?.id===0?state.squad:t?.sq||[];}
function transferableMON03(t,p,dest){
 if(!t||!p||!dest||t.id===dest.id||(dest.id!==0&&!Array.isArray(dest.sq))||p.age<16||p.loanIn||occupied(p)||state.sellOn176?.[p.id])return false;
 const source=transferRosterMON03(t),target=transferRosterMON03(dest);
 if(source.length<=14||target.length>=24||source.filter(x=>x.pos===p.pos).length<=({P:2,F:4,M:4,A:2}[p.pos]))return false;
 if(dest.id!==0&&(p.ovr>94||p.ovr<40))return false;
 return !target.some(x=>x.id===p.id);
}
function planTransferMON03(values){
 if(state.seasonOver||state.fired||state.club.recovery27?.active)throw Error('Disponibil într-un sezon activ, fără redresare în curs.');
 if(delegation241().pending.length||state.offers.length)throw Error('Rezolvă ofertele și propunerile staffului înainte de transfer.');
 const from=findClub(values.from),to=findClub(values.to),p=from&&transferRosterMON03(from).find(x=>x.id===values.pid);
 if(!transferableMON03(from,p,to))throw Error('Transfer indisponibil: contract, operațiune activă, limită de lot sau acoperire insuficientă.');
 // This is a commissioner move, not a market purchase: no artificial cash or transfer records.
 const id=p.id,fromId=from.id,toId=to.id,oldWage=p.wage;
 return sandboxPlan('Mutare Sandbox · '+p.name,[['Club',displayClub(state,from.name),displayClub(state,to.name)],['Cost de transfer','—','0 € · mutare editor']],()=>{
  const source=transferRosterMON03(from),target=transferRosterMON03(to);source.splice(source.indexOf(p),1);
  if(fromId===0){state.club.lineup=state.club.lineup.filter(x=>x!==id);const t=state.club.tac22;if(t){const clear=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(o[k]===id)delete o[k];else if(o[k]&&typeof o[k]==='object')clear(o[k]);}};clear(t.lines);for(const plan of t.plans||[])if(plan)clear(plan.slots);for(const k of ['corner','freekick23','penalty23'])if(t[k]===id)delete t[k];}noteWages178('Studio · mutare ieșire',oldWage,0);}
  else syncAISquad(from);
  for(const k of ['loanIn','loanSource','sourceId','price','kind','rivals','est','terms26','lastNegotiation26','signedStep','signedSeason','freeSigned'])delete p[k];
  if(toId===0){delete p.rel;noteWages178('Studio · mutare intrare',0,p.wage);}else{p.rel=p.ovr-to.base;}
  target.push(p);if(toId!==0)syncAISquad(to);if(toId===0)legacyPlayer27(p);
 },saved=>{const ro=t=>t===0?saved.squad:[...saved.teams,...saved.foreign].find(x=>x.id===t)?.sq||[];return !ro(fromId).some(x=>x.id===id)&&ro(toId).filter(x=>x.id===id).length===1;});
}

function challengeEligibility04(id){return MFChallenges.eligible(state,id,{div:myDiv(),lowest:Math.max(...domesticDivs()),promotion:exchangePolicy006(activeCode(),domesticDivs().includes(2)).total>0,elite:competitionRegion008(activeCountry)==='Europa'});}
function planProductEdit(id,choice){
 if(!MFStudio.hasProduct(id))throw Error('Activează produsul demo.');const x=MFStudio.product(id);if(!x)throw Error('Produs necunoscut.');
 if(x.amount){const before=state.club.budget,after=before+x.amount;if(!Number.isSafeInteger(after)||after>10000000000)throw Error('Capitalul depășește limita editorului.');return sandboxPlan(x.name,[['Capital adăugat',0,x.amount],['Sold',before,after]],()=>{logFin('Studio Sandbox · '+x.name,{equity:x.amount});},saved=>saved.club.budget===after&&saved.finLog.some(f=>f.label==='Studio Sandbox · '+x.name&&f.equity===x.amount));}
 if(MFStudio.choices(id).length){if(!MFStudio.validChoice(id,choice))throw Error('Model necunoscut.');const before=MFStudio.appearance(state)[id];const club=MFStudio.clubKey(state),old=state.mfStudioProducts?.style||{},style={club,themes:old.themes||'classic',...Object.fromEntries(['kits','badges','stadiums'].map(k=>[k,old.club===club?old[k]||'classic':'classic'])),[id]:choice};return sandboxPlan(x.name,[[x.name,before,choice]],()=>{(state.mfStudioProducts??={}).style=style;},saved=>MFStudio.appearance(saved)[id]===choice,false);}
 const reason=challengeEligibility04(id);if(reason)throw Error(reason);
 const template=MFStudio.productScenario(id),base=planScenarioEdit(JSON.stringify(template)),changes=[...(base?.changes||[]),['Provocare','—',id]];
 if(id==='rescue')changes.push(['Credit inițial',state.club.debt||0,300000]);
 const plan=sandboxPlan(x.name,changes,()=>{base?.apply();if(id==='rescue'){const delta=300000-(state.club.debt||0);if(delta){state.club.debt=300000;logFin('Provocare · datorie inițială',{loan:delta});logFin('Provocare · ajustare condiții de start',{owner:-delta});}}state.board.start25=boardSnapshot25();MFChallenges.activate(state,id);},saved=>saved.mfStudioProducts?.challenge?.id===id&&saved.mfChallenge04?.id===id&&(!base||base.verify(saved))&&(id!=='rescue'||saved.club.debt===300000));
 plan.challengeStart=true;return plan;
}
function planBulkEdit(group,delta){
 if(!hasPro())throw Error('Activează World Studio Full Control.');const n=MFStudio.safeInt(delta,-10,10,'Modificare rating');if(!n)return null;
 const list=group==='senior'?state.squad:group==='youth'?state.youth:null;if(!list)throw Error('Lot invalid.');const eligible=list.filter(p=>!occupied(p));const edits=eligible.map(p=>{const rating=clamp(p.ovr+n,20,99);return planPlayerEdit(0,p.id,p.name,rating,Math.max(p.pot,rating));}).filter(Boolean);
 return sandboxPlan('Editare în masă · '+(group==='senior'?'seniori':'academie'),edits.map(e=>[e.subject,e.changes.map(c=>c[0]+': '+c[1]).join(' · '),e.changes.map(c=>c[0]+': '+c[2]).join(' · ')]),()=>{edits.forEach(e=>e.apply());},saved=>edits.every(e=>e.verify(saved)));
}
// Read-only session report; no editor privileges or career mutations.
let mfCommandSession=null;
function mfCommandSnapshot(S){return {season:S.season,balance:S.club.budget,value:S.squad.reduce((a,p)=>a+(Number(p.value)||0),0)};}
function mfCommandReport(){const r=mfCommandSession;if(!r||r.ref!==state||r.slot!==slot)return '';const remaining=Math.max(0,r.target-state.season+(state.seasonOver?0:1));return `<section class="mfstudio-section"><h3 data-mf-static>Raport simulare / Simulation report</h3><p>${esc(r.reason)} · ${r.completed}/${r.requested} sezoane · ${r.steps} etape</p><p>Capital: ${money(r.before.balance)} → ${money(r.after.balance)}</p><p>Valoare lot: ${money(r.before.value)} → ${money(r.after.value)}</p>${r.log.slice().reverse().map(x=>`<p class="note">S${esc(x.season)} · ${esc(x.status)} · ${esc(x.text)}</p>`).join('')}${remaining>0&&!state.fired?'<button class="btn big" type="button" data-mf-command-resume data-mf-static>Continuă obiectivul / Resume target</button>':''}</section>`;}
function launchStudioPlan(spec){
 if(!MFStudio.hasAdvanced()||!state||state.fired||seasonWorker176||diagWorker29||noSave)throw Error('Simulare indisponibilă.');assertWriter2915();if(window.mfCanPlay2915&&!window.mfCanPlay2915())throw Error('Cariera este blocată.');
 const resuming=spec.resume===true;const prior=mfCommandSession;const plan=MFStudio.simulationSpec(resuming?{type:"long",count:prior?.requested,turbo:prior?.turbo}:spec);if(resuming){if(!prior||prior.ref!==state||prior.slot!==slot||prior.completed>=prior.requested)throw Error("Obiectiv indisponibil.");plan.count=prior.target-state.season+(state.seasonOver?0:1);if(plan.count<1||plan.count>prior.requested)throw Error("Obiectiv indisponibil.");}const before=mfCommandSnapshot(state),target=resuming?prior.target:state.season+(state.seasonOver?1:0)+plan.count-1;if(state.live&&(plan.type!=='long'||!state.live.mode23))throw Error('Încheie meciul activ înainte de simulare.');if(plan.type!=='long'&&state.seasonOver)throw Error('Începe manual sezonul următor înainte de simulare.');if(plan.type!=='long'&&(state.offers?.length||delegation241().pending.length))throw Error('Rezolvă ofertele și propunerile înainte de simulare.');if(typeof Worker!=='function'||!workerSource176)throw Error('Browserul nu suportă simularea în fundal.');
 const ref=state,n=slot,initial=JSON.stringify(ref);stopReplay();const url=URL.createObjectURL(new Blob([workerSource176,MFStudio.workerSource()],{type:'text/javascript'}));let w;try{w=new Worker(url);}finally{URL.revokeObjectURL(url);}seasonWorker176=w;
 document.body.insertAdjacentHTML('beforeend',`<div id="sim176overlay" role="dialog" aria-modal="true"><section class="panel"><h2 data-mf-static>Simulare PRO</h2><p id="sim176progress" data-mf-static>Pornire motor…</p><progress id="sim176bar" max="100" value="0"></progress><p class="note"><span data-mf-static>Politică economică delegată</span>: <span data-mf-economy-label>${economyLabelMF31()}</span></p><p id="mfCommandMetrics" class="note" aria-live="polite"></p><p class="note" data-mf-static>Oprirea manuală anulează întreaga simulare neconfirmată. În simularea lungă, stafful automat decide în limitele mandatului. Deciziile manuale sau aprobările opresc simularea; rezultatul valid se salvează.</p><button id="sim176cancel" class="btn ghost big" data-mf-static>Anulează</button></section></div>`);document.getElementById('sim176cancel').onclick=stopSeasonWorker176;
 const fail=err=>{stopSeasonWorker176();reportError176(err);alert('Simularea PRO nu a fost aplicată.');};w.onerror=e=>{if(seasonWorker176===w)fail(e.message);};w.onmessage=e=>{if(seasonWorker176!==w)return;const d=e.data;if(d.progress!==undefined){document.getElementById('sim176progress').textContent=`S${d.season} · etapa ${d.week} · ${d.steps} meciuri`;document.getElementById('sim176bar').value=d.progress;document.getElementById('mfCommandMetrics').textContent=Number.isFinite(d.balance)?`Capital: ${money(d.balance)} · Lot: ${money(d.squadValue)} · ${d.staffLog?.at(-1)?.text||''}`:'';return;}if(d.error){fail(d.error);return;}try{if(state!==ref||slot!==n||JSON.stringify(state)!==initial)throw Error('Cariera s-a schimbat.');const result=JSON.parse(d.raw);validateSave(result);if(d.raw!==initial){state=result;uidCounter=Math.max(uidCounter,d.uid);configureCountry(state.country);stopSeasonWorker176();save();}else stopSeasonWorker176();if(plan.type==='long')mfCommandSession={ref:state,slot:n,requested:resuming?prior.requested:plan.count,turbo:plan.turbo,target,completed:Math.max(0,Math.min(resuming?prior.requested:plan.count,(resuming?prior.requested:plan.count)-(target-state.season+(state.seasonOver?0:1)))),steps:(resuming?prior.steps:0)+d.steps,before:resuming?prior.before:before,after:mfCommandSnapshot(state),log:(state.club.deleg241?.log||[]).slice(-5),reason:d.reason};simNote29={ref:state,text:`Simulare PRO: ${d.steps} meciuri · ${d.completed} sezoane · ${d.reason}`};tab='meci';routes173.meci=HOME173;render();window.scrollTo(0,0);}catch(err){state=ref;configureCountry(ref.country);fail(err);}};w.postMessage({raw:initial,uid:uidCounter,plan});
}
function currentStudioScenario(){const c=state.club;return MFStudio.scenario({format:'MF-STUDIO-SCENARIO-1',name:'Șablon '+teamName(0).slice(0,65),budget:Math.round(Math.max(0,c.budget)),owner:c.ownerType178||'business',training:c.trainingLvl,academy:c.academyLvl,scouting:c.scoutLvl,reputation:Math.min(30,state.managerCareer.rep),confidence:state.board.conf});}
// Only the latest confirmed edit in the current page can be reversed. The exact
// state must still match; a match, transfer, save migration or other change invalidates it.
let studioUndo=null;
function canStudioUndo(){return !!studioUndo&&state===studioUndo.ref&&slot===studioUndo.slot&&JSON.stringify(state)===studioUndo.after;}
function planStudioUndo(){
 if(!canStudioUndo())throw Error('Cariera s-a schimbat. Folosește copia de rezervă exportată.');const rec=studioUndo,before=JSON.parse(rec.before);
 validateSave(before);
 return {subject:'Anulează ultima editare',changes:[['Ultima editare',rec.subject,'Restabilește starea anterioară']],undo:true,summary:'Salvat local: ultima editare a fost anulată.',apply(){for(const k of Object.keys(state))if(!Object.hasOwn(before,k))delete state[k];Object.assign(state,before);studioUndo=null;},verify(saved){return JSON.stringify(packState177(saved,nationFor177(saved)))===JSON.stringify(packState177(state,nationFor177(state)));}};
}

let dialog=null;
// The editor changes the in-memory career first, then waits for a successful local write.
// A failed write never gets a success message. Retry uses the same slot and current values.
function open(first='club',productId=null){
 if(dialog?.open)return;
 const toolEntry=['tools','reports','season'].includes(first);
 if(MFStudio.catalogOnly){globalThis.mfOpenStore?.(toolEntry?'editions':'editor');return;}
 if(first==='product'&&(!MFStudio.hasProduct(productId)||!MFStudio.product(productId)))return;
 if(seasonWorker176||diagWorker29){alert('Oprește simularea înainte de a deschide editorul.');return;}
 pauseAuto23();stopReplay();
 const d=document.createElement('dialog');dialog=d;d.className='mfwe-dialog';d.dataset.mfEditor='1';d.setAttribute('aria-labelledby','mfweTitle');document.body.append(d);
 studioProduct=first==='product'?productId:null;
 let mode=first==='tools'?'reports':['club','scenario','finance','product','bulk','season','reports','clubnew','leagueedit','transfer','sponsor','aiclub','worldbuilder','competitionrules'].includes(first)?first:'club',teamId='0',qtext='',playerId='',compKey=competitions[0],staffKey='secund',busy=false,pendingSave=null,review=null;
 const status=(m,bad=false)=>{const el=d.querySelector('[data-mf-status]');if(el){el.textContent=m;el.classList.toggle('neg-v',bad);el.classList.toggle('mfwe-success',!bad&&m.startsWith('Salvat'));}};
 const option=(value,label)=>`<option value="${esc(value)}">${esc(label)}</option>`;
 const editorTabs=[['club','Cluburi'],['aiclub','Cluburi AI'],['competition','Competiții'],['player','Jucători'],['create','Creează jucător'],['clubnew','Înlocuiește club'],['worldbuilder','World Builder'],['competitionrules','Reguli competiții'],['leagueedit','Componența ligilor'],['transfer','Mută jucător'],['finance','Finanțe'],['sponsor','Sponsori'],['manager','Manager'],['staff','Staff'],['facility','Facilități'],['scenario','Scenarii'],['history','Jurnal'],['bulk','Editare în masă']];
 const editorGroups=[['Cluburi',['club','aiclub','clubnew']],['Jucători',['player','create','transfer']],['Competiții',['competition','competitionrules','leagueedit']],['World Builder',['worldbuilder','scenario']],['Finanțe',['finance','sponsor']],['Personal',['manager','staff']],['Facilități',['facility']],['Editare în masă',['bulk']],['Jurnal',['history']]];
 const toolTabs=[['reports','Analiză'],['season','Simulare']];
 const availableTabs=()=>toolEntry?(MFStudio.hasAdvanced()||hasPro()?toolTabs:[]):hasPro()?editorTabs:[];
 function paint(msg=''){
  const pro=hasPro(),advanced=MFStudio.hasAdvanced(),tabs=availableTabs(),enabled=!!state&&tabs.length>0,blocked=!!state?.live&&!(toolEntry&&advanced&&state.live.mode23);
  if(studioProduct){const item=MFStudio.product(studioProduct);d.innerHTML=`<header class="mfwe-head"><div><span class="mfstudio-flag">MF STORE · DEMO</span><h2 id="mfweTitle">${esc(item.name)}</h2></div><button class="btn ghost small" type="button" data-mf-close data-mf-translate-aria-label aria-label="Închide">✕</button></header><div class="mfwe-content">${!state?'<p class="note" data-mf-static>Deschide o carieră înainte de utilizare.</p>':blocked?'<p class="warn" data-mf-static>Încheie meciul înainte de aplicare.</p>':`<div class="mfstudio-intro"><b>${MFStudio.careerType(state)==='sandbox'?'Carieră Sandbox':'Carieră autentică'}</b> · Activare demonstrativă individuală</div><div class="mfwe-switch mfstudio-toolbar"><button class="btn ghost small" type="button" data-mf-backup data-mf-static>Exportă backup</button><button class="btn ghost small" type="button" data-mf-shop data-mf-static>Magazin</button></div><div id="mfweEditing"><div id="mfweFields"></div></div>`}</div><footer class="mfwe-footer"><p data-mf-status role="status" aria-live="polite"></p><button class="btn ghost small" type="button" data-mf-retry hidden data-mf-static>Reîncearcă salvarea</button></footer>`;if(state&&!blocked)fields();status(msg||'');return;}
  if(enabled&&!tabs.some(([k])=>k===mode))mode=tabs[0][0];if(toolEntry&&advanced&&state?.live?.mode23)mode='season';
  const title=toolEntry?'PRO Simulation Command Centre':'World Studio Full Control';
  d.innerHTML=`<header class="mfwe-head"><div><span class="mfstudio-flag">${toolEntry?'ANALIZĂ ȘI SIMULARE':'WORLD STUDIO · DEMO'}</span><h2 id="mfweTitle">${title}</h2></div><button class="btn ghost small" type="button" data-mf-close data-mf-translate-aria-label aria-label="Închide">✕</button></header><div class="mfwe-content">${!state?'<p class="note" data-mf-static>Deschide o carieră pentru a folosi instrumentele.</p>':!enabled?`<p class="note">${toolEntry?'Instrumentele avansate necesită PRO, ULTIMATE sau Complete Edition.':'Full Control este o licență separată de PRO și ULTIMATE. Activează demo exclusiv din MF Store.'}</p><button class="btn hq-primary" type="button" data-mf-shop data-mf-static>Vezi MF Store</button>`:blocked?'<p class="warn" data-mf-static>Încheie meciul înainte de editare sau simulare.</p>':`<div class="mfstudio-intro"><b>${MFStudio.careerType(state)==='sandbox'?'Carieră Sandbox':'Carieră autentică'}</b> · ${pro?'Full Control demo activ':esc(MFStudio.edition().toUpperCase())+' demo'}. ${toolEntry?'Simularea folosește regulile normale.':'Editările sportive și economice marchează salvarea Sandbox și invalidează certificarea provocării.'}</div><div class="mfwe-switch mfstudio-toolbar"><button class="btn ghost small" type="button" data-mf-backup data-mf-static>Exportă backup</button>${!toolEntry&&pro?`<button class="btn ghost small" type="button" data-mf-undo ${canStudioUndo()?'':'disabled'} data-mf-static>Anulează ultima editare</button>`:''}<button class="btn ghost small" type="button" data-mf-shop data-mf-static>Magazin</button></div><div class="mfwe-switch mfwe-tabs">${(toolEntry?[ ['',tabs.map(([k])=>k)] ]:editorGroups).map(([label,keys])=>{const buttons=tabs.filter(([k])=>keys.includes(k)).map(([k,v])=>`<button class="btn ${mode===k?'':'ghost'}" type="button" data-mf-tab="${k}" aria-pressed="${mode===k}">${v}</button>`).join('');return label?`<details class="mf-editor-group" ${keys.includes(mode)?'open':''}><summary>${label}</summary>${buttons}</details>`:buttons;}).join('')}</div><div id="mfweEditing"><div id="mfweFields"></div>${['club','competition'].includes(mode)?'<button class="btn ghost small" type="button" data-mf-reset data-mf-static>Resetează toate denumirile</button>':''}</div>`}</div><footer class="mfwe-footer"><p data-mf-status role="status" aria-live="polite"></p><button class="btn ghost small" type="button" data-mf-retry hidden data-mf-static>Reîncearcă salvarea</button></footer>`;
  if(enabled&&!blocked)fields();status(msg||'');
 }
 function fields(){
  const host=d.querySelector('#mfweFields');if(!host)return;
  const input=(key,label,value,min,max)=>`<label>${esc(label)}<input type="number" id="mfstudio-${key}" inputmode="numeric" step="1" min="${min}" max="${max}" value="${esc(Math.round(value??0))}"></label>`;
  const confirm='<button class="btn big" type="button" data-mf-save data-mf-static>Verifică modificările</button>';
  const grid=content=>`<div class="mfstudio-fields">${content}</div>`;
  if(mode==='competitionrules'){
   if(!worldStartMON03()){host.innerHTML='<p class="note" data-mf-static>Disponibil înainte de primul meci într-o carieră nouă.</p>';return;}
   const rule=worldCup05(),code=activeCode(),canExchange=code!=='ROU'&&!WORLD_CLOSED_2917.has(code)&&[1,2].every(x=>divIds(x).length>=8);host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Reguli competiții Sandbox</h3><p class="note" data-mf-static>Cupa eliminatorie poate include toate ligile sau primele două. Ajustează premiile și, în sistemele deschise eligibile, promovările directe. Locurile continentale nu se modifică.</p><label data-mf-static>Participanți<select id="mfstudio-entrants">${option('all','Toate cluburile')}${option('top2','Primele două ligi')}</select></label>${input('percent','Premii cupă (% din standard)',rule?.percent??100,0,500)}<label data-mf-static>Promovări / retrogradări directe<select id="mfstudio-exchange">${option(0,'Regulament standard')}${canExchange?[1,2,3].map(x=>option(x,x)).join(''):''}</select></label>${canExchange?'':'<p class="note" data-mf-static>Promovările sunt protejate pentru țara curentă.</p>'}${confirm}</section>`;host.querySelector('#mfstudio-entrants').value=rule?.entrants||'all';host.querySelector('#mfstudio-exchange').value=String(state.mfWorld05?.exchange?.[code]||0);return;
  }
  if(mode==='worldbuilder'){
   if(!worldStartMON03()){host.innerHTML='<p class="note" data-mf-static>Disponibil înainte de primul meci într-o carieră nouă.</p>';return;}
   const divs=domesticDivs().filter(x=>!splitTier006(activeCode(),x));if(!divs.length){host.innerHTML='<p data-mf-static>Nu există ligi regulate eligibile.</p>';return;}
   host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>World Builder · extindere reală</h3><p class="note" data-mf-static>Adaugă 2 sau 4 cluburi, fără a înlocui cluburi existente. Format tur-retur sau patru manșe; fond total de premiere. Regulile de promovare existente și grupele fixe rămân protejate.</p><label data-mf-static>Liga<select id="mfstudio-div">${divs.map(x=>option(x,'Liga '+x+' · '+divIds(x).length+' cluburi')).join('')}</select></label><label data-mf-static>Cluburi suplimentare<select id="mfstudio-add">${[0,2,4].map(x=>option(x,x)).join('')}</select></label><label data-mf-static>Prefix cluburi<input id="mfstudio-prefix" maxlength="42" value="FC Nou"></label><label data-mf-static>Manșe<select id="mfstudio-legs">${[2,4].map(x=>option(x,x)).join('')}</select></label>${grid(input('prize','Fond premii (€)',0,0,1000000000)+input('rating','Rating inițial',40,40,94)+input('cash','Capital per club',126000,0,10000000))}${confirm}</section>`;
   const el=host.querySelector('#mfstudio-div'),sync=()=>{const d=+el.value,r=worldRule05(activeCode(),d);host.querySelector('#mfstudio-legs').value=String(r?.legs||2);host.querySelector('#mfstudio-prize').value=r?.prize??DIVS[d].prizes.reduce((a,b)=>a+b,0);host.querySelector('#mfstudio-rating').value=Math.max(40,DIVS[d].avg-3);host.querySelector('#mfstudio-rating').max=Math.min(94,DIVS[d].avg+8);};el.onchange=sync;sync();return;
  }
  if(mode==='clubnew'||mode==='leagueedit'){
   if(!worldStartMON03()){host.innerHTML='<section class="mfstudio-section"><h3 data-mf-static>Configurare univers Sandbox</h3><p class="note" data-mf-static>Deschide o carieră nouă, înainte de primul meci, fără oferte sau propuneri restante.</p></section>';return;}
   const eligible=state.teams.filter(mode==='clubnew'?newClubEligibleMON03:editableClubMON03);
   const opts=eligible.map(t=>option(t.id,displayClub(state,t.name)+' · Liga '+t.div)).join('');
   if(!eligible.length||mode==='leagueedit'&&new Set(eligible.map(t=>t.div)).size<2){host.innerHTML='<p class="note" data-mf-static>Nu există locuri eligibile pentru această configurare în țara curentă.</p>';return;}
   if(mode==='clubnew'){
    host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Înființează un club AI</h3><p class="note" data-mf-static>Înlocuiește un club inferior existent cu o identitate, capital și lot nou. Numărul echipelor și locul din calendar rămân identice. Cariera devine Sandbox.</p><label data-mf-static>Loc disponibil<select id="mfstudio-replace">${opts}</select></label><label data-mf-static>Nume club<input id="mfstudio-name" maxlength="48" placeholder="FC ..."></label>${grid(input('rating','Nivel orientativ',Math.max(40,DIVS[eligible[0].div].avg-3),40,DIVS[eligible[0].div].avg+8)+input('cash','Capital inițial',126000,0,10000000))}${confirm}</section>`;
    host.querySelector('#mfstudio-replace').onchange=e=>{const t=T(+e.target.value),el=host.querySelector('#mfstudio-rating');el.max=Math.min(94,DIVS[t.div].avg+8);el.value=Math.max(40,DIVS[t.div].avg-3);};
   }else{
    host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Configurează componența ligilor</h3><p class="note" data-mf-static>Schimbă locurile a două cluburi AI din ligi inferioare. Calendarul și cupa sunt regenerate înainte de debut; numărul echipelor, regulile și locurile europene rămân neschimbate.</p><label data-mf-static>Primul club<select id="mfstudio-from">${opts}</select></label><label data-mf-static>Al doilea club<select id="mfstudio-to"></select></label>${confirm}</section>`;
    const from=host.querySelector('#mfstudio-from'),to=host.querySelector('#mfstudio-to'),sync=()=>{to.innerHTML=eligible.filter(x=>x.div!==T(+from.value).div).map(t=>option(t.id,displayClub(state,t.name)+' · Liga '+t.div)).join('');};from.onchange=sync;sync();
   }return;
  }
  if(mode==='transfer'){
   const teams=[state.teams[0],...state.teams.filter(t=>t.id!==0),...state.foreign];
   const teamOpts=teams.map(t=>option(t.id,displayClub(state,t.name)+' · '+t.country+' · L'+t.div)).join('');
   host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Mutare directă de jucător</h3><p class="note" data-mf-static>Mutare gratuită de tip commissioner, exclusiv Sandbox. Păstrează identitatea și salariul; nu generează o tranzacție comercială. Lotul sursă trebuie să rămână acoperit.</p><label data-mf-static>Club sursă<select id="mfstudio-from">${teamOpts}</select></label><label data-mf-static>Club destinație<select id="mfstudio-to">${teamOpts}</select></label><label data-mf-static>Jucător eligibil<select id="mfstudio-pid"></select></label>${confirm}</section>`;
   const from=host.querySelector('#mfstudio-from'),to=host.querySelector('#mfstudio-to'),pid=host.querySelector('#mfstudio-pid');to.value=String(teams[1].id);
   const sync=()=>{const a=T(+from.value),b=T(+to.value);pid.innerHTML=transferRosterMON03(a).filter(p=>transferableMON03(a,p,b)).map(p=>option(p.id,p.name+' · '+POS_PL[p.pos]+' · '+p.ovr)).join('');host.querySelector('[data-mf-save]').disabled=!pid.options.length;};from.onchange=to.onchange=sync;sync();return;
  }
  if(mode==='product'){
   const id=studioProduct,x=MFStudio.product(id),opts=MFStudio.choices(id);if(opts.length){host.innerHTML=`<section class="mfstudio-section"><h3>${esc(x.name)}</h3><p class="note" data-mf-static>Aspect vizual, fără schimbări de rating, venituri sau capacitate. Alege și previzualizează.</p><label data-mf-static>Model<select id="mfstudio-choice">${opts.map(([k,label])=>option(k,label)).join('')}</select></label><div class="mfproduct-preview"></div>${confirm}</section>`;const select=host.querySelector('#mfstudio-choice');select.value=MFStudio.appearance(state)[id];const show=()=>host.querySelector('.mfproduct-preview').innerHTML=MFStudio.graphic(id,select.value,initials(displayClub(state,teamName(0))));select.onchange=show;show();return;}
   if(x.amount){host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Capital Sandbox</h3><p class="note" data-mf-static>Activare demo reutilizabilă. Confirmarea adaugă suma la soldul actual și marchează cariera Sandbox. Nu este venit recurent.</p><dl class="mfwe-reviewChanges"><div><dt data-mf-static>Sold actual</dt><dd>${money(state.club.budget)}</dd></div><div><dt data-mf-static>Capital adăugat</dt><dd>+ ${money(x.amount)}</dd></div><div><dt data-mf-static>Sold propus</dt><dd>${money(state.club.budget+x.amount)}</dd></div></dl>${confirm}</section>`;return;}
   const preset=MFStudio.productScenario(id),goal=MFStudio.challengeProgress(state,id),active=state.mfStudioProducts?.challenge?.id===id,reason=challengeEligibility04(id);host.innerHTML=`<section class="mfstudio-section"><span class="mfstore-tag" data-mf-challenge-text>${esc(x.difficulty)}</span><h3>${esc(x.name)}</h3><p data-mf-challenge-text>${esc(x.desc)}</p>${active?globalThis.mfChallengeProgressHTML(goal):`<p data-mf-challenge-text><b data-mf-static>Obiectiv:</b> ${esc(goal.goal)}</p>`}<p class="note">Condiții de start: ${money(preset.budget)} · Academie ${preset.academy}/5 · Scouting ${preset.scouting}/5 · Reputație ${preset.reputation}/100 · Încredere ${preset.confidence}/100${id==='rescue'?' · Credit 300.000 €':''}.</p><p class="note" data-mf-static>Parcurs Sandbox cu reguli fixe. Editările ulterioare și capitalul artificial anulează certificarea. Trofeul nu oferă bani sau bonusuri.</p>${active?'<p data-mf-static>Provocare aleasă în această carieră. Pentru reluare, începe o carieră nouă.</p>':reason?`<p class="warn" data-mf-challenge-text>${esc(reason)}</p>`:confirm}</section>`;return;
  }
  if(mode==='bulk'){if(!hasPro())return;host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Editare în masă</h3><p class="note" data-mf-static>Ajustează OVR și recalculează valorile jucătorilor eligibili. Jucătorii implicați în tranzacții sau împrumuturi sunt excluși. Potențialul nu scade sub OVR.</p><label data-mf-static>Lot<select id="mfstudio-group">${option('senior','Seniori')}${option('youth','Academie')}</select></label>${input('delta','Modificare OVR',1,-10,10)}${confirm}</section>`;return;}

  if(mode==='sponsor'){const c=state.club,o=c.sponsor||sponsorOffers(c.fans)[0];host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Contract sponsor Sandbox</h3><p class="note" data-mf-static>Editează contractul pe sezon, fără încasări retroactive. Plafoanele financiare rămân valabile.</p><label data-mf-static>Nume sponsor<input id="mfstudio-name" maxlength="48" value="${esc(o.name)}"></label>${grid(input('weekly','Sumă / etapă',o.weekly,0,100000000)+input('win','Bonus victorie',o.win||0,0,100000000)+input('top3','Bonus top 3',o.top3||0,0,1000000000)+input('top5','Bonus top 5',o.top5||0,0,1000000000))}${confirm}</section>`;return;}
  if(mode==='aiclub'){const clubs=[...state.teams,...state.foreign].filter(t=>t.id!==0);host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Economia și facilitățile cluburilor AI</h3><p class="note" data-mf-static>Modificări Sandbox, fără schimbarea regulilor sau a veniturilor calculate de motor.</p><label data-mf-static>Club<select id="mfstudio-club">${clubs.map(t=>option(t.id,displayClub(state,t.name)+' · '+t.country+' · L'+t.div)).join('')}</select></label><div id="mfstudio-ai-fields"></div>${confirm}</section>`;const select=host.querySelector('#mfstudio-club'),show=()=>{const t=T(+select.value);host.querySelector('#mfstudio-ai-fields').innerHTML=grid(input('money','Numerar',Math.round(t.money||0),0,1e10)+input('debt','Datorie',Math.round(t.debt||0),0,1e10)+input('rep','Reputație',Math.round(t.rep||0),0,100)+input('capacity','Capacitate stadion',t.capacity||100,100,100000)+input('training','Antrenamente',t.training||1,1,5)+input('academy','Academie',t.academy||1,1,5))+`<label data-mf-static>Proprietar<select id="mfstudio-owner">${Object.entries(OWNER178).map(([k,v])=>option(k,v.label)).join('')}</select></label>`;host.querySelector('#mfstudio-owner').value=t.ownerType178||'business';};select.onchange=show;show();return;}
  if(mode==='finance'){const c=state.club;host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Economia clubului propriu</h3><p class="note" data-mf-static>Ajustarea capitalului și creditelor intră în registru. Nu modificăm FFP sau regulile economice.</p>${grid(input('budget','Sold (€)',c.budget,-1000000000,10000000000)+input('debt','Credit bancar (€)',c.debt,0,10000000000))}<label data-mf-static>Proprietar<select id="mfstudio-owner">${Object.entries(OWNER178).map(([k,v])=>option(k,v.label)).join('')}</select></label>${confirm}</section>`;host.querySelector('#mfstudio-owner').value=c.ownerType178||'business';return;}
  if(mode==='manager'){host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Manager și conducere</h3><label data-mf-static>Nume manager<input id="mfstudio-name" maxlength="48" value="${esc(state.managerCareer.name)}"></label>${grid(input('rep','Reputație',state.managerCareer.rep,0,100)+input('conf','Încredere',state.board.conf,0,100))}${confirm}</section>`;return;}
  if(mode==='facility'){host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Infrastructura clubului propriu</h3><p class="note" data-mf-static>Nivelurile sunt aplicate direct numai în Sandbox. Lucrările în curs și redresarea nu pot fi ocolite.</p>${grid(studioFacilities.map(([k,label,min,max])=>input(k,label,state.club[k],min,Math.max(max,state.club[k]||0))).join(''))}${confirm}</section>`;return;}
  if(mode==='staff'){host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Specialiștii clubului propriu</h3><label data-mf-static>Post<select id="mfstudio-key">${Object.entries(STAFF).map(([k,v])=>option(k,v.name)).join('')}</select></label><div id="mfstudio-staff-fields"></div>${confirm}</section>`;const select=host.querySelector('#mfstudio-key');select.value=staffKey;const show=()=>{staffKey=select.value;const rec=state.club.staffPeople?.[staffKey],level=state.club.staff[staffKey]||0;host.querySelector('#mfstudio-staff-fields').innerHTML=`<label data-mf-static>Nume specialist (opțional)<input id="mfstudio-name" maxlength="48" value="${esc(rec?.name||'')}"></label>${grid(input('level','Nivel (0 = post liber)',level,0,5)+input('years','Ani contract',Math.max(1,(rec?.until26??state.season)-state.season+1),1,5))}<p class="note">Salariu actual ${money(staffWage(level,staffKey))}/săpt. Salariul nou se calculează cu regulile existente.</p>`;};select.onchange=show;show();return;}
  if(mode==='create'){host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Creează un fotbalist</h3><p class="note">Lot propriu: ${state.squad.length}/24 · academie: ${state.youth.length}/8. Identitatea este generată de motor.</p><label data-mf-static>Destinație<select id="mfstudio-target">${option('senior','Lot principal')}${option('youth','Academie')}</select></label><label data-mf-static>Nume<input id="mfstudio-name" maxlength="48"></label><label data-mf-static>Post<select id="mfstudio-pos">${Object.entries(POS_PL).filter(([k])=>Object.hasOwn(ATTRS,k)).map(([k,v])=>option(k,v)).join('')}</select></label>${grid(input('age','Vârstă',17,14,39)+input('rating','Rating',45,20,99)+input('pot','Potențial',65,20,99)+input('wage','Salariu / săpt.',200,0,10000000))}${confirm}</section>`;return;}
  if(mode==='scenario'){const presets=MFStudio.presets(),eligible=studioScenarioEligible();host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Creator de șabloane Sandbox</h3><p class="note" data-mf-static>Alege un șablon, modifică JSON-ul sau importă un fișier. Setările sunt aplicate numai înainte de prima etapă. Țara, dificultatea, calendarul și regulile ligii nu se modifică. Exportul reține doar condițiile de start: reputația este plafonată la 30, soldul negativ devine 0, creditele și salvarea completă nu sunt incluse.</p><label data-mf-static>Șablon<select id="mfstudio-preset">${option('current','Condițiile clubului actual')}${presets.map((x,i)=>option(String(i),x.name)).join('')}</select></label><label data-mf-static>Fișier șablon (.json)<input type="file" id="mfstudio-file" accept=".json,application/json"></label><label data-mf-static>Șablon editabil (JSON)<textarea id="mfstudio-scenario" rows="10" spellcheck="false" maxlength="8192"></textarea></label><div class="mfstudio-toolbar"><button type="button" class="btn ghost small" data-mf-template-download data-mf-static>Exportă șablonul</button>${eligible?confirm:'<p class="note" data-mf-static>Aplicarea este indisponibilă în această carieră; poți exporta șablonul.</p>'}</div></section>`;const select=host.querySelector('#mfstudio-preset'),area=host.querySelector('#mfstudio-scenario');const show=()=>{try{area.value=JSON.stringify(select.value==='current'?currentStudioScenario():presets[+select.value],null,2);}catch(err){status(err.message,true);}};select.onchange=show;host.querySelector('#mfstudio-file').onchange=async e=>{try{const file=e.target.files?.[0];if(!file)return;if(file.size>8192)throw Error('Fișierul scenariu este prea mare.');area.value=JSON.stringify(MFStudio.parseScenario(await file.text()),null,2);status('Șablon încărcat. Verifică înainte de aplicare.');}catch(err){status(err.message,true);}};show();return;}
  if(mode==='history'){const rows=state.mfStudioHistory||[];host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Jurnalul editorului</h3><p class="note" data-mf-static>Ultimele 50 de editări confirmate. Istoricul este salvat în carieră.</p><ol class="mfstudio-log">${rows.map(e=>`<li><b>${esc(e.subject)}</b><small>S${e.season} · etapa ${e.step}</small><details><summary>${e.changes.length} modificări</summary>${e.changes.map(([k,a,b])=>`<p>${esc(k)}: ${esc(a)} → ${esc(b)}</p>`).join('')}</details></li>`).join('')||'<li data-mf-static>Nu există editări.</li>'}</ol></section>`;return;}
  if(mode==='reports'){const fin=new Map((state.financeYears||[]).map(x=>[x.season,x])),rows=MFStudio.hasAdvanced()?(state.history||[]):(state.history||[]).slice(0,30);host.innerHTML=`<section class="mfstudio-section"><h3>Raport istoric · ${MFStudio.hasAdvanced()?'toate sezoanele păstrate':'ultimele 30 de sezoane'}</h3>${MFStudio.hasAdvanced()?'<button type="button" class="btn ghost small" data-mf-report-download data-mf-static>Exportă CSV</button>':''}<p class="note" data-mf-static>Date reale din salvare; nu completăm sezoanele care nu mai există în arhivă.</p>${MFStudio.hasAdvanced()?`<div class="cardmetrics"><div><small data-mf-static>Sezoane arhivate</small><b>${rows.length}</b></div><div><small data-mf-static>Titluri prima ligă</small><b>${rows.filter(x=>x.div===1&&x.pos===1).length}</b></div><div><small data-mf-static>Cupe</small><b>${rows.filter(x=>x.cupW).length}</b></div><div><small data-mf-static>Promovări</small><b>${rows.filter(x=>x.move==='up').length}</b></div><div><small data-mf-static>Investiții arhivate</small><b>${money((state.financeYears||[]).reduce((a,x)=>a+(Number(x.capex)||0),0))}</b></div></div>`:''}<div class="mfstudio-scroll"><table class="mfstudio-table"><thead><tr><th>S</th><th data-mf-static>Liga</th><th data-mf-static>Loc</th><th data-mf-static>Pct.</th><th data-mf-static>Sal./ven.</th><th data-mf-static>Investiții</th></tr></thead><tbody>${rows.map(x=>{const f=fin.get(x.season);return `<tr><td>${x.season}</td><td>${esc(x.div)}</td><td>${esc(x.pos)}</td><td>${esc(x.pts)}</td><td>${Number.isFinite(f?.wageRatio)?Math.round(f.wageRatio*100)+'%':'—'}</td><td>${Number.isFinite(f?.capex)?money(f.capex):'—'}</td></tr>`;}).join('')}</tbody></table></div>${rows.length?'':'<p class="note" data-mf-static>Raportul apare după primul sezon.</p>'}<p class="note">${MFStudio.careerType(state)==='sandbox'?'Rezultate din carieră personalizată; nu sunt comparabile cu progresul autentic.':'Carieră autentică.'}</p></section>`;return;}

  if(mode==='season'){
   if(MFStudio.hasAdvanced()&&!state.fired){host.innerHTML=`<section class="mfstudio-section"><h3 data-mf-static>Simulare avansată</h3><p data-mf-static>Simulare continuă cu stafful delegat</p><label><input id="mfstudio-turbo" type="checkbox" checked> ${window.MFI18n?.getLanguage()==='en'?'Turbo mode · less frequent progress updates':'Mod Turbo · actualizări mai rare ale progresului'}</label><div class="mfstudio-toolbar"><button class="btn big" type="button" data-mf-long="1" data-mf-static>1 sezon</button><button class="btn big" type="button" data-mf-long="5" data-mf-static>5 sezoane</button><button class="btn big" type="button" data-mf-long="10" data-mf-static>10 sezoane</button></div><p class="note" data-mf-static>Mandatul staffului este doar informativ aici. Deciziile manuale și aprobările nu pot fi ocolite.</p>${mfCommandReport()}<p class="note" data-mf-static>Sezoanele următoare pornesc automat. Demiterea, anularea și erorile opresc simularea.</p><p class="note" data-mf-static>Motorul original, fără accelerarea dezvoltării. Limita: 100 meciuri sau 3 sezoane. Oprire la oferte, aprobări, demitere sau obiectiv. Contractele expiră normal.</p><label data-mf-static>Obiectiv<select id="mfstudio-simtype">${option('matches','Număr de meciuri')}${option('seasons','Număr de sezoane')}${option('promotion','Prima promovare')}${option('trophy','Primul trofeu')}</select></label>${input('simcount','Limită',3,1,100)}<label><input id="mfstudio-rollover" type="checkbox"> Autorizez începerea sezoanelor următoare, cu expirările și regulile normale</label><button class="btn big" type="button" data-mf-plan-run data-mf-static>Pornește simularea</button><button class="btn ghost" type="button" data-mf-sim-season data-mf-static>Simulare standard până la finalul sezonului</button></section>`;const select=host.querySelector('#mfstudio-simtype'),count=host.querySelector('#mfstudio-simcount');select.onchange=()=>{count.max=select.value==='matches'?100:3;count.value=Math.min(Number(count.value)||1,Number(count.max));};return;}
   host.innerHTML=state.seasonOver||state.fired
    ? '<p class="note" data-mf-static>Simularea este disponibilă în timpul unui sezon activ.</p>'
    : '<p class="note" data-mf-static>Simularea se oprește la o ofertă nouă de transfer sau dacă există o decizie de staff de aprobat.</p><button class="btn big" type="button" data-mf-sim-season data-mf-static>Simulează până la finalul sezonului</button>';
   return;
  }
  if(mode==='competition'){
   host.innerHTML=`<label data-mf-static>Competiție<select id="mfweComp">${competitions.map(k=>option(k,k)).join('')}</select></label><p class="note" data-mf-static>Denumirea diviziei se aplică în toate țările.</p><label data-mf-static>Denumire nouă<input id="mfweName" maxlength="48"></label><button class="btn big" type="button" data-mf-save data-mf-static>Verifică modificările</button><button class="btn ghost small" type="button" data-mf-reset-item hidden data-mf-static>Revino la denumirea implicită</button>`;
   const select=host.querySelector('#mfweComp');
   select.value=compKey;
   const load=()=>{
    compKey=select.value;
    const entries=editorData(state)?.competitions;
    host.querySelector('#mfweName').value=entries?.[compKey]||compKey;
    host.querySelector('[data-mf-reset-item]').hidden=!own(entries,compKey);
   };
   select.onchange=load;load();
   return;
  }
  const clubs=clubList().map(t=>{
   const name=displayClub(state,t.name),country=t.country||state.country;
   return {id:String(t.id),label:`${name} · ${country} · L${t.div}`,search:searchName(`${name} ${country} ${t.name}`)};
  });
  host.innerHTML=`<label data-mf-static>Caută club sau țară<input id="mfweSearch" type="search" value="${esc(qtext)}" data-mf-translate-placeholder placeholder="Ex. România"></label><label data-mf-static>Club<select id="mfweClub"></select></label><div id="mfweDetails"></div>`;
  const search=host.querySelector('#mfweSearch'),select=host.querySelector('#mfweClub');
  const filter=()=>{
   qtext=search.value;
   const terms=searchName(qtext).trim().split(/\s+/u);
   const options=clubs.filter(c=>terms.every(term=>c.search.includes(term)));
   if(!options.some(t=>t.id===teamId)){teamId=options[0]?.id??'';playerId='';}
   select.innerHTML=options.map(t=>option(t.id,t.label)).join('');
   select.disabled=!options.length;
   select.value=teamId;details();
  };
  search.oninput=filter;
  select.onchange=()=>{teamId=select.value;playerId='';details();};filter();
 }
 function details(){
  const target=d.querySelector('#mfweDetails'),t=findClub(teamId);if(!target)return;
  if(!t){target.textContent='Niciun club găsit.';return;}
  if(mode==='club'){target.innerHTML=`<label data-mf-static>Denumire nouă<input id="mfweName" maxlength="48" value="${esc(displayClub(state,t.name))}"></label><button class="btn big" type="button" data-mf-save data-mf-static>Verifică modificările</button>${own(editorData(state)?.clubs,t.name)?'<button class="btn ghost small" type="button" data-mf-reset-item data-mf-static>Revino la denumirea implicită</button>':''}`;return;}
  const ps=players(t);target.innerHTML=ps.length?`<label data-mf-static>Jucător<select id="mfwePlayer">${ps.map(p=>option(p.id,`${p.name} · ${p.pos} · OVR ${p.ovr}`)).join('')}</select></label><div id="mfweCurrent" class="mfwe-current"></div><label data-mf-static>Nume<input id="mfweName" maxlength="48"></label><div class="mfwe-grid"><label data-mf-static>Rating actual<input id="mfweRating" type="number" inputmode="numeric" step="1" min="${t.id===0?20:40}" max="99"></label><label data-mf-static>Potențial<input id="mfwePot" type="number" inputmode="numeric" step="1" min="20" max="99"></label></div><details class="mfstudio-section"><summary data-mf-static>Atribute, vârstă și contract</summary><div id="mfstudio-player-extra"></div></details><p class="note" id="mfwePlayerNote"></p><button class="btn big" type="button" data-mf-save data-mf-static>Verifică modificările</button>`:'<p class="note" data-mf-static>Acest club nu are lot disponibil.</p>';
  if(!ps.length)return;
  const select=target.querySelector('#mfwePlayer');if(ps.some(p=>p.id===playerId))select.value=playerId;
  const load=()=>{const p=ps.find(x=>x.id===select.value);if(!p)return;playerId=p.id;target.querySelector('#mfweName').value=p.name;target.querySelector('#mfweRating').value=p.ovr;target.querySelector('#mfwePot').value=p.pot;
   target.querySelector('#mfweCurrent').textContent=`${p.age} ani · OVR ${p.ovr} · POT ${p.pot} · ${money(p.value)}`;
   const num=(key,label,value,min,max)=>`<label>${esc(label)}<input type="number" id="mfstudio-${key}" step="1" min="${min}" max="${max}" value="${esc(value)}"></label>`;
   const senior=(t.id!==0||state.squad.includes(p))&&!p.loanIn;
   target.querySelector('#mfstudio-player-extra').innerHTML=`<div class="mfstudio-fields">${num('age','Vârstă',p.age,14,Math.max(45,p.age))}${senior?num('wage','Salariu / săpt.',p.wage,0,Math.max(10000000,p.wage))+num('cy','Ani contract',p.cy??1,0,Math.max(10,p.cy||0)):''}</div><p class="note" data-mf-static>Atributele sunt abateri față de OVR. Cele de bază sunt recentrate pentru a păstra ratingul ponderat. Valorile efective rămân 20–99.</p><div class="mfstudio-attrs">${Object.keys(ATTRS[p.pos]).map(k=>num('attr-'+k,ATTR_NAME[k],p.at?.[k]||0,-Math.max(30,Math.abs(p.at?.[k]||0)),Math.max(30,Math.abs(p.at?.[k]||0)))).join('')}</div><p class="note" data-mf-static>Atribute tactice suplimentare</p><div class="mfstudio-attrs">${Object.keys(EX_NAMES).map(k=>{const v=p.extra?.[k]??((hashHue(p.id+k)%19)-9);return num('extra-'+k,EX_NAMES[k],v,-Math.max(30,Math.abs(v)),Math.max(30,Math.abs(v)));}).join('')}</div>`;
   const blocked=occupied(p);
   target.querySelector('#mfwePlayerNote').textContent=blocked
    ? 'Jucător implicat într-o tranzacție sau într-o decizie de staff.'
    : 'Ratingul se schimbă imediat. Potențialul influențează dezvoltarea în timp.';
   target.querySelector('[data-mf-save]').disabled=blocked;
  };select.onchange=load;load();
 }
 const controls=()=>[...d.querySelectorAll('button,input,select')];
 async function persist(){
  const {career:ref,slot:n,verify,summary,undoBefore,subject,entry}=pendingSave;
  if(state!==ref||slot!==n)throw Error('Cariera s-a schimbat. Redeschide editorul pentru a continua.');
  busy=true;
  const disabled=controls().map(el=>[el,el.disabled]);for(const [el] of disabled)el.disabled=true;
  let message='',bad=false,confirmed=false;
  status('Se salvează modificările…');
  try{
   allowed();save();await window.mfAwaitLocal2915(false);
   if(state!==ref||slot!==n||saveFailures176.has(n)||savePending176.has(n)||saveSnapshots177.has(n)||saveQueues176.has(n))throw Error('Salvarea nu s-a confirmat.');
   const raw=cacheSlots.get(n);if(!raw)throw Error('Copia locală nu este disponibilă.');const saved=parseCareer177(raw);
   if(!verify(saved)||entry&&JSON.stringify(saved.mfStudioHistory?.[0])!==JSON.stringify(entry))throw Error('Copia salvată nu conține modificările.');
   confirmed=true;pendingSave=null;message=summary;
  }catch(err){bad=true;message='Modificarea nu este confirmată în salvarea locală. Reîncearcă salvarea.';}
  finally{busy=false;for(const [el,wasDisabled] of disabled)el.disabled=wasDisabled;}
  if(!d.open)return;
  try{render();if(confirmed){if(undoBefore)studioUndo={ref:state,slot,before:undoBefore,after:JSON.stringify(state),subject};const btn=d.querySelector('[data-mf-undo]');if(btn)btn.disabled=!canStudioUndo();const intro=d.querySelector('.mfstudio-intro b');if(intro)intro.textContent=MFStudio.careerType(state)==='sandbox'?'Carieră Sandbox':'Carieră autentică';fields();}}catch(err){if(confirmed)message+=' Redeschide editorul pentru actualizarea afișării.';}
  const retry=d.querySelector('[data-mf-retry]');
  retry.hidden=!pendingSave;
  d.querySelector('.mfwe-content').inert=!!pendingSave;
  status(message,bad);
  if(bad)retry?.focus();
  else d.querySelector('#mfweName')?.focus();
 }
 function finishReview(restoreFocus=true){
  const button=review?.button;
  review=null;
  d.querySelector('#mfweReview')?.remove();
  d.querySelector('#mfweEditing').hidden=false;
  for(const section of d.querySelectorAll('.mfwe-switch'))section.inert=false;
  if(restoreFocus)button?.focus();
 }
 function reviewEdit(plan,button){
  allowed();
  const edit=plan();
  if(!edit){status('Nicio modificare. Valorile sunt deja actuale.');return;}
  review={plan,button,career:state,slot,season:state.season,step:state.stepN,changes:edit.changes};
  d.querySelector('#mfweEditing').hidden=true;
  for(const section of d.querySelectorAll('.mfwe-switch'))section.inert=true;
  d.querySelector('.mfwe-content').insertAdjacentHTML('beforeend',`<section id="mfweReview" aria-labelledby="mfweReviewTitle">
   <h3 id="mfweReviewTitle" tabindex="-1" data-mf-static>Verifică înainte de salvare</h3>
   <p>${esc(edit.subject)}</p>${edit.simulation?'<p class="mfstudio-review-warning" data-mf-static>Această editare schimbă simularea. Cariera va fi marcată Sandbox. Exportă un backup dacă dorești să păstrezi traseul autentic.</p>':''}
   <dl class="mfwe-reviewChanges">${edit.changes.map(([label,before,after])=>`<div><dt>${esc(label)}</dt><dd><span>Acum · ${esc(before)}</span><strong>Propus · ${esc(after)}</strong></dd></div>`).join('')}</dl>
   <div class="mfwe-switchReview"><button class="btn big" type="button" data-mf-confirm data-mf-static>Confirmă și salvează</button><button class="btn ghost" type="button" data-mf-cancel-review data-mf-static>Înapoi la editare</button></div>
  </section>`);
  status('');
  d.querySelector('#mfweReviewTitle').focus();
 }
 d.addEventListener('cancel',e=>{
  if(busy){e.preventDefault();return;}
  if(review){e.preventDefault();finishReview();}
 });
 d.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b||busy)return;
  if(toolEntry&&!b.dataset.mfTab&&! ["data-mf-close","data-mf-backup","data-mf-shop","data-mf-report-download","data-mf-long","data-mf-command-resume","data-mf-plan-run","data-mf-sim-season"].some(k=>b.hasAttribute(k)))return;
  try{
   if(b.hasAttribute('data-mf-close')){d.close();return;}
   if(pendingSave){
    if(b.hasAttribute('data-mf-retry'))await persist();
    return;
   }
   if(review){
    if(b.hasAttribute('data-mf-cancel-review'))finishReview();
    else if(b.hasAttribute('data-mf-confirm')){
     allowed();
     const current=review;
     finishReview(false);
     if(state!==current.career||slot!==current.slot||state.season!==current.season||state.stepN!==current.step)
      throw Error('Cariera s-a schimbat. Verifică din nou modificările.');
     const edit=current.plan();
     if(!edit||JSON.stringify(edit.changes)!==JSON.stringify(current.changes))
      throw Error('Valorile s-au schimbat. Verifică din nou modificările.');
     const before=JSON.stringify(state);let entry=null;
     try{edit.apply();if(edit.simulation&&!edit.challengeStart&&!edit.undo)MFChallenges.invalidate(state);if(!edit.undo)entry=MFStudio.appendHistory(state,edit.subject,edit.changes);validateSave(state);}catch(err){const rollback=JSON.parse(before);for(const k of Object.keys(state))if(!Object.hasOwn(rollback,k))delete state[k];Object.assign(state,rollback);throw err;}
     studioUndo=null;
     pendingSave={career:state,slot,verify:edit.verify,summary:edit.summary,entry,undoBefore:edit.undo?null:before,subject:edit.subject};
     await persist();
    }
    return;
   }
   if(b.dataset.mfMode)return; // Activations are handled only by MF Store.
   if(b.hasAttribute('data-mf-shop')){d.close();globalThis.mfOpenStore?.(toolEntry?'editions':studioProduct?'packs':'editor');return;}
   if(b.hasAttribute('data-mf-backup')){d.close();openTransfer2912('export');return;}
   if(b.hasAttribute('data-mf-undo')){reviewEdit(planStudioUndo,b);return;}
   if(b.hasAttribute('data-mf-template-download')){const template=MFStudio.parseScenario(d.querySelector('#mfstudio-scenario').value),url=URL.createObjectURL(new Blob([JSON.stringify(template,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='MF-Studio-scenariu.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return;}
   if(b.dataset.mfTab){if(!availableTabs().some(([k])=>k===b.dataset.mfTab))return;mode=b.dataset.mfTab;qtext='';paint();d.querySelector('.mfwe-content').scrollTop=0;d.querySelector(`[data-mf-tab="${mode}"]`)?.focus();return;}
   if(b.hasAttribute('data-mf-report-download')){if(!MFStudio.hasAdvanced())return;const fin=new Map((state.financeYears||[]).map(x=>[x.season,x])),csv=['season,division,position,points,wage_ratio,investment',...(state.history||[]).map(x=>{const f=fin.get(x.season);return [x.season,x.div,x.pos,x.pts,f?.wageRatio??'',f?.capex??''].map(v=>Number.isFinite(v)?String(v):'').join(',');})].join('\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='MF-istoric-cariera.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return;}
   if(b.hasAttribute('data-mf-command-resume')){allowed('long');launchStudioPlan({resume:true});d.close();return;}
   if(b.hasAttribute('data-mf-long')){allowed('long');launchStudioPlan({type:'long',count:b.dataset.mfLong,skipManual:false,turbo:d.querySelector('#mfstudio-turbo')?.checked===true});d.close();return;}
   if(b.hasAttribute('data-mf-plan-run')){allowed('tools');const spec={type:d.querySelector('#mfstudio-simtype').value,count:d.querySelector('#mfstudio-simcount').value,rollover:d.querySelector('#mfstudio-rollover').checked};launchStudioPlan(spec);d.close();return;}
   if(b.hasAttribute('data-mf-sim-season')){
    allowed('tools');
    d.close();
    simulateSeason176();
    return;
   }
   if(b.hasAttribute('data-mf-reset')){reviewEdit(planResetNames,b);return;}
   if(b.hasAttribute('data-mf-reset-item')){
    const target=[mode,teamId,compKey];
    reviewEdit(()=>planNameEdit(...target,null),b);
    return;
   }
   if(b.hasAttribute('data-mf-save')){
    const val=id=>d.querySelector('#'+id)?.value;
    if(mode==='product'){const id=studioProduct,choice=val('mfstudio-choice');reviewEdit(()=>planProductEdit(id,choice),b);}
    else if(mode==='bulk'){const group=val('mfstudio-group'),delta=val('mfstudio-delta');reviewEdit(()=>planBulkEdit(group,delta),b);}
    else if(mode==='player'){
     const extra={age:val('mfstudio-age'),wage:val('mfstudio-wage'),cy:val('mfstudio-cy'),attrs:Object.fromEntries(Object.keys(ATTR_NAME).map(k=>[k,val('mfstudio-attr-'+k)])),tactical:Object.fromEntries(Object.keys(EX_NAMES).map(k=>[k,val('mfstudio-extra-'+k)]))};
     const target=[teamId,playerId,val('mfweName'),val('mfweRating'),val('mfwePot'),extra];
     reviewEdit(()=>planPlayerEdit(...target),b);
    }else if(mode==='scenario'){const text=val('mfstudio-scenario');reviewEdit(()=>planScenarioEdit(text),b);
    }else if(['finance','manager','staff','facility','create','clubnew','leagueedit','transfer','sponsor','aiclub','worldbuilder','competitionrules'].includes(mode)){
     const values=Object.fromEntries([...d.querySelectorAll('[id^="mfstudio-"]')].filter(el=>el.matches('input,select')).map(el=>[el.id.slice(9),el.value]));
     const planner={finance:planFinanceEdit,manager:planManagerEdit,staff:planStaffEdit,facility:planFacilityEdit,create:planCreatePlayer,clubnew:planClubCreateMON03,leagueedit:planLeagueSwapMON03,transfer:planTransferMON03,sponsor:planSponsorEdit04,aiclub:planAIClubEdit04,worldbuilder:planWorldBuilder05,competitionrules:planCompetition05}[mode];reviewEdit(()=>planner(values),b);
    }else{
     const target=[mode,teamId,compKey,val('mfweName')];
     reviewEdit(()=>planNameEdit(...target),b);
    }
   }
  }catch(err){status(err.message,true);}
 });
 d.addEventListener('close',()=>{d.remove();if(dialog===d){dialog=null;studioProduct=null;}});paint();d.showModal();d.querySelector('.mfwe-content').scrollTop=0;
}
 // Saved identity remains visible even after demo grants reset. No sporting effect.
 const originalCrestMON02=crest;crest=function(id,size){const style=MFStudio.appearance(state).badges;return state&&id===0&&style!=='classic'?`<span class="crest shield ${esc(size||'')} mfproduct-crest" aria-hidden="true">${MFStudio.graphic('badges',style,initials(displayClub(state,teamName(0))))}</span>`:originalCrestMON02(id,size);};
 const renderMON02=render;render=function(...args){const result=renderMON02.apply(this,args);const styles=MFStudio.appearance(state),root=document.documentElement;root.dataset.mfPremiumTheme=styles.themes;root.dataset.mfPremiumStadium=styles.stadiums;const view=document.getElementById('view');if(!state||!view)return result;view.querySelectorAll('.mfproduct-identity,.mfproduct-challenge').forEach(e=>e.remove());const top=document.getElementById('clubName');top?.querySelectorAll('.mfproduct-top-kit').forEach(e=>e.remove());if(styles.kits!=='classic'&&top){const kit=document.createElement('span');kit.className='mfproduct-top-kit';kit.title='Echipament personalizat';kit.setAttribute('aria-hidden','true');kit.innerHTML=MFStudio.graphic('kits',styles.kits,initials(displayClub(state,teamName(0))));top.append(kit);}if(tab==='meci'&&current173('meci')==='home'&&!state.live&&!state.seasonOver&&!state.fired){const goal=MFStudio.challengeProgress(state),id=state.mfStudioProducts?.challenge?.id;if(goal){const panel=document.createElement('section');panel.className='panel mfproduct-challenge';panel.innerHTML=`<h2>${esc(MFStudio.product(id).name)}</h2>${globalThis.mfChallengeProgressHTML(goal)}<button class="btn ghost small" data-mf-challenge-center data-mf-static>Vezi provocarea</button>`;view.append(panel);}if(styles.kits!=='classic'||styles.badges!=='classic'||styles.stadiums!=='classic'){const panel=document.createElement('section');panel.className='panel mfproduct-identity';panel.innerHTML=`<h2 data-mf-static>Identitatea clubului</h2><div class="mfproduct-assets">${styles.kits==='classic'?'':MFStudio.graphic('kits',styles.kits,initials(teamName(0)))}${styles.badges==='classic'?'':MFStudio.graphic('badges',styles.badges,initials(teamName(0)))}${styles.stadiums==='classic'?'':MFStudio.graphic('stadiums',styles.stadiums)}</div>`;view.append(panel);}}return result;};
 globalThis.mfOpenWorldStudio=open;
 document.addEventListener('click',e=>{if(e.target.closest('[data-mf-open]')){e.preventDefault();open();}});
})();
