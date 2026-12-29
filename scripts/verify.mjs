#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const VIZ_DIR = path.join(ROOT, 'visualisierungen');
const INDEX_FILE = path.join(ROOT, 'index.html');

const EXPECTED_VIZ = [
  '01-lkw-betriebsbremsventil.html',
  '02-abs-hydraulikblock.html',
  '03-viertakt-ottomotor.html',
  '04-kuehlkreislauf-thermostat.html',
  '05-planetengetriebe.html',
];

function checkCommonHtml(filePath, html, errors, warnings) {
  if (!/<!DOCTYPE\s+html>/i.test(html)) errors.push('Fehlender <!DOCTYPE html>');
  if (!/<meta[^>]+charset=["']?utf-8["']?/i.test(html)) errors.push('Fehlender UTF-8 Meta-Tag');
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push('Fehlender oder leerer <title>');

  if (html.includes('\u2014')) errors.push('Enthaelt Em-Dash (U+2014) - bitte "-" verwenden');
  if (html.includes('\u2013')) errors.push('Enthaelt En-Dash (U+2013) - bitte "-" verwenden');

  // Check external resource loading (100% offline rule)
  const attrExt = html.matchAll(/\b(?:src|href|data|action|poster)\s*=\s*["'](https?:\/\/[^"']+)["']/gi);
  for (const m of attrExt) {
    errors.push(`Externe URL in Attribut gefunden (nicht offline-autark): ${m[1]}`);
  }
  const cssExt = html.matchAll(/@import\s+[^;]*https?:\/\/[^;]+|url\(\s*["']?https?:\/\/[^)"']+/gi);
  for (const m of cssExt) {
    errors.push(`Externe URL in CSS gefunden (nicht offline-autark): ${m[0]}`);
  }

  // JS syntax check for inline scripts
  const scripts = html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi);
  let scriptCount = 0;
  for (const m of scripts) {
    const code = m[1].trim();
    if (!code) continue;
    scriptCount++;
    try {
      // eslint-disable-next-line no-new-func
      new Function(code);
    } catch (err) {
      errors.push(`JS-Syntaxfehler in <script> #${scriptCount}: ${err.message}`);
    }
  }
  if (scriptCount === 0 && filePath !== INDEX_FILE) {
    errors.push('Kein Inline-<script> gefunden');
  }

  // Check duplicate IDs
  const idMap = new Map();
  for (const m of html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)) {
    const id = m[1];
    idMap.set(id, (idMap.get(id) || 0) + 1);
  }
  for (const [id, count] of idMap.entries()) {
    if (count > 1) warnings.push(`Doppelte id="${id}" (${count}x)`);
  }
}

function checkSvgGeometry(html, errors, warnings) {
  const svgMatches = [...html.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)];
  if (svgMatches.length === 0) {
    errors.push('Kein Inline-<svg> gefunden');
    return;
  }

  const mainSvg = svgMatches.find((m) => /viewBox/i.test(m[1])) || svgMatches[0];
  const attrs = mainSvg[1];
  const body = mainSvg[2];
  const vbMatch = attrs.match(/viewBox\s*=\s*["']\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)\s*["']/i);
  if (!vbMatch) {
    errors.push('Haupt-<svg> hat keine gueltige viewBox');
    return;
  }

  const minX = Number(vbMatch[1]);
  const minY = Number(vbMatch[2]);
  const vbW = Number(vbMatch[3]);
  const vbH = Number(vbMatch[4]);
  const maxX = minX + vbW;
  const maxY = minY + vbH;

  // Collect static <text> elements (skip transforms with translate inside parents conservatively by tracking stack)
  const texts = [];
  const tokenRe = /<g\b([^>]*)>|<\/g>|<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  const gStack = [];
  let tok;
  while ((tok = tokenRe.exec(body)) !== null) {
    if (tok[0].startsWith('<g')) {
      const gAttrs = tok[1] || '';
      const hasTransform = /transform\s*=/i.test(gAttrs);
      const idMatch = gAttrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      gStack.push({ hasTransform, id: idMatch ? idMatch[1] : '' });
    } else if (tok[0].startsWith('</g')) {
      gStack.pop();
    } else {
      const tAttrs = tok[2] || '';
      const inner = (tok[3] || '').replace(/<[^>]+>/g, '').trim();
      const xM = tAttrs.match(/\bx\s*=\s*["']([-\d.]+)["']/i);
      const yM = tAttrs.match(/\by\s*=\s*["']([-\d.]+)["']/i);
      if (!xM || !yM) continue;
      if (/transform\s*=/i.test(tAttrs)) continue;
      if (gStack.some((g) => g.hasTransform && g.id !== 'viewport')) continue;
      const x = Number(xM[1]);
      const y = Number(yM[1]);
      if (Number.isNaN(x) || Number.isNaN(y)) continue;
      // Ignore hidden templates
      if (/display\s*:\s*none/i.test(tAttrs)) continue;
      texts.push({ x, y, text: inner.slice(0, 32), scope: gStack.map((g) => g.id).join('/') });
    }
  }

  for (const t of texts) {
    if (t.x < minX - 10 || t.x > maxX + 10 || t.y < minY - 10 || t.y > maxY + 10) {
      errors.push(`SVG <text> ausserhalb viewBox (${t.x}, ${t.y}): "${t.text}"`);
    }
  }

  // Pairwise overlap heuristic for static texts in same coordinate space
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      if (!a.text || !b.text) continue;
      if (Math.abs(a.x - b.x) < 25 && Math.abs(a.y - b.y) < 12) {
        warnings.push(
          `Moegliche SVG-Textueberlappung: "${a.text}" (${a.x},${a.y}) vs "${b.text}" (${b.x},${b.y})`
        );
      }
    }
  }
}

function checkVizRequirements(html, errors, warnings) {
  const detailsCount = (html.match(/<details\b/gi) || []).length;
  if (detailsCount < 5) {
    errors.push(`Mindestens 5 <details>-Aufklappfelder erforderlich (gefunden: ${detailsCount})`);
  }

  if (!html.includes('../index.html')) {
    errors.push('Fehlender Zurueck-Link auf ../index.html');
  }

  if (!/svg-label/.test(html)) {
    errors.push('Abfrage-Modus (.svg-label) nicht gefunden');
  }

  if (!/data-theme/.test(html)) {
    errors.push('Theme-Toggle (data-theme) nicht gefunden');
  }

  if (!/data-part/.test(html)) {
    warnings.push('Keine klickbaren Bauteil-Hotspots (data-part) gefunden');
  }

  if (!/zoom/i.test(html)) {
    errors.push('Zoom-Funktion nicht gefunden');
  }

  if (!/(fehler|störung|stoerung|fault)/i.test(html)) {
    errors.push('Fehlersimulation nicht gefunden');
  }

  if (!/(selbstcheck|prüfungsfrage|pruefungsfrage|quiz)/i.test(html)) {
    errors.push('Selbstcheck-Pruefungsfragen nicht gefunden');
  }

  if (!/role\s*=\s*["'](?:group|img)["']/i.test(html)) {
    warnings.push('SVG sollte role="group" (bei Hotspots) oder role="img" und aria-label tragen');
  }
}

let totalErrors = 0;
let totalWarnings = 0;

console.log('=== Pruefung: kfz-visualisierungen ===\n');

// Check index.html
if (!fs.existsSync(INDEX_FILE)) {
  console.log('FEHLER: index.html fehlt');
  totalErrors++;
} else {
  const html = fs.readFileSync(INDEX_FILE, 'utf8');
  const errors = [];
  const warnings = [];
  checkCommonHtml(INDEX_FILE, html, errors, warnings);

  const linkMatches = [...html.matchAll(/href\s*=\s*["'](visualisierungen\/[^"'#?]+\.html)["']/gi)];
  const linked = new Set(linkMatches.map((m) => path.basename(m[1])));
  for (const m of linkMatches) {
    const target = path.join(ROOT, m[1]);
    if (!fs.existsSync(target)) {
      errors.push(`Toter Link in index.html: ${m[1]}`);
    }
  }
  for (const exp of EXPECTED_VIZ) {
    if (!linked.has(exp)) {
      errors.push(`index.html verlinkt nicht auf visualisierungen/${exp}`);
    }
  }

  const status = errors.length === 0 ? 'OK' : 'FEHLER';
  console.log(`[${status}] index.html (${errors.length} Fehler, ${warnings.length} Warnungen)`);
  for (const e of errors) console.log(`  - FEHLER: ${e}`);
  for (const w of warnings) console.log(`  - WARN:   ${w}`);
  totalErrors += errors.length;
  totalWarnings += warnings.length;
}

// Check visualizations
for (const file of EXPECTED_VIZ) {
  const fullPath = path.join(VIZ_DIR, file);
  if (!fs.existsSync(fullPath)) {
    console.log(`[FEHLER] visualisierungen/${file} fehlt`);
    totalErrors++;
    continue;
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  const errors = [];
  const warnings = [];
  checkCommonHtml(fullPath, html, errors, warnings);
  checkSvgGeometry(html, errors, warnings);
  checkVizRequirements(html, errors, warnings);

  const status = errors.length === 0 ? 'OK' : 'FEHLER';
  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`[${status}] visualisierungen/${file} (${sizeKb} KB, ${errors.length} Fehler, ${warnings.length} Warnungen)`);
  for (const e of errors) console.log(`  - FEHLER: ${e}`);
  for (const w of warnings) console.log(`  - WARN:   ${w}`);
  totalErrors += errors.length;
  totalWarnings += warnings.length;
}

console.log(`\nGesamt: ${totalErrors} Fehler, ${totalWarnings} Warnungen`);
process.exit(totalErrors > 0 ? 1 : 0);
