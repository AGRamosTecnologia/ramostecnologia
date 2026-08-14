#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const SOURCE_EXTENSIONS = new Set([
  ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".css", ".scss", ".sass", ".html",
]);

const IGNORED_DIRECTORIES = new Set([
  ".git", ".next", ".nuxt", ".output", "build", "coverage", "dist", "node_modules", "out", "public",
]);

const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 };

function lineNumber(source, index) {
  return source.slice(0, index).split("\n").length;
}

function relativeFile(root, file) {
  return path.relative(root, file).split(path.sep).join("/") || ".";
}

async function collectSourceFiles(root, limit = 4000) {
  const files = [];
  const queue = [root];

  while (queue.length > 0 && files.length < limit) {
    const directory = queue.shift();
    let entries;

    try {
      entries = await fs.readdir(directory, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRECTORIES.has(entry.name)) queue.push(absolute);
        continue;
      }

      if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        files.push(absolute);
        if (files.length >= limit) break;
      }
    }
  }

  return files;
}

async function readPackage(root) {
  try {
    const raw = await fs.readFile(path.join(root, "package.json"), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function addFinding(findings, severity, rule, message, file, line) {
  findings.push({ severity, rule, message, ...(file ? { file } : {}), ...(line ? { line } : {}) });
}

function inspectVideoTags(source, file, findings) {
  const videoPattern = /<video\b[^>]*>/gims;
  let match;

  while ((match = videoPattern.exec(source))) {
    const tag = match[0];
    const line = lineNumber(source, match.index);
    const has = (attribute) => new RegExp(`(?:\\s|^)${attribute}(?:\\s|=|>|$)`, "i").test(tag);

    if (has("loop")) {
      addFinding(findings, "warning", "VIDEO_LOOP", "Review looping video against the intended replay contract.", file, line);
    }

    if (has("autoplay") && !has("muted")) {
      addFinding(findings, "error", "VIDEO_AUTOPLAY_MUTED", "Autoplay video is missing muted; playback may be blocked and unexpected audio is harmful.", file, line);
    }

    if (has("autoplay") && !has("playsinline")) {
      addFinding(findings, "warning", "VIDEO_PLAYS_INLINE", "Autoplay video is missing playsInline for mobile inline playback.", file, line);
    }

    if (!has("poster")) {
      addFinding(findings, "info", "VIDEO_POSTER", "Video has no poster; verify cold-load and failure presentation.", file, line);
    }
  }
}

export async function auditProject(projectRoot) {
  const root = path.resolve(projectRoot);
  const sourceFiles = await collectSourceFiles(root);
  const packageJson = await readPackage(root);
  const documents = [];

  for (const absolute of sourceFiles) {
    try {
      documents.push({
        absolute,
        file: relativeFile(root, absolute),
        source: await fs.readFile(absolute, "utf8"),
      });
    } catch {
      // Ignore files that disappear or become unreadable during the audit.
    }
  }

  const combined = documents.map(({ source }) => source).join("\n");
  const dependencies = {
    ...(packageJson?.dependencies ?? {}),
    ...(packageJson?.devDependencies ?? {}),
  };
  const detectedLibraries = [
    "gsap", "@gsap/react", "motion", "framer-motion", "lenis", "@studio-freight/lenis",
    "three", "lottie-web", "@rive-app/react-canvas",
  ].filter((name) => dependencies[name]);

  const findings = [];
  const usesScrollTrigger = /\bScrollTrigger\b/.test(combined);
  const usesGsap = /(?:from\s+["']gsap|\bgsap\.(?:to|from|fromTo|timeline|context|matchMedia)\b)/.test(combined);
  const usesMotion = usesGsap || usesScrollTrigger || /@keyframes|\banimation(?:-name)?\s*:|\bIntersectionObserver\b/.test(combined);

  if (usesScrollTrigger && !/registerPlugin\s*\([^)]*ScrollTrigger/.test(combined)) {
    addFinding(findings, "error", "SCROLLTRIGGER_REGISTER", "ScrollTrigger is referenced but no gsap.registerPlugin(ScrollTrigger) was found.");
  }

  if (usesMotion && !/prefers-reduced-motion/.test(combined)) {
    addFinding(findings, "warning", "REDUCED_MOTION", "Motion exists but no prefers-reduced-motion handling was found.");
  }

  const usesThree = Boolean(dependencies.three) || /(?:from\s+["']three["']|\bTHREE\.|WebGLRenderer\s*\()/.test(combined);
  if (usesThree && !/\.dispose\s*\(/.test(combined)) {
    addFinding(findings, "warning", "WEBGL_DISPOSAL", "Three.js/WebGL usage was detected without an obvious resource disposal call.");
  }

  for (const { file, source } of documents) {
    inspectVideoTags(source, file, findings);

    if (/ScrollTrigger\.matchMedia\s*\(/.test(source)) {
      addFinding(findings, "warning", "DEPRECATED_MATCH_MEDIA", "Use gsap.matchMedia() instead of deprecated ScrollTrigger.matchMedia().", file, lineNumber(source, source.search(/ScrollTrigger\.matchMedia\s*\(/)));
    }

    if (/ScrollTrigger\.killAll\s*\(/.test(source)) {
      addFinding(findings, "warning", "GLOBAL_KILL_ALL", "Global killAll can destroy motion owned by other components; revert scoped instances instead.", file, lineNumber(source, source.search(/ScrollTrigger\.killAll\s*\(/)));
    }

    if (/markers\s*:\s*true/.test(source)) {
      addFinding(findings, "warning", "DEBUG_MARKERS", "ScrollTrigger markers are enabled; remove them from production.", file, lineNumber(source, source.search(/markers\s*:\s*true/)));
    }

    const reactGsapEffect = /use(?:Layout)?Effect\s*\(/.test(source) && /\bgsap\.|\bScrollTrigger\b/.test(source);
    const hasScopedCleanup = /(?:\.revert\s*\(|\.kill\s*\(|return\s*\(\)\s*=>[\s\S]{0,1200}(?:revert|kill)\s*\()/.test(source);
    if (reactGsapEffect && !hasScopedCleanup) {
      addFinding(findings, "warning", "GSAP_CLEANUP", "React GSAP effect has no obvious revert/kill cleanup; verify Strict Mode and route remount behavior.", file);
    }

    const rawScrollIndex = source.search(/addEventListener\s*\(\s*["']scroll["']/);
    if (rawScrollIndex >= 0 && /\bset[A-Z][A-Za-z0-9_]*\s*\(/.test(source)) {
      addFinding(findings, "warning", "SCROLL_REACT_STATE", "Raw scroll listener appears to update React state; prefer refs, rAF, or an animation progress primitive.", file, lineNumber(source, rawScrollIndex));
    }

    const transitionAll = source.search(/(?:transition\s*:\s*all\b|\btransition-all\b)/);
    if (transitionAll >= 0) {
      addFinding(findings, "warning", "TRANSITION_ALL", "Enumerate animated properties instead of transition-all.", file, lineNumber(source, transitionAll));
    }

    const infiniteIndex = source.search(/animation(?:-[a-z-]+)?\s*:[^;\n]*\binfinite\b/);
    if (infiniteIndex >= 0) {
      addFinding(findings, "info", "INFINITE_MOTION", "Continuous animation found; verify pause behavior and reduced-motion state.", file, lineNumber(source, infiniteIndex));
    }
  }

  findings.sort((a, b) => {
    const severity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    if (severity !== 0) return severity;
    return `${a.file ?? ""}:${a.line ?? 0}:${a.rule}`.localeCompare(`${b.file ?? ""}:${b.line ?? 0}:${b.rule}`);
  });

  return {
    root,
    scannedFiles: documents.length,
    truncated: sourceFiles.length >= 4000,
    detectedLibraries,
    findings,
    summary: {
      errors: findings.filter(({ severity }) => severity === "error").length,
      warnings: findings.filter(({ severity }) => severity === "warning").length,
      info: findings.filter(({ severity }) => severity === "info").length,
    },
  };
}

function formatReport(report) {
  const lines = [
    `Motion audit: ${report.root}`,
    `Scanned source files: ${report.scannedFiles}${report.truncated ? " (limit reached)" : ""}`,
    `Detected libraries: ${report.detectedLibraries.join(", ") || "none from package.json"}`,
    "",
  ];

  if (report.findings.length === 0) {
    lines.push("No motion audit findings.");
  } else {
    for (const finding of report.findings) {
      const location = finding.file ? ` ${finding.file}${finding.line ? `:${finding.line}` : ""}` : "";
      lines.push(`[${finding.severity.toUpperCase()}] ${finding.rule}${location} — ${finding.message}`);
    }
  }

  lines.push("", `Summary: ${report.summary.errors} errors, ${report.summary.warnings} warnings, ${report.summary.info} info`);
  return lines.join("\n");
}

function parseArguments(argv) {
  const flags = new Set(argv.filter((value) => value.startsWith("--")));
  const positional = argv.filter((value) => !value.startsWith("--"));
  const unknown = [...flags].filter((flag) => !["--json", "--strict", "--help"].includes(flag));
  if (unknown.length > 0) throw new Error(`Unknown option: ${unknown.join(", ")}`);
  return { root: positional[0] ?? process.cwd(), json: flags.has("--json"), strict: flags.has("--strict"), help: flags.has("--help") };
}

async function main() {
  let options;
  try {
    options = parseArguments(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
    return;
  }

  if (options.help) {
    console.log("Usage: node audit-motion.mjs [project-root] [--json] [--strict]");
    console.log("--strict exits with code 1 when errors or warnings are found.");
    return;
  }

  const report = await auditProject(options.root);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));

  if (options.strict && (report.summary.errors > 0 || report.summary.warnings > 0)) {
    process.exitCode = 1;
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) await main();
