"use strict";
const base=["Shandrani Beachcomber",57.70454,-20.44577];
const categories={water:"Schnorcheln",road:"Mietwagen",rain:"Regentag"};
const source={
 hotel:["Shandrani Beachcomber","https://www.beachcomber-hotels.com/en/hotel/shandrani-beachcomber"],
 short:["Totof: Blue Bay, 1 Stunde","https://www.totof-mauritius.com/st_tour/snorkeling-blue-bay-mauritius/"],
 long:["Totof: 5 Islands Tour","https://www.totof-mauritius.com/st_tour/five-islands-tour-mauritius/"],
 cham:["Chamarel Geopark: Besuch und Tarife","https://chamarel7colouredearth.com/experiences/geopark/"],
 morne:["UNESCO: Le Morne","https://whc.unesco.org/en/list/1259/"],
 gris:["Mauritius Tourism: Gris Gris","https://mauritiusnow.com/blog/things-to-do/gris-gris-beach/"],
 garden:["Botanischer Garten: amtliche Tarife","https://ssrbg.govmu.org/ssrbg/%3Fpage_id=1581"],
 sugar:["L’Aventure du Sucre: Zeiten und Tarife","https://aventuredusucre.com/practical-information/"],
 penny:["Blue Penny Museum: Zeiten und Tarife","https://bluepenny.museum/"],
 glass:["Phoenix Beverages: Glass Gallery","https://www.phoenixbeveragesgroup.mu/phoenix-earth"],
 weather:["Mauritius Meteorological Services","https://metservice.intnet.mu/"],
 museum:["Museums Council: Hinweis zu Mahébourg","https://mauritiusmuseums.govmu.org/mauritiusmuseums/?page_id=1875"]
};
Object.assign(source,{
  "coast": [
    "Mauritius Tourism: Strände",
    "https://mauritiusnow.com/blog/things-to-do/best-beaches-in-mauritius/"
  ],
  "belle": [
    "Mauritius Tourism: Belle Mare",
    "https://mauritiusnow.com/blog/things-to-do/belle-mare-beach/"
  ],
  "flic": [
    "Mauritius Tourism: Flic en Flac",
    "https://mauritiusnow.com/blog/things-to-do/flic-en-flac-beach/"
  ],
  "trou": [
    "Mauritius Tourism: Trou aux Biches",
    "https://mauritiusnow.com/blog/things-to-do/trou-aux-biches-beach/"
  ],
  "northboat": [
    "Ebrahim Tours: Nördliche Inseln",
    "https://ebrahimtours.mu/northern-islands-gabriel-plate-coin-de-mire/"
  ],
  "westboat": [
    "Taxi Service Mauritius: Westküsten-Katamaran",
    "https://taxiservicemauritius.com/tour-packages/catamaran-cruise-ilot-benitiers/"
  ],
  "blue2": [
    "Totof: Blue Bay, 2 Stunden",
    "https://www.totof-mauritius.com/st_tour/snorkeling-blue-bay-marine-park-mauritius/"
  ],
  "gorge": [
    "Mauritius National Parks: Black River Gorges",
    "https://npcs.govmu.org/Pages/National%20Parks/Black-River-Gorges-National-Parks.aspx"
  ],
  "pet": [
    "Mauritius Tourism: Pétrin und weitere Wanderungen",
    "https://mauritiusnow.com/blog/things-to-do/best-family-hikes-in-mauritius/"
  ],
  "ebony": [
    "Ebony Forest: Take a Hike",
    "https://ebonyforest.ngo/visit-ebony/take-a-hike/"
  ],
  "ferney": [
    "Ferney: geführte Naturtouren",
    "https://ferney.mu/activities/guided-nature-tours-in-mauritius/"
  ],
  "east": [
    "Mauritius Tourism: Ostküste",
    "https://mauritiusnow.com/mauritius-map/east-mauritius/"
  ],
  "vanille": [
    "La Vanille Nature Park: Preise und Besuch",
    "https://www.lavanillenaturepark.com/plan-your-visit"
  ],
  "market": [
    "Mauritius Tourism: Central Market",
    "https://mauritiusnow.com/blog/things-to-do/port-louis-market/"
  ],
  "ghat": [
    "Aapravasi Ghat Trust Fund: Besucherbroschüre",
    "https://aapravasi.govmu.org/aapravasi/wp-content/uploads/2020/09/Brochure-Aapravasi-Ghat-World-Heritage-Site.pdf"
  ],
  "bras": [
    "Mauritius National Parks: Bras d’Eau",
    "https://npcs.govmu.org/Pages/National%20Parks/Bras-D%27Eau.aspx"
  ],
  "ocean": [
    "Odysseo: Besuch und Tickets",
    "https://odysseomauritius.com/plan-your-visit/"
  ],
  "post": [
    "Mauritius Post: Postal Museum",
    "https://www.mauritiuspost.mu/postal-museum/"
  ],
  "nature": [
    "Mauritius Museums Council: Besuchszeiten und Eintritt",
    "https://mauritiusmuseums.govmu.org/mauritiusmuseums/?page_id=1876"
  ],
  "labour": [
    "Domaine de Labourdonnais: Tickets",
    "https://domainedelabourdonnais.com/book-your-tickets/"
  ],
  "tea": [
    "Groupe Saint Aubin: Domaine de Bois Chéri",
    "https://groupe-saintaubin.com/en/our-domains/domaine-de-bois-cheri/"
  ],
  "curious": [
    "Curious Mauritius: Discovery Pass für Nichtresidenten",
    "https://curiousmauritius.com/booking/curious-mauritius-non-resident/"
  ],
  "aubin": [
    "Groupe Saint Aubin: Domaine de Saint Aubin",
    "https://groupe-saintaubin.com/en/our-domains/domaine-de-saint-aubin/"
  ]
});
const plans=[
 {id:"hotel",cat:"water",name:"Das Riff vor der Tür",mini:"Schwimmen nur bei Freigabe · kein Boot",duration:"2–4 Std.",drive:"Kein Auto",image:"bay",tone:"Der Ankunftstag ohne Eile",intro:"Ein langsamer Start mit der TG‑7: nur bei ruhigem Wasser und guter Sicht, dann bleibt der Nachmittag frei.",warning:"An der Wassersportstation nach offenem Einstieg und aktuellen Badezonen fragen. Bei Strömung, auflandigen Wellen oder schlechter Sicht an Land bleiben. Nicht allein schnorcheln, Riff nicht berühren.",stops:[[...base,"Vormittag","An der Wassersportstation Bedingungen und erlaubten Einstieg klären. Eigenes Schnorchelzeug einplanen."],["Shandrani · Hotelstrand",57.70732,-20.44785,"Bei Freigabe","Eine kurze Runde zu zweit, dann Foto- und Getränkepause. Kein bestimmter Einstieg in der Karte markiert."]],fees:[],budget:"Kein externer Eintritt eingeplant. Hotelangebote, Ausrüstung und Mittagessen sind nicht eingerechnet; Konditionen vor Ort fragen.",refs:["hotel","weather"]},
 {id:"blue",cat:"water",name:"Blue Bay im Glasbodenboot",mini:"Kurzer Bootsausflug · Mahébourg",duration:"4–5 Std.",drive:"40–65 Min. Auto total, Schätzung",image:"bay",tone:"Der kurze Bootstag",intro:"Erst vom Boot ins Wasser schauen, dann nach Bedingungen mit Maske hinein. Der Nachmittag gehört Mahébourg.",warning:"Abfahrt und Rückkehr am öffentlichen Strand von Blue Bay mit dem Anbieter bestätigen. Schnorcheln nur an den vom Guide freigegebenen Stellen. Das National History Museum in Mahébourg ist derzeit wegen Renovation als geschlossen gemeldet.",stops:[["Blue Bay Public Beach",57.71635,-20.44304,"Vormittag","Glasbodenboot, rund 1 Stunde laut Anbieter; Termin und Treffpunkt bestätigen."],["Mahébourg Waterfront",57.710,-20.405,"Mittags","Am Ufer spazieren und kreolisch essen."]],fees:[["Totof: 1 Stunde","EUR",18]],budget:"Veröffentlichter Preis pro Erwachsenem × 2. Mittagessen und Transfer extra oder selbst organisiert.",refs:["short","museum","weather"]},
 {id:"islands",cat:"water",name:"Fünf Inseln und eine Lagune",mini:"Langer Bootsausflug · Île aux Cerfs",duration:"7–8 Std. inkl. Puffer",drive:"Transfer zum Anleger separat",image:"bay",tone:"Der zweite Bootstag",intro:"Viel Wasser, wenig Planung: Die Tour verbindet Inselstopps, einen Schnorchelhalt und ein BBQ. Am besten auf den ruhigsten passenden Tag legen.",warning:"Bei Wind und Wellengang mit dem Anbieter verschieben. Nicht als Delfin- oder Tiersichtungstour einplanen. Den tatsächlichen Treffpunkt und die Abfahrtszeit bestätigen.",stops:[["Blue Bay Public Beach",57.71635,-20.44304,"Morgens","Anbieter-Treffpunkt prüfen und mit etwas Puffer vor Ort sein."],["Île aux Cerfs",57.804,-20.274,"Unterwegs","BBQ-Pause bei der Île aux Cerfs. Der Anbieter plant die Schnorchelhalte je nach Bedingungen bei Blue Bay oder an einem anderen Ort sowie auf dem Rückweg bei der Île aux Aigrettes."]],fees:[["Totof: 5 Islands Tour","EUR",70]],budget:"Veröffentlichter Preis pro Erwachsenem × 2; BBQ laut Anbieter dabei. Hoteltransfer und Extras nicht enthalten.",refs:["long","weather"]},
 {id:"west",cat:"road",name:"Chamarel und Le Morne",mini:"Wasserfall · sieben Farben · Lagune",duration:"7–8 Std.",drive:"2¾–3¾ Std. Auto total, Schätzung",image:"chamarel",tone:"Der grösste Landschaftswechsel",intro:"Morgens Wasserfall und Vulkanfarben, nachmittags der Blick auf Le Morne. Zwei starke Stopps sind besser als fünf gehetzte.",warning:"Bei tiefen Wolken oder starkem Regen die Höhenrunde verschieben. Le Morne ist hier ein Fotostopp, keine Bergtour.",stops:[["Chamarel 7 Coloured Earth Geopark",57.3731676,-20.4400767,"Am Vormittag","Wasserfall-Aussicht und farbige Dünen. Laut Geopark gehören die Aussichtspunkte zum Eintritt."],["Le Morne Public Beach",57.31341,-20.45316,"Nachmittags","Ab dem öffentlichen Parkplatz zu Fuss zum Strand für die Fotopause. Le Morne ist auch ein Erinnerungsort der Geschichte der Sklaverei."]],fees:[["Chamarel Geopark","MUR",800]],budget:"Nichtresidenten-Tarif für zwei. Kein Ebony-Forest-Ticket, keine Miete, kein Treibstoff und kein Mittagessen eingerechnet.",refs:["cham","morne"]},
 {id:"south",cat:"road",name:"Der wilde Süden",mini:"Klippen · Souillac · Bel Ombre",duration:"5–7 Std.",drive:"2–2¾ Std. Auto total, Schätzung",tone:"Südwind statt Strandliege",intro:"Bei Gris Gris schlägt der Ozean direkt an die Küste. Danach wird der Tag in Souillac und Bel Ombre gemächlicher.",warning:"Gris Gris ist kein Bade- oder Schnorchelstrand. Auf markierten Wegen bleiben und bei starkem Regen oder Wind die Klippen auslassen.",stops:[["Gris Gris Public Beach",57.53234,-20.52463,"Vormittag","Aussicht von oben. Nur schauen, nicht ins Wasser."],["Souillac",57.516,-20.516,"Mittags","Essenspause im Ort, ohne festen Restauranttermin."],["Bel Ombre",57.413,-20.506,"Nachmittags","Kurzer Halt an der Küste, dann zurück nach Shandrani."]],fees:[],budget:"Kein bezahlter Programmpunkt eingeplant. Mittagessen und Zufahrt separat; Park- und Mietwagenkosten nicht geprüft.",refs:["gris"]},
 {id:"north",cat:"road",name:"Riesenseerosen und Nordküste",mini:"Pamplemousses · Cap Malheureux",duration:"7–8 Std.",drive:"3–4 Std. Auto total, Schätzung",tone:"Die längste Inselrunde",intro:"Zuerst Schatten und Palmen im Botanischen Garten, dann eine kurze Fotopause an der Nordküste. Bewusst ohne zweiten Museumsbesuch.",warning:"Für die längste Strecke einen verkehrsarmen Tag wählen. Die Kirche ist ein aktiver Gottesdienstort; Aussenstopp einplanen.",stops:[["Jardin botanique de Pamplemousses",57.579,-20.104,"Vormittag","Die Gärten und Teiche in Ruhe erkunden, danach in der Gegend essen."],["Notre-Dame Auxiliatrice, Cap Malheureux",57.62228,-19.98653,"Nachmittags","Kleine Fotopause am Ufer mit Blick Richtung Coin de Mire."]],fees:[["Botanischer Garten","MUR",300]],budget:"Veröffentlichter Nichtresidenten-Tarif für zwei. Führung, Mittagessen und Auto extra.",refs:["garden"]},
 {id:"penny",cat:"rain",name:"Port Louis: die Blaue Mauritius",mini:"Briefmarken · Geschichte · Caudan",duration:"5–6 Std.",drive:"2–3 Std. Auto total, Schätzung",tone:"Der Kulturplan für einen Regentag",intro:"Erst das Blue Penny Museum, dann Mittagessen im Caudan. So bleibt der Tag auch bei wechselndem Regen einfach.",warning:"Das Museum nennt Montag bis Samstag 09:30–16:00; sonntags und feiertags geschlossen. Daher nicht für den 1. Mai einplanen. Die Originalmarken werden nur kurz beleuchtet; aktuellen Rhythmus vor Ort prüfen.",stops:[["Blue Penny Museum",57.4975,-20.16091,"Vormittag","Karten, Kunst und die Geschichte der Briefmarken anschauen."],["Caudan Waterfront",57.4981,-20.1605,"Mittags","Essen ganz in der Nähe. Zwischen Teilen des Areals muss man nach draussen."]],fees:[["Blue Penny Museum","MUR",325]],budget:"Veröffentlichter Erwachsenentarif × 2. Parken und Mittagessen separat.",refs:["penny"]},
 {id:"sugar",cat:"rain",name:"Zuckerinsel unter Dach",mini:"L’Aventure du Sucre · Beau Plan",duration:"5–6 Std.",drive:"2½–3¼ Std. Auto total, Schätzung",tone:"Viel Geschichte, wenig Regen",intro:"In der früheren Zuckerfabrik erzählt das Museum die Inselgeschichte über Zucker, Arbeit und Handel. Für einen nassen Tag reicht das als Hauptziel.",warning:"Tagesöffnungszeiten und Ticketoptionen auf der Betreiberseite prüfen; die Preise stammen aus deren veröffentlichtem Standardtarif.",stops:[["L’Aventure du Sucre, Beau Plan",57.57418,-20.09769,"Vormittag","Museum mit Audioguide und Verkostungsangebot laut Betreiber."],["Le Fangourin, Beau Plan",57.5745,-20.09755,"Mittags","Optional am selben Standort essen. Restaurant nicht im Eintritt enthalten."]],fees:[["L’Aventure du Sucre","MUR",1200]],budget:"Veröffentlichter Standardtarif für zwei Erwachsene; keine zusätzlich gebuchte Führung, kein Mittagessen und kein Auto eingerechnet.",refs:["sugar"]},
 {id:"glass",cat:"rain",name:"Glasbläser in Phoenix",mini:"Werkstatt · kürzerer Regenplan",duration:"3½–5 Std.",drive:"1¾–2½ Std. Auto total, Schätzung",tone:"Der kleine Werkstatttag",intro:"Recyclingglas wird vor Ort zu Objekten geblasen. Spannend, wenn ihr bei Regen lieber Handwerk seht als noch ein Museum.",warning:"Besuch laut Betreiber mindestens 24 Stunden vorher reservieren. Wenn ihr erst am Morgen entscheidet, nehmt einen anderen Regentag oder bleibt im Shandrani.",stops:[["Mauritius Glass Gallery, Phoenix",57.49976,-20.27419,"Zum reservierten Termin","Glasbläserei besuchen; vorab fragen, ob die Vorführung am Wunschtermin stattfindet."],["Phoenix, Mauritius",57.4968,-20.2752,"Danach","Mittagspause in Phoenix oder auf direktem Rückweg. Kein bestimmtes Lokal vorgesehen."]],fees:[],budget:"Der Betreiberpreis war nicht ausreichend bestätigt. Vorab Preis für zwei, Vorführung und etwaige Zusatzkosten erfragen.",refs:["glass"]}
];
const extraPlans=[
  {
    "id": "blue-long",
    "cat": "water",
    "name": "Blue Bay extra lang",
    "mini": "Zwei Stunden auf dem Wasser",
    "duration": "3½–5 Std.",
    "intro": "Die längere Variante zum kurzen Glasbodenboot: mehr Zeit für den Schnorchelhalt, ohne einen ganzen Bootstag zu verplanen.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären.",
    "stops": [
      [
        "Blue Bay Public Beach",
        57.71635,
        -20.44304,
        "Zum gebuchten Termin",
        "Zweistündige Tour ab öffentlichem Strand. Treffpunkt und Ein- und Ausstieg mit der Crew klären."
      ]
    ],
    "refs": [
      "blue2",
      "weather"
    ],
    "tags": "boot bootsausflug glasbodenboot riffs schnorcheln",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [
      [
        "Totof: 2 Stunden",
        "EUR",
        39
      ]
    ],
    "budget": "Veröffentlichter Preis pro Erwachsenem × 2. Transfer und Verpflegung separat."
  },
  {
    "id": "flic",
    "cat": "water",
    "name": "Flic en Flac: langer Weststrand",
    "mini": "Riff und Mittagspause am Westufer",
    "duration": "6–8 Std.",
    "intro": "Ein Westküstentag für eine ruhige Runde im Wasser und einen langen Strandspaziergang.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären.",
    "stops": [
      [
        "Flic en Flac Public Beach",
        57.36464,
        -20.28107,
        "Vormittag",
        "In der freigegebenen Zone bleiben. Wer nicht ins Wasser mag, geht am Strand spazieren."
      ]
    ],
    "refs": [
      "flic",
      "weather"
    ],
    "tags": "strand riff schnorcheln unterwasser fotos westen",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "trou",
    "cat": "water",
    "name": "Trou aux Biches vom Strand",
    "mini": "Lagune · Schatten unter Kasuarinen",
    "duration": "7–8 Std.",
    "intro": "Ein entspannter Nordwesttag: früh los, bei guten Bedingungen eine kurze Schnorchelrunde, danach Mittagspause.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären.",
    "stops": [
      [
        "Trou aux Biches Public Beach",
        57.54419,
        -20.03480,
        "Vormittag",
        "An offenen Abschnitten nach der markierten Badezone fragen; kein Boot gebucht."
      ]
    ],
    "refs": [
      "trou",
      "weather"
    ],
    "tags": "strand nordwest schwimmen schnorcheln unterwasser kasuarinen",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "perey",
    "cat": "water",
    "name": "Péreybère und Grand Baie",
    "mini": "Kleine Bucht · Mittag am Hafen",
    "duration": "7–8 Std.",
    "intro": "Im Norden erst eine kleine Badebucht, dann ein spätes Mittagessen in Grand Baie. Der zweite Stopp ist bewusst an Land.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären.",
    "stops": [
      [
        "Péreybère Public Beach",
        57.59076,
        -19.99375,
        "Vormittag",
        "Nur in der Badezone und nicht zwischen Booten schnorcheln."
      ],
      [
        "Grand Baie Public Beach",
        57.58375,
        -20.01106,
        "Mittags",
        "An Land bleiben und den Blick auf die Boote geniessen."
      ]
    ],
    "refs": [
      "coast",
      "weather"
    ],
    "tags": "strand bucht schnorcheln nord fotos mittag",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "belle-water",
    "cat": "water",
    "name": "Belle Mare bei ruhiger See",
    "mini": "Ostlagune · Schnorcheln nur bedingt",
    "duration": "5–7 Std.",
    "intro": "Ein Strandtag an der Ostküste. Bei ruhigen Bedingungen ist eine kurze Runde möglich; bei Wind lieber spazieren.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären. Die Ostküste nicht als Ausweichziel bei starkem Wind behandeln.",
    "stops": [
      [
        "Belle Mare Public Beach",
        57.77521,
        -20.19112,
        "Vormittag",
        "Tagesbedingungen und markierte Badezone prüfen, danach Strandpause."
      ]
    ],
    "refs": [
      "belle",
      "weather"
    ],
    "tags": "strand osten schnorcheln lagune fuss",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "gabriel",
    "cat": "water",
    "name": "Îlot Gabriel und Coin de Mire",
    "mini": "Nordkatamaran · Schnorchelstopp",
    "duration": "9–11 Std.",
    "intro": "Grosses Kontrastprogramm zu Blue Bay: Katamaran mit Inselkulisse und Schnorcheln an einem von der Crew gewählten Halt.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären. Treffpunkt, Kurs und Preis vorab bestätigen.",
    "stops": [
      [
        "Ebrahim Tours, Royal Road, Grand Baie",
        57.5846044,
        -20.0128327,
        "Früh",
        "Treffpunkt für die Drei-Inseln-Tour (Option 1) ist das Büro von Ebrahim Tours. Uhrzeit mit der Buchungsbestätigung abgleichen."
      ],
      [
        "Îlot Gabriel",
        57.6717,
        -19.8864,
        "Auf See",
        "Insel als Orientierung, keine Navigationsroute; Crew entscheidet über Schnorchelstopps."
      ]
    ],
    "refs": [
      "northboat",
      "weather"
    ],
    "tags": "boot bootsausflug katamaran norden coin de mire schnorcheln insel",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Tour- und Transferpreis vorab für zwei erfragen. Keine Buchung oder Sichtung zugesagt.",
    "boat": true,
    "priceOpen": true
  },
  {
    "id": "benitiers",
    "cat": "water",
    "name": "Katamaran zur Île aux Bénitiers",
    "mini": "Westlagune · Crystal Rock",
    "duration": "9–10 Std.",
    "intro": "Von Rivière Noire zur westlichen Lagune. Für euch lohnt sich die Tour vor allem wegen der Landschaft und des Schnorchelhalts.",
    "warning": "Nur bei ruhigem Wasser und guter Sicht, nie allein. Bade- und Bootsbereiche sowie Strömung vor Ort abklären. Vor Buchung klären, ob Landgang und Schnorchelhalt stattfinden; keine Delfin-Interaktion einplanen.",
    "stops": [
      [
        "La Balise Marina, Rivière Noire",
        57.3765408,
        -20.365295,
        "Früh",
        "Die Karte markiert die Marina. Den genauen Steg und die Abfahrtszeit mit der Buchungsbestätigung abgleichen."
      ],
      [
        "Île aux Bénitiers",
        57.34346,
        -20.42113,
        "Auf See",
        "Der Marker zeigt die Inselmitte zur Orientierung. Landestelle und Route bestimmt die Crew."
      ]
    ],
    "refs": [
      "westboat",
      "weather"
    ],
    "tags": "boot bootsausflug katamaran westen schnorcheln crystal rock",
    "tone": "Ein Tag am Wasser",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [
      [
        "Katamaran Westküste",
        "EUR",
        84
      ]
    ],
    "budget": "Veröffentlichter Beispielpreis für Erwachsene × 2, ohne Hoteltransfer. Verfügbarkeit offen.",
    "boat": true
  },
  {
    "id": "petrin",
    "cat": "road",
    "name": "Pétrin und die Schluchten",
    "mini": "Hochland · Wald · Aussicht",
    "duration": "5–7 Std.",
    "intro": "Auf dem Hochplateau zuerst ein kurzer Waldabschnitt, dann die Aussicht am Rand der Schlucht.",
    "warning": "Nur markierte Wege, keinen Abstieg zu den Wasserfällen einplanen. Bei schlechter Sicht lieber auf einen anderen Tag schieben.",
    "stops": [
      [
        "Pétrin Visitor Centre",
        57.471777,
        -20.4084781,
        "Vormittag",
        "Beim Besucherzentrum nach einer kurzen offenen Runde fragen."
      ],
      [
        "Black River Gorges Viewpoint",
        57.42972,
        -20.42455,
        "Danach",
        "Die Karte zeigt den Parkplatz. Auf dem ausgeschilderten Weg zum Aussichtspunkt gehen."
      ]
    ],
    "refs": [
      "gorge",
      "pet"
    ],
    "tags": "wald natur wandern aussicht fotostopp hochland",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "ebony",
    "cat": "road",
    "name": "Ebony Forest statt Geopark",
    "mini": "Einheimischer Wald · Aussicht",
    "duration": "6–8 Std.",
    "intro": "Ein eigener Chamarel-Tag mit Fokus auf wiederhergestellten Wald und Aussicht statt sieben Farben.",
    "warning": "Bei nassen Wegen vor Ort eine kürzere Variante wählen. Dieses Ticket ist separat vom Geopark.",
    "stops": [
      [
        "Ebony Forest Reserve Chamarel",
        57.3719464,
        -20.4371962,
        "Vormittag",
        "Take-a-Hike-Ticket; Strecke und Höhenmeter an die Tagesform anpassen."
      ]
    ],
    "refs": [
      "ebony"
    ],
    "tags": "wald natur wandern chamarel aussicht fotostopp",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [
      [
        "Ebony Forest: Take a Hike",
        "MUR",
        600
      ]
    ],
    "budget": "Ausgeschriebener Nichtresidenten-Tarif, zwei Erwachsene. Keine Jeep-Führung oder Geopark-Eintritte."
  },
  {
    "id": "ferney",
    "cat": "road",
    "name": "Vallée de Ferney",
    "mini": "Geführte Naturtour · Südosten",
    "duration": "4–6 Std.",
    "intro": "Eine nähere Alternative zu den langen Inselrunden. Führung und Wald statt viel Fahrzeit.",
    "warning": "Geführten Starttermin und Anforderungen beim Anbieter bestätigen; nasse Wege können rutschig sein.",
    "stops": [
      [
        "La Vallée de Ferney, Réception",
        57.70451,
        -20.36466,
        "Zum bestätigten Termin",
        "An der Réception für die geführte Tour anmelden. Den Treffpunkt auf der Buchung prüfen."
      ]
    ],
    "refs": [
      "ferney"
    ],
    "tags": "wald natur wandern suedost naturschutz",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [
      [
        "Ferney: geführte Tour",
        "MUR",
        1150
      ]
    ],
    "budget": "Veröffentlichter Tarif für zwei nicht ansässige Erwachsene. Transfer und Essen separat."
  },
  {
    "id": "east-road",
    "cat": "road",
    "name": "Fischerdorf und Ostküste",
    "mini": "Trou d’Eau Douce · Belle Mare",
    "duration": "5–7 Std.",
    "intro": "Erst durch das Fischerdorf, danach zwischen Kasuarinen und Meer spazieren. Diese Variante braucht keinen Bootsplatz.",
    "warning": "Für Aussicht und Strandspaziergang, nicht als fester Badetag planen.",
    "stops": [
      [
        "Trou d’Eau Douce",
        57.7867,
        -20.2381,
        "Vormittag",
        "Im Ort zum Wasser spazieren, Mittagsstopp je nach Lust."
      ],
      [
        "Belle Mare Public Beach",
        57.77521,
        -20.19112,
        "Nachmittags",
        "Strandspaziergang und Fotozeit einplanen."
      ]
    ],
    "refs": [
      "east",
      "belle"
    ],
    "tags": "fischerdorf strand fotos fotostopp osten kreolisch strandspaziergang",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "vanille",
    "cat": "road",
    "name": "La Vanille und ein Südmittag",
    "mini": "Naturpark · Riesenschildkröten",
    "duration": "5–7 Std.",
    "intro": "Vormittags Tiere und Ausstellungen im Park, danach Zeit für Essen im Süden statt weiterer Pflichtstopps.",
    "warning": "Der Park hat Aussenwege. Tierkontakt-Aktivitäten nicht fest einplanen.",
    "stops": [
      [
        "La Vanille Nature Park",
        57.563272,
        -20.4992338,
        "Vormittag",
        "Parkbesuch mit Zeitpuffer; vorab Öffnungszeiten ansehen."
      ]
    ],
    "refs": [
      "vanille"
    ],
    "tags": "naturpark schildkroten tiere ausstellung sued",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [
      [
        "La Vanille: Eintritt",
        "MUR",
        950
      ]
    ],
    "budget": "Veröffentlichter Nichtresidenten-Tarif für zwei. Zusatzangebote und Verpflegung nicht enthalten."
  },
  {
    "id": "market-ghat",
    "cat": "road",
    "name": "Port Louis: Markt und Welterbe",
    "mini": "Markt · Aapravasi Ghat",
    "duration": "5–7 Std.",
    "intro": "Am Vormittag die Markthallen, danach ein Wechsel vom Alltagsleben zur Geschichte der Vertragsarbeit.",
    "warning": "Öffnung des Welterbes vorab prüfen. Innenstadtverkehr und einen längeren Fussabschnitt einplanen.",
    "stops": [
      [
        "Central Market, Port Louis",
        57.50270,
        -20.16059,
        "Vormittag",
        "Markthallen zu Fuss erkunden."
      ],
      [
        "Aapravasi Ghat",
        57.50300,
        -20.15850,
        "Danach",
        "Zum Welterbe zu Fuss; Zeit für die Ausstellung nehmen."
      ]
    ],
    "refs": [
      "market",
      "ghat"
    ],
    "tags": "markt unesco welterbe geschichte altstadt essen",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat.",
    "onlyFirst": true
  },
  {
    "id": "bras",
    "cat": "road",
    "name": "Bras d’Eau und Ostküste",
    "mini": "Waldweg · Poste Lafayette",
    "duration": "5–7 Std.",
    "intro": "Im weniger trubeligen Nordosten Wald und Küste an einem Tag, ohne langen Trek.",
    "warning": "Nur offene, markierte Abschnitte. Bei Starkregen den Waldteil auslassen.",
    "stops": [
      [
        "Bras d’Eau Visitor Centre",
        57.726859,
        -20.1456854,
        "Vormittag",
        "Je nach Bedingungen einen Teil des Coq-des-Bois-Wegs gehen."
      ],
      [
        "Poste Lafayette Public Beach",
        57.75695,
        -20.12817,
        "Nachmittags",
        "Eine Pause an Land mit Aussicht Richtung Meer."
      ]
    ],
    "refs": [
      "bras",
      "east"
    ],
    "tags": "wald natur kuste strand wandern ausblick osten",
    "tone": "Mit dem Mietwagen unterwegs",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein kostenpflichtiges Ticket eingeplant. Fahrt, Verpflegung und eventuelle Extras separat."
  },
  {
    "id": "odysseo",
    "cat": "rain",
    "name": "Die Lagune unter Dach",
    "mini": "Odysseo Ozeanarium · Port Louis",
    "duration": "5–6 Std.",
    "intro": "Wenn Schnorcheln wegen Wetter ausfällt, lässt sich Meeresleben im Ozeanarium anschauen.",
    "warning": "Nichtresidenten-Ticket für das Wunschdatum prüfen; VR und Führung sind eigene Angebote.",
    "stops": [
      [
        "Odysseo Oceanarium, Port Louis",
        57.4951185,
        -20.1593375,
        "Vormittag",
        "Zeit für die Aquarien einplanen, danach Mittagspause im Stadtgebiet."
      ]
    ],
    "refs": [
      "ocean"
    ],
    "tags": "museum aquarium meer regen indoor fische unterwasser",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [["Odysseo: Eintritt", "MUR", 1280]],
    "budget": "Standard-Eintritt für zwei Erwachsene zum Nichtresidenten-Tarif. Audioguide, Zusatzangebote und Fahrt separat."
  },
  {
    "id": "postal",
    "cat": "rain",
    "name": "Postgeschichten am Hafen",
    "mini": "Postal Museum · Port Louis",
    "duration": "4–6 Std.",
    "intro": "Nicht die Blaue Mauritius wie im Blue Penny Museum, sondern Mauritius’ Postgeschichte, im früheren General Post Office.",
    "warning": "Der Betreiber nennt Sonntag und Feiertage als Schliesszeiten. Tarif richtet sich nach Altersgruppe und Status.",
    "stops": [
      [
        "Mauritius Postal Museum",
        57.50165,
        -20.15993,
        "Vormittag",
        "Postgeschichte im historischen Gebäude, danach eine Pause am Hafen."
      ]
    ],
    "refs": [
      "post"
    ],
    "tags": "museum post briefmarken geschichte regen",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [["Mauritius Postal Museum", "MUR", 225]],
    "budget": "Eintritt für zwei Erwachsene zum Nichtresidenten-Tarif. Fahrt und Verpflegung separat."
  },
  {
    "id": "dodo",
    "cat": "rain",
    "name": "Dem Dodo auf der Spur",
    "mini": "Natural History Museum · Port Louis",
    "duration": "4–6 Std.",
    "intro": "Ein kürzerer Stadtplan mit Naturgeschichte, wenn ihr euch weniger auf Briefmarken und mehr auf die Inselnatur konzentrieren wollt.",
    "warning": "Besuchszeiten bei der Museumsbehörde prüfen. Nicht mit dem National History Museum in Mahébourg verwechseln.",
    "stops": [
      [
        "Natural History Museum, Port Louis",
        57.50244,
        -20.16323,
        "Vormittag",
        "Im Mauritius Institute Building gegenüber dem Jardin de la Compagnie."
      ]
    ],
    "refs": [
      "nature"
    ],
    "tags": "museum dodo naturgeschichte regen port louis",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Kein Eintritt eingeplant; die Museumsbehörde führt den Eintritt als frei. Fahrt und Mittagessen separat."
  },
  {
    "id": "labourd",
    "cat": "rain",
    "name": "Château de Labourdonnais",
    "mini": "Historisches Haus · Mapou",
    "duration": "5–7 Std.",
    "intro": "Mit der Maison und ihrer Geschichte anfangen; Gärten nur dazunehmen, falls sich eine Regenpause ergibt.",
    "warning": "Der Besuch ist nicht komplett überdacht. Aktuelle Zugänglichkeit von Haus und Museum beim Betreiber prüfen.",
    "stops": [
      [
        "Château de Labourdonnais, Mapou",
        57.6176141,
        -20.0735467,
        "Vormittag",
        "Der Marker zeigt die Zufahrt gemäss Betreiberkarte. Für den Hausbesuch das Classic-Visit-Ticket wählen."
      ]
    ],
    "refs": [
      "labour"
    ],
    "tags": "museum chateau regen mapou haus geschichte degustation",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [
      [
        "Labourdonnais: Classic Visit",
        "MUR",
        750
      ]
    ],
    "budget": "Veröffentlichter Standardtarif für zwei; eine private Führung ist nicht eingerechnet."
  },
  {
    "id": "tea",
    "cat": "rain",
    "name": "Tee im Hochland von Bois Chéri",
    "mini": "Teemuseum · Restaurant mit Aussicht",
    "duration": "4–6 Std.",
    "intro": "Teeherstellung, Museum und eine warme Pause. Die Felder kommen nur bei einer Regenlücke dazu.",
    "warning": "Vorab klären, welche Teile bei Regen besuchbar sind und ob die Produktion am gewünschten Tag läuft.",
    "stops": [
      [
        "Domaine de Bois Chéri, Teemuseum",
        57.5258926,
        -20.426392,
        "Vormittag",
        "Teemuseum oder Führung, anschliessend im Chalet oder Restaurant pausieren."
      ]
    ],
    "refs": [
      "tea"
    ],
    "tags": "museum tee teefabrik regen degustation essen",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Eintritt bzw. Führung und Mittagessen erst nach Angebotswahl zuverlässig bezifferbar.",
    "priceOpen": true
  },
  {
    "id": "curious",
    "cat": "rain",
    "name": "Kuriose Perspektiven in Chamarel",
    "mini": "Illusionen · Fotomotive · Indoor",
    "duration": "5–7 Std.",
    "intro": "Eine spielerische Fotopause anstelle der Aussichtspunkte. Gut, wenn ihr mit der Kamera selbst Teil der Szene werden wollt.",
    "warning": "Bei sehr schlechtem Wetter lieber eine nähere Alternative wählen. Ticket und Öffnung am Wunschtag prüfen.",
    "stops": [
      [
        "Curious Mauritius, Chamarel",
        57.390268,
        -20.4386944,
        "Vormittag",
        "Interaktive Illusionen und Fotokulissen, kein Kombiticket mit dem Geopark voraussetzen."
      ]
    ],
    "refs": [
      "curious"
    ],
    "tags": "illusion fotografie fotos fotostopp museum regen chamarel",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [["Curious Mauritius: Discovery Pass", "MUR", 750]],
    "budget": "Discovery Pass für zwei Erwachsene zum Nichtresidenten-Tarif. Mittagessen und Fahrt separat."
  },
  {
    "id": "aubin",
    "cat": "rain",
    "name": "Vanille und Geschichte in Saint Aubin",
    "mini": "Gutshaus · Maison de la Vanille",
    "duration": "4–6 Std.",
    "intro": "Gutshaus und Vanilleverarbeitung als kürzerer Tag im Süden. Der Garten ist nur ein Bonus bei trockenem Wetter.",
    "warning": "Teile liegen draussen oder sind nur mit Führung zugänglich. Wer fährt, verzichtet auf Rumverkostung.",
    "stops": [
      [
        "Domaine de Saint Aubin",
        57.54452,
        -20.50161,
        "Vormittag",
        "Der Marker zeigt das Gutshaus der Domaine. Beim Betreiber abklären, wann das Vanillehaus zugänglich ist."
      ]
    ],
    "refs": [
      "aubin"
    ],
    "tags": "vanille museum geschichte haus regen sued",
    "tone": "Ein Tag mit Dach über dem Kopf",
    "drive": "Fahrt ab Shandrani, siehe Karte",
    "fees": [],
    "budget": "Preis für die gewünschten Teilbesuche und Verpflegung vorab prüfen.",
    "priceOpen": true
  }
];
plans.push(...extraPlans);
const chfRates=Object.freeze({EUR:0.9223,MUR:1/54.72});
const amountCHF=(p)=>p.fees.reduce((sum,[,c,n])=>sum+2*n*chfRates[c],0);
const budgetFor=(p)=>p.fees.length?"ca. CHF "+new Intl.NumberFormat("de-CH",{maximumFractionDigits:0}).format(amountCHF(p)):"";
const tags={
 hotel:"schnorcheln riff strand unterwasser fotos fotostopp hotel",
 blue:"bootsausflug glasbodenboot boot tour schnorcheln riff unterwasser strand wasser kreolisch essen fotografie",
 islands:"bootsausflug boot speedboat schnellboot tour schnorcheln insel strand bbq wasser lagune",
 west:"mietwagen autoroute wasserfall aussicht fotos fotostopp strand geopark vulkan",
 south:"mietwagen autoroute klippen aussicht fotos fotostopp südküste essen",
 north:"mietwagen autoroute garten botanisch seerosen kirche kap aussicht fotos fotostopp küste",
 penny:"museum kultur kunst briefmarke geschichte regen essen",
 sugar:"museum kultur zucker fabrik geschichte regen essen degustation",
 glass:"glasbläserei handwerk werkstatt glas recycling regen"
};
const fold=(s)=>String(s).toLowerCase().replace(/ae/g,"ä").replace(/oe/g,"ö").replace(/ue/g,"ü").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const aliases={bootstour:"boot",bootstouren:"boot",bootstagesausflug:"bootsausflug",bootsausfluge:"bootsausflug",bootfahren:"boot",boote:"boot",museen:"museum",museums:"museum",wasserfalle:"wasserfall",fotostopps:"fotostopp",fotografie:"fotos",schnorchel:"schnorcheln",regentag:"regen",regentage:"regen"};
function matchesPlan(p,query){
 const canonical=word=>Object.hasOwn(aliases,word)?aliases[word]:word;
 const words=fold(query).split(" ").filter(Boolean).map(canonical);
 const idx=fold([p.name,p.mini,p.tone,p.stops.map(x=>x[0]).join(" "),(p.tags||tags[p.id]||"")].join(" ")).split(" ").map(canonical);
 return words.every(key=>idx.some(t=>t===key||(key.length>=3&&t.startsWith(key))));
}
const kmDecimal=new Intl.NumberFormat("de-CH",{minimumFractionDigits:1,maximumFractionDigits:1});
function routeKilometers(total,progress){
 const km=Math.max(0,Number(total)||0), t=Math.min(1,Math.max(0,Number(progress)||0));
 return {done:kmDecimal.format(km*t),total:String(km)};
}
if(typeof module!=="undefined") module.exports={plans,base,source,categories,amountCHF,budgetFor,matchesPlan,routeKilometers};
if(typeof document!=="undefined") {
const $=(s)=>document.querySelector(s), cards=$("#cards"), detail=$("#detail"), savedBtn=$("#saved"), filters=[...document.querySelectorAll("[data-cat]")];
let favorite=new Set(), active=null, routeExample=false, category="all", onlySaved=false, query="", showAll=false;
const searchInput=$("#find-plan"), clearFind=$("#clear-find"), menu=$("#plan-menu"), more=$("#show-more");
const favoriteKey="mu-favs-v1";
const planIds=new Set(plans.map(p=>p.id));
let localAllowed=true;
function readFavorites(){
 const raw=localStorage.getItem(favoriteKey);
 let stored;
 try{stored=JSON.parse(raw);}catch{return new Set();}
 return new Set(Array.isArray(stored)?stored.filter(id=>planIds.has(id)):[]);
}
try{favorite=readFavorites();}catch{localAllowed=false;}
const esc=(x)=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=(n,c)=>new Intl.NumberFormat("de-CH",{style:"currency",currency:c,maximumFractionDigits:0}).format(n);

const mapCoordinates=(stop)=>stop[2]+","+stop[1];
const mapUrl=(stop)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(mapCoordinates(stop));
const androidEntry=new URLSearchParams(location.search).get("maps")==="android";
const androidMaps=androidEntry || navigator.userAgentData?.platform==="Android" || /Android/i.test(navigator.userAgent);
const webMapsTarget=' target="_top" rel="noreferrer"';
const mapsTarget=androidMaps?' target="_self" rel="noreferrer"':webMapsTarget;
function androidMapsUrl(stop){
 const web=mapUrl(stop);
 return "intent://"+web.slice("https://".length)+"#Intent;scheme=https;package=com.google.android.apps.maps;S.browser_fallback_url="+encodeURIComponent(web)+";end";
}
const mapsLaunchUrl=androidMaps?androidMapsUrl:mapUrl;
const ext=' target="_blank" rel="noopener noreferrer"';
for(const [cat,label] of Object.entries(categories)){
 const group=document.createElement("optgroup");group.label=label+" (10)";
 plans.filter(x=>x.cat===cat).forEach(p=>{const option=new Option(p.name,p.id);group.append(option);});
 menu.append(group);
}
// Editorial texts and credits load separately from the core itinerary catalogue.
const stopPhotos=typeof highlightPhotos==="undefined"?{}:highlightPhotos;
const preferredPhotos=typeof tripPhotoStop==="undefined"?{}:tripPhotoStop;
const extraNotes=typeof tripNotes==="undefined"?{}:tripNotes;
const titlePhoto=typeof heroPhoto==="undefined"?null:heroPhoto;
const photoFor=(p)=>stopPhotos[preferredPhotos[p.id]]||p.stops.map(s=>stopPhotos[s[0]]).find(Boolean);
const photoCredit=(photo)=>photo[6]==="illustration"?'<strong>KI-Illustration · keine Ortsaufnahme.</strong> '+esc(photo[1])+' · <a href="'+esc(photo[4])+'"'+ext+'>Zum Hintergrund</a>':esc(photo[1])+' · <a href="'+esc(photo[4])+'"'+ext+'>'+esc(photo[2])+'</a> · '+(photo[5]?'<a href="'+esc(photo[5])+'"'+ext+'>'+esc(photo[3])+'</a>':esc(photo[3]))+' · verkleinert';
const heroCredit=$("#hero-photo-credit");
const creditsBox=$("#photo-credits");
if(titlePhoto){
 heroCredit.textContent=titlePhoto[1]+' · Bildnachweis';
 heroCredit.href="#photo-credits";
 heroCredit.addEventListener("click",event=>{
  event.preventDefault();creditsBox.open=true;
  focusSection(creditsBox.querySelector("summary"),creditsBox);
 });
}
const credits=[titlePhoto,...Object.values(stopPhotos)].filter(Boolean);
creditsBox.hidden=credits.length===0;
$("#photo-credit-list").innerHTML=credits.map(photo=>'<li>'+photoCredit(photo)+'</li>').join("");
function cardHtml(p){
 const photo=photoFor(p);
 const tag=categories[p.cat], saved=favorite.has(p.id);
 return '<button class="card" data-id="'+p.id+'" data-kind="'+p.cat+'"'+(active===p.id?' aria-current="true"':'')+'><span class="card-visual">'+(photo?'<img src="'+esc(photo[0])+'" alt="" loading="lazy" decoding="async">'+(photo[6]==='illustration'?'<span class="card-ai">KI-Illustration</span>':''):'<span class="card-symbol" aria-hidden="true">'+({water:"≈",road:"↗",rain:"◒"}[p.cat])+'</span>')+'<span class="card-tag">'+esc(tag)+'</span>'+(saved?'<span class="card-saved" aria-label="Gemerkt">♥</span>':'')+'</span><span class="card-heading"><span class="name">'+esc(p.name)+'</span><span class="card-arrow" aria-hidden="true">↗</span></span><span class="mini">'+esc(p.mini)+'</span><span class="card-meta"><span>'+esc(p.duration)+'</span>'+(budgetFor(p)?'<span>'+esc(budgetFor(p))+'</span>':'')+'</span></button>';
}
function detailPhoto(p){
 const photo=photoFor(p);
 return photo?'<figure class="detail-photo"><img src="'+esc(photo[0])+'" alt="'+esc(photo[1])+'"><figcaption>'+photoCredit(photo)+'</figcaption></figure>':'';
}
function showCards(){
 filters.forEach(x=>x.setAttribute("aria-pressed",x.dataset.cat===category));
 savedBtn.setAttribute("aria-pressed",onlySaved);
 savedBtn.textContent=(onlySaved?"♥":"♡")+" Merkliste"+(favorite.size?" ("+favorite.size+")":"");
 const shown=plans.filter(x=>(category==="all"||x.cat===category)&&(!onlySaved||favorite.has(x.id))&&matchesPlan(x,query));
 $("#count").textContent=shown.length+" "+(shown.length===1?"Tagesplan":"Tagespläne")+(query?" zur Suche «"+query+"»":"");
 clearFind.hidden=!query;
 const limit=category==="all"&&!query&&!onlySaved&&!showAll?9:shown.length;
 const teaser=limit<shown.length;
 more.hidden=!teaser;
 if(teaser)$("#count").textContent=shown.length+" Tagespläne · "+limit+" auf einen Blick";
 menu.value="";
 const emptySaved=onlySaved&&!favorite.size;
 cards.innerHTML=shown.length?shown.slice(0,limit).map(cardHtml).join(""):'<div class="empty"><strong>'+(emptySaved?'Eure Merkliste ist noch leer':'Keine passenden Ausflüge')+'</strong><p>'+(emptySaved?'Öffne einen Ausflug und tippe auf «Merken».':'Ändere die Kategorie oder den Suchbegriff.')+'</p></div>';
}
const places=[
 ["Port Louis",57.503,-20.169],["Mahébourg",57.703,-20.409],
 ["Curepipe",57.520,-20.315],["Souillac",57.518,-20.516],
 ["Chamarel",57.385,-20.425],["Le Morne",57.333,-20.466],
 ["Pamplemousses",57.576,-20.105],["Cap Malheureux",57.623,-19.982],
 ["Trou d’Eau Douce",57.787,-20.237],["Blue Bay",57.723,-20.439],
 ["Flic en Flac",57.371,-20.280],["Flacq",57.721,-20.190],
 ["Goodlands",57.646,-20.038],["Flughafen MRU",57.677,-20.432]
];
let outline=null, routeData=null, zoom=false;
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
const routePreview={id:null,position:0,playing:false,visible:false,frame:0,time:null};
const previewMs=12000;
function pauseRoute(){
 cancelAnimationFrame(routePreview.frame);routePreview.frame=0;
 routePreview.playing=false;routePreview.time=null;
}
function resetRoute(id=null){
 pauseRoute();Object.assign(routePreview,{id,position:0,visible:false});
}
function syncRoutePreview(){
 const play=$("#route-play"),slider=$("#route-position"),way=$("#route-line"),dot=$("#route-dot"),pct=$("#route-percent"),km=$("#route-km");
 if(!play||!slider||!way||!dot||!pct||!km)return;
 const value=routePreview.position;
 play.textContent=motion.matches?"Ganze Strecke zeigen":routePreview.playing?"Pause":value>=1?"Nochmal abspielen":value>0?"Fortsetzen":"Route abspielen";
 slider.value=String(Math.round(value*100));pct.textContent=Math.round(value*100)+" %";
 const numbers=routeKilometers(km.dataset.total,value);
 km.textContent=numbers.done;
 slider.setAttribute("aria-valuetext",numbers.done+" von "+numbers.total+" Kilometern in der Vorschau");
 way.setAttribute("visibility",routePreview.visible&&value>0?"visible":"hidden");
 way.setAttribute("stroke-dasharray",(value*1000)+" 1000");
 const end=way.getPointAtLength(way.getTotalLength()*value);
 dot.setAttribute("cx",end.x);dot.setAttribute("cy",end.y);
 dot.setAttribute("visibility",routePreview.visible?"visible":"hidden");
}
function tickRoute(t){
 if(!routePreview.playing)return;
 if(routePreview.time!==null)routePreview.position=Math.min(1,routePreview.position+(t-routePreview.time)/previewMs);
 routePreview.time=t;
 if(routePreview.position>=1)pauseRoute();else routePreview.frame=requestAnimationFrame(tickRoute);
 syncRoutePreview();
}
function bindRoutePreview(){
 const play=$("#route-play"),slider=$("#route-position"),reset=$("#route-reset");
 if(!play||!slider||!reset)return;
 play.addEventListener("click",()=>{
  routePreview.visible=true;
  if(motion.matches){pauseRoute();routePreview.position=1;}
  else if(routePreview.playing)pauseRoute();
  else {if(routePreview.position>=1)routePreview.position=0;routePreview.playing=true;routePreview.time=null;routePreview.frame=requestAnimationFrame(tickRoute);}
  syncRoutePreview();
 });
 slider.addEventListener("input",()=>{pauseRoute();routePreview.visible=true;routePreview.position=Number(slider.value)/100;syncRoutePreview();});
 reset.addEventListener("click",()=>{resetRoute(routePreview.id);syncRoutePreview();});
 syncRoutePreview();
}
document.addEventListener("visibilitychange",()=>{
 if(document.hidden && routePreview.playing){pauseRoute();syncRoutePreview();}
});
motion.addEventListener("change",()=>{if(motion.matches)pauseRoute();syncRoutePreview();});
function mapHtml(p){
 const coords=(x,y)=>[(x-57.23)*645+20,(-19.865-y)*685+12];
 const pts=[base,...p.stops], route=routeData?.[p.id];
 const poly=(outline||[]).map(i=>coords(...i).map(v=>v.toFixed(1)).join(",")).join(" ");
 const path=(route?.line||[]).map(i=>coords(...i).map(v=>v.toFixed(1)).join(",")).join(" ");
 const box=zoom?(()=>{const q=pts.map(i=>coords(i[1],i[2])).concat((route?.line||[]).map(i=>coords(...i))); const xs=q.map(x=>x[0]),ys=q.map(x=>x[1]), l=Math.min(...xs), u=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
 const w=Math.min(425,Math.max(108,u-l+64)),h=Math.min(485,Math.max(96,b-t+60));return [Math.max(0,Math.min(425-w,(l+u-w)/2)),Math.max(0,Math.min(485-h,(t+b-h)/2)),w,h];})():[0,0,425,485];
 const factor=box[2]/425;
 const groups=[];
 pts.forEach((s,i)=>{const xy=coords(s[1],s[2]); let g=groups.find(g=>Math.hypot(xy[0]-g.xy[0],xy[1]-g.xy[1])<42*factor);
  if(g)g.ids.push(i);else groups.push({xy,ids:[i]});});
 const groupMenus=[];
 const markers=groups.map(({xy:[x,y],ids})=>{
  const label=ids.map(i=>i||"H").join("·"),width=Math.max(26,label.length*8+12);
  const key=ids.join("-"),pinId="map-pin-"+key,menuId="map-choices-"+key;
  let action;
  if(ids.length===1){
   const stop=pts[ids[0]];
   action='href="'+esc(mapsLaunchUrl(stop))+'"'+mapsTarget+' aria-label="'+esc(stop[0])+' in Google Maps öffnen"';
  }else{
   const links=ids.map(i=>'<a id="map-choice-'+key+'-'+i+'" href="'+esc(mapsLaunchUrl(pts[i]))+'"'+mapsTarget+'>'+esc((i||"H")+' · '+pts[i][0])+'</a>').join("");
   groupMenus.push('<div id="'+menuId+'" class="map-group-choices" role="group" aria-label="Orte bei Markierung '+label+'" hidden><strong>Ort in Google Maps öffnen</strong>'+links+'<button type="button">Auswahl schliessen</button></div>');
   action='href="#'+menuId+'" role="button" aria-controls="'+menuId+'" aria-expanded="false" aria-label="Orte bei Markierung '+label+' auswählen"';
  }
  return '<a id="'+pinId+'" class="map-pin" '+action+'><g transform="translate('+x+' '+y+') scale('+factor+')" aria-hidden="true">'+
   '<circle r="33" fill="transparent"/><rect class="map-pin-badge" x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" rx="10" fill="#14264f" stroke="#fff" stroke-width="2"/>'+
   '<text x="0" y="4" text-anchor="middle" fill="white" font-size="13" font-weight="800">'+label+'</text></g></a>';
 }).join("");
 const labels=places.map(([name,lon,lat])=>{const [x,y]=coords(lon,lat);if(groups.some(g=>Math.hypot(x-g.xy[0],y-g.xy[1])<14*factor))return "";
 return '<g transform="translate('+x+' '+y+') scale('+factor+')"><circle r="2" fill="#52658b"/><text x="4" y="-3" fill="#273d6a" font-size="12" font-weight="650" stroke="#f6f7ed" stroke-width="2.6" paint-order="stroke">'+esc(name)+'</text></g>';}).join("");
 const start=coords(...p.stops[0].slice(1,3)),end=coords(...p.stops.at(-1).slice(1,3));
 const boatTrip=p.id==="islands"||p.boat;
 // The northern tour starts at the operator's office. Its embarkation point is unspecified.
 const controlX=p.id==="benitiers"?Math.min(start[0],end[0])-42:Math.max(start[0],end[0])+42;
 const boat=boatTrip&&p.id!=="gabriel"?'<path d="M '+start.join(" ")+' Q '+controlX+' '+((start[1]+end[1])/2+18)+' '+end.join(" ")+'" fill="none" stroke="#7b367d" stroke-width="2.8" vector-effect="non-scaling-stroke" stroke-dasharray="6 4"/>':"";
 const width=path?' stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"':'';
 const replay=path?'<div class="route-preview" role="group" aria-label="Interaktive Strassenvorschau"><div class="route-metric"><div><span class="route-kicker">Streckenvorschau</span><strong id="route-km" data-total="'+route.km+'">0.0</strong> <span class="route-total">/ ca. '+route.km+' km</span></div><span id="route-percent" aria-hidden="true">0 %</span></div><label class="visually-hidden" for="route-position">Streckenfortschritt</label><input id="route-position" type="range" min="0" max="100" step="1" value="0"><div class="route-actions"><button id="route-play" type="button">Route abspielen</button><button id="route-reset" type="button">Zurücksetzen</button></div><p>Ab Shandrani und zurück. '+(boatTrip?'Gezeigt wird nur die Strassenfahrt zum Treffpunkt und zurück. ':'')+'Die Vorschau zeigt die Reihenfolge, nicht das Fahrtempo.</p></div>':"";
 const highlight=path?'<polyline id="route-line" points="'+path+'" pathLength="1000" stroke="#bb3d13" stroke-width="'+(4.5*factor)+'" stroke-linecap="round" stroke-linejoin="round" fill="none" visibility="hidden"/><circle id="route-dot" r="'+(6*factor)+'" fill="#bb3d13" stroke="#fff" stroke-width="'+(2*factor)+'" visibility="hidden"/>':"";
 const status=[];
 if(!outline)status.push("Die Inselkontur wird geladen.");
 else if(!outline.length)status.push("Die Inselkontur ist nicht verfügbar.");
 if(p.id!=="hotel" && !route)status.push(routeData?"Die Strassenvorschau ist für diesen Ausflug nicht verfügbar.":"Die Strassenvorschau wird geladen.");
 const notice=status.length?'<p role="status">'+status.join(" ")+'</p>':"";
 return notice+'<div class="map-tools"><button id="mapzoom" type="button" aria-pressed="'+zoom+'">'+(zoom?'Ganze Insel':'Route vergrössern')+'</button></div>'+groupMenus.join("")+'<svg viewBox="'+box.join(" ")+'" role="group" aria-label="Mauritius, Lagekarte für '+esc(p.name)+'"><rect x="0" y="0" width="425" height="485" fill="#dfedf9"/><polygon points="'+poly+'" fill="#fff7df" stroke="#9e8d70" stroke-width="1.2"/>'+(path?'<polyline points="'+path+'" stroke="#fff" stroke-width="6" fill="none"'+width+'/><polyline points="'+path+'" stroke="#2456db" stroke-width="3.5" fill="none"'+width+'/>':"")+boat+labels+highlight+markers+'</svg>'+replay+'<p><strong>H</strong> Shandrani, <strong>'+(p.stops.length===1?"1":"1–"+p.stops.length)+'</strong> Stopps wie im Tagesablauf.</p>'+(route?'<p><span class="swatch"></span> <strong>ca. '+route.km+' km Strasse</strong> inkl. Rückfahrt'+(boatTrip?' · nur Transfer zum Treffpunkt':'')+'. '+(route.via?.length?'Über '+esc(route.via.join(', '))+'.':'')+'</p>':'')+(boat?'<p><span class="swatch boat"></span> Die Bootsetappe ist schematisch. Den Kurs bestimmt die Crew.</p>':boatTrip?'<p>Die Karte markiert das Büro als Treffpunkt und die Insel. Den Einstieg ins Boot vor Ort bestätigen.</p>':'')+'<p>Orientierung, keine Live-Navigation. <a href="https://www.openstreetmap.org/copyright"'+ext+'>© OpenStreetMap-Mitwirkende</a> · OSRM</p>';
}
function updateMap(p){
 const draw=$("#mapdraw");if(!draw)return;
 const focusedId=draw.contains(document.activeElement)?document.activeElement.id:"";
 const openMenuId=draw.querySelector(".map-group-choices:not([hidden])")?.id;
 const rr=routeData?.[p.id];if(rr?.minutes && p.drive.startsWith("Fahrt ab")){const lo=Math.ceil(rr.minutes/5)*5;$("#drive-text").textContent="Ca. "+lo+"–"+(lo+20)+" Min. Auto total, Schätzung";}draw.innerHTML=mapHtml(p);
 if(routePreview.id!==p.id)resetRoute(p.id);
 bindRoutePreview();
 const pins=Array.from(draw.querySelectorAll(".map-pin[aria-controls]"));
 for(const pin of pins){
  const menu=document.getElementById(pin.getAttribute("aria-controls"));
  function expand(open){
   pin.setAttribute("aria-expanded",String(open));
   menu.hidden=!open;
  }
  function dismiss(){
   expand(false);
   pin.focus();
  }
  function toggle(event){
   event.preventDefault();
   if(!menu.hidden){dismiss();return;}
   for(const other of pins){
    other.setAttribute("aria-expanded","false");
    document.getElementById(other.getAttribute("aria-controls")).hidden=true;
   }
   expand(true);
   menu.querySelector("a").focus();
  }
  pin.addEventListener("click",toggle);
  pin.addEventListener("keydown",event=>{if(event.key===" ")toggle(event);});
  menu.querySelector("button").addEventListener("click",dismiss);
  menu.addEventListener("keydown",event=>{if(event.key==="Escape"){event.preventDefault();dismiss();}});
  if(menu.id===openMenuId)expand(true);
 }
 $("#mapzoom").addEventListener("click",()=>{zoom=!zoom;updateMap(p);});
 if(focusedId)document.getElementById(focusedId)?.focus({preventScroll:true});
}
let currentEntry=null;
function rememberView(tab){
 const changedPage=currentEntry&&(currentEntry.tab!==tab||(tab==="route"&&currentEntry.active!==active));
 const depth=(currentEntry?.depth||0)+(changedPage?1:0);
 const next={tab,active,routeExample,category,query,onlySaved,showAll,depth};
 const changedFilters=currentEntry&&(currentEntry.category!==category||currentEntry.query!==query||currentEntry.showAll!==showAll);
 try{
  if(changedPage)history.pushState({planner:next},"");
  else if(!currentEntry||changedFilters)history.replaceState({planner:next},"");
 }catch(error){
  // Browsers may rate-limit history updates during rapid typing.
  if(error.name!=="SecurityError")throw error;
 }
 currentEntry=next;
}
function restoreView(entry,move){
 currentEntry=entry;
 ({category,query,onlySaved,showAll}=entry);
 searchInput.value=query;
 if(entry.tab==="route")renderDetail(entry.active,move,entry.routeExample);
 else{active=entry.active;routeExample=entry.routeExample;showCards();openView(entry.tab,move);}
}
function updateFavoriteControls(){
 const count=$("#nav-saved-num");count.hidden=!favorite.size;count.textContent=String(favorite.size);
 const mark=$("#mark");
 if(mark){
  const saved=favorite.has(active);
  mark.setAttribute("aria-pressed",saved);
  mark.textContent=saved?"♥ Gemerkt":"♡ Merken";
 }
}
const journeyRoot=$("#journey");
const journey=window.Reisetage?.create({
 root:journeyRoot,plans,getFavorites:()=>favorite,openPlan:id=>renderDetail(id,true)
});
const captions={journey:"Reiseübersicht",discover:"Ausflüge entdecken",saved:"Merkliste",route:"Ausflugsdetail"};
const periodFormat=new Intl.DateTimeFormat("de-CH",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
function updatePeriod(){
 if(!journey)return;
 const {start,end}=journey.getSettings();
 $("#trip-period").textContent=periodFormat.formatRange(new Date(start+"T12:00:00Z"),new Date(end+"T12:00:00Z"));
}
window.addEventListener("journeychange",updatePeriod);
if(journey)updatePeriod();
else $("#nav-journey").disabled=true;

function openView(view,move=false){
 const isRoute=view==="route"&&!!active;
 const isJourney=view==="journey"&&!!journey;
 const tab=isRoute?"route":isJourney?"journey":onlySaved?"saved":"discover";
 const isList=tab==="saved"||tab==="discover";
 document.body.dataset.view=tab;
 journeyRoot.hidden=!isJourney;
 $("#chooser").hidden=!isList;
 $("#welcome").hidden=!isJourney;
 $("#question").textContent=tab==="saved"?"Merkliste":"Ausflüge entdecken";
 $("#travel-notes").hidden=!isJourney;
 detail.hidden=!isRoute;
 $("#view-caption").textContent=captions[tab];
 Object.keys(captions).forEach(key=>{
  const link=$("#nav-"+key);
  if(key===tab)link.setAttribute("aria-current","page");
  else link.removeAttribute("aria-current");
 });
 if(isJourney)journey.show();
 updateFavoriteControls();
 rememberView(tab);
 if(!isRoute)pauseRoute();
 if(move){
  const target=isRoute?$("#dtitle"):isJourney?$("#journey-title"):$("#question");
  target.setAttribute("tabindex","-1");target.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
 }
}
function mapsDestination(stops){
 const first=stops[0];
 const destination=stops.length>1
  ? '<label for="maps-stop">Stopp für Google Maps</label><select id="maps-stop">'+stops.map((stop,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(stop[0])+'</option>').join("")+'</select>'
  : '<strong class="maps-name">'+esc(first[0])+'</strong>';
 const webLink=androidMaps?'<a id="maps-web" href="'+esc(mapUrl(first))+'"'+webMapsTarget+'>Maps-Weblink öffnen</a>':"";
 const manualAndroid=androidMaps?"":'<a id="maps-android" href="'+esc(androidMapsUrl(first))+'" target="_self" rel="noreferrer">Maps-App auf Android öffnen</a>';
 return '<div class="maps-destination">'+destination+
  '<div class="maps-actions"><a id="maps-open" href="'+esc(mapsLaunchUrl(first))+'"'+mapsTarget+'>'+(androidMaps?'Maps-App öffnen':'In Google Maps öffnen')+'</a>'+webLink+
  '<button id="maps-copy" type="button">Koordinaten kopieren</button></div>'+
  '<input id="maps-coordinates" aria-label="Koordinaten zum Kopieren" value="'+esc(mapCoordinates(first))+'" readonly'+(androidMaps?'':' hidden')+'>'+
  '<details id="maps-options"><summary>Weitere Möglichkeiten zum Öffnen</summary><div class="maps-actions">'+manualAndroid+
  '<button id="maps-copy-link" type="button">Maps-Link kopieren</button></div>'+
  '<input id="maps-link-field" aria-label="Google-Maps-Link zum Kopieren" value="'+esc(mapUrl(first))+'" readonly hidden></details>'+
  '<span id="maps-status" role="status"></span></div>';
}
function bindMapsDestination(stops){
 const select=$("#maps-stop"),link=$("#maps-open"),webLink=$("#maps-web"),manualAndroid=$("#maps-android");
 const field=$("#maps-coordinates"),linkField=$("#maps-link-field"),status=$("#maps-status");
 const options=$("#maps-options");
 const selectedStop=()=>stops[select?select.selectedIndex:0];
 select?.addEventListener("change",()=>{
  const stop=selectedStop();
  link.href=mapsLaunchUrl(stop);
  if(webLink)webLink.href=mapUrl(stop);
  if(manualAndroid)manualAndroid.href=androidMapsUrl(stop);
  field.value=mapCoordinates(stop);
  field.hidden=!androidMaps;
  linkField.value=mapUrl(stop);
  linkField.hidden=true;
  status.textContent="";
 });
 function showAlternatives(){
  requestAnimationFrame(()=>{
   if(document.visibilityState==="visible")options.open=true;
  });
 }
 link.addEventListener("click",showAlternatives);
 webLink?.addEventListener("click",showAlternatives);
 async function copy(input,success){
  const stop=selectedStop();
  try{
   await navigator.clipboard.writeText(input.value);
   if(stop===selectedStop()){
    input.hidden=input!==field||!androidMaps;
    status.textContent=success;
   }
  }catch{
   if(stop!==selectedStop())return;
   input.hidden=false;
   input.focus();
   input.select();
   status.textContent="Der Text ist markiert. Wähle «Kopieren» im Menü deines Geräts.";
  }
 }
 $("#maps-copy").addEventListener("click",()=>copy(field,"Koordinaten kopiert."));
 $("#maps-copy-link").addEventListener("click",()=>copy(linkField,"Maps-Link kopiert. Du kannst ihn in Chrome einfügen."));
}
function stopDetails(s,i){
 const photo=stopPhotos[s[0]];
 const pic=photo?'<figure class="stop-photo"><img loading="lazy" decoding="async" src="'+esc(photo[0])+'" alt="'+esc(photo[1])+'"><figcaption>'+photoCredit(photo)+'</figcaption></figure>':"";
 return '<li><span class="pin" aria-hidden="true">'+(i+1)+'</span><details class="stop-detail"><summary><span><strong>'+esc(s[0])+'</strong><span class="stop-time">'+esc(s[3])+'</span></span><span class="stop-expand">'+(photo?(photo[6]==='illustration'?'Illustration &amp; Tipp':'Foto &amp; Tipp'):'Stoppdetails')+'</span></summary><div class="stop-body">'+pic+'<p>'+esc(s[4])+'</p><a href="'+esc(mapsLaunchUrl(s))+'"'+mapsTarget+'>Kartenpunkt in Google Maps öffnen <small>· online</small></a></div></details></li>';
}
function tripReadMore(p){
 const e=extraNotes[p.id];
 return e?'<section class="trip-extra" aria-label="Mehr zum Ausflug"><div><h3>Was euch erwartet</h3><p>'+esc(e[0])+'</p></div><div><h3>So würde ich den Tag planen</h3><p>'+esc(e[1])+'</p></div></section>':"";
}
function renderDetail(id,scroll=false,isExample=false){
 const p=plans.find(x=>x.id===id); if(!p)return;
 if(active!==id)zoom=false;active=id;routeExample=isExample;detail.hidden=false;
 detail.innerHTML='<button id="back-detail" type="button"><span aria-hidden="true">‹</span> Zurück</button>'+detailPhoto(p)+'<div class="detailTop"><div class="sectionhead"><div><span class="badge">'+esc(categories[p.cat])+'</span><h2 id="dtitle" tabindex="-1">'+esc(p.name)+'</h2></div><button id="mark" aria-pressed="'+favorite.has(id)+'">'+(favorite.has(id)?"♥ Gemerkt":"♡ Merken")+'</button></div><strong>'+esc(p.tone)+'</strong><p>'+esc(p.intro)+'</p><div class="meta"><span>'+esc(p.duration)+'</span><span id="drive-text">'+esc(p.drive)+'</span></div><p class="warning">'+esc(p.warning)+'</p>'+ '<div class="detail-shortcuts">'+(journey?'<button id="add-to-day" type="button">Für einen Tag einplanen</button>':'')+'<button id="jump-map" type="button">Karte &amp; Strecke <span aria-hidden="true">↓</span></button><button id="jump-stops" type="button">Tagesablauf <span aria-hidden="true">↓</span></button></div>'+tripReadMore(p)+'<p id="mark-note" aria-live="polite"></p></div><div class="cols"><div><div class="panel map"><h3 id="route-heading" tabindex="-1">'+(routeExample?'Beispielroute: ':'Route: ')+esc(p.name)+'</h3><div class="route-switch"><label for="route-trip">Ausflug auf der Karte wechseln</label><select id="route-trip"></select></div>'+mapsDestination(p.stops)+'<div id="mapdraw">'+mapHtml(p)+'</div></div><div class="panel budget"><h3>Budget für zwei</h3>'+(p.fees.length?'<div class="amount">'+esc(budgetFor(p))+'</div>'+p.fees.map(([label,c,n])=>'<p class="original-price">'+esc(label+" · Original für zwei: "+money(n*2,c))+'</p>').join(""):'<p class="amount">'+((p.id==="glass"||p.priceOpen)?"Preis offen":"Keine Tickets eingeplant")+'</p>')+'<p>'+esc(p.budget)+'</p></div></div><div class="panel"><h3 id="stops-heading" tabindex="-1">Tagesablauf ab Shandrani</h3><ol class="timeline">'+p.stops.map(stopDetails).join("")+'</ol><p><strong>Schluss:</strong> Rückkehr ins Hotel einplanen.</p></div></div><details class="sources"><summary>Quellen zu diesem Tag</summary><ul>'+p.refs.map(key=>{const [label,link]=source[key];return '<li><a href="'+esc(link)+'"'+ext+'>'+esc(label)+' <small>· online</small></a></li>';}).join("")+'</ul></details>';
 $("#back-detail").addEventListener("click",()=>{
  if(currentEntry?.depth>0)history.back();
  else openView("journey",true);
 });
 if(journey)$("#add-to-day").addEventListener("click",()=>{
  openView("journey",true);
  journey.plan(id);
 });
 bindMapsDestination(p.stops);
 const routeTrip=$("#route-trip");
 for(const group of menu.querySelectorAll("optgroup"))routeTrip.append(group.cloneNode(true));
 routeTrip.value=id;
 routeTrip.addEventListener("change",()=>{renderDetail(routeTrip.value);focusSection($("#route-heading"));});
 $("#jump-map").addEventListener("click",()=>focusSection($("#route-heading")));
 $("#jump-stops").addEventListener("click",()=>focusSection($("#stops-heading")));
 $("#mark").addEventListener("click",()=>toggleFavorite(id));
 updateMap(p);showCards();openView("route",scroll);
}
async function toggleFavorite(id){
 const save=!favorite.has(id);
 function apply(){
  if(localAllowed){
   try{favorite=readFavorites();}catch{localAllowed=false;}
  }
  if(save)favorite.add(id);else favorite.delete(id);
  if(localAllowed){
   try{localStorage.setItem(favoriteKey,JSON.stringify([...favorite]));}catch{localAllowed=false;}
  }
  showCards();updateFavoriteControls();
  if(!localAllowed)$("#mark-note").textContent="Merkliste nur bis zum Schliessen dieser Seite verfügbar.";
 }
 if(localAllowed&&navigator.locks){
  try{await navigator.locks.request(favoriteKey,apply);return;}catch{}
 }
 apply();
}
window.addEventListener("storage",event=>{
 if(!localAllowed||(event.key!==favoriteKey&&event.key!==null))return;
 try{favorite=readFavorites();}catch{localAllowed=false;return;}
 showCards();updateFavoriteControls();
});
// A sheet occupies one history entry, so system Back dismisses it before leaving its screen.
let lastSheet=null;
let sheetNumber=0;
for(const dialog of document.querySelectorAll("dialog")){
 new MutationObserver(()=>{
  if(dialog.open){
   if(lastSheet?.dialog===dialog && lastSheet.key===history.state?.sheet)return;
   const key=++sheetNumber;
   try{
    history.pushState({planner:currentEntry,sheet:key},"");
    lastSheet={dialog,key};
   }catch(error){
    if(error.name!=="SecurityError")throw error;
   }
  }else if(lastSheet?.dialog===dialog && history.state?.sheet===lastSheet.key){
   lastSheet=null;
   history.back();
  }
 }).observe(dialog,{attributes:true,attributeFilter:["open"]});
}
window.addEventListener("popstate",event=>{
 const state=event.state;
 for(const dialog of document.querySelectorAll("dialog[open]")){
  if(!state?.sheet||state.sheet!==lastSheet?.key)dialog.close();
 }
 if(!state?.planner)return;
 if(state.sheet){
  if(state.sheet===lastSheet?.key){
   if(!lastSheet.dialog.open)lastSheet.dialog.showModal();
   return;
  }
  history.replaceState({planner:state.planner},"");
 }
 if(Object.keys(state.planner).some(key=>state.planner[key]!==currentEntry?.[key]))
  restoreView(state.planner,true);
});
function applyFilter(){showAll=false;showCards();openView("discover");}
function focusSection(target,section=target){
 target.focus({preventScroll:true});
 section.scrollIntoView({block:"start",behavior:"instant"});
}
$("#nav-journey").addEventListener("click",()=>openView("journey",true));
$("#base-trip").addEventListener("click",()=>renderDetail("hotel",true));
const offlineDialog=$("#offline-dialog");
$("#open-offline").addEventListener("click",()=>offlineDialog.showModal());
$("#close-offline").addEventListener("click",()=>offlineDialog.close());
offlineDialog.addEventListener("click",event=>{
 if(event.target!==offlineDialog)return;
 const bounds=offlineDialog.getBoundingClientRect();
 if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)offlineDialog.close();
});
$("#nav-discover").addEventListener("click",()=>{onlySaved=false;showCards();openView("discover",true);});
function openRoute(){
 if(!active)renderDetail("west",false,true);
 else if($("#route-trip")?.value!==active)renderDetail(active,false,routeExample);
 else{openView("route");syncRoutePreview();}
 focusSection($("#route-heading"));
}
$("#nav-route").addEventListener("click",openRoute);
$("#nav-saved").addEventListener("click",()=>{onlySaved=true;category="all";query="";searchInput.value="";showAll=true;showCards();openView("saved",true);});
menu.addEventListener("change",()=>{if(menu.value)renderDetail(menu.value,true);});
more.addEventListener("click",()=>{showAll=true;showCards();rememberView("discover");const newlyVisible=cards.querySelector("button:nth-child(10)");if(newlyVisible)newlyVisible.focus();});
filters.forEach(b=>b.addEventListener("click",()=>{category=b.dataset.cat;applyFilter();}));
savedBtn.addEventListener("click",()=>{onlySaved=!onlySaved;applyFilter();});
searchInput.addEventListener("input",()=>{query=searchInput.value.trim();applyFilter();});
clearFind.addEventListener("click",()=>{query="";searchInput.value="";applyFilter();searchInput.focus();});
document.querySelectorAll("[data-search]").forEach(b=>b.addEventListener("click",()=>{query=b.dataset.search;searchInput.value=query;applyFilter();}));
cards.addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)renderDetail(b.dataset.id,true);});
if(history.state?.planner){
 const entry=history.state.planner;
 if(history.state.sheet)history.replaceState({planner:entry},"");
 restoreView(entry,false);
}
else if(androidEntry)openRoute();
else{showCards();openView("journey");}
function hasCoordinates(points,minLength){
 return Array.isArray(points)&&points.length>=minLength&&points.every(point=>
  Array.isArray(point)&&point.length===2&&point.every(Number.isFinite));
}
async function loadMapFile(path,apply){
 let data=null;
 try{
  const response=await fetch(path,{cache:"no-cache"});
  if(response.ok)data=await response.json();
 }catch{ /* The remaining map layers stay usable. */ }
 apply(data);
 if(active)updateMap(plans.find(p=>p.id===active));
}
loadMapFile("island.json",data=>{outline=hasCoordinates(data,3)?data:[];});
loadMapFile("routes.json",data=>{
 routeData={};
 for(const [id,route] of Object.entries(data||{})){
  if(hasCoordinates(route?.line,2)&&Number.isFinite(route.km)&&route.km>0){
   routeData[id]={...route,via:Array.isArray(route.via)?route.via:[]};
  }
 }
});
}
