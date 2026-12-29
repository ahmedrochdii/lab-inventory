# Micro-interactions brief

Same rules as the last task: front end only, **app/index.html only**, do not touch `app/sw.js`, the build marker line, or the backend folder. No layout changes at rest, no new libraries, no new network calls, English UI, and every effect must respect `prefers-reduced-motion: reduce`. Do not touch the Check and Add tiles or their existing animation.

Work on this branch, `antigravity-micro-motion`, and delete this file in the same commit so it never ships. Push when done, then reply with `git diff --stat` and the list of functions and CSS blocks you changed.

Ahmed wants eight micro-interactions:

1. **Toggle squash** - the switch control in Settings (`role="switch"`, class `usrsw`) and any other `role="switch"`. Squash on press, small overshoot on release, thumb slides with a soft curve.

2. **Hold to confirm** - every destructive action. Press and hold about 550ms fills the control and shows "Hold to remove" (right verb each time); releasing early cancels; completing runs exactly what the current `confirm()` guarded. Find them all: revoke a code (`coDel`), remove a contact (`ctDel`), remove a waiting certificate (`certAct('REMOVE')`), remove a person, delete a place, undo or revert a take. Keyboard Enter/Space must still work without holding.

3. **Magnetic button** - filled primary `.btn` buttons only: nudge up to 4px toward the pointer on hover, back on leave, only when `matchMedia('(hover:hover) and (pointer:fine)')` matches.

4. **Tap pill glide** - segmented controls glide their active pill instead of snapping: the 65/24 per page chooser, the place filter row, the theme swatches.

5. **Skeleton handoff** - while materials, places or certificates are loading, show 3 to 6 skeleton rows shaped like the real rows with a soft shimmer, then cross-fade into the real content. Do not change when or how data loads.

6. **Button to progress** - Print, Save colour, Add a person, and any button that waits on the backend shows progress inside itself (indeterminate fill, disabled while running), then restores. No separate spinners.

7. **Origin aware menu** - sheets and menus that open from a control scale and fade in from that control (transform-origin at the trigger), not from the centre.

8. **Search expand** - the search fields on Check, certificates, places and materials grow very slightly on focus and settle back on blur, using transform so nothing else moves.
