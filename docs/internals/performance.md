# Performance

Measured in December 2026 on a production build, with Chrome's CPU slowed 4× to stand in for an average laptop. Numbers are medians of 5 runs.

## Where the time goes

| Moment                   | CPU (4× slower)      | Cause                                                                        |
| ------------------------ | -------------------- | ---------------------------------------------------------------------------- |
| Opening the logic page   | about 1.5 s          | Blockly building the starter workspace: about 330 blocks, roughly 3 ms each. |
| Opening a database page  | about 0.5 s          | React rendering; nothing stands out.                                         |
| Clicks, typing, dragging | under 100 ms, 60 fps | Fine. Dropping a block costs about 40 ms.                                    |

Almost all of the logic page's cost is inside Blockly: measuring each field's text and keeping its accessibility (ARIA) attributes up to date. Both force the browser to recalculate styles. We're on the latest Blockly, and caching text measurement or `getComputedStyle` saved under 15%, so it isn't worth patching. The cost grows with the number of blocks on the canvas.

## What we changed

- **Blocks load gradually.** The editor paints first, then adds one procedure per frame (`appendGradually`), so the page never sits blank. The longest freeze while opening the logic page went from about 1.5 s to 0.2 s. Saving starts once loading finishes, so a half-loaded workspace is never stored.
- **The logic page stays mounted.** `AppLayout` keeps the block editor alive, hidden, while you're on the database pages. Coming back went from 1.1 s to 40 ms. Open menus close when it's hidden, and it resizes when shown.

## What we tried and dropped

- **Splitting the bundle by page.** The first download fell from 474 KB to 132 KB (gzipped), but each page then fetched its code after the main bundle ran. On a throttled network (9 Mbps, 170 ms latency) pages showed up later, not sooner, so the app ships as one bundle.
- **Blockly's text width cache** while loading: no measurable difference.

## Notes

- The dev server is about twice as slow as production: React's development build, and StrictMode mounts the editor twice.
- To profile, use a production build (`vite build --minify false` keeps function names readable), Chrome's CPU throttling, and the Performance panel or `Profiler` over CDP.

## Next options

- A smaller starter workspace would load proportionally faster.
