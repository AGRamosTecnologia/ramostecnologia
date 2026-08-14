# Next.js, React, TypeScript, and Tailwind recipes

## Contents

1. Component boundaries
2. Safe GSAP client component
3. Lazy-loading heavy scenes
4. Tailwind integration
5. Media and hydration
6. Lifecycle and navigation
7. Project verification

## 1. Component boundaries

- Keep page structure and static copy in Server Components when possible.
- Mark only the interactive scene or motion wrapper with `"use client"`.
- Pass serializable content/configuration into client components.
- Avoid converting an entire route to a Client Component solely for a hero reveal.
- Keep WebGL, canvas, GSAP measurement, browser media APIs, and observers inside client boundaries.

Suggested shape:

```text
app/page.tsx                         Server page composition
components/hero/hero.tsx             Server/static content wrapper
components/hero/hero-motion.tsx      Small client motion boundary
components/story/story-scene.tsx     Client only when scroll/canvas needs it
```

## 2. Safe GSAP client component

```tsx
"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function HeroMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!root.current) return;

    const context = gsap.context(() => {
      gsap.from("[data-hero-copy]", {
        autoAlpha: 0,
        y: 28,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, root);

    return () => context.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
```

If responsive/reduced-motion branches create animations, use `gsap.matchMedia(root.current)` and `mm.revert()` instead.

## 3. Lazy-loading heavy scenes

Create a client loader when using `ssr: false`:

```tsx
"use client";

import dynamic from "next/dynamic";

const WebGLScene = dynamic(
  () => import("./webgl-scene").then((module) => module.WebGLScene),
  { ssr: false, loading: () => <ScenePoster /> },
);

export function LazyWebGLScene() {
  return <WebGLScene />;
}
```

- Use a stable poster/skeleton with the final aspect ratio.
- Defer below-the-fold heavy scenes until near the viewport when appropriate.
- Do not lazy-load tiny CSS interactions just to follow a pattern.
- Avoid importing Three.js or large animation modules into the global layout.

## 4. Tailwind integration

- Use Tailwind for static states and layout; use inline transforms, CSS variables, or GSAP for continuously changing values.
- Prefer data attributes over arbitrary class mutation when state needs CSS variants.

```tsx
<article data-state={active ? "active" : "idle"} className="transition-opacity data-[state=idle]:opacity-60" />
```

- Avoid `transition-all`; enumerate the properties that should animate.
- Keep shared ease/duration tokens in CSS custom properties or the project’s theme.
- Do not generate dynamic Tailwind class strings that the compiler cannot discover.

## 5. Media and hydration

- Render explicit media dimensions/aspect ratios on the server.
- Do not branch initial markup on `window.innerWidth`; use CSS or render a stable placeholder until a client decision is safe.
- Use `<video>` for actual video. Use `next/image` for supported still-image needs, but draw ordinary decoded image assets to Canvas.
- Mount only the selected heavy media path instead of hiding two decoded variants.
- Keep poster and fallback markup identical enough to avoid hydration/layout jumps.

## 6. Lifecycle and navigation

- Assume effects run, clean up, and run again under React Strict Mode in development.
- Revert component-owned GSAP contexts; disconnect observers; cancel animation frames; remove listeners; dispose rendering resources.
- Do not use global `ScrollTrigger.killAll()` during ordinary component cleanup.
- Refresh ScrollTrigger after known route/layout/media changes, not on every render.
- Preserve anchor navigation and browser scroll restoration when introducing smooth scrolling or route transitions.
- Use module-level state only when behavior should survive client remounts, such as “play once until full reload.” Document that choice.
- Avoid animation setup in render functions.

## 7. Project verification

Discover and use the project’s own scripts. Common checks include:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Also verify:

- no browser API executes during server rendering;
- no hydration warning appears;
- no duplicate ScrollTriggers or canvas loops survive remount;
- dynamic imports preserve a meaningful fallback;
- mobile and reduced-motion paths are exercised;
- route away/back restores a clean layout;
- production behavior matches development without markers.
