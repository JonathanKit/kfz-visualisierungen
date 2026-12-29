# Kfz-Visualisierungen (Berufsschule)

**Live-Seite:** https://jonathankit.github.io/kfz-visualisierungen/

Interaktive Schnittbilder und Simulationen für den Kfz-Mechatronik-Unterricht - optimiert für Beamer, Tablet und Smartphone.

## Module

| Nr. | Modul | Thema |
| --- | --- | --- |
| 01 | [01-lkw-betriebsbremsventil.html](visualisierungen/01-lkw-betriebsbremsventil.html) | LKW Zweikreis-Betriebsbremsventil (DIN ISO 6786) |
| 02 | [02-abs-hydraulikblock.html](visualisierungen/02-abs-hydraulikblock.html) | ABS-Hydraulikmodulator (3 Regelphasen & Schlupf) |
| 03 | [03-viertakt-ottomotor.html](visualisierungen/03-viertakt-ottomotor.html) | 4-Takt-Ottomotor & 720°-Steuerzeitendiagramm |
| 04 | [04-kuehlkreislauf-thermostat.html](visualisierungen/04-kuehlkreislauf-thermostat.html) | Wachsdehnstoff-Thermostat & Kühlkreislauf |
| 05 | [05-planetengetriebe.html](visualisierungen/05-planetengetriebe.html) | Einfaches Planetengetriebe (Automatik & Hybrid) |
| 06 | [06-relaisventil.html](visualisierungen/06-relaisventil.html) | Relaisventil (Druckluftbremse, DIN ISO 6786) |
| 07 | [07-proportionalventil.html](visualisierungen/07-proportionalventil.html) | Proportionalventil (PWM, Stromregelung & Dither) |
| 08 | [08-vierkreisschutzventil.html](visualisierungen/08-vierkreisschutzventil.html) | Vierkreisschutzventil (Priorität & Kreisbruch) |
| 09 | [09-proportionalrelaisventil-ebs.html](visualisierungen/09-proportionalrelaisventil-ebs.html) | Proportionalrelaisventil (EBS-Druckluftbremse) |

## Hinweise für Lehrkräfte & Offline-Nutzung

- **Sofort im Unterricht starten:** Oben rechts `Abfrage-Modus` schaltet alle SVG-Beschriftungen aus. `Vollbild` hält Bühne und Steuerung gemeinsam bedienbar.
- **Direkt zeigen & prüfen:** Der große Start-/Play-Button führt typische Vorgänge animiert vor; per Fokus-Zoom, Mausrad (`Strg` + Rad) oder 2-Finger-Pinch lassen sich Details (Ventilsitze, Zahneingriff) vergrößern.
- **Fehler & Selbstcheck:** Jedes Modul bietet realistische Störungen (z. B. Kreisausfall, hängendes AV, Zahnriemenversatz, klemmendes Thermostat, Getriebeblockade) sowie eingeklappte Aufklappfelder inkl. 3-Fragen-Selbstcheck.
- **Offline nutzen:** Repository als ZIP herunterladen, entpacken und `index.html` öffnen. Die Ordner `shared/` und `visualisierungen/` gehören zusammen - es wird kein Internet, kein CDN und kein Build-Step benötigt.

## Struktur & Prüfung

```text
index.html                  Portal (ohne Lehrer-/Meta-Texte)
shared/                     Gemeinsames CSS und JS (KfzViz.*)
visualisierungen/           5 interaktive Module
docs/VISION.md              Vision, Architektur & Quellen
scripts/verify.mjs          Qualitäts-, Link- und Offline-Prüfung
.github/workflows/pages.yml Prüft und veröffentlicht auf GitHub Pages
```

```bash
node scripts/verify.mjs
```

Vision, Architektur-Details und konzeptionelle Quellen stehen in [docs/VISION.md](docs/VISION.md).

## Lizenz

MIT-Lizenz (siehe [LICENSE](LICENSE)). Eigenständige Erstellung ohne Fremdassets; technische Bezeichnungen orientieren sich an DIN ISO 6786, DIN ISO 1219 und DIN 867.
