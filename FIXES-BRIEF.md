# Two fixes

Same rules as before: **app/index.html only** (plus `app/sw.js` only if the update check genuinely needs a handshake there). No backend, no layout changes, English UI, respect `prefers-reduced-motion`. Work on this branch `antigravity-fixes`, delete this file in the same commit, push, then reply with `git diff --stat` and what you changed.

## 1. The "New version available" banner fires on every open

Ahmed opens the app and gets told there is a new version every single time, on the same build. Fix it so it can only fire once per real build:

- Compare the build the page is running against the build the server is serving. The running build is the `build YYYY-MM-DD HH:MM` marker already in the page (`#bld`, `#bldH`). The server's build is the same marker in the freshly deployed `index.html`; fetch it with `cache: 'no-store'` and read the marker out of the HTML. Do not use file timestamps, and do not use the service worker's byte-diff or `registration.update()` alone as the signal.
- When the banner is accepted (Reload tapped), and also whenever the page boots already on the newest id, persist that id on the device (localStorage, e.g. `bldOk`). Never show the banner again for that same id.
- If the comparison can only be made after a new service worker takes control, reload once silently and skip the banner instead of showing it.
- Show the banner only when the ids genuinely differ, and only once per id.
- If the fetch fails (offline), show nothing at all and try again on the next open.

## 2. Theme switch: no squash, and the colours should cross-fade

The dark/light switch in the header currently squashes like the on/off switches. He does not want the squash on that control.

- Remove the squash from the theme (dark/light) switch only. Keep it on the ordinary on/off switches such as the approval switch in Settings.
- Give the theme change itself a short smooth transition: page background, cards, text and icon colours cross-fade over about 200 to 250 ms. It must not delay the tap, and the switch thumb still slides normally.
- Nothing may be left half-changed: no white-on-white, no card or header stuck on the old colour, no flash.
- Respect reduced motion: with it on, the theme swaps instantly and the thumb does not animate.

Check it at phone width: toggle light to dark and back five times in a row, confirm no flash, no lag, and no colour left half-applied on the header, cards or the fixed bottom bar.

## 3. The Reload button does not actually land the new build

He tapped Reload and the banner came back on the next open, so the reload is not landing the new HTML. Most likely the service worker serves the old index.html cache-first, so the served marker stays older than the running comparison and the banner reappears forever.

- Navigation requests for `index.html` and the app's start URL must be network-first, with the cache used only when the network fails. The document that is actually running is the source of the running build id.
- The Reload action must, in this order: tell the waiting service worker `skipWaiting()`, wait for `controllerchange`, then reload with the cache bypassed (a `?v=<build>` query is fine), then persist the new build id so the banner never returns for it.
- If the build id is still different after that reload, do not show the banner again: log it and stop asking. Never loop.
