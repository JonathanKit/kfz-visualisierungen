# Vision & Architektur

## Ziel
Interaktive, sofort verständliche Kfz-Schnittbilder für Beamer, Tablet und Smartphone im Berufsschulunterricht - kostenlos, ohne Login und 100 % offline nutzbar.

## Leitlinien für Seiten & Module
- **Unterricht vor Text**: Keine Marketing-Texte oder Lehrer-Hinweise auf den Live-Seiten. Die Animation steht im Vordergrund; vertiefendes Wissen liegt eingeklappt in `<details>`.
- **Prominenter Start**: Jedes Modul hat oben im Steuerpanel einen klar hervorgehobenen `.btn-play` Start-/Pause-Button.
- **Hoher Beamer-Kontrast**: Light Mode als Standard, eindeutige Druck-/Temperaturfarben in `shared/base.css` (Hochdruck `#c81e1e`, Arbeitsdruck `#d97706`, Niederdruck `#0284c7`, Drucklos `#e2e8f0`/`#64748b`, 12 V `#eab308`) und WCAG-Kontrast `>= 4,5:1` für Textwerte.
- **Interaktion & Abfrage**: Zoom/Pan/2-Finger-Pinch, Fokus-Views, Vollbild inkl. Steuerung, klickbare `data-part`-Hotspots, Abfrage-Modus (Blendet Labels aus), Fehlersimulation, 3-Fragen-Selbstcheck.
- **Echte Kinematik & Normen**: Mathematisch berechnete Bewegungen (Pleuelgleichung, Willis-Gleichung, Speicher-Druckbilanz) statt vorberechneter Loops; Bezeichnungen nach DIN ISO 6786, DIN ISO 1219 und DIN 867.
- **Barrierefreiheit & Sprache**: `role="group"` auf interaktiven SVGs, `aria-live` nur bei echten Zustandswechseln, echte UTF-8-Umlaute (`ä, ö, ü, ß`), nur normale Bindestriche `-`.

## Gemeinsame Architektur (`shared/`)
Kein Build-Step, keine externen Abhängigkeiten - klassische `<script defer>`-Dateien unter `window.KfzViz` funktionieren sowohl auf GitHub Pages als auch lokal per `file://`:

| Datei | Aufgabe |
| --- | --- |
| `shared/base.css` | Design-Tokens (Light/Dark), Layout, `.btn-play`, Vollbild, Abfrage-Modus, `<details>`, Quiz |
| `shared/theme.js` | `KfzViz.initTheme`, `KfzViz.initQuizMode` (`localStorage` in `try/catch`) |
| `shared/viewport.js` | `KfzViz.createViewport` (Pan, Mausrad, 2-Finger-Pinch, `getScreenCTM`, Fokus, Vollbild) |
| `shared/hotspots.js` | `KfzViz.initHotspots` (Klick/Tastatur auf `data-part`, Live-Info) |
| `shared/quiz.js` | `KfzViz.initQuiz` (Multiple-Choice, `aria-disabled`, Score, Reset) |

## Quellen & Konzeptideen
Alle Grafiken, Texte und Simulationen sind eigenständig erstellt (MIT-Lizenz, keine eingebetteten Fremdassets). Konzeptionelle Vorbilder:
- `nicobailon/visual-explainer` (klare Light/Dark-Tokens, Zoom/Pan-Container, wenig Text)
- Bartosz Ciechanowski (`ciechanow.ski/internal-combustion-engine/`) (echte Kinematik, direktes Scrubbing)
- `picuino/neumatic`, `alex-hahn/fluidlab` (browserbasierte Pneumatik/Hydraulik ohne Installation)
- `byterpp/cztery-suwy` (winkelabhängiger Ventilhub)
- Mike Bostock `Epicyclic Gearing (SVG)` & `sw1227/gear-svg` (prozedurale Zahnräder, Bezugssysteme)
- Fachgrundlagen: DIN ISO 6786, DIN ISO 1219, DIN 867 sowie gängige Berufsschul-Fachkunde (Kfz-Mechatronik)
