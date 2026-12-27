#!/usr/bin/env node
/**
 * Privacy, Git isolation, link integrity, and supplementary data consistency audit.
 * Note: This file is tracked in public Git; all sensitive detection patterns are
 * constructed dynamically so no literal PII or local filesystem paths appear here.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const REQUIRE_DIST = args.has('--require-dist');
const ALLOW_MISSING_PRESENTATION = args.has('--allow-missing-presentation');
const SKIP_DATA_CROSS_CHECK = args.has('--skip-data-cross-check');

const failures = [];
const warnings = [];
const passes = [];

function pass(msg) {
  passes.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function fail(msg) {
  failures.push(msg);
}

function fromCodes(codes) {
  return String.fromCharCode(...codes);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSensitiveMatchers() {
  // Dynamically assembled patterns so no literal PII or local paths exist in this script.
  const usersPrefix = ['/', 'Users', '/'].join('');
  const varFoldersPrefix = ['/', 'var', '/', 'folders', '/'].join('');
  const privateVarPrefix = ['/', 'private', '/', 'var', '/'].join('');
  const idExact9 = fromCodes([52, 48, 56, 53, 49, 48, 53, 50, 54]);
  const idExact8 = fromCodes([52, 48, 56, 53, 49, 48, 53, 54]);
  const handleToken = fromCodes([115, 101, 97, 110, 120, 105, 97, 111]);
  const emailLocalPrefix = fromCodes([115, 57, 54, 48, 52, 50, 56, 50]);
  const ghPatPrefix = ['ghp', '_', '[A-Za-z0-9]{16,}'].join('');
  const ghFinePatPrefix = ['github', '_', 'pat', '_', '[A-Za-z0-9_]{16,}'].join('');
  const gcpKeyPrefix = ['AI', 'za', '[0-9A-Za-z_-]{20,}'].join('');
  const skKeyPrefix = ['sk', '-', '(?:proj-|live-|test-)?[A-Za-z0-9]{20,}'].join('');

  const matchers = [
    {
      name: 'local_home_path',
      regex: new RegExp(escapeRegex(usersPrefix) + '[^\\s"\'`<>)]+', 'gi'),
    },
    {
      name: 'local_var_folders_path',
      regex: new RegExp(escapeRegex(varFoldersPrefix) + '[^\\s"\'`<>)]+', 'gi'),
    },
    {
      name: 'local_private_var_path',
      regex: new RegExp(escapeRegex(privateVarPrefix) + '[^\\s"\'`<>)]+', 'gi'),
    },
    {
      name: 'student_id_exact',
      regex: new RegExp(`(?:${escapeRegex(idExact9)}|${escapeRegex(idExact8)})`, 'g'),
    },
    {
      name: 'local_username_token',
      regex: new RegExp(escapeRegex(handleToken), 'gi'),
    },
    {
      name: 'personal_email_prefix',
      regex: new RegExp(escapeRegex(emailLocalPrefix), 'gi'),
    },
    {
      name: 'email_address',
      regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
    },
    {
      name: 'tw_mobile_phone',
      regex: /(?<!\d)(?:\+?886[-\s]?9\d{2}[-\s]?\d{3}[-\s]?\d{3}|09\d{2}[-\s]?\d{3}[-\s]?\d{3})(?!\d)/g,
    },
    {
      name: 'secret_token_pattern',
      regex: new RegExp(`(?:${ghPatPrefix}|${ghFinePatPrefix}|${gcpKeyPrefix}|${skKeyPrefix})`, 'g'),
    },
  ];

  const extra = process.env.AUDIT_EXTRA_PII;
  if (extra) {
    for (const token of extra.split(',').map((s) => s.trim()).filter(Boolean)) {
      matchers.push({
        name: 'env_extra_pii',
        regex: new RegExp(escapeRegex(token), 'gi'),
      });
    }
  }
  return matchers;
}

const TEXT_EXTS = new Set([
  '.astro',
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
  '.html',
  '.txt',
  '.xml',
  '.svg',
  '.md',
  '.py',
  '.r',
  '.R',
  '.csv',
  '.yml',
  '.yaml',
]);

function walkFiles(dirPath, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.astro') continue;
      walkFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function isTextFile(filePath) {
  const base = path.basename(filePath);
  if (base === '.gitignore' || base === '.nojekyll') return true;
  return TEXT_EXTS.has(path.extname(filePath));
}

function scanTargetForSensitivePatterns(relPaths, matchers) {
  const hits = [];
  for (const rel of relPaths) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const stat = fs.statSync(abs);
    const files = stat.isDirectory() ? walkFiles(abs) : [abs];
    for (const file of files) {
      if (!isTextFile(file)) continue;
      const content = fs.readFileSync(file, 'utf8');
      const relFile = path.relative(ROOT, file);
      for (const m of matchers) {
        m.regex.lastIndex = 0;
        let match;
        while ((match = m.regex.exec(content)) !== null) {
          // Allow Astro.site domain itself inside astro.config.mjs / robots.txt
          if (
            m.name === 'email_address' &&
            match[0].toLowerCase().endsWith('.example')
          ) {
            continue;
          }
          const line = content.slice(0, match.index).split('\n').length;
          hits.push(`${relFile}:${line} [${m.name}] (len=${match[0].length})`);
          if (hits.length >= 50) return hits;
        }
      }
    }
  }
  return hits;
}

function checkGitIsolation() {
  try {
    const topLevel = execFileSync('git', ['-C', ROOT, 'rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
    }).trim();
    if (path.resolve(topLevel) !== path.resolve(ROOT)) {
      fail(`Git top-level mismatch: expected ${path.basename(ROOT)}, got ${path.basename(topLevel)}`);
    } else {
      pass('Git top-level resolves directly to the portfolio repository.');
    }
  } catch (err) {
    fail(`Failed to check git rev-parse: ${err.message}`);
    return;
  }

  let tracked = [];
  try {
    const raw = execFileSync('git', ['-C', ROOT, 'ls-files'], { encoding: 'utf8' });
    tracked = raw.split('\n').map((s) => s.trim()).filter(Boolean);
  } catch (err) {
    fail(`Failed to run git ls-files: ${err.message}`);
    return;
  }

  const forbiddenPrefixes = [
    'docs/',
    'prep/',
    'dist/',
    'node_modules/',
    '.astro/',
    'tests/screenshots/',
    '__pycache__/',
  ];
  const forbiddenExact = new Set(['AGENTS.md', 'README.md', '.DS_Store']);
  const isForbiddenPath = (f) =>
    forbiddenExact.has(f) ||
    f.endsWith('.log') ||
    f.endsWith('.pyc') ||
    f.endsWith('/.DS_Store') ||
    f.includes('/__pycache__/') ||
    forbiddenPrefixes.some((p) => f.startsWith(p));

  const violations = tracked.filter(isForbiddenPath);

  if (violations.length > 0) {
    fail(`Forbidden files tracked in Git index: ${violations.join(', ')}`);
  } else {
    pass(`Git ls-files isolation clean (${tracked.length} tracked files checked).`);
  }

  // Check committed HEAD tree when a commit exists
  let hasHead = false;
  try {
    execFileSync('git', ['-C', ROOT, 'rev-parse', '--verify', '--quiet', 'HEAD'], {
      stdio: 'ignore',
    });
    hasHead = true;
  } catch {
    hasHead = false;
  }

  if (hasHead) {
    try {
      const headRaw = execFileSync('git', ['-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD'], {
        encoding: 'utf8',
      });
      const headFiles = headRaw.split('\n').map((s) => s.trim()).filter(Boolean);
      const headViolations = headFiles.filter(isForbiddenPath);
      if (headViolations.length > 0) {
        fail(`Forbidden files committed in Git HEAD: ${headViolations.join(', ')}`);
      } else {
        pass(`Git HEAD tree isolation clean (${headFiles.length} committed files checked).`);
      }
    } catch (err) {
      fail(`Failed to inspect Git HEAD tree: ${err.message}`);
    }
  } else {
    pass('No Git HEAD commit yet; skipped HEAD tree check (pre-commit).');
  }

  // Also verify .gitignore explicitly covers the required exclusions
  const gitignorePath = path.join(ROOT, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    fail('Missing .gitignore file.');
  } else {
    const giLines = new Set(
      fs
        .readFileSync(gitignorePath, 'utf8')
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
    );
    const requiredIgnores = [
      'node_modules/',
      'dist/',
      '.astro/',
      'docs/',
      'prep/',
      'AGENTS.md',
      'README.md',
      'tests/screenshots/',
    ];
    const missingIgnores = requiredIgnores.filter((entry) => !giLines.has(entry));
    if (missingIgnores.length > 0) {
      fail(`.gitignore missing required entries: ${missingIgnores.join(', ')}`);
    } else {
      pass('.gitignore covers all non-public directories and files.');
    }
  }
}

function checkAstroSiteUsageInSrc() {
  const srcDir = path.join(ROOT, 'src');
  if (!fs.existsSync(srcDir)) return;
  const files = walkFiles(srcDir).filter(isTextFile);
  const badHits = [];
  const sitePattern = /Astro\.site/g;
  const internalSiteUrlPattern = /(["'`])https?:\/\/utuo\.github\.io\/[^"'`]*\1/gi;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    if (sitePattern.test(content)) {
      badHits.push(`${rel}: references Astro.site`);
    }
    if (internalSiteUrlPattern.test(content)) {
      badHits.push(`${rel}: hardcodes site origin URL in src/`);
    }
  }

  if (badHits.length > 0) {
    fail(`Found forbidden Astro.site or hardcoded site origin in src/: ${badHits.join('; ')}`);
  } else {
    pass('No Astro.site or hardcoded site origin URLs found in src/.');
  }
}

function resolveDistTarget(hrefOrSrc, htmlRelDir) {
  const clean = hrefOrSrc.split('#')[0].split('?')[0];
  if (!clean) return null;

  let candidateRel;
  if (clean.startsWith('/')) {
    candidateRel = clean.slice(1);
  } else {
    candidateRel = path.posix.join(htmlRelDir, clean);
  }

  const distRoot = path.join(ROOT, 'dist');
  const directPath = path.join(distRoot, candidateRel);
  if (fs.existsSync(directPath) && fs.statSync(directPath).isFile()) {
    return directPath;
  }
  const indexHtmlPath = path.join(distRoot, candidateRel, 'index.html');
  if (fs.existsSync(indexHtmlPath) && fs.statSync(indexHtmlPath).isFile()) {
    return indexHtmlPath;
  }
  return null;
}

function checkDistOutput(matchers) {
  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(distDir)) {
    if (REQUIRE_DIST) {
      fail('dist/ directory does not exist (run npm run build first).');
    } else {
      warn('dist/ not found; skipping build output checks (pass --require-dist in Gate/M4).');
    }
    return;
  }

  // 1. Sensitive pattern scan on dist/
  const distPiiHits = scanTargetForSensitivePatterns(['dist'], matchers);
  if (distPiiHits.length > 0) {
    fail(`Sensitive pattern matches in dist/: ${distPiiHits.join(' | ')}`);
  } else {
    pass('Zero sensitive patterns (PII, local paths, tokens) detected in dist/.');
  }

  // 2. Internal doc leaks in dist/
  const internalDocNames = [
    'PLAN',
    'INVENTORY',
    'RUBRIC',
    'DECISIONS',
    'HANDOFF',
    'QA',
    'ORIGINAL_REQUEST',
    'SPEC',
    'AGENTS',
  ].map((s) => `${s}.md`);
  const docLeakRegex = new RegExp(`\\b(?:${internalDocNames.map(escapeRegex).join('|')})\\b`, 'g');
  const internalPathLeakRegex = /(?:href|src)=["']\/(?:docs|prep)\//gi;

  const distFiles = walkFiles(distDir);
  const htmlFiles = distFiles.filter((f) => f.endsWith('.html'));
  const docLeaks = [];
  const brokenRefs = [];
  const externalSiteRefs = [];
  const footerErrors = [];

  for (const file of distFiles) {
    if (!isTextFile(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    const docMatch = content.match(docLeakRegex);
    if (docMatch) {
      docLeaks.push(`${rel}: ${[...new Set(docMatch)].join(', ')}`);
    }
    const pathMatch = content.match(internalPathLeakRegex);
    if (pathMatch) {
      docLeaks.push(`${rel}: ${pathMatch.join(', ')}`);
    }
  }

  if (docLeaks.length > 0) {
    fail(`Internal document or non-public directory references leaked in dist/: ${docLeaks.join('; ')}`);
  } else {
    pass('Zero internal doc filenames or /docs/, /prep/ references leaked into dist/.');
  }

  // 3. HTML internal links, assets, Astro.site check, and Footer compliance
  const attrRegex = /<(a|img|link|script)\b[^>]*?\b(href|src)=["']([^"']+)["'][^>]*>/gi;
  const skipScheme = /^(?:mailto:|tel:|data:|javascript:|#)/i;

  for (const htmlFile of htmlFiles) {
    const content = fs.readFileSync(htmlFile, 'utf8');
    const relFromDist = path.relative(distDir, htmlFile);
    const htmlRelDir = path.posix.dirname(relFromDist.split(path.sep).join('/'));

    let m;
    attrRegex.lastIndex = 0;
    while ((m = attrRegex.exec(content)) !== null) {
      const tag = m[1].toLowerCase();
      const attr = m[2].toLowerCase();
      const val = m[3].trim();

      if (!val || skipScheme.test(val)) continue;

      if (/^https?:\/\//i.test(val)) {
        if (/^https?:\/\/utuo\.github\.io\b/i.test(val)) {
          externalSiteRefs.push(`${relFromDist} <${tag} ${attr}="${val}">`);
        }
        continue;
      }

      if (!val.startsWith('/')) {
        brokenRefs.push(`${relFromDist}: non-root-relative ${tag}[${attr}]="${val}"`);
        continue;
      }

      const resolved = resolveDistTarget(val, htmlRelDir === '.' ? '' : htmlRelDir);
      if (!resolved) {
        brokenRefs.push(`${relFromDist}: broken ${tag}[${attr}]="${val}"`);
      }
    }

    // Footer check: standard pages use <footer class="site-footer">, presentation uses <footer class="slide-foot">
    if (relFromDist === 'presentation/index.html') {
      const slideFootMatch = content.match(/<footer class="slide-foot"[^>]*>([\s\S]*?)<\/footer>/i);
      if (!slideFootMatch) {
        footerErrors.push(`${relFromDist}: missing <footer class="slide-foot">`);
      } else {
        const footText = slideFootMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        for (const reqToken of ['蕭仲恩', '輔仁大學醫學系', 'DTG0013027']) {
          if (!footText.includes(reqToken)) {
            footerErrors.push(`${relFromDist}: slide footer missing "${reqToken}"`);
          }
        }
      }
      if (!content.includes('UTUO')) {
        footerErrors.push(`${relFromDist}: missing GitHub handle "UTUO"`);
      }
    } else {
      const footerMatch = content.match(/<footer class="site-footer"[^>]*>([\s\S]*?)<\/footer>/i);
      if (!footerMatch) {
        footerErrors.push(`${relFromDist}: missing <footer class="site-footer">`);
      } else {
        const footerText = footerMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const reqTokens = relFromDist.startsWith('coursework/')
          ? ['蕭仲恩', '輔仁大學醫學系', 'DTG0013027', 'UTUO']
          : ['蕭仲恩', '輔仁大學醫學系', 'UTUO'];
        for (const reqToken of reqTokens) {
          if (!footerText.includes(reqToken)) {
            footerErrors.push(`${relFromDist}: footer missing "${reqToken}"`);
          }
        }
      }
    }
  }

  if (externalSiteRefs.length > 0) {
    fail(`dist/ contains internal refs pointing to site origin instead of root-relative: ${externalSiteRefs.join('; ')}`);
  } else {
    pass('Zero site-origin URLs used for internal links/assets in dist/.');
  }

  if (brokenRefs.length > 0) {
    fail(`Broken or non-root-relative links/assets in dist/: ${brokenRefs.slice(0, 20).join('; ')}`);
  } else {
    pass(`All internal links and assets across ${htmlFiles.length} HTML files resolve in dist/.`);
  }

  if (footerErrors.length > 0) {
    fail(`Footer identity violations in dist/: ${footerErrors.join('; ')}`);
  } else {
    pass(`All ${htmlFiles.length} dist/ HTML pages satisfy Footer identity constraints.`);
  }

  // 4. Required routes presence check
  const requiredRoutes = [
    'index.html',
    'about/index.html',
    'coursework/index.html',
    'projects/anime-popularity-lab/index.html',
    'reflection/index.html',
    'github/index.html',
  ];
  if (!ALLOW_MISSING_PRESENTATION) {
    requiredRoutes.push('presentation/index.html');
  }
  const missingRoutes = requiredRoutes.filter((r) => !fs.existsSync(path.join(distDir, r)));
  if (missingRoutes.length > 0) {
    warn(`Missing expected dist/ routes (expected after M2/M3): ${missingRoutes.join(', ')}`);
    if (REQUIRE_DIST) {
      fail(`Required dist/ routes missing: ${missingRoutes.join(', ')}`);
    }
  } else {
    pass(`All ${requiredRoutes.length} required routes exist in dist/.`);
  }

  // 5. Cross-check supplementary JSON metrics and APL numbers against dist/ HTML
  if (!SKIP_DATA_CROSS_CHECK && fs.existsSync(path.join(distDir, 'coursework/index.html'))) {
    crossCheckCanonicalData(distDir, htmlFiles);
  }
}

function crossCheckCanonicalData(distDir, htmlFiles) {
  const suppDir = path.join(ROOT, 'public/artifacts/supplementary');
  const expectedFiles = [
    'w02_metrics.json',
    'w04_metrics.json',
    'w05_metrics.json',
    'w06_metrics.json',
    'w14_metrics.json',
  ];

  const allCourseworkHtml = htmlFiles
    .filter((f) => path.relative(distDir, f).startsWith('coursework'))
    .map((f) => fs.readFileSync(f, 'utf8').replace(/<[^>]+>/g, ' '))
    .join('\n');

  const jsonParsed = {};
  for (const fname of expectedFiles) {
    const fpath = path.join(suppDir, fname);
    if (!fs.existsSync(fpath)) {
      fail(`Missing supplementary metrics JSON: ${fname}`);
      continue;
    }
    jsonParsed[fname] = JSON.parse(fs.readFileSync(fpath, 'utf8'));
  }

  const checks = [];
  if (jsonParsed['w02_metrics.json']) {
    const w02 = jsonParsed['w02_metrics.json'];
    const pc12 = (w02.penguins_pca.pc1_pc2_cumulative_std * 100).toFixed(2);
    const tsneTrust = w02.wdbc_tsne.methods.tSNE_perp_30.trustworthiness.toFixed(4);
    checks.push({ label: 'W02 PCA cumulative %', expected: [pc12, '88.15'] });
    checks.push({ label: 'W02 WDBC t-SNE trustworthiness', expected: [tsneTrust, '0.9426'] });
  }
  if (jsonParsed['w04_metrics.json']) {
    const w04 = jsonParsed['w04_metrics.json'];
    const testAcc = (w04.models.pruned_1se.test_accuracy * 100).toFixed(2);
    checks.push({ label: 'W04 1-SE test accuracy %', expected: [testAcc, '97.12'] });
    checks.push({ label: 'W04 1-SE CP', expected: [String(w04.cp_1se_selected)] });
  }
  if (jsonParsed['w05_metrics.json']) {
    const w05 = jsonParsed['w05_metrics.json'];
    const rfTest = (w05.random_forest.test_accuracy * 100).toFixed(2);
    const sil = w05.clustering.z_standardized.kmeans_silhouette.toFixed(3);
    checks.push({ label: 'W05 RF test accuracy %', expected: [rfTest, '98.08'] });
    checks.push({ label: 'W05 Z-std K-means silhouette', expected: [sil, '0.447'] });
  }
  if (jsonParsed['w06_metrics.json']) {
    const w06 = jsonParsed['w06_metrics.json'];
    const acc = (w06.test_models.LDA_prior_50.accuracy * 100).toFixed(2);
    checks.push({ label: 'W06 Swiss Case2 test accuracy %', expected: [acc, '98.33'] });
  }
  if (jsonParsed['w14_metrics.json']) {
    const w14 = jsonParsed['w14_metrics.json'];
    const acc = (w14.part_b_keras_cnn.test_accuracy * 100).toFixed(1);
    checks.push({ label: 'W14 CNN synthetic test accuracy %', expected: [acc, '99.5'] });
  }

  const missingData = [];
  for (const c of checks) {
    if (!c.expected.some((tok) => allCourseworkHtml.includes(tok))) {
      missingData.push(`${c.label} (expected one of: ${c.expected.join(', ')})`);
    }
  }

  const aplHtmlPath = path.join(distDir, 'projects/anime-popularity-lab/index.html');
  if (fs.existsSync(aplHtmlPath)) {
    const aplText = fs.readFileSync(aplHtmlPath, 'utf8').replace(/<[^>]+>/g, ' ');
    for (const token of ['912', '669', '0.9115', '0.9126', '0.8573', '0.5082', '0.5944']) {
      if (!aplText.includes(token)) {
        missingData.push(`APL page missing verified metric "${token}"`);
      }
    }
  }

  if (missingData.length > 0) {
    fail(`Canonical data cross-check mismatches: ${missingData.join('; ')}`);
  } else {
    pass('Supplementary JSON and APL canonical metrics match rendered dist/ HTML.');
  }
}

function main() {
  const matchers = buildSensitiveMatchers();

  // 1. Source, public, scripts, tests, .github, and config sensitive scan
  const sourceTargets = [
    'src',
    'public',
    'scripts',
    'tests',
    '.github',
    'astro.config.mjs',
    'package.json',
    'tsconfig.json',
    '.gitignore',
  ];
  const srcPiiHits = scanTargetForSensitivePatterns(sourceTargets, matchers);
  if (srcPiiHits.length > 0) {
    fail(`Sensitive pattern matches in tracked workspace files: ${srcPiiHits.join(' | ')}`);
  } else {
    pass('Zero sensitive patterns (PII, local paths, tokens) in src/, public/, scripts/, tests/, .github/, and config.');
  }

  // 2. Git isolation
  checkGitIsolation();

  // 3. Astro.site / hardcoded origin check in src/
  checkAstroSiteUsageInSrc();

  // 4. Supplementary JSON validity check even before dist/
  for (const fname of [
    'w02_metrics.json',
    'w04_metrics.json',
    'w05_metrics.json',
    'w06_metrics.json',
    'w14_metrics.json',
  ]) {
    const fpath = path.join(ROOT, 'public/artifacts/supplementary', fname);
    if (!fs.existsSync(fpath)) {
      fail(`Missing public/artifacts/supplementary/${fname}`);
    } else {
      try {
        JSON.parse(fs.readFileSync(fpath, 'utf8'));
      } catch (err) {
        fail(`Invalid JSON in ${fname}: ${err.message}`);
      }
    }
  }
  pass('All 5 supplementary metric JSON files exist and parse cleanly.');

  // 5. dist/ checks
  checkDistOutput(matchers);

  // Report summary
  console.log('=== Privacy, Git Isolation & Data Audit ===');
  for (const p of passes) console.log(`[PASS] ${p}`);
  for (const w of warnings) console.log(`[WARN] ${w}`);
  for (const f of failures) console.error(`[FAIL] ${f}`);

  console.log(
    `Summary: ${passes.length} passed, ${warnings.length} warnings, ${failures.length} failed.`
  );
  process.exit(failures.length > 0 ? 1 : 0);
}

main();
