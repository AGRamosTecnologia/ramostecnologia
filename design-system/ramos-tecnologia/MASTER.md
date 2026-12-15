# Design System Master — Ramos Tecnologia V2

> **LOGIC:** When building a specific section, first check `design-system/ramos-tecnologia/pages/[name].md`.
> If that file exists, its rules **override** this Master file. Otherwise follow the rules below strictly.

---

**Project:** Ramos Tecnologia
**Generated:** 2026-08-14 (skill `ui-ux-pro-max`, query `premium technology studio digital services cinematic dark brazil`)
**Adapted:** 2026-08-14 — see §0
**Design Dials:** Variance 7/10 (Balanced / Modern) · Motion 9/10 (Complex / Cinematic) · Density 4/10 (Standard)
**Stack:** Next.js 16 App Router · React 19 · TypeScript 5 · Tailwind CSS 4 · GSAP 3 + ScrollTrigger

---

## 0. What the skill produced, and what was deliberately adapted

The skill run is the origin of this file. It was **not applied mechanically** — the project brief
requires a specific brand direction, and two of the generated defaults conflicted with it.

| Dimension              | Skill output                                    | Decision                         | Reason                                                                                                                                                                                                                                   |
| ---------------------- | ----------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Style                  | Modern Dark (Cinema Mobile)                     | **Kept**                         | Dark-primary, ambient light, layered depth, `avoid pure #000000` — matches the brief exactly.                                                                                                                                            |
| Pattern                | Storytelling-Driven + Hero-Centric              | **Kept & extended**              | Extended with `Before-After Transformation` (Pains→Solutions) and `FAQ/Documentation Landing` (accordion), both returned by `--domain landing`.                                                                                          |
| Easing                 | Expo.out `cubic-bezier(0.16,1,0.3,1)`           | **Kept as the system easing**    | Single easing family across the whole site produces coherence.                                                                                                                                                                           |
| Motion tier            | Complex (9/10)                                  | **Kept**                         | Brief requires Cinematic with three signature effects.                                                                                                                                                                                   |
| Density                | Standard, 4–64px scale                          | **Kept, extended upward**        | Added `4xl/5xl` steps for cinematic breathing room between intense scenes.                                                                                                                                                               |
| Category detected      | "Photography Studio"                            | **Rejected**                     | Misdetection. The product is a software studio; corrected to Technology / Digital Services.                                                                                                                                              |
| **Palette**            | Purple `#7C3AED` + green `#22C55E` on `#0F172A` | **Rejected and replaced**        | Directly violates the brief (navy/electric blue/gold/champagne) and the project's explicit ban on generic purple gradients. Only `background`/`border` roles survived in spirit.                                                         |
| **Typography**         | Inter for everything                            | **Rejected as-is, restructured** | Single-family Inter reads as an unstyled default. Replaced with the tri-stack pattern the skill itself returned under `SaaS Mobile Boutique` (display + body + mono labels), with a technical geometric display instead of a warm serif. |
| Modal spec             | White surface, 500px                            | **Rejected**                     | White modal on a dark cinematic site breaks the atmosphere and flashes the user. Replaced with an elevated navy surface.                                                                                                                 |
| Input spec             | `#E2E8F0` light border                          | **Rejected**                     | Light-mode assumption. Replaced with dark-surface field tokens.                                                                                                                                                                          |
| Page transition (Flip) | GSAP Flip route transition                      | **Rejected**                     | The site is one-page. There is no route change. (Flip itself ships free in `gsap` 3.15; the rejection is about route transitions.)                                                                                                       |
| Glassmorphism keyword  | present in style keywords                       | **Constrained**                  | Allowed only on the header and modal overlay. Indiscriminate glass is banned by the brief.                                                                                                                                               |
| Primary CTA text       | `--rt-void` text on `--rt-blue` (this file, v1) | **Changed by owner (D5)**        | 2026-12-15: white label kept for brand reasons; the fill moved to a dedicated darker CTA blue (`--color-cta` `#2563EB`) so white passes AA. `--rt-blue` is unchanged for progress, focus and states. See §1.5.                           |

---

## 1. Color

Dark is the only mode. There is no light theme.

### 1.1 Ink scale (backgrounds and surfaces)

| Token              | Hex                      | Usage                                                                 |
| ------------------ | ------------------------ | --------------------------------------------------------------------- |
| `--rt-void`        | `#05070F`                | Deepest ground. Hero base, final CTA base, text **on** electric blue. |
| `--rt-navy-900`    | `#070B18`                | Page background.                                                      |
| `--rt-navy-800`    | `#0B1224`                | Section surface / alternating band.                                   |
| `--rt-navy-700`    | `#111A32`                | Card surface, modal surface, input surface.                           |
| `--rt-navy-600`    | `#1A2542`                | Raised / hover / active card.                                         |
| `--rt-line`        | `rgba(255,255,255,0.08)` | Hairline borders.                                                     |
| `--rt-line-strong` | `rgba(255,255,255,0.14)` | Focused / active borders.                                             |

Never `#000000` (OLED smear — skill note, kept).

### 1.2 Signature and accents

| Token            | Hex                     | Contrast on `--rt-navy-900` | Usage                                                                                                   |
| ---------------- | ----------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `--rt-blue`      | `#2E7BFF`               | **5.05:1**                  | Electric blue. Active state, progress, focus. Not a fill for white text (CTA uses `--color-cta`, §1.5). |
| `--rt-blue-soft` | `#5B9BFF`               | 7.2:1                       | Hover, secondary emphasis.                                                                              |
| `--rt-blue-dim`  | `rgba(46,123,255,0.14)` | —                           | Ambient glow, tinted fills. Never a full-bleed purple/blue gradient.                                    |
| `--rt-gold`      | `#D4AF37`               | **9.35:1**                  | **Rare and pointed.** See budget below.                                                                 |
| `--rt-champagne` | `#E8D9B5`               | **14.07:1**                 | Warm support text, founder scene, quiet emphasis.                                                       |

**Gold budget — hard limit.** Gold appears at most **once per section**, and only as: a hairline
rule, a small index numeral, a single active indicator, or one short eyebrow word. Gold is never a
fill for a large area, never a button background, never a gradient, and never used twice in one viewport.

### 1.3 Text

| Token                | Hex       | Contrast on `--rt-navy-900` | Usage                                                                                               |
| -------------------- | --------- | --------------------------- | --------------------------------------------------------------------------------------------------- |
| `--rt-text`          | `#F4F7FF` | 17.9:1                      | Headings, primary copy.                                                                             |
| `--rt-text-muted`    | `#A9B6D4` | **9.67:1**                  | Body copy, descriptions.                                                                            |
| `--rt-text-dim`      | `#6F7FA6` | **4.93:1**                  | Labels, metadata, captions. Minimum permitted.                                                      |
| `--color-ink-subtle` | `#8391B5` | 5.49:1 on `--rt-navy-700`   | Hints and secondary text on raised surfaces (modals, cards), where `--rt-text-dim` drops to 4.32:1. |

Anything dimmer than `--rt-text-dim` fails AA and is forbidden for text. On `--rt-navy-700`
surfaces, `--rt-text-dim` itself fails (4.32:1): use `--color-ink-subtle` or brighter there.

### 1.4 Semantic

| Token          | Hex       | Usage                                                                               |
| -------------- | --------- | ----------------------------------------------------------------------------------- |
| `--rt-danger`  | `#FF6B6B` | Form errors. Contrast 6.4:1 on navy — error text is never red-on-red or color-only. |
| `--rt-success` | `#4ADE80` | Confirmation feedback only.                                                         |
| `--rt-warning` | `#F0B429` | Unavailable / blocked states (e.g. WhatsApp not configured).                        |

### 1.5 CTA contract

- **Primary CTA (owner decision D5, 2026-12-15):** `--color-cta` `#2563EB` fill + white text
  → **5.17:1**. Hover `--color-cta-hover` `#1D4ED8` → 6.70:1. Active `--color-cta-active`
  `#1E40AF` → 8.72:1. Disabled: solid `--rt-navy-600` fill + `--rt-text-muted` label (7.45:1),
  never opacity. The fill reads 3.80:1 against `--rt-navy-900` (≥ 3:1 graphic).
  White on `--rt-blue` (3.89:1) and on `--rt-blue-soft` (2.77:1) fails — never use `--rt-blue`
  as a button fill with white text.
- **Secondary CTA:** transparent fill, `--rt-line-strong` border, `--rt-text` label.
- **Tertiary / inline:** `--rt-blue-soft` text with a `1px` underline offset.

---

## 2. Typography

Tri-stack. Each family has one job. All self-hosted through `next/font/google` — **no CDN request**,
no `@import`, `display: swap`, latin + latin-ext subsets.

| Role            | Family             | Weights       | Notes                                                                                              |
| --------------- | ------------------ | ------------- | -------------------------------------------------------------------------------------------------- |
| Display         | **Space Grotesk**  | 500, 700      | Headings, hero lines, section titles. Geometric and technical — reads as a studio, not a template. |
| Body / UI       | **Inter**          | 400, 500, 600 | All running copy, buttons, form fields, modal content.                                             |
| Label / eyebrow | **JetBrains Mono** | 500           | Section eyebrows, indices, metadata. Uppercase, `letter-spacing: 0.18em`, size 12px.               |

### Scale (fluid, `clamp()`)

| Token          | Size                             | Line height | Tracking   | Family          |
| -------------- | -------------------------------- | ----------- | ---------- | --------------- |
| `--fs-display` | `clamp(2.75rem, 7vw, 6rem)`      | 0.95        | `-0.03em`  | Display         |
| `--fs-h1`      | `clamp(2.25rem, 5vw, 4rem)`      | 1.02        | `-0.025em` | Display         |
| `--fs-h2`      | `clamp(1.75rem, 3.4vw, 2.75rem)` | 1.1         | `-0.02em`  | Display         |
| `--fs-h3`      | `clamp(1.25rem, 2vw, 1.625rem)`  | 1.2         | `-0.01em`  | Display         |
| `--fs-lead`    | `clamp(1.05rem, 1.6vw, 1.3rem)`  | 1.55        | `0`        | Body            |
| `--fs-body`    | `1rem`                           | 1.65        | `0`        | Body            |
| `--fs-sm`      | `0.9375rem`                      | 1.6         | `0`        | Body            |
| `--fs-label`   | `0.75rem`                        | 1.4         | `0.18em`   | Mono, uppercase |

Body never below 16px. Measure capped at `68ch` for running copy, `52ch` for lead paragraphs.

---

## 3. Spacing, radius, elevation

### Spacing (density 4/10, extended for cinematic rhythm)

| Token         | Value     |
| ------------- | --------- |
| `--space-xs`  | `0.25rem` |
| `--space-sm`  | `0.5rem`  |
| `--space-md`  | `1rem`    |
| `--space-lg`  | `1.5rem`  |
| `--space-xl`  | `2rem`    |
| `--space-2xl` | `3rem`    |
| `--space-3xl` | `4rem`    |
| `--space-4xl` | `6rem`    |
| `--space-5xl` | `9rem`    |

Section vertical rhythm: `clamp(5rem, 10vw, 9rem)`. **Breathing sections** (Positioning strip,
Company) use half rhythm and sit deliberately between the pinned scenes.

### Radius

`--radius-sm 6px` · `--radius-md 10px` · `--radius-lg 16px` · `--radius-xl 24px` · `--radius-frame 20px`

No `border-radius: 9999px` on cards. Pills are reserved for the WhatsApp float and nothing else.

### Elevation

Depth on a dark cinematic surface comes from **light and layering**, not drop shadows.

| Token             | Value                                                                      | Usage                                                   |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------- |
| `--shadow-card`   | `0 18px 40px -24px rgba(0,0,0,0.85)`                                       | Cards at rest.                                          |
| `--shadow-raised` | `0 30px 70px -30px rgba(0,0,0,0.9)`                                        | Active stacked card, modal.                             |
| `--glow-blue`     | `0 0 0 1px rgba(46,123,255,0.28), 0 24px 60px -30px rgba(46,123,255,0.45)` | Focused / active only. **Never ambient on every card.** |

Max **one** glowing element per viewport.

---

## 4. Layout

| Breakpoint | Width       | Behaviour                                                           |
| ---------- | ----------- | ------------------------------------------------------------------- |
| `xs`       | < 480px     | Single column, `--space-md` gutter, pins simplified.                |
| `sm`       | 480–767px   | Single column, `--space-lg` gutter.                                 |
| `md`       | 768–1023px  | Two-column where content justifies it. No horizontal galleries.     |
| `lg`       | 1024–1439px | Full asymmetric grid, pinned scenes active.                         |
| `xl`       | ≥ 1440px    | Container capped at `1280px`; hero and portfolio bleed to `1560px`. |

- Container: `width: min(100% - 2 * gutter, 1280px)`.
- **Asymmetry is the default** for hero, portfolio and founders. Fully centred layouts are
  reserved for the final CTA only — one centred moment in the whole page, so it lands.
- 12-column grid on `lg+`; content blocks intentionally span uneven ranges (e.g. `2/8`, `6/12`).

---

## 5. Component specs

### Buttons

```css
.btn {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
  min-height: 48px;
  padding: 0 1.5rem;
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition:
    background-color 200ms var(--ease),
    color 200ms var(--ease),
    border-color 200ms var(--ease),
    transform 200ms var(--ease);
}

.btn-primary {
  background: var(--color-cta); /* #2563EB — D5 */
  color: #ffffff;
}
.btn-primary:hover {
  background: var(--color-cta-hover); /* #1D4ED8 */
  transform: translateY(-1px);
}
.btn-primary:active {
  background: var(--color-cta-active); /* #1E40AF */
}

.btn-secondary {
  background: transparent;
  color: var(--rt-text);
  border: 1px solid var(--rt-line-strong);
}
.btn-secondary:hover {
  border-color: var(--rt-blue);
  background: var(--rt-blue-dim);
}

.btn:focus-visible {
  outline: 2px solid var(--rt-blue-soft);
  outline-offset: 3px;
}
```

Minimum target 48×48px (exceeds the 44px floor). `transform` only — never animate width/height.
Single exception: the compact header CTA (`.rt-header-cta`) is 44px tall so the symbol, the CTA
and the menu button fit a 360px phone; 44px is still the accessibility floor.

### Cards

```css
.card {
  background: var(--rt-navy-700);
  border: 1px solid var(--rt-line);
  border-radius: var(--radius-lg);
  padding: var(--space-xl);
  box-shadow: var(--shadow-card);
  transition:
    border-color 220ms var(--ease),
    transform 220ms var(--ease);
}
.card:hover {
  border-color: var(--rt-line-strong);
  transform: translateY(-2px);
}
```

No card inside a card. Cards in one group are visually differentiated by **index and content**,
not by six different accent colours.

### Inputs

```css
.field {
  background: var(--rt-navy-800);
  color: var(--rt-text);
  border: 1px solid var(--rt-line);
  border-radius: var(--radius-md);
  min-height: 48px;
  padding: 0.75rem 1rem;
  font-size: 1rem; /* 16px: no iOS zoom */
  transition:
    border-color 180ms var(--ease),
    box-shadow 180ms var(--ease);
}
.field:focus-visible {
  border-color: var(--rt-blue);
  box-shadow: var(--glow-blue);
  outline: none;
}
.field[aria-invalid="true"] {
  border-color: var(--rt-danger);
}
```

Labels are always visible above the field. Placeholder is never the label.

### Modals

```css
.modal-overlay {
  background: rgba(5, 7, 15, 0.78);
  backdrop-filter: blur(8px);
}
.modal {
  background: var(--rt-navy-700);
  border: 1px solid var(--rt-line-strong);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-raised);
  width: min(100% - 2rem, 46rem);
  max-height: 88vh; /* fallback */
  max-height: 88dvh; /* follows the in-app browser toolbar; 92dvh on phones */
  overflow-y: auto;
}
```

`role="dialog"` · `aria-modal="true"` · labelled by its own title · focus trap · Esc (listened
on `document` while open) and overlay close · body scroll locked while open, through a shared
lock counter so stacked or overlapping modals never unlock each other.

**Focus return:** capture the trigger explicitly (`event.currentTarget` from whoever opens the
modal), not only `document.activeElement` — Safari/iOS does not focus a button on click. On close,
if the trigger is gone, hidden or inert, return focus to a coherent fallback (the originating card,
the menu button).

### Accordion (FAQ)

Grid-row transition, never an animated fixed height:

```css
.acc-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 260ms var(--ease);
}
.acc-panel[data-open="true"] {
  grid-template-rows: 1fr;
}
.acc-inner {
  min-height: 0;
  overflow: hidden;
}
```

Real `<button>`, `aria-expanded`, `aria-controls`. Opening must feel instant — 260ms cap.

---

## 6. Motion contract

The temporal system is owned by `build-cinematic-motion`; this section only fixes the **shared tokens**
so motion and visuals stay coherent.

| Token          | Value                                                            |
| -------------- | ---------------------------------------------------------------- |
| `--ease`       | `cubic-bezier(0.16, 1, 0.3, 1)` (expo.out — skill default, kept) |
| `--ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)`                                 |
| `--dur-fast`   | `150ms` (feedback: press, toggle)                                |
| `--dur-base`   | `220ms` (hover, border, colour)                                  |
| `--dur-slow`   | `420ms` (reveal, modal enter)                                    |
| `--dur-scene`  | `800ms` (scene-level composition change)                         |

- Microinteractions 150–300ms. Reveals 400–700ms. Scrubbed scenes are measured in scroll
  distance, not milliseconds.
- Exit is faster than enter (≈0.7×).
- Motion travel: desktop `y: 28–40px`, mobile `y: 14–20px`.
- One focal animation at a time; supporting motion stays quiet.

---

## 7. Iconography

- **SVG only.** Emoji as icons is forbidden.
- One coherent set: **Lucide** geometry (24×24 viewBox, `1.5` stroke, round caps/joins),
  hand-inlined as local components — no icon-library dependency for a handful of glyphs.
- Icons are functional or structural, never decorative confetti in headings.
- Forbidden clichés: robots, digital brains, circuit boards, generic "AI sparkle", floating code.
- Icon-only controls always carry an `aria-label`.

---

## 8. Anti-patterns (enforced)

From the skill, kept: heavy undifferentiated text blocks · poor image showcase · emoji icons ·
missing `cursor: pointer` · layout-shifting hovers · contrast under 4.5:1 · instant (0ms) state
changes · invisible focus states.

Added for this brand: purple or blue gradient unrelated to the brand · indiscriminate
glassmorphism · cards inside cards · excessive glow · stars in every section · blue border on
every element · gradient text everywhere · six identical cards in a row · badges and pills as
decoration · fully centred page · elements floating without purpose · decorative-only animation ·
`fade-up` repeated in every section · scroll hijacking · a layout that is pretty but not operational ·
anything recognisable as an unadapted 21st template.

---

## 9. Product states to cover

Loading · skeleton · empty · error · success · partial result · offline · destructive confirmation ·
long content · filtered-to-zero · **service unavailable** (WhatsApp number not configured: the form
still builds the message and offers "copy" and the Instagram Direct; must keep working when the
env var is empty) · desktop / tablet / mobile.

---

## 10. Pre-delivery checklist

- [ ] No emoji used as an icon; all icons from one coherent SVG set.
- [ ] `cursor: pointer` on every clickable element.
- [ ] All hover/state changes transition in 150–300ms.
- [ ] Text contrast ≥ 4.5:1 everywhere, including over moving backgrounds and during crossfades.
- [ ] Focus visible on every interactive element; focus order matches visual order.
- [ ] Touch targets ≥ 44×44px (project floor: 48px).
- [ ] `prefers-reduced-motion` verified as a designed alternate state, not `animation: none`.
- [ ] Verified at 375px, 768px, 1024px, 1440px.
- [ ] No content hidden behind the fixed header; anchor targets use `scroll-margin-top`.
- [ ] No horizontal scroll at any breakpoint.
- [ ] Gold used at most once per section.
- [ ] At most one glowing element per viewport.
- [ ] Every asset slot renders correctly with the real asset **absent**.
