# Performance, accessibility, responsive behavior, and QA

## Contents

1. Progressive enhancement
2. Reduced motion
3. Rendering performance
4. Media performance
5. Responsive and touch behavior
6. Accessibility rules
7. Test matrix
8. Release checklist

## 1. Progressive enhancement

- Render complete semantic content before animation initializes.
- Use animation to move from a valid base state to an enhanced state.
- Add an enhancement class only after the motion runtime is ready if initial hiding is unavoidable.
- Provide a static poster, still frame, or ordinary layout when video, canvas, or WebGL fails.
- Feature-detect newer browser APIs and keep the non-animated state functional.
- Avoid coupling essential navigation, form submission, or content access to an animation callback.

## 2. Reduced motion

Treat reduced motion as a designed variant, not a blanket `animation: none` afterthought.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
  }

  [data-ambient-motion],
  [data-parallax],
  [data-marquee] {
    animation: none !important;
    transform: none !important;
  }
}
```

- Remove scrub, parallax, large zoom, spinning, continuous motion, and rapid spatial travel.
- Preserve state changes using immediate swaps or brief opacity transitions when acceptable.
- Show all copy from pinned stories in normal document flow.
- Replace scroll-controlled video with a poster or optionally user-controlled playback.
- Do not remove meaningful loading, success, or error feedback; simplify it.

For GSAP, use `gsap.matchMedia()` conditions and revert them during cleanup.

## 3. Rendering performance

- Prefer `transform` and `opacity` for high-frequency changes.
- Batch DOM reads before writes. Do not repeatedly call geometry APIs inside raw scroll handlers.
- Use `requestAnimationFrame` for pointer-driven updates and mutable refs instead of React state per frame.
- Avoid animating large-area blur, backdrop-filter, box-shadow, width, height, top, or left unless measured and justified.
- Apply `will-change` shortly before expensive motion and remove it afterward. Do not promote the entire page.
- Limit simultaneous pinned, scrubbed, canvas, and video scenes.
- Pause ambient animation, video, canvas, and render loops when offscreen or when the document is hidden.
- Lazy-load code and media below the fold.
- Profile production builds on a mid-range mobile device, not only a desktop development machine.

Measure the project’s existing performance baseline before and after motion. Prefer project-specific budgets over invented universal numbers.

## 4. Media performance

- Set explicit aspect ratio or dimensions to prevent layout shift.
- Supply a poster that matches the intended first or fallback frame.
- Use `preload="metadata"` by default for below-the-fold video; escalate intentionally.
- Provide formats supported by the project’s browser matrix.
- Encode scrubbed media for frequent, predictable seeking; if size or decoding becomes unacceptable, use a frame sequence or simpler treatment.
- Avoid loading desktop and mobile hero media simultaneously.
- Do not decode multiple background videos merely because they are hidden with CSS.
- Pause and release resources when a scene leaves the lifecycle permanently.
- Test cold cache, throttled network, and metadata arriving after the section is already visible.

## 5. Responsive and touch behavior

- Replace cursor-dependent effects with ordinary pressed/focus feedback on touch.
- Prefer normal vertical flow over pinning on small screens when content height or browser chrome makes pinning unstable.
- Recalculate scroll measurements after fonts, images, orientation, and responsive layout settle.
- Ensure horizontal scroll scenes do not block native vertical gestures.
- Keep tap targets stable; do not move them away from the pointer during activation.
- Shorten travel distance and reduce stagger on small screens.
- Test address-bar collapse, dynamic viewport units, safe areas, and orientation change.

## 6. Accessibility rules

- Preserve DOM order and heading hierarchy even when visual order moves.
- Keep keyboard focus visible and never place it inside an inert outgoing view.
- Manage focus and restore the trigger for animated modals and drawers.
- Do not communicate status, sequence, or selection through movement alone.
- Pause, stop, or hide non-essential continuous motion when it competes with reading.
- Provide controls for meaningful audio or video. Never rely on autoplay audio.
- Preserve text contrast throughout crossfades and moving backgrounds.
- Prevent flashes and rapid high-contrast alternation.
- For visually split text, expose one coherent accessible label and hide decorative fragments from assistive technology.
- Ensure sticky or pinned content does not cover zoomed text at high browser zoom.

## 7. Test matrix

| Dimension | Minimum checks |
|---|---|
| Viewport | Wide desktop, narrow laptop, phone portrait, phone landscape |
| Input | Mouse wheel, trackpad, touch, keyboard, scrollbar drag |
| Preference | Normal and reduced motion |
| Lifecycle | Initial load, resize, route away/back, hot reload/Strict Mode |
| Network | Warm cache, cold cache, throttled media |
| Browser | Project-supported Chromium, WebKit, and Firefox paths |
| Content | Short and long copy, missing optional media, localization expansion |
| Accessibility | Focus order, zoom, screen-reader naming, contrast during motion |

## 8. Release checklist

- [ ] Every effect has a purpose and owner section.
- [ ] No essential content depends on animation completion.
- [ ] Reduced-motion variant is verified, not merely coded.
- [ ] Touch and mobile have deliberate behavior.
- [ ] React lifecycle cleanup leaves no duplicate instances or pin spacers.
- [ ] Videos have poster, aspect ratio, loading strategy, and failure fallback.
- [ ] ScrollTrigger markers and debug logs are removed.
- [ ] Production build passes.
- [ ] Performance is compared with the pre-motion baseline.
- [ ] The final report names effects, dependencies, fallbacks, and checks.
