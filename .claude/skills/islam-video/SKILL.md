---
name: islam-video
description: Erstellt ein deutsches TikTok-Video mit wahrer Geschichte oder Botschaft aus Koran und authentischer Sunna (Look „Nacht & Gold“). Nutzen, sobald der Nutzer ein Video über Islam, Koran, einen Propheten, Dua, Gebet, Ramadan oder eine Sure möchte.
---

# Islam-Video

**Oberste Regel des Nutzers: Nichts Ausgedachtes über die Religion.** Lieber kürzer als unbelegt.
Vorlage für alles: `projekte/yunus/` (Video `yunus.mp4`). Technik, Titelbild und Untertitel wie in `CLAUDE.md`.

## Was erlaubt ist
- **Quelle zuerst:** Koranverse mit `python3 projekte/werkzeug/koran.py 21:87-88` nachschlagen, erst danach schreiben.
  Nie aus dem Gedächtnis zitieren. Jeder Satz der Geschichte bekommt in `text/zeilen.txt` seinen Vers als Kommentar.
- **Hadith** nur, wenn Sammlung, Nummer und Einstufung (sahih oder hasan) an einer echten Quelle nachgelesen wurden.
  Geht das nicht, Hadith weglassen. Israʾiliyyat, Legenden und „man erzählt sich“ nie als Tatsache.
- Nichts ausschmücken: keine erfundenen Dialoge, Gefühle, Namen, Zahlen oder Wetter.
- Wörtliche Zitate unverändert und mit Übersetzer im Bild („Koran 21:87 · Übersetzung: Rowwad“).
  Eigene Zusammenfassungen klingen nie wie ein Zitat. Übertragung auf den Zuschauer klar vom Bericht trennen.
- Streitfragen, Rechtsurteile (Fatwa) und Politik meiden, an Gelehrte verweisen.

## Was nie gezeigt oder gemacht wird
- Nie Allah, Propheten, Engel oder Gefährten zeigen, auch nicht als Umriss oder von hinten.
  Stattdessen: Name als Schrift, Licht, Ort, Tiere, Meer, Himmel. Andere Menschen nur als Umriss ohne Gesicht.
- Arabisch nie tippen, sondern aus der geprüften Datenbank ausschneiden (`koran.js`), Schrift Amiri Quran, `direction: rtl`.
- Keine Computerstimme für arabischen Koran. Arabisch steht nur im Bild, gesprochen wird die deutsche Übersetzung.
- Keine Musik und keine Instrumente, nur Naturgeräusche.
- Bei Propheten „Friede sei mit ihm“, bei Muhammad ﷺ „Allahs Segen und Friede auf ihm“.
- Keine fremden Videos nachbauen.

## Ablauf
1. Thema und Verse wählen, Skript nach `CLAUDE.md` (Einstieg, Zuspitzung, Wendung, Hoffnung, Frage). 30–60 s sind hier in Ordnung.
2. Agent `quellen-pruefer` prüft jede Zeile. Ohne sein „belegt“ geht es nicht weiter.
3. Stimme: **immer dieselbe feste Erzählstimme** (`werkzeug/stimme/erzaehler.json`), vom Nutzer gewünscht. Nicht wechseln, nichts klonen.
   `sprecher.py zeilen.txt ordner` (Tempo 0.88 ist eingestellt), dann `wortzeiten.py ordner pausen.json stimme.wav zeiten.js`.
   Beide mit einem Python, das onnxruntime, numpy und faster-whisper hat. Werte unter 1.00 in der Ausgabe nachhören lassen oder
   den Satz umformulieren. Namen für die Aussprache in `LAUT` eintragen; der Untertitel bleibt richtig geschrieben.
4. Szenen in `scene.js`, an Zeilenzeiten `A(n)` festgemacht. Fisch, Meer, Schiff, Strand, Menge, betende Person aus `yunus` wiederverwenden.
   Look: tiefes Nachtblau, Gold `#f5c451`, Quelle als kleines Schild bei y ≈ 275.
5. Ton: `ton.py` mit `werkzeug/mischen.py` (Naturgeräusche unter der Stimme, −14 LUFS).
6. Testbilder mit `werkzeug/testbilder.js`, dann HyperFrames `check` und `render`.
7. Agent `video-pruefer` prüft das MP4. Fehler beheben, liefern, nicht posten.

Zum Liefern: MP4, Beschreibungstext mit Quellenangabe, Liste „Satz → Vers“, Hinweis auf TikTok-Schalter „KI-generiert“.

Das Profilbild des Kanals liegt in `projekte/profilbild-islam/` (Farben und Mondsichel bei Titelbildern passend halten).

## Werkzeuge, die in einer neuen Umgebung fehlen können
`apt-get install fonts-hosny-amiri python3-othman`. Stimme und Übersetzungen laden sich selbst von huggingface.co.
Geräuschpakete (CC0) stehen in `mischen.py`.
