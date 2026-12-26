# Rundum

Ein Lernspiel für Geografie und Kunst. Reines HTML, CSS und JavaScript, ohne Installation und ohne Bauschritt.

- **Geografie:** Länder, Hauptstädte, Flaggen, Flüsse, Gebirge und die Regionen von elf Ländern auf einem drehbaren Globus
- **Kunst:** 327 gezeichnete Werke aus 19 Epochen auf einem Zeitstrahl
- **Offline:** Nach dem ersten Besuch läuft die App auch ohne Netz

## Auf GitHub Pages bringen

1. Auf GitHub ein neues Repository anlegen, zum Beispiel `rundum`. Mit einem kostenlosen Konto muss es öffentlich sein.
2. Den **Inhalt** dieses Ordners hochladen, `index.html` muss ganz oben liegen: *Add file*, *Upload files*, alles hineinziehen, *Commit changes*. Es gibt keine Unterordner, alle Dateien liegen nebeneinander.
3. Unter *Settings*, *Pages* bei *Source* den Eintrag *Deploy from a branch* wählen, dann `main` und `/ (root)`, *Save*.
4. Nach ein bis zwei Minuten steht dort die Adresse, meist `https://DEIN-NAME.github.io/rundum/`.

Mit Git geht es so:

```
git init -b main
git add .
git commit -m "Rundum"
git remote add origin https://github.com/DEIN-NAME/rundum.git
git push -u origin main
```

## Auf Handy und iPad wie eine App

- iPhone und iPad: in Safari öffnen, *Teilen*, *Zum Home-Bildschirm*
- Android: in Chrome öffnen, Menü, *App installieren* oder *Zum Startbildschirm hinzufügen*

## Lernstand

Der Lernstand liegt nur im Browser des jeweiligen Geräts. Unter dem kleinen i kannst du ihn als Datei sichern und auf einem anderen Gerät laden. Beide Stände werden dabei zusammengeführt, pro Eintrag gilt der neuere. Lade die Datei nicht in dieses Repository hoch.

## Auf dem eigenen Rechner ausprobieren

Ein Doppelklick auf `index.html` reicht nicht, weil der Browser die Karten sonst nicht laden darf. Im Ordner starten:

```
python3 -m http.server
```

Dann `http://localhost:8000` öffnen.

## Dateien

| Datei | Inhalt |
|---|---|
| `spiel.js`, `globus.js`, `farben.js` | Geografie |
| `kunst.js`, `kunst-*.js`, `epoche-*.js` | Kunst, eine Datei je Epoche |
| `start.js`, `alt.css` | Ergänzungen für ältere Browser, Fehlermeldung beim Start |
| `*.json` | Karten, Flaggen, Regionen |
| `speicher.js`, `github.js` | Lernstand, Sichern und Laden |
| `offline.js` | Offline-Betrieb. Neue Dateien dort in die Liste eintragen |

Quellen und Lizenzen stehen in `LIZENZEN.md`.
