# GSAP and ScrollTrigger patterns

## Contents

1. Setup and lifecycle
2. Entry reveals
3. Scrubbed timelines
4. Pinning and sticky stories
5. Horizontal scenes
6. Responsive conditions
7. FLIP and layout transitions
8. Refresh and media
9. Common failures

## 1. Setup and lifecycle

Install only when the project does not already provide GSAP:

```bash
npm install gsap
```

Register plugins in a browser-executed module:

```ts
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
```

In React, scope selectors and revert everything on unmount. `gsap.matchMedia()` already creates a GSAP context, so do not nest an unnecessary `gsap.context()` inside it.

```tsx
"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function MotionSection() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!root.current) return;

    const mm = gsap.matchMedia(root.current);

    mm.add(
      {
        desktop: "(min-width: 768px)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, reduceMotion } = context.conditions as {
          desktop: boolean;
          reduceMotion: boolean;
        };

        if (reduceMotion) {
          gsap.set("[data-reveal]", { clearProps: "all" });
          return;
        }

        gsap.from("[data-reveal]", {
          autoAlpha: 0,
          y: desktop ? 36 : 18,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
        });
      },
    );

    return () => mm.revert();
  }, []);

  return <section ref={root}>{/* semantic content */}</section>;
}
```

Use `useLayoutEffect` when initial measurement or pre-paint setup prevents a visible jump. Keep server-rendered content readable if the effect never initializes.

## 2. Entry reveals

Use one trigger per coherent group, not necessarily one per child:

```ts
gsap.from(items, {
  y: 28,
  autoAlpha: 0,
  duration: 0.7,
  stagger: 0.08,
  ease: "power3.out",
  scrollTrigger: {
    trigger: group,
    start: "top 82%",
    once: true,
  },
});
```

Use `once: true` when replay would distract or contradict the brief. Use a reversible timeline only when scrolling backward should restore narrative context.

## 3. Scrubbed timelines

Build one labeled timeline for a scene. With scrub, tween durations define proportions of scroll distance rather than literal seconds.

```ts
const timeline = gsap.timeline({
  scrollTrigger: {
    trigger: scene,
    start: "top top",
    end: "+=280%",
    scrub: 0.6,
    invalidateOnRefresh: true,
  },
});

timeline
  .addLabel("intro")
  .from(copyA, { autoAlpha: 0, yPercent: 20 })
  .to(copyA, { autoAlpha: 0, yPercent: -12 }, "+=0.5")
  .addLabel("detail")
  .from(copyB, { autoAlpha: 0, yPercent: 20 })
  .to(visual, { scale: 1.08 }, "intro");
```

- Use a numeric scrub for a soft catch-up; use `true` for direct coupling.
- Set the total experience with `start` and `end`; set scene proportions with tween durations and labels.
- Keep the reverse path intelligible.
- Avoid React state updates in `onUpdate`; write to refs or CSS custom properties.

## 4. Pinning and sticky stories

Pin a stable wrapper and animate its children:

```ts
const timeline = gsap.timeline({
  scrollTrigger: {
    trigger: section,
    pin: frame,
    start: "top top",
    end: "+=320%",
    scrub: 0.7,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  },
});
```

- Do not animate transforms on the pinned node itself; animate a child.
- Avoid pinning long essential text or interactive forms.
- Prefer ordinary `position: sticky` when no GSAP timeline must control the pinned interval.
- For nested pinning, simplify first. Use `pinnedContainer` only after understanding the measurement relationship.
- Create a normal-flow mobile version if dynamic viewport height makes the pinned scene fragile.

## 5. Horizontal scenes

Drive an inner track horizontally while the outer section remains vertical:

```ts
const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

gsap.to(track, {
  x: () => -distance(),
  ease: "none",
  scrollTrigger: {
    trigger: section,
    start: "top top",
    end: () => `+=${distance()}`,
    pin: true,
    scrub: 0.6,
    invalidateOnRefresh: true,
  },
});
```

- Preserve vertical touch gestures.
- Do not hide information beyond a horizontal scene when JavaScript fails.
- Stack panels vertically for reduced motion and commonly for narrow mobile.

## 6. Responsive conditions

Use `gsap.matchMedia()`, not deprecated `ScrollTrigger.matchMedia()`:

```ts
const mm = gsap.matchMedia(scope);

mm.add(
  {
    desktop: "(min-width: 960px)",
    touch: "(pointer: coarse)",
    reduceMotion: "(prefers-reduced-motion: reduce)",
  },
  ({ conditions }) => {
    const { desktop, touch, reduceMotion } = conditions as Record<string, boolean>;
    if (reduceMotion) return;

    if (desktop && !touch) createPinnedStory();
    else createSimpleReveals();
  },
);
```

Call `mm.revert()` during component cleanup. Any custom listeners created inside the condition still need explicit removal.

## 7. FLIP and layout transitions

Use FLIP when the same elements move between two DOM layouts:

```ts
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

const state = Flip.getState(items);
applyNewLayout();
Flip.from(state, {
  duration: 0.7,
  ease: "power2.inOut",
  absolute: true,
  stagger: 0.04,
});
```

Preserve focus and DOM meaning. Do not visually reorder interactive elements in a way that conflicts with keyboard order.

## 8. Refresh and media

- Let fonts and intrinsic media dimensions settle before relying on measurements.
- Use `invalidateOnRefresh: true` for function-based geometry.
- Call `ScrollTrigger.refresh()` after a known layout-changing event, not continuously.
- Remove every media listener on unmount.
- Use `markers: true` only during development.
- If integrating a third-party smooth scroller, follow its official ScrollTrigger bridge and test anchors, keyboard, touch, back/forward restoration, and reduced motion.

## 9. Common failures

| Symptom | Likely cause | Correction |
|---|---|---|
| Duplicate animations in development | Missing React cleanup under Strict Mode | Scope with context/matchMedia and revert |
| Pin jumps or measures incorrectly | Transform on ancestor/pin or late layout change | Stabilize layout, pin wrapper, refresh after media |
| Production plugin disappears | ScrollTrigger not registered | Call `gsap.registerPlugin(ScrollTrigger)` |
| Mobile scene traps scroll | Desktop pin logic reused on touch | Replace with normal-flow mobile version |
| Selector animates other components | Global selector | Scope to component root/ref |
| Scrub feels too long | Excessive `end` distance | Match distance to narrative change |
| Scroll handler janks React | State update every frame | Use GSAP/ref/CSS custom property |
| Cleanup breaks other pages | Global `ScrollTrigger.killAll()` | Revert only the owning context/instances |
