# Eifersucht (22,5 s, TIEFSEELE)

Metapher: Aus Angst vor „Dieben“ sperrt er sein Licht ins Glas, und genau dadurch geht es fast aus.

- `figuren.js` – wiederverwendbar: Strichmännchen mit Gelenken, Licht, Glas, Deckel, Schilder
- `szene.js` – Szenen und Untertitel, alles hängt an den Satz- und Wort-Zeiten in `daten.js`
- `ton/sprecher.py` (Piper, Stimme `de_DE-thorsten-high` von huggingface.co/rhasspy/piper-voices, danach
  mit ffmpeg `rubberband=pitch=0.86` tiefer gemacht) → `ton/woerter.py` → `ton/mix.py` (Musik und Geräusche selbst erzeugt)
- Rendern: `hyperframes render -o eifersucht.mp4 --quality high`

## Beschreibungstext

Wen hältst du gerade zu fest? 👇 Eifersucht will festhalten, was sie liebt. Und nimmt ihm genau so das Licht. Schick das jemandem, bei dem du du selbst sein darfst. 🖤 #eifersucht #beziehung #liebe #psychologie #loslassen
