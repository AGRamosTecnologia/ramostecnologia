# Motion strategy and effect catalog

## Contents

1. Motion purposes
2. Motion levels
3. Decision matrix
4. Effect catalog
5. Motion-map template
6. Composition rules
7. Anti-patterns

## 1. Motion purposes

Assign every animation at least one purpose:

- **Hierarchy:** direct attention to the next meaningful element.
- **Continuity:** explain where an element came from or where it went.
- **Feedback:** confirm hover, click, success, error, loading, or progress.
- **Narrative:** reveal a sequence, transformation, process, or comparison.
- **Spatial model:** explain relationships between layers, panels, or routes.
- **Atmosphere:** support the brand with restrained ambient movement.

Remove an effect if its only justification is “make it animated” and it competes with reading or action.

## 2. Motion levels

Choose a level before selecting individual effects.

| Level | Signature motion | Supporting motion | Appropriate use |
|---|---:|---:|---|
| Restrained | 0–1 | Minimal | Forms, documentation, dense tools |
| Premium | 1–2 | Subtle | Professional services, health, finance |
| Expressive | 2–3 | Moderate | Portfolios, campaigns, creative brands |
| Cinematic | 2–3 coordinated scenes | Subtle between scenes | Story-led landing pages and launches |

The cinematic level means coordinated storytelling, not maximum movement.

## 3. Decision matrix

| User intent | First choice | Escalate when | Avoid when |
|---|---|---|---|
| Reveal on viewport entry | Intersection Observer + CSS | Timing spans several elements: GSAP | Content would remain hidden if JS fails |
| Precise multi-element sequence | GSAP timeline | Scroll controls progress: ScrollTrigger | Two-state hover can use CSS |
| Animation follows scroll | ScrollTrigger `scrub` | Scene requires exact frames: canvas sequence | Mobile cannot sustain seeking/rendering |
| Hold a scene while copy changes | CSS sticky or ScrollTrigger `pin` | Timeline needs labels and callbacks | Forms or essential long text are trapped |
| Play video once on entry | Intersection Observer | Need labeled timeline control: ScrollTrigger | User explicitly requests manual playback |
| Product/scene frame scrubbing | Video `currentTime` | Seeking is rough: encoded frame sequence | Network/media budget is too small |
| Element moves between layouts | View Transition API or GSAP Flip | Route/framework needs custom lifecycle | Simple opacity transition is enough |
| Subtle depth | Layered CSS parallax | Real camera or shader: Three.js/WebGL | Large movement causes discomfort |
| Cursor-reactive detail | Pointer CSS/GSAP | Surface distortion: shader | Touch is primary or action depends on it |
| Smooth scrolling | Native scroll first | Existing, justified integration | It interferes with keyboard, anchors, or browser behavior |

## 4. Effect catalog

### Scroll and storytelling

- Scrubbed timelines
- Pinning and sticky storytelling
- Layered parallax
- Scroll-driven zoom or dolly illusion
- Horizontal gallery driven by vertical scroll
- Scroll snapping between deliberate scenes
- Stacked-card progression
- Progress indicators and scene labels
- Color-theme interpolation between sections
- Image-to-full-bleed layout transformation
- Before/after comparison controlled by scroll or drag

### Video and image sequences

- Play once on viewport entry
- Scroll-controlled `currentTime`
- Crossfade between clips
- Freeze on final frame
- Clip-path or mask reveal
- Focus-to-sharp transition
- Monochrome-to-color transition
- Video visible through large typography
- Video-to-still seamless handoff
- Canvas frame sequence
- Layered depth from a separated still image

### Text

- Line, word, or character reveal
- Masked line rise
- Kinetic type with changing scale, weight, or position
- Highlight sweep
- Fixed phrase with rotating key terms
- Count-up metrics
- Short typewriter treatment
- Text scramble only for intentionally technical brands

Preserve an accessible unsplit text representation when splitting text visually.

### Components and microinteractions

- Staggered cards
- FLIP layout transitions
- Accordion expansion
- Bento-grid emphasis
- Magnetic buttons
- Directional arrows and underline sweeps
- Hover elevation and spotlight
- Menu transformation on scroll
- Reading progress
- Soft WhatsApp pulse or hop
- Marquee with pause and reduced-motion state
- Modal entry/exit tied to focus management

### Advanced rendering

- WebGL depth and camera movement
- Image displacement or liquid distortion
- Shader wipes
- Particles
- Dynamic lighting
- Cloth, wave, or lens deformation
- Interactive 3D objects

Require a static or lightweight fallback for every advanced rendering effect.

## 5. Motion-map template

Use this before building a complex page:

| Section | Purpose | Trigger | Entry → exit | Technique | Timing/distance | Replay | Mobile | Reduced motion |
|---|---|---|---|---|---|---|---|---|
| Hero | Establish tone | Load | Still → slow reveal | CSS/GSAP | 0.8 s | Once | Shorter travel | Immediate state |
| Story | Explain process | Scroll | Scene A → B → C | ScrollTrigger | 250–400 vh | Reversible | Unpinned cards | Static stack |

Replace example values based on content density and real-device testing. Do not treat them as universal defaults.

## 6. Composition rules

- Establish one focal movement at a time.
- Reuse a small set of eases, distances, and reveal directions.
- Let large movement run slower than small feedback motion.
- Coordinate text with visual change through timeline labels, not unrelated delays.
- Keep calls to action stable while nearby decorative elements move.
- Let sections breathe before and after pinned scenes.
- Make reverse scrolling coherent when using scrub.
- End every video-led scene on a deliberate frame that supports the copy.

## 7. Anti-patterns

- Every section using a different reveal language
- Large parallax behind long reading passages
- Full-page opacity zero before JavaScript initializes
- Scroll-jacking that changes expected wheel/touch distance
- Nested pinned sections without a tested measurement strategy
- Huge scroll distances for little narrative change
- Multiple autoplay videos decoding simultaneously
- Continuous filters, blur, or shadows on large surfaces
- Hover-only information on touch devices
- Infinite carousels or marquees next to forms
- Decorative counters implying fabricated facts
