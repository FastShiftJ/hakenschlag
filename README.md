# Hakenschlag

Ein 2D-Geschicklichkeitsspiel von Fast-Shift_J Studios. Ein Hase schwingt am Seil von Haken zu Haken durch eine endlose Schlucht: unten Lava, oben Stacheln.

## Spielen

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt. Nur die Schriften kommen von Google Fonts; ohne Internet nutzt das Spiel eine Ersatzschrift.

- **Halten** (Leertaste, Maus oder Finger): Seil am nächsten Haken vor dem Hasen einhängen
- **Loslassen**: mit vollem Schwung weiterfliegen
- **M**: Ton an oder aus
- **P**: Pause

Der Rekord wird lokal im Browser gespeichert.

## Aufbau

Alles steckt in `index.html`:

- **Kern** (zwischen `KERN-ANFANG` und `KERN-ENDE`): Physik und Weltbau, ohne DOM. Ein Löser prüft jeden Haken mit der Physik des Spiels, bevor er gesetzt wird. So bleibt jeder Abschnitt schaffbar, und die Münzen liegen auf der geprüften Flugbahn.
- **Spiel**: Eingabe, Ablauf, Kamera, Zeichnen und Ton.
