# Advanced WebGL, Three.js, shaders, and depth

## Contents

1. Escalation criteria
2. Architecture
3. Effect families
4. Lifecycle and disposal
5. Performance controls
6. Fallback design
7. Release gates

## 1. Escalation criteria

Use WebGL or Three.js only when at least one requirement cannot be expressed convincingly with DOM, CSS, Canvas 2D, or video:

- real camera movement through depth;
- interactive lighting or 3D geometry;
- image displacement, refraction, liquid distortion, or custom shader wipe;
- large particle systems;
- texture deformation tied continuously to pointer or scroll;
- a true 3D product/object experience.

Do not escalate for ordinary parallax, card tilt, clip reveals, gradients, grain, or simple zoom.

## 2. Architecture

- Isolate the scene in its own client component.
- Dynamically load the rendering code when the scene approaches the viewport.
- Keep a poster or DOM composition underneath as the fallback and first paint.
- Drive one normalized progress value from ScrollTrigger into camera, uniforms, or object transforms.
- Mutate scene objects directly inside the render loop; do not use React state per frame.
- Keep semantic text and actions in DOM layers, not embedded into the canvas texture.
- Separate scene construction, resize, update, render, pause, and dispose responsibilities.

Conceptual progress bridge:

```ts
const state = { progress: 0 };

ScrollTrigger.create({
  trigger: section,
  start: "top top",
  end: "+=300%",
  scrub: true,
  onUpdate: ({ progress }) => {
    state.progress = progress;
  },
});

function render() {
  camera.position.z = lerp(6, 2.5, state.progress);
  material.uniforms.uProgress.value = state.progress;
  renderer.render(scene, camera);
}
```

## 3. Effect families

| Effect | Primary mechanism | Lightweight fallback |
|---|---|---|
| Liquid image distortion | Displacement texture/shader | Clip-path reveal or crossfade |
| Lens/refraction | Fragment shader | Gradient/blur overlay |
| 3D photo depth | Separated planes and camera | CSS layered parallax |
| Particles | Buffer geometry/GPU points | Static grain or sparse DOM dots |
| Dynamic lighting | Lights/materials or shader | Pre-rendered image/video |
| Shader wipe | Progress uniform | CSS mask/clip-path |
| Interactive object | Mesh + raycasting | Video turntable or image gallery |
| Cloth/wave | Vertex displacement | Subtle transform/parallax |

## 4. Lifecycle and disposal

On unmount or permanent scene exit:

- cancel animation frames;
- remove resize, pointer, visibility, and media listeners;
- kill only the scene’s ScrollTrigger instances;
- dispose geometries;
- dispose materials, including arrays of materials;
- dispose owned textures and render targets;
- dispose controls and post-processing passes;
- dispose the renderer and release references;
- remove the canvas if it was appended imperatively.

Pause the render loop while the document is hidden or the scene is far offscreen. Resume without creating a second loop.

## 5. Performance controls

- Cap device-pixel ratio instead of mirroring extreme screens.
- Reduce geometry, texture resolution, particles, post-processing, and shadow quality on mobile.
- Avoid allocating vectors, arrays, textures, or materials inside the frame loop.
- Reuse render targets and typed arrays.
- Resize only when dimensions actually change.
- Prefer one canvas/renderer per coordinated experience.
- Profile GPU and main-thread cost independently.
- Test thermal behavior over sustained scrolling, not only the first seconds.
- Stop rendering a static scene when nothing changes.

## 6. Fallback design

Provide a fallback for:

- `prefers-reduced-motion: reduce`;
- WebGL unavailable or context lost;
- low-power/mobile mode selected by the project;
- dynamic import failure;
- texture or model failure;
- slow connection before scene readiness.

The fallback must preserve the message and call to action. A poster plus ordinary copy is often better than an empty loading canvas.

## 7. Release gates

Do not ship the advanced scene until all are true:

- [ ] The effect has a narrative or product purpose.
- [ ] The first paint does not wait on the 3D bundle.
- [ ] DOM content remains semantic and accessible.
- [ ] Reduced-motion and failure fallbacks are verified.
- [ ] Mobile quality is deliberately reduced or replaced.
- [ ] The scene pauses offscreen and on document hide.
- [ ] Cleanup releases animation and GPU resources.
- [ ] Production profiling shows acceptable behavior on a mid-range device.
