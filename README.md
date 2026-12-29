# Kfz-Visualisierungen (Berufsschule Kfz-Mechatronik)

- **Live-Vorschau (GitHub Pages):** https://jonathankit.github.io/kfz-visualisierungen/
- **Automatisches Deployment:** Bei jedem Push auf `main` prueft `.github/workflows/pages.yml` zuerst alle Dateien mit `node scripts/verify.mjs` und veroeffentlicht danach automatisch das Portal samt aller 5 Module.

Eine Sammlung von **5 interaktiven, 100 % offline-faehigen Single-File-HTML-Visualisierungen** fuer den Kfz-Berufsschulunterricht. Jedes Modul laeuft ohne Installation, ohne Internetverbindung und ohne externe Abhaengigkeiten direkt per Doppelklick im Browser (PC, Beamer/Smartboard, Tablet, iPad, Moodle, USB-Stick).

## Enthaltene Module

| Nr. | Modul | Schwerpunkt / Lernfeld | Kernfunktionen |
| --- | --- | --- | --- |
| 01 | [01-lkw-betriebsbremsventil.html](visualisierungen/01-lkw-betriebsbremsventil.html) | Nfz / LF 10 / DIN ISO 6786 | Schnittbild mit Gummifeder, Wiegekolben, Doppelsitzventilen, Abschlussstellung (Zeitlupe), Ausfall Kreis 1 (Notbetaetigung) |
| 02 | [02-abs-hydraulikblock.html](visualisierungen/02-abs-hydraulikblock.html) | Pkw & Nfz / LF 7 & LF 10 | EV (stromlos offen), AV (stromlos geschlossen), Speicher, Rueckfoerderpumpe, Live-Schlupfdiagramm, Fail-Safe |
| 03 | [03-viertakt-ottomotor.html](visualisierungen/03-viertakt-ottomotor.html) | Motormechanik / LF 5 & LF 8 | Exakte Pleuelkinematik, 2:1-Nockenwellen, 720-Grad-Spirale, Ventilueberschneidung, Zahnriemen-Versatz |
| 04 | [04-kuehlkreislauf-thermostat.html](visualisierungen/04-kuehlkreislauf-thermostat.html) | Thermomanagement / LF 5 & LF 6 | Wachsdehnstoff-Schnittbild, kleiner/grosser Kreislauf, Kurzschlussventil, Kuehlerluefter, Klemm-Stoerungen |
| 05 | [05-planetengetriebe.html](visualisierungen/05-planetengetriebe.html) | Kraftuebertragung / LF 9 | Mathematisch generierte Zahnraeder (24/18/60), Willis-Gleichung, 6 Schaltzustaende, Drehzahlleiter, Blockade-Fehler |

## Didaktisches Konzept (in jedem Modul)

- **Light Mode als Standard** (hoher Kontrast fuer helle Klassenraeume und Beamer) + **Dark Mode Toggle**.
- **Zoom & Pan + Fokus-Hotspots**: Per Mausrad, Touch-Drag oder Buttons tief in Ventilsitze, Zaehne und Diagramme hineinzoomen.
- **Klickbare Bauteil-Hotspots**: Direkt im Schnittbild auf ein Bauteil klicken/tippen, um DIN-Bezeichnung, Funktion und Live-Zustand zu sehen.
- **Abfrage-Modus fuer Lehrkraefte**: Ein Klick auf `Beschriftung ausblenden` versteckt alle Callout-Texte im SVG.
- **Werkstatt-Fehlersimulation**: Typische Pruefungsfehler zuschalten und sofort die physikalische Auswirkung beobachten.
- **Aufklappfelder (Progressive Disclosure)**: Mindestens 5 standardmaessig eingeklappte `<details>`-Bereiche fuer Aufbau, Phasen, Pruefwerte/Formeln, Diagnose und einen interaktiven **Selbstcheck (3 Pruefungsfragen)**.

## Einsatz im Unterricht

1. **Komplettes Portal**: `index.html` oeffnen (mit Themenfilter fuer Bremsanlage, Motor, Kraftuebertragung).
2. **Einzelweitergabe**: Beliebige Datei aus `visualisierungen/` einzeln kopieren und an Schueler verteilen - alle Zurueck-Links und Funktionen bleiben erhalten, die Grafik arbeitet vollstaendig autark.

## Projektstruktur

- `index.html` - Uebersichtsportal
- `visualisierungen/` - 5 autarke Single-File-HTML-Visualisierungen
- `docs/VISUAL-SKILL.md` - Verbindlicher Design-, Didaktik- und SVG-Leitfaden fuer weitere Module
- `docs/REFERENZEN.md` - Gesammelte Open-Source- und OER-Vorbilder aus der Online-Recherche
- `scripts/verify.mjs` - Automatischer Qualitaets- und Offline-Pruefer (Node.js ohne Dependencies)

## Qualitaetspruefung ausfuehren

```bash
node scripts/verify.mjs
```

Prueft unter anderem: 100 % Offline-Autarkie, JS-Syntax, SVG-Bounds und Textueberlappungen, Pflicht-Komponenten, Links sowie Bindestrich-Konsistenz.

## Optional: Weiteres Review mit Claude Opus 5.6

Mit installiertem und angemeldetem `claude` CLI kann jederzeit ein zusaetzliches Fach-Review angefordert werden:

```bash
claude -p --model claude-opus-5-6 --no-session-persistence --permission-mode dontAsk --tools Read --allowedTools Read --add-dir . "Pruefe die HTML-Visualisierungen unter visualisierungen/ auf Kfz-fachliche Fehler, SVG-Ueberlappungen und Verbesserungen fuer den Berufsschulunterricht."
```
