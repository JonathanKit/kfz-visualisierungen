# Online-Referenzen und Vorlagen (Stand Dezember 2026)

Diese Uebersicht dokumentiert bestehende Open-Source-Projekte, interaktive Erklaer-Konzepte und OER-Angebote, die fuer die Konzeption dieser Bibliothek gesichtet wurden. Alle 5 Module unter `visualisierungen/` wurden bewusst eigenstaendig, 100 % offline-faehig und ohne fremde Laufzeit-Abhaengigkeiten nach deutschen Berufsschul-Standards (DIN ISO, Europa-Lehrmittel) neu aufgebaut.

## 1. Visual-Explainer- & Didaktik-Referenzen

| Quelle | Staerke / uebernommenes Prinzip | Umsetzung in diesem Repo |
| --- | --- | --- |
| `nicobailon/visual-explainer` | Single-File-HTML, kein "AI-Slop", klares Light/Dark-Token-System, Pan/Zoom-Container (`+`, `-`, Reset, Vollbild), Figure-first-Aufbau | Verbindlich festgeschrieben in `docs/VISUAL-SKILL.md`, inklusive Fokus-Zoom-Buttons und Touch-Unterstuetzung |
| Bartosz Ciechanowski (`ciechanow.ski/internal-combustion-engine/`) | Explorable Explanations: echte mathematische Kinematik statt vorberechneter Video-Schleife, direktes Scrubbing durch Phasen | Echte Pleuelgleichung im Ottomotor, echte Willis-Gleichung im Planetengetriebe, kontinuierlicher Temperatur-/Pedal-Regler |
| Progressive Disclosure (UI-Pattern) | Ruhige Hauptbuehne fuer intuitive Erfassung, tiefere Details erst bei Bedarf aufklappen | Mindestens 5 standardmaessig eingeklappte `<details>`-Panels pro Modul (inkl. Tabellenbuch-Wissen und Selbstcheck) |

## 2. Fachspezifische Open-Source-Referenzen

| Projekt / Quelle | Themenbereich | Uebernommene Idee bzw. Abgrenzung |
| --- | --- | --- |
| `picuino/neumatic` | Pneumatik / Ventile | Browserbasierte Ventildarstellung ohne Installation; hier erweitert um reales Zweikreis-Schnittbild mit Gummifeder, Abschlussstellung und DIN-ISO-6786-Anschluessen |
| `alex-hahn/fluidlab` | Pneumatik / Hydraulik | Zero-Dependency-Ansatz im Browser mit Fokus auf Druckzustaende; hier didaktisch reduziert auf die pruefungsrelevanten Kernbauteile mit Fehlersimulation |
| `byterpp/cztery-suwy` | 4-Takt-Ottomotor | Direkte Berechnung von Kolbenweg und Ventilhub aus dem Kurbelwinkel; hier als leichtgewichtiges 2D-Schnittbild plus synchrones 720-Grad-Steuerzeitendiagramm (Spirale) |
| Mike Bostock `Epicyclic Gearing (SVG)` & `sw1227/gear-svg` | Planetengetriebe | Prozedural berechnete Zahnrad-SVG-Pfade und umschaltbare Bezugssysteme (festgebremstes Glied); hier erweitert um 6 Gaenge, Bremsbacken-Symbolik, Live-Drehzahlleiter und Doppelbelegungs-Fehler |
| `thonsesujit/ABSSimulator` / `oseiskar/js-car` | ABS / Schlupf | Grundprinzip der pulsweisen Druckmodulation; hier als vollstaendiger Hydraulikmodulator (EV/AV/Speicher/RFP) mit Live-Schlupfdiagramm (10-20 % Optimalbereich) |

## 3. Vergleich zu bestehenden Berufsschul-OER-Angeboten

- **Freie Plattformen (`educational-animation.org`, GeoGebra Materials, H5P, Landesbildungsserver)**: Bieten gute Einzelanimationen, sind aber meist online-abhaengig, uneinheitlich gestaltet und selten auf exakte DIN-Anschlussbezeichnungen oder Werkstattszenarien zugeschnitten.
- **Kommerzielle Systeme (z. B. Europa-Lehrmittel SimKfz, Electude)**: Sehr umfangreich, aber lizenzpflichtig und an Plattformen gebunden.
- **Luecke, die diese Bibliothek schliesst**:
  - 100 % offline nutzbar (Einzeldatei per Doppelklick, Moodle, USB-Stick, iPad)
  - Einheitliche deutschsprachige Gestaltung mit Light-Mode-Standard fuer helle Klassenraeume/Beamer
  - Eingebauter **Abfrage-Modus** (alle SVG-Beschriftungen mit einem Klick ausblenden)
  - **Fehlersimulation** fuer typische Pruefungs- und Werkstattfehler
  - **Interaktiver Selbstcheck** (3 Pruefungsfragen mit direkter fachlicher Begruendung)
