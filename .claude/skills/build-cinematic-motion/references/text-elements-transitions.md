# Text, elements, microinteractions, and transitions

## Contents

1. Progressive entry reveals
2. Split-text semantics
3. Image and text masks
4. Cards and accordions
5. Counters and progress
6. Magnetic and pointer effects
7. Marquees and ambient motion
8. View and page transitions
9. Selection rules

## 1. Progressive entry reveals

Use Intersection Observer when an element only needs to animate once as it enters. Keep content visible unless enhancement initializes.

```css
[data-motion-ready="true"] [data-reveal]:not(.is-visible) {
  opacity: 0;
  transform: translateY(1.5rem);
}

[data-reveal] {
  transition:
    opacity 600ms cubic-bezier(.2, .7, .2, 1),
    transform 600ms cubic-bezier(.2, .7, .2, 1);
}

[data-reveal].is-visible {
  opacity: 1;
  transform: none;
}
```

```ts
const root = document.querySelector<HTMLElement>("[data-reveal-root]");
const items = root?.querySelectorAll<HTMLElement>("[data-reveal]") ?? [];

root?.setAttribute("data-motion-ready", "true");

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  }
}, { threshold: 0.18 });

items.forEach((item) => observer.observe(item));
```

Disconnect the observer during component cleanup. Use one observer for elements sharing thresholds.

## 2. Split-text semantics

When splitting a heading into words or characters, preserve one coherent accessible name:

```tsx
<h2 aria-label="Movimento que devolve confiança">
  {"Movimento que devolve confiança".split(" ").map((word, index) => (
    <span aria-hidden="true" className="inline-block overflow-hidden" key={`${word}-${index}`}>
      <span data-word className="inline-block">{word}&nbsp;</span>
    </span>
  ))}
</h2>
```

- Animate words or lines before individual characters for professional-service pages.
- Keep selection/copy behavior acceptable when text matters.
- Do not apply scramble, typewriter, or character motion to long paragraphs.
- Avoid generating unstable keys from only the word when words repeat.

## 3. Image and text masks

### Line reveal

Wrap each visual line in `overflow: hidden`, then animate its inner span from `yPercent: 110` to `0`. Recompute only when line wrapping changes; do not split by guessed character counts.

### Clip-path image reveal

```css
.image-reveal {
  clip-path: inset(0 100% 0 0 round 1.25rem);
}
```

Animate toward `inset(0 0% 0 0 round 1.25rem)`. Use a simpler opacity fallback when clip-path performance is poor on the target surface.

### Video or image inside text

Use `background-clip: text` for decorative headings only. Preserve readable text contrast or an alternate representation; do not place critical copy exclusively inside moving imagery.

## 4. Cards and accordions

### Staggered cards

- Reveal a coherent row/group with one timeline.
- Keep stagger short enough that the last card does not feel delayed.
- On mobile, shorten or remove stagger when cards extend below the viewport.

### Stacked cards

Use CSS sticky cards for simple stacking. Use ScrollTrigger only when scale, opacity, copy, or scene labels must coordinate. Ensure normal document flow remains understandable without sticky support.

### Animated accordion

Prefer a grid-row transition over animating an unknown fixed height:

```css
.accordion-grid {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 320ms ease;
}

.accordion-grid[data-open="true"] {
  grid-template-rows: 1fr;
}

.accordion-content {
  min-height: 0;
  overflow: hidden;
}
```

Keep button semantics, `aria-expanded`, `aria-controls`, and focus behavior correct.

## 5. Counters and progress

- Animate counters only when the values are true and meaningful.
- Announce the final value, not every intermediate frame, to assistive technology.
- Render the final value in markup and treat interpolation as visual enhancement.
- Use a transform-based scale bar or CSS custom property for scroll progress; do not rerender React on every scroll event.

## 6. Magnetic and pointer effects

Apply only for fine pointers and when reduced motion is not requested:

```ts
const canMagnetize = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
```

- Move an inner decorative layer, not the hit target’s layout box.
- Keep travel small and return smoothly on `pointerleave`.
- Use `requestAnimationFrame` or GSAP quick setters for frequent pointer updates.
- Preserve hover, focus-visible, active, and touch feedback without magnetism.
- Never make a button evade the cursor.

## 7. Marquees and ambient motion

- Duplicate content only for the visual loop; hide duplicate groups from assistive technology.
- Pause on hover/focus when users need to inspect content.
- Stop under reduced motion and expose a static, wrapped list.
- Avoid infinite motion next to forms, pricing, medical claims, or long reading.
- Use ambient grain, light, or float effects sparingly and avoid large animated filters.

## 8. View and page transitions

Feature-detect same-document View Transitions:

```ts
function updateView(commit: () => void) {
  if (!("startViewTransition" in document)) {
    commit();
    return;
  }

  document.startViewTransition(() => commit());
}
```

Use unique `view-transition-name` values for simultaneously rendered elements. Preserve focus, scroll restoration, and route lifecycle. Provide a direct state update when unsupported.

```css
::view-transition-group(root) {
  animation-duration: 360ms;
  animation-timing-function: cubic-bezier(.2, .7, .2, 1);
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*) {
    animation-duration: 1ms;
  }
}
```

Use GSAP Flip when the same live elements change layout and the native snapshot model is not appropriate. Do not stack View Transitions and Flip on the same state change without a clear ownership boundary.

## 9. Selection rules

| Effect | Good fit | Poor fit |
|---|---|---|
| Word/line reveal | Hero and section headings | Dense body copy |
| Text scramble | Technical/experimental identity | Health, legal, trust-heavy copy |
| Magnetic button | Premium desktop CTA accent | Mobile-first or essential action movement |
| Card tilt | Portfolio/product preview | Dense service or pricing grid |
| Accordion motion | FAQ/service details | Content that should remain directly scannable |
| Marquee | Logos or short ambient labels | Essential information |
| View transition | Preserving spatial context | Navigation requiring immediate, static response |
| Counter | Verified metrics | Decorative or invented authority numbers |
