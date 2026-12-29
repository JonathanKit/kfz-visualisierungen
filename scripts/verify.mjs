#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const VIZ_DIR = path.join(ROOT, 'visualisierungen');
const SHARED_DIR = path.join(ROOT, 'shared');
const INDEX_FILE = path.join(ROOT, 'index.html');

const EXPECTED_VIZ = [
  '01-lkw-betriebsbremsventil.html',
  '02-abs-hydraulikblock.html',
  '03-viertakt-ottomotor.html',
  '04-kuehlkreislauf-thermostat.html',
  '05-planetengetriebe.html',
  '06-relaisventil.html',
  '07-proportionalventil.html',
  '08-vierkreisschutzventil.html',
  '09-proportionalrelaisventil-ebs.html',
];

const EXPECTED_SHARED = [
  'base.css',
  'theme.js',
  'viewport.js',
  'hotspots.js',
  'quiz.js',
  'speed.js',
];

const ALLOWED_EXTERNAL_A_HREF = /^https:\/\/github\.com\/JonathanKit\/kfz-visualisierungen(?:\/|$)/i;

function checkTextRules(content, errors) {
  if (content.includes('\u2014')) errors.push('Enthaelt Em-Dash (U+2014) - bitte "-" verwenden');
  if (content.includes('\u2013')) errors.push('Enthaelt En-Dash (U+2013) - bitte "-" verwenden');
}

function checkJsSyntax(code, label, errors) {
  try {
    // eslint-disable-next-line no-new-func
    new Function(code);
  } catch (err) {
    errors.push(`JS-Syntaxfehler in ${label}: ${err.message}`);
  }
}

function checkCommonHtml(filePath, html, errors, warnings) {
  if (!/<!DOCTYPE\s+html>/i.test(html)) errors.push('Fehlender <!DOCTYPE html>');
  if (!/<meta[^>]+charset=["']?utf-8["']?/i.test(html)) errors.push('Fehlender UTF-8 Meta-Tag');
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push('Fehlender oder leerer <title>');
  checkTextRules(html, errors);

  // Check external resource loading (100% offline; only GitHub repo <a> links allowed)
  const srcExt = html.matchAll(/\b(?:src|data|action|poster)\s*=\s*["'](https?:\/\/[^"']+)["']/gi);
  for (const m of srcExt) {
    errors.push(`Externe Ressource in Attribut (nicht offline-autark): ${m[1]}`);
  }
  const hrefExt = html.matchAll(/<([a-z0-9]+)\b[^>]*\bhref\s*=\s*["'](https?:\/\/[^"']+)["']/gi);
  for (const m of hrefExt) {
    const tag = m[1].toLowerCase();
    const url = m[2];
    if (tag === 'a' && ALLOWED_EXTERNAL_A_HREF.test(url)) continue;
    errors.push(`Externe URL in <${tag} href> (nicht offline-autark): ${url}`);
  }
  const cssExt = html.matchAll(/@import\s+[^;]*https?:\/\/[^;]+|url\(\s*["']?https?:\/\/[^)"']+/gi);
  for (const m of cssExt) {
    errors.push(`Externe URL in CSS (nicht offline-autark): ${m[0]}`);
  }

  // Check relative src/href links exist
  const dir = path.dirname(filePath);
  const relRefs = html.matchAll(/\b(?:src|href)\s*=\s*["']([^"'#?]+)(?:[?#][^"']*)?["']/gi);
  for (const m of relRefs) {
    const ref = m[1].trim();
    if (!ref || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
    const resolved = path.resolve(dir, ref);
    if (!fs.existsSync(resolved)) {
      errors.push(`Toter relativer Link/Pfad: ${ref}`);
    }
  }

  // JS syntax check for inline scripts
  const scripts = html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi);
  let scriptCount = 0;
  for (const m of scripts) {
    const code = m[1].trim();
    if (!code) continue;
    scriptCount++;
    checkJsSyntax(code, `<script> #${scriptCount}`, errors);
  }
  if (scriptCount === 0 && filePath !== INDEX_FILE) {
    errors.push('Kein Inline-<script> gefunden');
  }

  // Duplicate IDs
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

  // Strict SVG XML tag-stack check across all inline SVGs
  for (let idx = 0; idx < svgMatches.length; idx++) {
    const rawSvg = svgMatches[idx][0].replace(/<!--[\s\S]*?-->/g, '');
    const tagStack = [];
    const tagRe = /<\/?([a-zA-Z][\w:-]*)(?:\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?>/g;
    let tm;
    while ((tm = tagRe.exec(rawSvg)) !== null) {
      const full = tm[0];
      const tag = tm[1];
      if (full.endsWith('/>')) continue;
      if (!full.startsWith('</')) {
        tagStack.push(tag);
      } else {
        const top = tagStack.pop();
        if (!top || top !== tag) {
          errors.push(`SVG #${idx} Tag-Fehler: erwartet </${top || 'NONE'}>, gefunden </${tag}>`);
          if (top) tagStack.push(top);
          break;
        }
      }
    }
    if (tagStack.length > 0) {
      errors.push(`SVG #${idx} ungeschlossene Tags: ${tagStack.join(', ')}`);
    }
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

  const texts = [];
  const tokenRe = /<g\b([^>]*)>|<\/g>|<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  const gStack = [];
  let tok;
  while ((tok = tokenRe.exec(body)) !== null) {
    if (tok[0].startsWith('<g')) {
      const gAttrs = tok[1] || '';
      const hasTransform = /transform\s*=/i.test(gAttrs);
      const isHidden = /visibility\s*=\s*["']hidden["']/i.test(gAttrs);
      const idMatch = gAttrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      gStack.push({ hasTransform, isHidden, id: idMatch ? idMatch[1] : '' });
    } else if (tok[0].startsWith('</g')) {
      gStack.pop();
    } else {
      const tAttrs = tok[2] || '';
      const inner = (tok[3] || '').replace(/<[^>]+>/g, '').trim();
      const xM = tAttrs.match(/\bx\s*=\s*["']([-\d.]+)["']/i);
      const yM = tAttrs.match(/\by\s*=\s*["']([-\d.]+)["']/i);
      if (!xM || !yM) continue;
      if (/transform\s*=/i.test(tAttrs)) continue;
      if (gStack.some((g) => (g.hasTransform && g.id !== 'viewport') || g.isHidden)) continue;
      const x = Number(xM[1]);
      const y = Number(yM[1]);
      if (Number.isNaN(x) || Number.isNaN(y)) continue;
      if (/display\s*:\s*none/i.test(tAttrs)) continue;
      texts.push({ x, y, text: inner.slice(0, 32), scope: gStack.map((g) => g.id).join('/') });
    }
  }

  for (const t of texts) {
    if (t.x < minX - 10 || t.x > maxX + 10 || t.y < minY - 10 || t.y > maxY + 10) {
      errors.push(`SVG <text> ausserhalb viewBox (${t.x}, ${t.y}): "${t.text}"`);
    }
  }

  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      if (!a.text || !b.text) continue;
      if (Math.abs(a.x - b.x) < 25 && Math.abs(a.y - b.y) < 12) {
        warnings.push(`Moegliche SVG-Textueberlappung: "${a.text}" (${a.x},${a.y}) vs "${b.text}" (${b.x},${b.y})`);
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
  if (!html.includes('../shared/base.css')) {
    errors.push('Nutzt nicht das gemeinsame Stylesheet ../shared/base.css');
  }
  if (!html.includes('../shared/viewport.js')) {
    errors.push('Nutzt nicht das gemeinsame Modul ../shared/viewport.js');
  }
  if (!html.includes('../shared/speed.js')) {
    errors.push('Nutzt nicht das gemeinsame Modul ../shared/speed.js');
  }
  if (!/\bbtn-play\b/.test(html)) {
    errors.push('Prominenter Play-Button (.btn-play) nicht gefunden');
  }
  if (!/\bbtn-speed\b/.test(html)) {
    errors.push('Geschwindigkeits-Button (.btn-speed) nicht gefunden');
  }
  if (!/svg-label/.test(html)) {
    errors.push('Abfrage-Modus (.svg-label) nicht gefunden');
  }
  if (!/KfzViz\.initTheme|data-theme/.test(html)) {
    errors.push('Theme-Toggle nicht gefunden');
  }
  if (!/data-part/.test(html)) {
    warnings.push('Keine klickbaren Bauteil-Hotspots (data-part) gefunden');
  }
  if (!/(fehler|störung|stoerung|fault)/i.test(html)) {
    errors.push('Fehlersimulation nicht gefunden');
  }
  if (!/(selbstcheck|prüfungsfrage|pruefungsfrage|quiz)/i.test(html)) {
    errors.push('Selbstcheck-Pruefungsfragen nicht gefunden');
  }
  if (!/role\s*=\s*["']group["']/i.test(html)) {
    warnings.push('Interaktives Haupt-SVG sollte role="group" tragen');
  }
  if (!/github\.com\/JonathanKit\/kfz-visualisierungen/i.test(html)) {
    warnings.push('Dezenter Link zum GitHub-Repo fehlt');
  }
}

let totalErrors = 0;
let totalWarnings = 0;

console.log('=== Pruefung: kfz-visualisierungen ===\n');

// Check shared modules
for (const file of EXPECTED_SHARED) {
  const fullPath = path.join(SHARED_DIR, file);
  if (!fs.existsSync(fullPath)) {
    console.log(`[FEHLER] shared/${file} fehlt`);
    totalErrors++;
    continue;
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  const errors = [];
  const warnings = [];
  checkTextRules(content, errors);
  const ext = content.matchAll(/@import\s+[^;]*https?:\/\/[^;]+|url\(\s*["']?https?:\/\/[^)"']+/gi);
  for (const m of ext) errors.push(`Externe URL in shared/${file}: ${m[0]}`);
  if (file.endsWith('.js')) {
    checkJsSyntax(content, `shared/${file}`, errors);
  }
  const status = errors.length === 0 ? 'OK' : 'FEHLER';
  const sizeKb = (Buffer.byteLength(content, 'utf8') / 1024).toFixed(1);
  console.log(`[${status}] shared/${file} (${sizeKb} KB, ${errors.length} Fehler, ${warnings.length} Warnungen)`);
  for (const e of errors) console.log(`  - FEHLER: ${e}`);
  totalErrors += errors.length;
  totalWarnings += warnings.length;
}

// Check index.html
if (!fs.existsSync(INDEX_FILE)) {
  console.log('[FEHLER] index.html fehlt');
  totalErrors++;
} else {
  const html = fs.readFileSync(INDEX_FILE, 'utf8');
  const errors = [];
  const warnings = [];
  checkCommonHtml(INDEX_FILE, html, errors, warnings);
  if (!html.includes('shared/base.css')) errors.push('index.html bindet shared/base.css nicht ein');
  if (!html.includes('shared/theme.js')) errors.push('index.html bindet shared/theme.js nicht ein');
  const linkMatches = [...html.matchAll(/href\s*=\s*["'](visualisierungen\/[^"'#?]+\.html)["']/gi)];
  const linked = new Set(linkMatches.map((m) => path.basename(m[1])));
  for (const exp of EXPECTED_VIZ) {
    if (!linked.has(exp)) errors.push(`index.html verlinkt nicht auf visualisierungen/${exp}`);
  }
  const status = errors.length === 0 ? 'OK' : 'FEHLER';
  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`[${status}] index.html (${sizeKb} KB, ${errors.length} Fehler, ${warnings.length} Warnungen)`);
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
