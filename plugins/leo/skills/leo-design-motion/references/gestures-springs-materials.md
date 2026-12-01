# Gestures, springs, materials

## Springs
- Use a spring when motion can be interrupted, follows a drag, or should feel alive. Springs keep velocity when retargeted; duration-based animations restart.
- Describe it as `{ type: "spring", duration: 0.5, bounce: 0.2 }` (easier to reason about) or mass, stiffness and damping when you need control. Keep bounce between 0.1 and 0.3 and avoid it in most UI; use it for drag-to-dismiss and playful moments.
- Tying a visual to the pointer with no spring feels artificial. Smooth decorative pointer-tracking with a spring; a functional chart gets no animation at all.

## Direct manipulation and interruptibility
- Respond at once and track the finger 1:1 while it is down; latency kills the sense of touch.
- Everything stays interruptible: a new touch or Escape reverses from the current position, never from the start.
- Prefer behaviour (a spring that reacts) over a fixed animation.

## Drag, momentum, velocity
- Dismiss on velocity as well as distance: `velocity = |distance| / elapsedMs`; a flick above about 0.11 dismisses regardless of distance.
- Hand the release velocity to the spring so there is no seam between drag and animation.
- Project momentum: animate to where the gesture is going, not where the finger stopped.
- Past a boundary apply friction (the further, the less it moves) instead of a hard stop: rubber-banding.
- Capture the pointer once dragging starts, and ignore extra touch points after the drag begins.
- Hint in the direction of the gesture (a handle, a peek).

## Spatial consistency
- Enter and leave on the same path in reverse (a toast that enters from the bottom leaves to the bottom), so swipe-to-dismiss feels expected.
- Anchor origins to the trigger; keep symmetric paths.

## Materials and depth
- Translucency (blur plus tint) conveys hierarchy: the layer on top is more opaque, content behind stays legible.
- Pair motion with sound or haptics where the platform offers them, never as the only signal.

## Typography
- Optical sizing: larger text gets tighter tracking and leading, small text looser.
- Large titles, grouped lists and restrained accent colour give the Apple feel.

## The eight foundations
Feedback, spatial consistency, restraint, consistency, hierarchy, affordance, forgiveness (undo, interrupt) and delight in proportion to how rarely it appears.
