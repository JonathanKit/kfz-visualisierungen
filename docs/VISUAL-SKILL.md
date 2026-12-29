# VISUAL-SKILL: Interaktive Kfz-Visualisierungen (Berufsschule)

Verbindlicher Design-, Didaktik- und Technik-Leitfaden fuer alle Single-File-HTML-Visualisierungen in diesem Repository. Abgeleitet aus aktuellen Visual-Explainer-Best-Practices (`nicobailon/visual-explainer`, Explorable Explanations nach Bartosz Ciechanowski, Progressive Disclosure).

## 1. Grundprinzipien
- **100 % offline-autark**: Jede HTML-Datei unter `visualisierungen/` ist eine eigenstaendige Single-File-Anwendung. Kein CDN, keine externen Fonts, keine externen Scripts oder Bilder (`http://`/`https://` in ladenden Attributen verboten). Jede Datei funktioniert direkt per Doppelklick (`file://`), USB-Stick, Moodle oder iPad.
- **Werkstatt-Handbuch statt AI-Slop**: Keine lila/neonfarbenen Gradients, keine dekorativen Emojis in technischen Bedienelementen, klare technische Kontraste, lesbare Systemschriften (`system-ui`, `-apple-system`, `Segoe UI`, `Roboto`, `sans-serif` und `ui-monospace`, `SFMono-Regular`, `Menlo`, `Consolas`, `monospace` fuer Messwerte).
- **Schnittbild-Klarheit**: Die Grafik traegt die Hauptinformation, Texte bleiben knapp und praezise. Detailwissen steckt in eingeklappten `<details>`-Bereichen (Progressive Disclosure).
- **Typografie-Regel**: Ausschliesslich normale Bindestriche `-` verwenden (keine Em-Dashes oder En-Dashes).
- **Sprache**: Klare, praezise Berufsschul-Fachsprache auf Deutsch (Europa-Lehrmittel / DIN-ISO-Niveau). In sichtbaren UI-Texten koennen echte UTF-8-Umlaute (`ae/oe/ue` -> `ä/ö/ü`, `ß`) einheitlich verwendet werden.

## 2. Farb- und Theme-System (CSS-Variablen)
- **Light Mode ist Standard** (optimal fuer Beamer und Smartboard im hellen Klassenraum).
- **Dark Mode per Toggle** ueber `data-theme="dark"` auf `<html>` (Persistenz ueber `localStorage` immer in `try/catch` kapseln, damit `file://` ohne Fehler funktioniert).

Verbindliche CSS-Variablen in `:root` und `[data-theme="dark"]`:
```css
:root {
  --bg: #f5f7fa;
  --surface: #ffffff;
  --surface-alt: #eef2f6;
  --grid: #e3e9f0;
  --text: #141c24;
  --text-muted: #4b5c6e;
  --border: #d5dde6;
  --accent: #0f4c81;
  --accent-soft: #e0ecf7;

  /* Einheitliche DIN-nahe Fachfarben */
  --fluid-high: #d94826;   /* Hochdruck / Vorratsdruck / Heiss / Verbrennung */
  --fluid-work: #d97706;   /* Arbeitsdruck / Steuerdruck / Warm */
  --fluid-work-text: #b45309; /* Textvariante mit >= 4,5:1 Kontrast auf Weiss */
  --signal-on: #eab308;    /* Elektrisch bestromt (Spule/Steuersignal 12V) */
  --fluid-low: #0284c7;    /* Niederdruck / Kalt / Frischgas / Ruecklauf */
  --fluid-vent: #64748b;   /* Entlueftung / Drucklos / Abgas */
  --status-ok: #15803d;    /* OK / Optimalbereich / Sicher */
  --status-err: #b91c1c;   /* Stoerung / Warnung / Defekt */

  /* Werkstofffarben */
  --metal-body: #94a3b8;
  --metal-hatch: #64748b;
  --metal-moving: #cbd5e1;
  --metal-stroke: #334155;
  --cavity: #f8fafc;
}

[data-theme="dark"] {
  --bg: #0f1720;
  --surface: #172230;
  --surface-alt: #1f2e40;
  --grid: #223244;
  --text: #eef3f8;
  --text-muted: #9db0c4;
  --border: #2a394a;
  --accent: #60a5fa;
  --accent-soft: #1b314a;

  --metal-body: #475569;
  --metal-hatch: #94a3b8;
  --metal-moving: #cbd5e1;
  --metal-stroke: #e2e8f0;
  --cavity: #0b121a;
}
```

## 3. Pflicht-Layout und UI-Komponenten

### Kopfzeile (`.topbar`)
- Zurueck-Link `../index.html` ("Alle Visualisierungen").
- Modultitel (`<h1>`) und Lernfeld-Badge (z. B. `Nfz / LF 10 / DIN ISO 6786`).
- 3 kompakte Aktions-Buttons:
  1. **Abfrage-Modus**: `Beschriftung ausblenden` / `Beschriftung einblenden` - schaltet eine Klasse am `<html>` oder `<svg>` um, die alle `.svg-label` Texte sanft ausblendet (ideal zum Abfragen am Beamer!).
  2. **Hell / Dunkel**: Theme-Toggle (`data-theme`).
  3. **Zuruecksetzen**: Setzt Regler, Animation, Fehlersimulation und Zoom/Pan komplett zurueck.

### Hauptbereich (2 Spalten ab `1024px`, sonst gestapelt)
- **Links (~65 %): Interaktive Schnittbild-Buehne (`.stage-card`)**
  - Toolbar direkt ueber dem SVG:
    - Zoom-Steuerung: `+`, `-`, `100%`, `Vollbild` (Fullscreen API mit sauberem Fallback).
    - 2 bis 4 **Fokus-Zoom-Buttons** (z. B. `Gesamtansicht`, `Fokus: Doppelsitzventil`, ...), die weich auf den jeweiligen SVG-Ausschnitt zoomen.
  - Interaktives Pan & Zoom per Pointer-Drag (Maus & Touch inkl. **Pinch-Zoom** mit 2 Fingern, Pointer per `pointerId` verfolgen) sowie Mausrad/Strg+Scroll, geklemmt auf `scale` `0.75` bis `3.5` (Zoom-Punkt ueber `getScreenCTM().inverse()`). Klicks auf Bauteile muessen nach kurzem Tap weiterhin zuverlaessig funktionieren (Drag-Schwelle z. B. `> 5px`).
  - **Vollbild-Tauglichkeit**: Im Vollbildmodus muessen sowohl die SVG-Buehne (sauber skaliert, nicht abgeschnitten) als auch die wichtigsten Bedienelemente (Regler/Phasen/Fehler) erreichbar bleiben.
  - **Klickbare Bauteil-Hotspots**: Gruppen/Elemente mit `data-part="id"`, `tabindex="0"`, `role="button"`, `aria-label="..."`, Hover- und Fokus-Highlight. Klick/Enter zeigt in einer kompakten Info-Leiste direkt unter dem SVG Name, DIN-Bezeichnung, Funktion und aktuellen Live-Zustand.
  - **Legende** direkt unter der Info-Leiste: knappe Farbcodes fuer Druecke/Medien/Signale.
- **Rechts (~35 %): Steuerungs- & Telemetrie-Panel (`.control-card`)**
  - **Zustands-Banner**: Ein praegnanter Satz in Alltagssprache + Fachbegriff, was gerade passiert.
  - **Primaere Bedienelemente**: Grosser Hauptregler (`<input type="range">`), Direkt-Buttons fuer wichtige Phasen/Schaltzustaende, ggf. Play/Pause (beachtet `prefers-reduced-motion`).
  - **Fehlersimulation ("Werkstatt-Stoerung simulieren")**: Normalbetrieb + 2 bis 3 pruefungsrelevante Fehler. Aktiver Fehler zeigt einen klaren Warnhinweis und veraendert sofort die Physik/Darstellung im Schnittbild.
  - **Live-Telemetrie-Kacheln**: 4 bis 6 kompakte Monospace-Werte (Einheiten immer sichtbar, z. B. `bar`, `°C`, `°KW`, `U/min`, `OFFEN`/`ZU`).

### Unterer Bereich: Aufklappfelder (`<details class="detail-panel">`)
Mindestens **5 standardmaessig eingeklappte `<details>`-Panels**:
1. Aufbau & Bauteile (DIN-Bezeichnungen)
2. Funktionsphasen Schritt fuer Schritt
3. Pruefwerte, Formeln & Tabellenbuch-Wissen
4. Typische Stoerungen & Werkstatt-Diagnose
5. Selbstcheck: 3 Pruefungsfragen (interaktive Multiple-Choice-Karten mit direktem Feedback und fachlicher Begruendung!)

## 4. SVG-Qualitaetsregeln (Anti-Overlap & Praezision)
- Grosszuegige, feste `viewBox` (Standard: `0 0 980 640`).
- Schnittflaechen immer mit 45-Grad-Stahlschraffur (`<pattern id="hatch" ...>`).
- **Keine ueberlappenden Texte**: Statische Callout-Labels (`class="svg-label"`) mit `font-size >= 12px` in geordneten Spalten seitlich/ausserhalb beweglicher Teile platzieren und mit sauberen Fuehrungslinien (`<line>`) + Ankerpunkt (`<circle>`) verbinden.
- Bei jedem dynamischen Text genuegend Platz vorsehen; `text-anchor` passend setzen (`start` linksbuendig rechts vom Bauteil, `end` rechtsbuendig links vom Bauteil, `middle` zentriert).
- **Stroemungsanimation**: Nur animieren (`stroke-dasharray` + CSS/JS-Offset), wenn wirklich Medium fliesst. In Abschlussstellung, bei Druckhalten oder bei geschlossenem Ventil steht die Stroemung still!
- **Exakte Kinematik**: Bewegungen mathematisch berechnen (z. B. exakte Pleuelgleichung, echte Willis-Gleichung, gekoppelte Ventilhuebe). `requestAnimationFrame` nur starten, wenn eine Animation aktiv laeuft, und sauber stoppen.

## 5. Barrierefreiheit & Robustheit
- `<svg role="group" aria-label="...">` fuer interaktive SVGs mit fokussierbaren Kind-Hotspots (`role="img"` verdeckt Kindelemente fuer Screenreader und ist nur fuer reine Vorschaubilder ohne Bedienelemente gedacht!).
- Sichtbare Fokus-Ringe (`:focus-visible`) fuer Tastaturbedienung; Mindestkontrast `4,5:1` fuer Text und kleine Messwerte.
- Keine globalen Konflikte, kein `eval`, kein `innerHTML` mit Nutzereingaben, saubere `aria-live="polite"` Updates fuer das Zustands-Banner und die Bauteil-Info.
- Responsive bis 360px Breite; alle Controls touch-tauglich (`min-height: 36px`).
- Vor Abschluss immer `node /home/agent/code/kfz-visualisierungen/scripts/verify.mjs` ausfuehren!
