# Video-Projekt: TIEFSEELE und RUDELMIND

Kurze, animierte Geschichten für TikTok (Hochformat, Deutsch). Jedes Video erzählt ein starkes Bild
und überträgt es auf Beziehungen, Freundschaft oder Selbstwert. Mit dem Nutzer auf Deutsch und in
einfachen Worten sprechen.

## Arbeitsweise

Ein Satz wie „Mach ein Video über Eifersucht“ reicht als Auftrag. Fehlende Details selbst passend
zu diesem Dokument entscheiden, die passenden Skills selbst wählen.

1. **Idee:** drei Metaphern überlegen, die stärkste nehmen. Sie muss ohne Ton in einem Bild verständlich sein.
2. **Skript:** nach dem Aufbau unten schreiben, laut lesen, alles Überflüssige streichen.
3. **Bauen:** Animation als Code (Skill `hyperframes`), Untertitel mit Wort-Zeiten aus Whisper.
4. **Prüfen:** Checkliste unten abarbeiten, Einzelbilder wirklich ansehen, Fehler beheben.
5. **Liefern:** fertiges MP4 schicken, dazu Beschreibungstext mit Hashtags.

**Nie ohne ausdrückliches Okay des Nutzers für genau dieses Video posten.** Keine fremden Videos
übernehmen oder nachbauen; Ideen und Muster sind in Ordnung.

## Zwei Kanäle, zwei Looks

Sagt der Nutzer nichts dazu, ist **TIEFSEELE** gemeint (aktueller Hauptkanal).

| | TIEFSEELE | RUDELMIND |
|---|---|---|
| Figuren | Strichmännchen, runder Kopf, Punktaugen, schwarze Kontur | Tiere, danach Menschen als Silhouette |
| Erzählung | Alltag als Metapher (Schirm, Notausgang, Sack) | wahres Tierverhalten, dann „und bei dir?“ |
| Hintergrund | fast schwarz bis dunkelblau (um `#0f1015`), ein Lichtkegel oder Glühen | farbige Illustration (Abendrot, Nacht, Tiefsee) |
| Akzentfarbe | Orange `#ff993c` | Gelb `#fdd746`, Unterwasser Türkis |
| Vorlagen | `schirm.mp4`, `notausgang.mp4`, `Der_Sack.mp4`, `Das_Feuer.mp4` | `kuckuck.mp4`, `anglerfisch.mp4`, `hund.mp4` |

Farbcode bei TIEFSEELE, immer gleich: **Weiß** = Hauptfigur (du), **Grau** = Menschen, die nehmen
oder gehen, **Orange** = Menschen, die bleiben, Licht, Hoffnung. Die Mimik läuft fast nur über die Augenbrauen.
Wichtige Dinge dürfen kurze Schilder haben („NOTAUSGANG“, „OHNE UNS BIST DU NICHTS!“).

## Islam-Videos (Look „Nacht & Gold“)

Dauerauftrag des Nutzers. Bei Themen wie Koran, Propheten, Dua, Gebet oder Ramadan den Projekt-Skill `islam-video` nutzen
(`.claude/skills/islam-video/SKILL.md`). Vorlage: `yunus.mp4`.

- **Nichts Ausgedachtes:** jeder Satz der Geschichte ist vor dem Bauen mit Koranvers oder authentischem Hadith belegt.
- Propheten, Engel und Gefährten werden nie gezeigt. Keine Musik, nur Naturgeräusche.
- Der Nutzer erlaubt dafür dauerhaft, passende Skills und die Crew (`quellen-pruefer`, `video-pruefer`) einzusetzen.
- Länge frei, meist 30–90 s. Erzählen statt aufzählen, am Stück gesprochen.
- Sprecher ist immer die feste Erzählstimme aus `projekte/werkzeug/erzaehler.py` („Stimme 2“, vom Nutzer ausgesucht). Auch für andere Videos mit Sprecher nutzbar.

## Aufbau der Geschichte

1. **Einstieg (0–3 s):** der stärkste Satz zuerst, mitten in der Handlung. Kein Vorlauf, keine Begrüßung.
   Gut: „Dieses Küken ist einen Tag alt und schon ein Mörder.“ / „Er hat sich in sie verbissen und kam nie wieder los.“
2. **Zuspitzung:** alle 2–4 s passiert sichtbar etwas Neues. Dreierschritte („Den Tisch, dann die Tür, dann das Dach“).
3. **Wendung:** ein Satz, der alles umdreht („Kein Freund. Ein Notausgang.“).
4. **Übertragung oder Hoffnung:** was das für den Zuschauer heißt.
5. **Schluss:** eine kurze, persönliche Frage („Wer steht gerade neben dir?“), dann sofort Ende.

Sprache: Präsens, du-Form oder „er“, Sätze mit meist 3–10 Wörtern, einfache Wörter, keine Fachbegriffe,
kein Zeigefinger. Tierfakten müssen stimmen und werden vorher geprüft.

## Technik

- 1080×1920, 30 fps, H.264, AAC 48 kHz Stereo
- Länge: **20–30 s** als Standard, bis 50 s nur, wenn die Geschichte es trägt
- Lautheit etwa **−14 LUFS**, Spitzen höchstens −2 dB; Musik leise unter der Stimme
- **Das allererste Bild ist das Titelbild:** Großbuchstaben, zwei Zeilen, erste Zeile weiß, zweite in
  Akzentfarbe („BIST DU NUR IHR / **NOTAUSGANG?**“). Es steht nur 1 Bild lang, dann startet die Handlung.
- Untertitel: 1–3 Wörter gleichzeitig, synchron zum Wort, fette runde Grotesk (ähnlich Figtree Black),
  weiß mit dicker schwarzer Kontur, Schlüsselwort in Akzentfarbe, mittig bei y ≈ 1310–1480
- Unter y ≈ 1500 und am rechten Rand nichts Wichtiges: dort liegt die TikTok-Oberfläche
- Hinter den Untertiteln läuft das Bild nach unten ins Schwarze aus

## Was bisher gehalten hat (Stand Ende Dezember 2026)

Kleine Datenbasis, daher Hinweise und keine Gesetze. Nach neuen Videos aktualisieren.

- **Die ersten 3 Sekunden entscheiden.** Die Tiergeschichten hielten dort am besten (gut die Hälfte blieb),
  Strichmännchen eher ein Drittel bis zwei Fünftel. Deshalb früher Bewegung, Gefahr oder ein Rätsel zeigen.
- **Konkrete Handlung schlägt allgemeine Aussage.** `Das_Feuer.mp4` (verbranntes Haus) wurde von den kurzen Videos
  am häufigsten zu Ende geschaut: klare Szene, Verlust, dann einer, der zurückkommt.
- **Deutsch mit Sprecher ist Standard.** `seil.mp4` (Englisch, ohne Sprecher) hielt schlechter, erreichte aber auch
  ein anderes Publikum. Ein einzelnes Video beweist nichts.
- **Nicht nach Aufrufen urteilen.** Viele Aufrufe können von Zuschauern kommen, die kein Deutsch verstehen.
  Maßstab sind die Haltequote bei 3 s, die durchschnittliche Sehdauer und der Anteil, der bis zum Ende schaut,
  immer zusammen mit den Ländern der Zuschauer.
- Dieses Repository ist öffentlich: genaue Kontozahlen gehören nicht in diese Datei.

## Checkliste vor dem Liefern

- [ ] Erstes Bild ist ein lesbares Titelbild, der erste Satz beginnt sofort
- [ ] Ohne Ton verständlich, spätestens alle 4 s ein neues Bild oder eine neue Handlung
- [ ] Untertitel: Rechtschreibung (Whisper macht Fehler), Umlaute, Timing, nichts abgeschnitten oder überlagert
- [ ] Figuren sauber: keine verdrehten Glieder, keine schwebenden Füße, Schilder überlappen sich nicht
- [ ] Auflösung, Länge und Lautheit gemessen; letztes Bild ist die Schlussfrage

## Beschreibungstext für TikTok

Frage + 👇, ein bis zwei kurze Sätze zur Botschaft, „Schick das jemandem, der …“, 🖤, dann 4–5 Hashtags,
zum Beispiel `#freundschaft #falschefreunde #psychologie #selbstwert #mindset`.

## Ablage

Fertige Videos liegen als `kurzer-name.mp4` im Hauptordner. Von den ersten acht liegt kein Quellcode im Repository.
Bei neuen Videos den Code (ohne `node_modules` und Zwischendateien) unter `projekte/kurzer-name/` mitspeichern,
damit Figuren und Szenen wiederverwendbar sind.
