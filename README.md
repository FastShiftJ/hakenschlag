# Hakenschlag

Ein 2D-Geschicklichkeitsspiel von Fast-Shift_J Studios. Ein Hase schwingt am Seil von Haken zu Haken durch Schlucht, Eishöhle und Großstadt bei Nacht.

## Spielen

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt. Nur die Schriften kommen von Google Fonts; ohne Internet nutzt das Spiel eine Ersatzschrift.

- **Halten** (Leertaste, Maus oder Finger): Seil am nächsten Haken vor dem Hasen einhängen
- **Loslassen**: mit vollem Schwung weiterfliegen
- **M**: Ton an oder aus
- **P**: Pause

Spielstand, Münzen und Geister werden lokal im Browser gespeichert.

## Inhalt

- **Endlosmodus:** Alle 150 m wechselt die Welt. In der Eishöhle fallen Zapfen, in der Großstadt fliegen Drohnen.
- **Haken:** Schleuderhaken geben Extra-Schwung, bewegliche pendeln, Bröckelhaken brechen nach 1,7 s ab.
- **20 feste Level** mit Zielflagge, Bestzeit und bis zu 3 Sternen
- **Geist:** fliegt die Rekordrunde auf derselben Strecke nach, in Leveln die Bestzeit
- **Shop** für Figuren, Seile und Leuchtspuren, dazu täglich drei Aufträge

## Aufbau

Das ganze Spiel steckt in `index.html`:

- **Kern** (zwischen `KERN-ANFANG` und `KERN-ENDE`): Physik, Weltbau und Leveldaten, ohne DOM. Ein Löser prüft jeden Haken mit der Physik des Spiels, bevor er gesetzt wird. Die Münzen liegen auf der geprüften Flugbahn.
- **Spiel:** Eingabe, Ablauf, Menüs, Zeichnen und Ton.

## Werkzeuge

Zum Entwickeln, mit Node:

- `node werkzeug/test-strecke.js [Seed] [Anzahl] [Haken]`: baut Endlosstrecken und lässt einen Bot hindurchfliegen
- `node werkzeug/test-spiel.js`: spielt im echten Browser, alle Level eingeschlossen (braucht Playwright)
- `node werkzeug/level-bauen.js`: baut die 20 Level neu. Nach Änderungen an der Physik nötig.
