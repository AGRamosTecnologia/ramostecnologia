---
name: build-cinematic-motion
description: Plan, implement, audit, and refine purposeful motion design for websites and web apps, including scroll-driven narratives, GSAP and ScrollTrigger, HTML5 video playback and scrubbing, canvas frame sequences, text and element reveals, microinteractions, page transitions, and optional WebGL or Three.js effects. Use when a request asks for a cinematic site, animations on scroll, video that follows scrolling, parallax, pinned or sticky storytelling, smooth motion, animated text/cards/buttons, richer interaction, or diagnosis and optimization of existing web motion. Especially suitable for React, Next.js, TypeScript, and Tailwind projects; coordinate with any active UI/UX skill and preserve its design system.
---

# Build Cinematic Motion

Create motion that clarifies hierarchy, guides attention, provides feedback, or advances a story. Treat spectacle as a design tool, not a default.

## Follow the workflow

### 1. Establish the project contract

- Read repository instructions and inspect the existing stack, dependencies, components, media, styles, and Git state before changing code.
- Preserve the visual system and content hierarchy established by the project or an active UI/UX skill. Let that skill own layout, typography, color, usability, and conversion decisions; own temporal behavior and implementation quality here.
- Infer a motion brief from the request and existing design. Ask only when the missing choice materially changes scope, such as whether a hero video should play once or scrub with scroll.
- Record explicit requirements for replay, loop, sound, scroll direction, mobile behavior, and reduced motion. Never silently convert “play once” into looping or “animate on entry” into scroll scrubbing.

### 2. Inspect before selecting tools

- Run `node <skill-dir>/scripts/audit-motion.mjs <project-root>` when modifying an existing project.
- Prefer existing dependencies and patterns when they satisfy the brief.
- Use the lightest sufficient technique:
  1. CSS transitions or keyframes for local state and simple entrances.
  2. Intersection Observer for viewport entry, lazy activation, and play-once behavior.
  3. GSAP for orchestrated timelines, transforms, stagger, and precise sequencing.
  4. ScrollTrigger for scrub, pin, snap, scroll progress, and sticky storytelling.
  5. HTML video or canvas frame sequences for scroll-directed scenes.
  6. WebGL or Three.js only when depth, shaders, particles, or distortion are essential.
- Do not install a library solely for a single effect that native CSS or browser APIs can implement cleanly.

### 3. Create a motion map

Before complex implementation, make a compact table with these columns:

| Section | Narrative purpose | Trigger | Effect | Technique | Mobile fallback | Reduced-motion state |
|---|---|---|---|---|---|---|

- Choose two or three signature effects for a landing page. Let supporting motion remain quiet and consistent.
- Define entry and exit states, duration or scroll distance, easing, overlap, replay behavior, and fallback.
- Avoid simultaneous focal animations competing for attention.
- Read [motion-strategy.md](references/motion-strategy.md) for the catalog, decision matrix, motion levels, and mapping template.

### 4. Load only the required implementation reference

| Need | Read |
|---|---|
| GSAP timelines, ScrollTrigger, scrub, pin, horizontal scroll, FLIP | [gsap-scrolltrigger.md](references/gsap-scrolltrigger.md) |
| Video play-once, video scrub, crossfade, masks, frame sequences | [scroll-video.md](references/scroll-video.md) |
| Text reveals, cards, counters, magnetic buttons, page transitions | [text-elements-transitions.md](references/text-elements-transitions.md) |
| Next.js App Router, React lifecycle, TypeScript, Tailwind integration | [nextjs-recipes.md](references/nextjs-recipes.md) |
| Three.js, WebGL, shaders, particles, liquid distortion, depth | [advanced-webgl.md](references/advanced-webgl.md) |
| Performance, accessibility, responsive fallbacks, QA | [performance-accessibility.md](references/performance-accessibility.md) |

Do not load advanced references unless the requested effect needs them.

### 5. Implement progressively

- Keep semantic content visible when JavaScript fails. Prefer enhancing a readable base state instead of hiding the entire page before hydration.
- Isolate browser-only motion in the smallest practical client boundary.
- Scope selectors to the component. In React, clean up timelines, ScrollTriggers, observers, event listeners, animation frames, media listeners, and WebGL resources on unmount.
- Use `transform` and `opacity` for frequent animation. Animate layout or filters only when the visual result justifies their cost.
- Use `gsap.matchMedia()` or equivalent responsive conditions. Do not use deprecated `ScrollTrigger.matchMedia()`.
- Provide separate mobile logic when pinning, horizontal motion, video seeking, or cursor interaction becomes fragile on touch devices.
- Make `prefers-reduced-motion: reduce` an alternate design state: preserve content and meaning while removing scrub, large travel, parallax, auto-motion, and flashes.
- Preserve focus, reading order, keyboard access, contrast, and user control. Never make scroll progress the only way to access essential information.

### 6. Verify behavior and quality

- Run the project’s formatter, lint, typecheck, tests, and production build when available.
- Re-run `audit-motion.mjs`; use `--strict` after reviewing false positives.
- Test at least desktop, narrow mobile, touch behavior, keyboard navigation, reduced motion, slow network, route revisit, resize, and back/forward navigation.
- Verify no duplicate timelines appear under React Strict Mode and no stale pin spacers remain after navigation.
- Verify videos under cold load: poster, metadata delay, autoplay policy, seeking, final frame, and fallback.
- Use development markers for ScrollTrigger, then remove them from production.
- Report implemented effects, dependencies added, mobile/reduced-motion behavior, and verification performed.

## Enforce non-negotiable guardrails

- Do not add motion merely to fill empty space.
- Do not combine smooth-scroll interception, scroll snapping, and heavy pinning without testing their interaction.
- Do not attach unthrottled layout reads or React state updates to raw scroll events.
- Do not animate the pinned element itself; animate a child when ScrollTrigger measurements must remain stable.
- Do not use infinite motion near reading or form areas unless it pauses or becomes static under reduced motion.
- Do not scrub long-GOP video and assume seeking will be smooth; prepare the media or use a frame sequence.
- Do not ship desktop-only cursor effects as required interactions.
- Do not globally kill ScrollTriggers owned by unrelated components.
- Do not overwrite existing motion conventions or user changes without inspection.

## Use the bundled audit

```bash
node <skill-dir>/scripts/audit-motion.mjs <project-root>
node <skill-dir>/scripts/audit-motion.mjs <project-root> --json
node <skill-dir>/scripts/audit-motion.mjs <project-root> --strict
```

Treat findings as review prompts, not infallible diagnoses. Inspect the referenced code before changing it.
