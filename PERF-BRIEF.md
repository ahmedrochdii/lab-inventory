# 120 Hz brief

Ahmed's phone is 120 Hz and he judges the app by how smooth it feels. Everything in this branch and in anything you build after it must hold 120 fps, which means a frame every ~8 ms.

Rules:
- Animate **transform and opacity only**. Nothing that triggers layout or paint per frame: no animating width, height, top, left, margin, padding, box-shadow, filter, blur, or background-position.
- Add `will-change` or a `translateZ(0)` promotion only while a layer is actually moving, and remove it when the animation ends, so memory does not grow.
- No layout reads inside scroll or rAF loops (`offsetHeight`, `getBoundingClientRect`, `scrollTop`). Measure once, cache the number, and use a `ResizeObserver` if the layout can change.
- Scroll and touch listeners are `{ passive: true }`. No long synchronous work on the main thread; split anything heavy.
- Long lists (All materials, the places list, the brand list) use `content-visibility: auto` with a sensible `contain-intrinsic-size`, or simple windowing, so scrolling does not paint the whole page.
- Page transitions stay on transform and opacity; never swap a class on the whole document that changes layout.
- Respect `prefers-reduced-motion: reduce` throughout, as now.

Measure it, do not assume. In the Chromium you test with, open the performance panel and record three things: a page transition (home to All materials and back), a scroll through All materials, and the theme switch. Confirm no frame over about 8 ms on the compositor/animation thread and no dropped frames, and reply with the numbers you measured for each of the three.
