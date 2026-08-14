# Video, scroll scrubbing, and frame sequences

## Contents

1. Choose a media technique
2. Prepare HTML video
3. Play once per document load
4. Scrub video with ScrollTrigger
5. Crossfade, masks, and final frames
6. Canvas frame sequences
7. Mobile and reduced-motion fallbacks
8. Failure diagnosis

## 1. Choose a media technique

| Requirement | Technique |
|---|---|
| Start when visible and finish normally | Intersection Observer + `video.play()` |
| Play only once until full reload | Module-level play registry + Intersection Observer |
| Advance and reverse with scroll | ScrollTrigger tweening `currentTime` |
| Exact frame response | Canvas image sequence |
| Blend two scenes | Stacked videos with opacity timeline |
| Reveal through a shape | CSS `clip-path`, mask, or shader |
| Complex depth/distortion | WebGL texture or shader |

Start with video. Escalate to frame sequences only after testing seeking on target devices.

## 2. Prepare HTML video

```tsx
<video
  ref={videoRef}
  muted
  playsInline
  preload="metadata"
  poster="/media/scene-poster.webp"
  className="h-full w-full object-cover"
>
  <source src="/media/scene.webm" type="video/webm" />
  <source src="/media/scene.mp4" type="video/mp4" />
</video>
```

- Use `muted` and `playsInline` for ambient/autoplay-compatible behavior.
- Do not add `loop` when the request says play once.
- Set aspect ratio or dimensions to avoid layout shift.
- Use a deliberate poster and final frame.
- Encode media for the project’s target browsers and delivery path.
- For frequent random seeking, use shorter keyframe intervals and test the size/decoding tradeoff. Move MP4 metadata for progressive playback when the encoding pipeline supports it.
- Avoid loading hidden desktop and mobile videos together.

## 3. Play once per document load

A module-level set survives React remounts and client-side route revisits but resets on a full page reload.

```tsx
"use client";

import { useEffect, useRef } from "react";

const playedInThisDocument = new Set<string>();

export function PlayOnceVideo({ id, src, poster, finalFrame }: {
  id: string;
  src: string;
  poster: string;
  finalFrame: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const alreadyPlayed = useRef(playedInThisDocument.has(id)).current;

  useEffect(() => {
    const video = ref.current;
    if (!video || alreadyPlayed || playedInThisDocument.has(id)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || playedInThisDocument.has(id)) return;

        void video.play().then(() => {
          playedInThisDocument.add(id);
          observer.unobserve(video);
        }).catch(() => {
          // Keep the poster and allow a manual or later retry.
        });
      },
      { threshold: 0.45 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [alreadyPlayed, id]);

  return alreadyPlayed
    ? <img src={finalFrame} alt="" aria-hidden="true" />
    : <video ref={ref} src={src} poster={poster} muted playsInline preload="metadata" />;
}
```

Normal non-looping video remains on its final decoded frame in the current mount. The explicit `finalFrame` preserves that final visual when the route remounts after the play registry has been consumed. Extract it from the actual final frame so the handoff is not visible. If the video component should replay whenever the route is revisited, use component state instead of a module registry. If it must persist across reloads, use storage only after the user explicitly requests that behavior.

## 4. Scrub video with ScrollTrigger

Wait for metadata so `duration` is valid. Track and kill asynchronously created instances explicitly.

```tsx
useLayoutEffect(() => {
  const section = sectionRef.current;
  const video = videoRef.current;
  if (!section || !video) return;

  let tween: gsap.core.Tween | undefined;
  let trigger: ScrollTrigger | undefined;

  const setup = () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;

    tween = gsap.to(video, {
      currentTime: Math.max(0, video.duration - 0.05),
      ease: "none",
      paused: true,
    });

    trigger = ScrollTrigger.create({
      trigger: section,
      animation: tween,
      start: "top top",
      end: "+=300%",
      scrub: 0.5,
      pin: true,
      invalidateOnRefresh: true,
    });
  };

  if (video.readyState >= 1) setup();
  else video.addEventListener("loadedmetadata", setup, { once: true });

  return () => {
    video.removeEventListener("loadedmetadata", setup);
    trigger?.kill();
    tween?.kill();
  };
}, []);
```

- Use a stable poster before metadata arrives.
- Test reverse seeking and fast scrollbar dragging, not only slow wheel input.
- If seeking stalls, re-encode for scrub or use a frame sequence.
- Keep copy and scene states synchronized with one timeline or shared progress source.
- Replace pin/scrub with a still or ordinary playback under reduced motion.

## 5. Crossfade, masks, and final frames

### Crossfade

Stack scenes in the same frame and animate opacity. Pause or unload the outgoing clip after the fade if it no longer contributes.

```ts
timeline
  .to(sceneA, { autoAlpha: 0, duration: 0.4 })
  .fromTo(sceneB, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, "<");
```

### Mask or clip reveal

```css
.scene-mask {
  clip-path: inset(0 100% 0 0 round 1.5rem);
}
```

```ts
gsap.to(mask, {
  clipPath: "inset(0 0% 0 0 round 1.5rem)",
  ease: "power3.inOut",
});
```

### Freeze at the end

Normal non-looping video remains on its final decoded frame. For deterministic presentation, seek to a small offset before `duration` after metadata rather than relying on an exact terminal timestamp. Keep the poster/fallback visually compatible.

## 6. Canvas frame sequences

Use when the scroll must map to exact frames and scrubbed video cannot seek smoothly.

Core mapping:

```ts
const frame = Math.round(progress * (frameCount - 1));
drawFrame(frame);
```

Implementation requirements:

- Size the canvas for CSS dimensions multiplied by a capped device-pixel ratio.
- Draw with `object-fit: cover` or `contain` math intentionally.
- Preload the first frame and a small neighborhood first; continue the rest opportunistically.
- Cancel stale requests when the user scrolls quickly.
- Keep one render per animation frame.
- Define filename padding and frame count explicitly.
- Handle missing frames and decoding errors without blanking the section.
- Generate responsive sequences or a reduced frame count when the payload is large.
- Redraw after resize and orientation change.
- Use a poster or representative frame for reduced motion.

Do not put hundreds of frames into the main JavaScript bundle. Serve them as media assets with appropriate caching.

## 7. Mobile and reduced-motion fallbacks

- Prefer ordinary video playback or a still image on devices where repeated seeking is unstable.
- Remove long pin distances on small screens; stack narrative copy normally.
- Use `poster` plus a manual play control when autoplay is blocked or the content is meaningful.
- Never make text available only at a specific video timestamp.
- Avoid ambient video when data or battery cost is disproportionate to the value.

## 8. Failure diagnosis

| Symptom | Inspect | Response |
|---|---|---|
| Black frame before play | Poster and first decoded frame | Add compatible poster and source |
| Video opens fullscreen on mobile | Missing `playsInline` | Add `playsInline`; test device |
| Autoplay promise rejects | Sound/policy/user gesture | Keep muted or offer control |
| Scrub jumps between frames | Keyframe interval/codec | Re-encode or use frame sequence |
| Duration is `NaN` | Metadata not loaded | Wait for `loadedmetadata` |
| Video replays after component remount | Local-only played state | Use stable document-level registry |
| Two videos download on mobile | Both variants mounted | Render/select one source path |
| Scroll feels blocked | Long pin or heavy decoding | Shorten/unpin/simplify fallback |
