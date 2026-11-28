import type { Difficulty, Word } from '../game/types'

const lists: Record<string, string> = {
Alltag: `
Wecker|morgens klingeln Uhr Bett aufstehen
Zahnbürste|Zähne putzen Zahnpasta Bad Borsten
Kühlschrank|kalt Essen Küche Tür Gefrieren
Hausschlüssel|Tür öffnen Schloss Wohnung Metall
Regenschirm|nass Wolken aufspannen Griff Wetter
Einkaufsliste|Supermarkt Zettel planen Lebensmittel schreiben
Wäschekorb|Kleidung Waschmaschine schmutzig sammeln Bad
Briefkasten|Post Papier Straße Umschlag Einwurf
Bettdecke|schlafen warm Kissen Matratze Nacht
Spülmittel|Geschirr Seife Schaum Küche Wasser
Duschgel|Dusche Flüssigkeit Duft Seife waschen
Teppich|Boden Stoff Wohnzimmer Muster weich
Nachttisch|Bett Möbel Lampe Schublade Schlafzimmer
Türklingel|Besuch Haustür drücken Ton Nachbar
Zahnseide|Zähne Faden Zwischenraum putzen Zahnfleisch
Wasserkocher|heiß Tee Gerät Küche kochen
Wäscheklammer|Leine Kleidung Holz festhalten trocknen
Einkaufswagen|Supermarkt schieben Korb Räder Münze
Sonnencreme|Haut Licht Schutz Strand einreiben
Handtuch|Dusche trocknen Stoff Wasser Bad
Mülltrennung|Abfall Papier Plastik Tonnen Recycling
Speisekammer|Vorrat Essen Regal Küche Schrank
Bügelbrett|Kleidung Hitze glatt Hemd klappen
Pflaster|Wunde kleben Haut Blut Verband
Fahrstuhl|Aufzug Etage Knopf Kabine hoch
Steckdose|Strom Wand Stecker Elektrik Spannung
Schneidebrett|Messer Küche schneiden Unterlage Holz
Staubsauger|Boden Staub Gerät Beutel Teppich
Waschsalon|Wäsche Münzen Maschine Laden Trommel
Rauchmelder|Feuer Decke Alarm Batterie Sicherheit
Wasserzähler|Verbrauch Kubikmeter Leitung ablesen Wohnung
Heizkörper|Wärme Wand Thermostat Winter Rohr
Pfandautomat|Flasche Bon Rückgabe Getränk Supermarkt
Fundbüro|verloren abgeben Gegenstand Bahnhof suchen
Schlaufenschal|Hals Winter Ring Stoff wickeln
Wartemarke|Nummer Schlange ziehen Schalter Reihenfolge
Mückennetz|Insekten Fenster Gitter Schutz Bett
Schuhspanner|Leder Form Fuß Holz aufbewahren
Wärmflasche|Wasser Bett warm Bauch Gummi
Schlüsseldienst|aussperren Haustür Schloss öffnen Notfall
`,
Tiere: `
Hund|bellen Leine Welpe Gassi Pfote
Katze|miauen Maus Fell Haustier schnurren
Elefant|Rüssel grau Stoßzahn Afrika groß
Pinguin|Vogel Eis watscheln schwarz Antarktis
Löwe|Mähne Raubtier brüllen Afrika Rudel
Zebra|Streifen schwarz weiß Pferd Steppe
Giraffe|Hals Flecken Savanne Blätter hoch
Eichhörnchen|Nuss Baum Schwanz sammeln klettern
Krokodil|Reptil Zähne Fluss grün Kiefer
Biene|Honig Stachel Blüte summen gelb
Fledermaus|fliegen Nacht Höhle Flügel Ultraschall
Schnecke|langsam Haus Schleim Garten Fühler
Känguru|Australien Beutel hüpfen Schwanz Boxen
Marienkäfer|rot Punkte Glück Blatt Insekt
Igel|Stacheln Garten Kugel Laub Winterschlaf
Eisbär|Arktis weiß Eis Robbe Fell
Delfin|Meer springen intelligent Flosse Echo
Eule|Nacht Vogel Augen Kopf jagen
Flamingo|rosa Bein Vogel Wasser Schnabel
Tintenfisch|Arme Meer Saugnapf Tinte Oktopus
Chamäleon|Farbe Zunge Reptil Tarnung Augen
Biber|Damm Holz Nager Fluss Zähne
Kakadu|Papagei Haube Australien laut Vogel
Libelle|Teich Flügel Insekt schweben groß
Seepferdchen|Meer Fisch Schwanz klein Männchen
Waschbär|Maske Müll nachtaktiv Pfoten Ringelschwanz
Pfau|Federn Rad bunt Augen Vogel
Nashorn|Horn Afrika grau Dickhäuter Stoß
Koala|Eukalyptus Australien Baum Beutel schlafen
Walross|Stoßzähne Arktis Flosse Robbe Schnurrbart
Schnabeltier|Entenschnabel Eier Australien Säugetier Fluss
Axolotl|Mexiko Kiemen Lurch Aquarium Regeneration
Ameisenbär|Zunge Insekten Rüssel Südamerika Krallen
Erdmännchen|Wüste Wache Afrika graben Gruppe
Gürteltier|Panzer Kugel graben Amerika Säugetier
Goldfasan|Vogel China rot Federn Hahn
Stabheuschrecke|Zweig Tarnung Insekt Ast Beine
Papageitaucher|Schnabel Vogel bunt Klippe Atlantik
Glühwürmchen|leuchten Nacht Käfer Licht Sommer
Schwertwal|Orca schwarz Weiß Meer Flosse
`,
'Essen und Trinken': `
Pizza|Teig Käse Tomate Ofen Italien
Apfel|Obst Baum Kern Schale rot
Pommes|Kartoffel frittieren Salz Ketchup Stäbchen
Schokolade|Kakao süß braun Tafel Milch
Banane|gelb krumm Schale Obst Affe
Popcorn|Mais Kino platzen süß salzig
Pfannkuchen|Teig Ei Pfanne wenden Mehl
Limonade|Getränk Zitrone Zucker sprudelnd Flasche
Gummibärchen|süß bunt Süßigkeit Gelatine Tüte
Eiswürfel|Gefrierfach Wasser kalt Getränk Form
Brezel|Salz Gebäck Knoten braun Lauge
Erdbeere|rot Frucht Samen Sommer Garten
Spaghetti|Nudeln Italien lang Soße Gabel
Käsefondue|Topf Brot Schweiz schmelzen tauchen
Obstsalat|Früchte schneiden mischen Schüssel Nachtisch
Kartoffelsuppe|Löffel warm Gemüse pürieren Topf
Waffel|Eisen Teig Muster Puderzucker süß
Knäckebrot|knusprig Scheibe Roggen dünn trocken
Pistazie|Nuss grün Schale Snack Eis
Vollkornbrot|Getreide Mehl Scheibe Ballaststoffe Bäcker
Ingwertee|Wurzel heiß scharf Aufguss Zitrone
Avocado|Kern grün Frucht Guacamole reif
Wassermelone|Sommer rot Kerne Schale Saft
Currywurst|Imbiss Ketchup Berlin Sauce Pommes
Smoothie|Mix Obst Getränk pürieren Glas
Fischstäbchen|Panade Rechteck braten Tiefkühl Kabeljau
Kichererbse|Hummus Hülsenfrucht rund Falafel Dose
Frühlingsrolle|gefüllt frittiert Teig Gemüse asiatisch
Knoblauch|Zehe Geruch Knolle würzen Atem
Rotkohl|lila Blaukraut Gemüse Weihnachten schneiden
Marzipan|Mandel Zucker Modellieren Weihnachten Lübeck
Ratatouille|Gemüse Frankreich Aubergine Zucchini Eintopf
Kombucha|Tee fermentieren Getränk Pilz Säure
Rhabarber|Stange sauer Kompott Kuchen Gemüse
Sauerkraut|Kohl fermentieren sauer Glas weiß
Pumpernickel|Roggen Brot dunkel Westfalen Backen
Tonka|Bohne Gewürz Vanille Duft Dessert
Kardamom|Gewürz Kapsel Kaffee Samen Aroma
Mangold|Blatt Gemüse Stiel Spinat bunt
Quiche|Frankreich herzhaft Tarte Ei Teig
`,
Schule: `
Bleistift|Mine Graphit spitzen schreiben Holz
Radiergummi|Bleistift Fehler Gummi löschen Papier
Schulranzen|Rucksack tragen Hefte Kinder Rücken
Tafel|Kreide Lehrer schreiben grün Unterricht
Pausenhof|Schule draußen klingeln spielen Pause
Lineal|messen Zentimeter gerade Strich Kante
Schere|schneiden Papier Klingen Griff basteln
Geodreieck|Winkel Grad Mathe messen Plastik
Hausaufgaben|Unterricht daheim Heft Pflicht nachmittags
Stundenplan|Fach Woche Unterricht Zeit Tabelle
Zeugnis|Noten Schule Jahresende Papier bewerten
Schulbus|fahren Haltestelle Schüler morgens Verkehr
Wörterbuch|Begriff Bedeutung Alphabet Buch nachschlagen
Atlas|Karte Welt Länder Buch Geografie
Projektwoche|Thema Schule Gruppe Tage präsentieren
Federmäppchen|Stifte Etui Schule Reißverschluss Tasche
Klassenfahrt|Reise Gruppe Schule Bus Jugendherberge
Vokabeltest|Fremdsprache Wörter Note lernen abfragen
Pausenbrot|Sandwich essen Schule Dose Frühstück
Schulband|Musik Proben Instrumente Auftritt AG
Klassensprecher|Wahl Schüler vertreten Stimme Klasse
Vertretungsplan|Ausfall Stunde Lehrer Vertretung Aushang
Lehrerzimmer|Pause Lehrkraft treffen Schule Türen
Lesetagebuch|Buch Tage Notizen Kapitel Meinung
Referat|Vortrag Thema Klasse Folien sprechen
Experiment|Versuch Labor beobachten ausprobieren Chemie
Buchstabensalat|Wort Buchstaben durcheinander Rätsel lesen
Schulgarten|Beet Pflanzen Unterricht gießen pflanzen
Textmarker|neon markieren Zeile Stift wichtig
Smartboard|digital Bildschirm Tafel Schule berühren
Schulkonferenz|Gremium Eltern Beschluss Schule Lehrkräfte
Semikolon|Strichpunkt Zeichen Satz Komma Grammatik
Multiple-Choice|Auswahl ankreuzen Antworten Test Kästchen
Bildungsurlaub|Freistellung Beruf Kurs lernen Tage
Quellenangabe|Zitat Herkunft Autor Literatur Fußnote
Mindmap|Diagramm Äste Ideen Thema verknüpfen
Lernkartei|Karten Vokabeln wiederholen Box abfragen
Erörterung|Argumente Aufsatz Meinung These abwägen
Klassenbuch|Anwesenheit Eintrag Lehrkraft Unterricht Namen
Versetzungszeugnis|Klassenstufe Note Schule Übergang bestehen
`,
Technik: `
Handy|Smartphone anrufen Bildschirm Akku Display
Kopfhörer|Ohren Musik hören Kabel Lautstärke
Taschenlampe|dunkel Licht Batterien leuchten Hand
Kamera|Foto Linse Auslöser Bild Objektiv
Drucker|Papier Tinte Computer ausgeben Seite
Mauszeiger|Bildschirm klicken Pfeil bewegen Cursor
Fernbedienung|Fernseher Taste Kanal Akku Sofa
Tastatur|Buchstaben tippen Computer Tasten Enter
Ladekabel|Strom Akku Handy USB anstecken
WLAN|Internet Funk Router Netzwerk Passwort
Akku|aufladen Batterie Energie Handy leer
Mikrofon|Stimme sprechen Aufnahme Verstärker Ton
Beamer|Leinwand Bild projizieren Präsentation Licht
Videokamera|Film aufnehmen Linse Ton Szenen
Roboter|Maschine programmieren bewegen Metall automatisch
Drohne|fliegen Propeller fernsteuern Kamera Luft
Kompass|Nadel Norden Richtung Magnet Navigation
Dampfmaschine|Druck Lokomotive Wasserdampf Erfindung Kolben
Solarzelle|Sonne Strom Platte Dach Photovoltaik
Hebebühne|Werkstatt Auto heben Plattform Hydraulik
Speicherkarte|Dateien Kamera Chip klein Daten
Bildschirmfoto|Screenshot Anzeige abbilden Taste speichern
Datenkabel|Anschluss USB Dateien übertragen Stecker
Sicherheitskamera|überwachen Video Alarm Eingang aufzeichnen
Funkgerät|sprechen Antenne Kanal Polizei senden
Festplatte|Speicher Daten Computer Laufwerk Dateien
Steckdosenleiste|Verteiler Strom Kabel Mehrfach Schalter
Lötstation|Zinn Elektronik Hitze Platine verbinden
Satellitenschüssel|Fernsehen Dach Empfang Antenne rund
Verlängerungskabel|Strom Steckdose lang Kabel Reichweite
Pixelgrafik|Raster Punkte Bild Auflösung quadratisch
Videokonferenz|Meeting Kamera Online Mikrofon Gespräch
Leiterplatte|Schaltung Chips grün Kupfer Platine
Wärmepumpe|heizen Energie Wärme Haus Kältemittel
Ultraschallsensor|Abstand Echo Schall messen Welle
Kontrastregler|hell dunkel Einstellung Anzeige Unterschied
Phantomspeisung|Mikrofon Spannung Strom Kondensator Leitung
Flugsimulator|Cockpit Training Nachbildung steuern Bildschirm
Optischer Zoom|Linse vergrößern Kamera Brennweite heranzoomen
Elektromagnet|Spule Metall Strom anziehen Feld
`,
Berufe: `
Bäcker|Brot Ofen Teig früh Brötchen
Lehrerin|Schule Unterricht Klasse Noten erklären
Feuerwehrfrau|Brand löschen Leiter Alarm Schlauch
Tierarzt|Tier Praxis untersuchen Spritze Hund
Zahnarzt|Bohrer Praxis Zähne Loch Behandlung
Koch|Küche Restaurant Herd Gericht Messer
Friseurin|Haare schneiden Schere Salon Föhn
Gärtner|Pflanzen Beet Erde Hecke gießen
Polizist|Uniform Streife Dienst Verbrechen Blaulicht
Schneiderin|nähen Stoff Kleidung Nadel Maß
Tischler|Holz Möbel sägen Werkbank Handwerk
Postbote|Briefe zustellen Briefkasten Pakete Route
Pilotin|Flugzeug Cockpit fliegen Flughafen Kapitän
Maler|Pinsel Wand Farbe streichen Renovierung
Buchhändlerin|Bücher Laden verkaufen Roman Empfehlung
Konditor|Torte Backen Creme süß Bäckerei
Briefträgerin|Post Umschlag Paket zustellen Fahrrad
Installateur|Wasser Rohr Bad Heizung reparieren
Musikerin|Instrument Konzert spielen Band Noten
Rettungssanitäter|Notfall Krankenwagen Hilfe Verletzte Einsatz
Bibliothekarin|Bücher Regal leihen Katalog Ausweis
Lokführer|Zug Schiene fahren Bahnhof Lok
Architektin|Gebäude Haus entwerfen Plan Bau
Förster|Wald Bäume Pflegen Tiere Revier
Dolmetscherin|Sprache übersetzen Gespräch simultan Konferenz
Busfahrerin|Linie Haltestelle Fahrgäste Lenkrad Ticket
Journalist|Artikel Redaktion Interview Zeitung recherchieren
Fotografin|Bild Kamera fotografieren Objektiv Aufnahme
Bergführerin|Gipfel Tour sicher Seil Gebirge
Kaminkehrer|Schornstein Kamin schwarz Ruß Dach
Geräuschemacher|Film Schritte Studio Ton Effekte
Restauratorin|Kunst erhalten Gemälde Museum reparieren
Kartograf|Karte zeichnen Gelände Maßstab Geografie
Tontechnikerin|Mischpult Mikrofon Aufnahme Studio Lautstärke
Laborant|Probe Chemie Pipette Labor messen
Sattlerin|Leder Pferd nähen Gurt Handwerk
Geologin|Gestein Erdschichten Boden Fossilien untersuchen
Dramaturg|Theater Stück Text Bühne Inszenierung
Orthopädietechnikerin|Prothese Schiene anpassen Werkstatt Körper
Uhrmacher|Zeit reparieren Zahnrad Mechanik Werkstatt
`,
Sport: `
Fußball|Tor Ball Platz Mannschaft Verein
Tennis|Schläger Netz Platz Aufschlag Filz
Schwimmen|Wasser Becken Bahn tauchen Kraulen
Basketball|Korb werfen dribbeln Halle Ball
Volleyball|Netz pritschen baggern Team Hallensport
Golf|Loch Schläger Rasen Abschlag Ball
Skispringen|Schanze Schnee Flug Landung Bretter
Eishockey|Puck Eis Schläger Tor Schlittschuh
Marathon|laufen Kilometer Ausdauer Rennen Ziel
Trampolin|springen Matte Federn hüpfen Sport
Seilspringen|hüpfen Griff Rhythmus Training Kordel
Tischtennis|Platte Schläger Netz Ball Schmettern
Handball|werfen Halle Mannschaft Tor Kreis
Badminton|Federball Schläger Netz Aufschlag Halle
Bowling|Kugel Kegel Bahn Strike Schuhe
Staffellauf|Stab wechseln Rennen Mannschaft Runde
Hürdenlauf|Sprung Bahn Hindernis Rennen Tartan
Turmspringen|Becken Höhe salto Wasser Brett
Kopfsprung|Wasser Kopf eintauchen springen Becken
Elfmeter|Strafstoß Torwart Punkt Fußball schießen
Doppelpass|spielen zurück Fußball Mitspieler Kombination
Torlinie|Ball Markierung Feld Tor überqueren
Rennrad|dünn Reifen fahren Lenker Tempo
Ruderboot|Wasser ziehen Ufer Paddel Team
Schiedsrichter|pfeifen Regel Karte Entscheidung Spiel
Kletterwand|Griffe Seil Schuhe Halle hoch
Sprintstart|Startblock Pistole schnell Rennen Bahn
Fallschirmspringen|Flugzeug Luft Schirm Höhe landen
Diskuswerfen|Scheibe drehen Leichtathletik Ring Wurf
Torwand|Löcher Fußball treffen schießen Holz
Kraulwende|Schwimmen Becken Rolle Wand Bahn
Abseitsfalle|Verteidiger Linie Fußball vorlaufen Position
Florett|fechten Spitze Waffe Maske Klinge
Bouldern|Klettern Halle Matte Griffe Route
Curling|Eis Besen Stein Kreis wischen
Unterarmstütz|Plank Bauch Ellbogen Fitness halten
Cyclocross|Rad Querfeldein Schlamm Hindernis Gelände
Slalom|Tore Ski Kurve Stange Parcours
Hammerwurf|Leichtathletik Kugel Seil Drehung Kreis
Hallenrekord|Sport Bestleistung drinnen Zeit übertreffen
`,
Gegenstände: `
Stuhl|sitzen Lehne Möbel Beine Tisch
Tasse|Henkel Kaffee Tee Becher trinken
Spiegel|Reflexion Glas Gesicht Wand schauen
Besen|kehren Borsten Boden Stiel Staub
Gießkanne|Garten Wasser Blumen Henkel gießen
Hammer|Nagel schlagen Werkzeug Griff Kopf
Taschenmesser|Klinge klappbar Werkzeug schneiden öffnen
Nudelholz|Teig rollen Backen Küche Zylinder
Fernglas|weit vergrößern Optik Augen beobachten
Sparschwein|Münzen Geld Schlitz Keramik sparen
Koffer|Reise Gepäck packen Rollen Griff
Luftballon|aufblasen platzen Gummi Party Helium
Schraubenzieher|Werkzeug drehen Schraube Griff Kreuz
Schneebesen|rühren Eier Draht Schaum Küche
Schwarzes Brett|Aushang Zettel Info Wand Pinnwand
Kleiderbügel|aufhängen Schrank Hemd Haken Kleidung
Sicherheitsnadel|Stoff Spitze Metall stecken Verschluss
Kronkorken|Flasche Metall Deckel öffnen Zacken
Zollstock|messen ausklappen Holz Länge Meter
Trinkflasche|Wasser Deckel Durst füllen Rucksack
Nagelfeile|glätten Finger Maniküre Kante reiben
Garderobenhaken|Jacke aufhängen Wand Flur Metall
Salzstreuer|würzen Tisch Löcher Gewürz Körner
Backblech|Ofen Metall Kuchen flach Blech
Seifenblase|pusten platzen Schaum rund schimmern
Büroklammer|Papier Metall zusammenhalten biegen klein
Taschenrechner|rechnen Gerät Zahlen Mathe Taste
Magnettafel|Wand Metall Zettel anheften Büro
Wäscheleine|trocknen spannen Kleidung Klammer Schnur
Kerzenhalter|Wachs Flamme Licht Fuß Kerze
Schraubzwinge|Holz festklemmen Druck Werkbank drehen
Sackkarre|transportieren Räder Last Hebel schieben
Flaschenzug|Seil Gewicht Rollen heben Kraft
Reißzwecke|Pin drücken Spitze Wand Brett
Kehrschaufel|Besen Dreck Müll auffangen Boden
Gummistempel|Abdruck Tinte Papier Büro Stempelkissen
Zitruspresse|Saft Frucht Orange drücken aufschneiden
Schuhanzieher|Ferse Fuß Schuh Löffel anziehen
Buchstütze|Regal Bücher aufrecht Winkel halten
Dosenöffner|Deckel Metall Konserve drehen Klinge
`,
Fahrzeuge: `
Fahrrad|Rad fahren Pedal Lenker Sattel
Auto|Straße fahren Lenkrad Motor Reifen
Bus|Haltestelle Fahrer Linie Ticket groß
Zug|Schiene Bahnhof Wagen Lok Gleis
Flugzeug|Flügel fliegen Pilot Himmel Flughafen
Roller|Lenker treten Rad Motor stehen
Segelboot|Wind Mast Wasser Tuch Wellen
Motorrad|Räder Helm Motor fahren Sattel
Taxi|Fahrer bezahlen Fahrt bestellen Fahrgast
Bagger|Schaufel Baustelle graben Erde Kette
Traktor|Bauernhof Feld Reifen Acker ziehen
Krankenwagen|Notfall Sirene Rettung verletzen Blaulicht
U-Boot|Meer tauchen Tiefsee Periskop Torpedo
Dampflok|Kohle Schiene Rauch Zug pfeifen
Schneemobil|Winter Kufen Motor Eis fahren
Straßenbahn|Schiene Stadt Haltestelle Oberleitung Verkehr
Hubschrauber|Rotor fliegen senkrecht Propeller Rettung
Feuerwehrauto|rot Blaulicht Löschen Schlauch Einsatz
Müllwagen|Abfall Tonne abholen Straße Pressen
Wohnmobil|Camping Urlaub fahren schlafen Küche
Schlauchboot|aufblasen Wasser Paddel Gummi Luft
Kanu|Wasser Paddel Boot Fluss sitzen
Lastenrad|Fahrrad Kiste transportieren Pedale Kinder
Lieferwagen|Paket Zuladung Transport Fahrer Kasten
Seilbahn|Gondel Berg schweben Station Draht
Heißluftballon|Korb Brenner Auftrieb Himmel Hülle
Gabelstapler|Palette Lager heben Zinken Last
Planierraupe|Schild Erde Baustelle schieben Kette
Mähdrescher|Getreide ernten Feld Korntank Maschine
Pistenraupe|Schnee Skigebiet Ketten glatt präparieren
Zahnradbahn|steile Berge Schiene Zähne Antrieb
Rettungskreuzer|See Schiff Hilfe Küste Einsatz
Amphibienfahrzeug|Wasser Land fahren schwimmen Räder
Luftkissenboot|Luft schweben Wasser Gebläse Ufer
Niederflurbus|Einstieg barrierefrei Rampe Verkehr Haltestelle
Autokran|heben Ausleger Baustelle Haken Fahrer
Oberleitungsbus|Strom Draht Zug Stadt Antennen
Eisbrecher|Schiff Frost Polarmeer dick Rumpf
Kabelschiff|Meer Leitung verlegen Trommel Boden
Tieflader|Anhänger schwer Transport Plattform LKW
`,
Natur: `
Baum|Stamm Blatt Äste Wald Wurzel
Wolke|Himmel Regen weiß Wetter Dampf
Sonne|hell warm Himmel Licht Stern
Feuer|Flamme heiß Holz Rauch brennen
Schnee|weiß Winter Flocken kalt fallen
Berg|Gipfel hoch klettern Tal Fels
Wasserfall|Fluss stürzen Klippe spritzen laut
Wüste|Sand heiß trocken Kaktus Düne
Regenbogen|Farben Himmel Licht nass Bogen
Vulkan|Lava Ausbruch Asche Krater heiß
Wiese|Gras grün Blumen mähen Fläche
Gletscher|Eis Berg schmelzen Masse Zunge
Höhle|dunkel Fels Eingang unterirdisch Tropfstein
Insel|Meer Land Wasser Küste Festland
Tannenzapfen|Wald Nadelbaum Schuppen Samen braun
Blattader|Blatt Linie Pflanze Gefäß grün
Gewitter|Blitz Donner Regen Wolken Sturm
Kastanie|braun Herbst Baum stachelig sammeln
Moos|grün feucht weich Stein Wald
Löwenzahn|gelb Pflanze Pusteblume Wiese Samen
Bernstein|Harz gelb Fossil Küste Schmuck
Treibholz|Wasser Strand Ast gespült Meer
Hagelkorn|Eis Gewitter fallen rund Wolken
Bachlauf|Wasser Strömung klein Kies Fluss
Schneeglöckchen|weiß Blume Frühling Zwiebel Blüte
Birkenrinde|weiß Baum Stamm Papier schwarz
Sternschnuppe|Meteor Himmel Wunsch Nacht Licht
Nebelbank|Sicht Dunst dicht Wetter grau
Blütenstaub|Pollen Allergie Biene gelb Pflanze
Murmeltierbau|Alpen Tunnel Erdhöhle Nager Eingang
Dünenkamm|Sand Wind Strand Gipfel Wüste
Mangrovenwald|Küste Salz Tropen Wurzel Gezeiten
Permafrost|Boden gefroren Arktis auftauen Klima
Schichtvulkan|Lava Krater Asche kegelförmig Ausbruch
Karstquelle|Kalk Wasser Höhle Austritt unterirdisch
Quellmoor|nass Torf Quelle Wasser Boden
Frostspalte|Kälte Gestein Riss gefrieren Ausdehnung
Flussdelta|Mündung Verzweigung Sediment Dreieck Fluss
Küstennebel|Meer Luft feucht Wolke Ufer
Polarlicht|Himmel grün Magnetfeld Nacht Arktis
`,
Geografie: `
Deutschland|Berlin Land Bundesländer Europa deutsch
Italien|Rom Pizza Stiefel Süden Mittelmeer
Schweiz|Alpen Bern Käse Land Franken
Österreich|Wien Alpen Donau Land Mozart
Afrika|Kontinent Sahara Nil Löwe Savanne
Australien|Känguru Kontinent Sydney Insel Ozeanien
Paris|Eiffelturm Frankreich Stadt Seine Hauptstadt
London|England Themse Westminster Stadt Hauptstadt
Berlin|Deutschland Hauptstadt Mauer Spree Reichstag
Nordsee|Meer Ebbe Flut Watt Küste
Alpen|Gebirge Berge Schnee Europa Ski
Ägypten|Pyramiden Nil Kairo Afrika Wüste
Spanien|Madrid Barcelona Iberien Süden Paella
Dänemark|Kopenhagen Jütland Insel Norden Meer
Island|Vulkan Reykjavik Norden Geysir Insel
Venedig|Gondel Italien Kanal Lagune Brücke
Hamburg|Elbe Hafen Speicherstadt Stadt Fischmarkt
München|Bayern Oktoberfest Isar Stadt Marienplatz
Himalaya|Gebirge Everest Nepal hoch Asien
Schwarzwald|Tannen Baden-Württemberg Kuckucksuhr Gebirge Kuchen
Amazonas|Fluss Regenwald Brasilien Südamerika Wasser
Bodensee|See Österreich Schweiz Insel Konstanz
Sahara|Wüste Afrika Sand Dünen trocken
Nil|Ägypten Mündung Fluss Afrika Kairo
Fjord|Meeresarm Norwegen steil Bucht Gletscher
Ostsee|Meer Rügen Küste Brackwasser Ost
Karpaten|Gebirge Rumänien Europa Bogen Berge
Ätna|Vulkan Sizilien Italien Lava Berg
Anden|Gebirge Südamerika Kordilleren Chile Peru
Totes Meer|Salz Israel Jordanien See schwimmen
Patagonien|Südamerika Chile Argentinien Südwind Gletscher
Tasmanien|Insel Australien Teufel Hobart Süden
Schengen|Luxemburg Grenze Abkommen Europa Reisen
Helgoland|Nordsee Insel Felsen rot Deutschland
Antarktischer Kreis|südlich Pol Breite Sonne Kontinent
Konvergenzzone|Luft Wetter Äquator Passat Regen
Pazifischer Feuerring|Vulkan Erdbeben Platte Ozean Zone
Kontinentalschelf|Meer Platte Rand flach Küste
Datumsgrenze|Pazifik Tag Meridian Zeit Kalender
Äquinoktium|Tag Nacht Sonne gleich Frühling
`,
Unterhaltung: `
Kino|Film Leinwand Popcorn Ticket Saal
Theater|Bühne Schauspiel Vorhang Stück Publikum
Konzert|Musik Band Bühne Publikum Eintritt
Brettspiel|Würfel Tisch Figuren Regeln Spielfeld
Comic|Bild Sprechblase Heft zeichnen Geschichte
Zaubertrick|Magie Illusion Karte Trick Zauberer
Schattentheater|Licht Figuren Wand Schatten Bühne
Karaoke|singen Mikrofon Text Lied Musik
Hörbuch|lesen hören Sprecher Roman Audio
Puzzlespiel|Teile zusammenpassen Bild Rand lösen
Kostüm|verkleiden Stoff Figur Karneval Rolle
Schauspiel|Bühne Rolle spielen Theater Text
Feuerwerk|Rakete Himmel bunt Knall Silvester
Zeichentrick|Animation Film Figuren malen Bewegung
Kreuzworträtsel|Kästchen Wörter Zeitung waagerecht lösen
Vorhang|Bühne Stoff aufziehen Fenster fallen
Bühnenbild|Kulisse Theater Szene Hintergrund Dekoration
Freilichtkino|Film draußen Sommer Leinwand Zuschauer
Puppentheater|Puppe Figur Hand Bühne spielen
Applaus|klatschen Hände Beifall Publikum laut
Preisverleihung|Auszeichnung Gewinner Bühne Pokal Gala
Zugabe|Konzert zusätzlich Beifall Lied Ende
Filmplakat|Poster Kino Bild Titel Werben
Soundtrack|Filmmusik Szene hören Album Ton
Synchronsprecher|Stimme Film Sprache Rolle Aufnahme
Hintergrundmusik|leise Geräusch Atmosphäre Lied Gedudel
Drehbuch|Film Szenen Dialog Autor Vorlage
Kostümprobe|Anziehen Bühne Schauspiel Maß Stoff
Generalprobe|letzte Aufführung Probe Bühne vorher
Bildmontage|Fotos kombinieren schneiden Collage zusammensetzen
Stummfilm|Ton schwarzweiß Kino Klavier Zwischentitel
Marionette|Fäden Puppe Holz bewegen Theater
Stop-Motion|Fotos Szene Bewegung Bild Animation
Bauchreden|Stimme Puppe Mund sprechen Illusion
Filmschnitt|Szene Montage Video kürzen Übergang
Kulissenwechsel|Bühne Umbau Szene Möbel Vorhang
Tonspur|Audio Film Kanal Stimme Aufnahme
Regieassistenz|Film planen Set Regisseur Team
Szenenapplaus|Beifall Publikum Bühne mitten klatschen
Premierenfieber|erste Aufführung nervös Lampenfieber Bühne
`,
Aktivitäten: `
Schlafen|Bett Augen Nacht müde Traum
Kochen|Essen Herd Topf Hitze Küche
Lesen|Buch Text Augen Geschichte Seite
Schreiben|Stift Papier Buchstaben Satz Wort
Tanzen|Musik bewegen Rhythmus Schritt Bühne
Pfeifen|Lippen Ton Luft Melodie Mund
Klettern|hoch Griffe Seil Wand Felsen
Wandern|Berg Rucksack Weg Natur Strecke
Singen|Stimme Musik Lied Ton Chor
Basteln|Kleber Papier Schere Hand machen
Angeln|Fisch Rute Haken Wasser Köder
Grillen|Kohle Fleisch Rost Hitze Garten
Stricken|Wolle Nadeln Masche Schal Faden
Joggen|laufen Sport Tempo Strecke Training
Rodeln|Schlitten Schnee Hang Winter rutschen
Schnorcheln|Tauchen Maske Wasser Atem Rohr
Trödeln|langsam beeilen Zeit bummeln später
Bügeln|Kleidung glatt Dampf Hitze Hemd
Kehren|Besen Boden Schmutz fegen Staub
Kegeln|Kugel Bahn umwerfen Pins Sport
Einparken|Auto Lücke rückwärts Lenkrad Garage
Handstand|Hände Kopf Füße oben Balance
Wellenreiten|Brett Meer Surfen Welle Strand
Baumhaus bauen|Holz Baum Leiter Plattform Bretter
Drachen steigen lassen|Wind Schnur Wiese fliegen Herbst
Schneemann bauen|Winter Kugel Karotte Kohle Schnee
Schlittschuh laufen|Eis Kufen gleiten Winter Bahn
Kekse backen|Ofen Teig Plätzchen Blech süß
Nüsse knacken|Schale Kern Haselnuss Walnuss öffnen
Flaschenpost verschicken|Meer Brief Korken Flasche Wasser
Origami falten|Papier Japan Kranich Knick Figur
Häkeln|Nadel Wolle Faden Masche Handarbeit
Geocaching|GPS Koordinaten suchen Schatz Dose
Improvisieren|spontan ohne Plan Bühne reagieren frei
Mosaik legen|Steinchen Muster kleben Bild Farbe
Akrostichon schreiben|Anfangsbuchstaben Gedicht senkrecht Wort Zeile
Siebdruck|Farbe Schablone Rakel Stoff Druck
Parkour|Hindernis springen Stadt Lauf Technik
Fermentieren|Mikroben haltbar Säure Glas gären
Imkern|Bienen Honig Stock Waben Schleier
`
}

const alternate: Record<string, string[]> = { 'Stop-Motion': ['Stopmotion'], Smartboard: ['Smart Board'], WLAN: ['W-LAN'] }
const aliases: Record<string, string[]> = {
  Handy: ['Mobiltelefon'], Bleistift: ['Graphitstift'], 'U-Boot': ['Unterseeboot'],
  Schwertwal: ['Orca', 'Killerwal'], Tintenfisch: ['Kalmar'], 'Bildschirmfoto': ['Screenshot'], 'WLAN': ['WiFi'],
  'Marienkäfer': ['Glückskäfer'], 'Dampflok': ['Dampflokomotive'], Pommes: ['Pommes frites'],
  'Pfannkuchen': ['Eierkuchen', 'Palatschinke'], 'Rotkohl': ['Rotkraut', 'Blaukraut'], 'Fahrstuhl': ['Aufzug', 'Lift'],
  'Drachen steigen lassen': ['Drachensteigen'], 'Baumhaus bauen': ['Baumhaus'], 'Schneemann bauen': ['Schneemann'],
  'Fotografin': ['Fotograf'], 'Feuerwehrfrau': ['Feuerwehrmann'], 'Tierarzt': ['Tierärztin'], 'Klassensprecher': ['Klassensprecherin']
}

export const words: Word[] = Object.entries(lists).flatMap(([category, entries], c) =>
  entries.trim().split('\n').map((line, i) => {
    const [term, terms] = line.split('|')
    const difficulty: Difficulty = i < 10 ? 'leicht' : i < 30 ? 'mittel' : 'schwer'
    return { id: 'w-' + c + '-' + i, term, forbidden: terms.split(' ').slice(0, 5), category, difficulty, aliases: alternate[term] ?? [],
      synonyms: aliases[term] ?? [], tabu: true, draw: !['Akrostichon schreiben', 'Konvergenzzone', 'Datumsgrenze', 'Äquinoktium', 'Schengen', 'Phantomspeisung'].includes(term) }
  })
)

