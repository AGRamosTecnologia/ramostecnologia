#!/usr/bin/env node

import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { auditProject } from "./audit-motion.mjs";

const temporaryRoot = await fs.mkdtemp(path.join(os.tmpdir(), "motion-audit-test-"));

try {
  const broken = path.join(temporaryRoot, "broken");
  await fs.mkdir(path.join(broken, "src"), { recursive: true });
  await fs.writeFile(path.join(broken, "package.json"), JSON.stringify({ dependencies: { gsap: "test" } }));
  await fs.writeFile(path.join(broken, "src", "scene.tsx"), `
    import { useEffect } from "react";
    import { gsap } from "gsap";
    import { ScrollTrigger } from "gsap/ScrollTrigger";
    export function Scene() {
      useEffect(() => {
        gsap.to(".scene", { scrollTrigger: { trigger: ".scene", markers: true } });
      }, []);
      return <video autoPlay loop src="/scene.mp4" />;
    }
  `);

  const brokenReport = await auditProject(broken);
  const brokenRules = new Set(brokenReport.findings.map(({ rule }) => rule));
  for (const expected of [
    "SCROLLTRIGGER_REGISTER",
    "REDUCED_MOTION",
    "GSAP_CLEANUP",
    "DEBUG_MARKERS",
    "VIDEO_AUTOPLAY_MUTED",
    "VIDEO_PLAYS_INLINE",
    "VIDEO_LOOP",
  ]) {
    assert(brokenRules.has(expected), `Expected rule ${expected}`);
  }

  const healthy = path.join(temporaryRoot, "healthy");
  await fs.mkdir(path.join(healthy, "src"), { recursive: true });
  await fs.writeFile(path.join(healthy, "package.json"), JSON.stringify({ dependencies: { gsap: "test" } }));
  await fs.writeFile(path.join(healthy, "src", "scene.tsx"), `
    import { useLayoutEffect } from "react";
    import { gsap } from "gsap";
    import { ScrollTrigger } from "gsap/ScrollTrigger";
    gsap.registerPlugin(ScrollTrigger);
    export function Scene() {
      useLayoutEffect(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.to(".scene", { scrollTrigger: { trigger: ".scene" } });
        });
        return () => mm.revert();
      }, []);
      return <video muted playsInline poster="/poster.webp" src="/scene.mp4" />;
    }
  `);

  const healthyReport = await auditProject(healthy);
  const healthyRules = new Set(healthyReport.findings.map(({ rule }) => rule));
  for (const unexpected of [
    "SCROLLTRIGGER_REGISTER",
    "REDUCED_MOTION",
    "GSAP_CLEANUP",
    "VIDEO_AUTOPLAY_MUTED",
    "VIDEO_LOOP",
  ]) {
    assert(!healthyRules.has(unexpected), `Did not expect rule ${unexpected}`);
  }

  console.log("audit-motion tests passed");
} finally {
  await fs.rm(temporaryRoot, { recursive: true, force: true });
}
