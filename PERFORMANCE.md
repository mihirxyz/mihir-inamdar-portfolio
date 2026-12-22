# Portfolio motion benchmark

On this machine the revised site sustained about 60 animation callbacks per second on repeat visits. **The first run had occasional visible stalls.** The longest measured gap was 200 ms on the silk transition at desktop width and 200 ms during project scrolling at phone width.

## Production build

Each cell lists the three runs in order. The first visit in each row started in a new headless Chrome process. Each visit used a separate browser context. The second and third shared the first visit’s browser process.

| Version and viewport | Largest contentful paint in ms | M interaction, Hz | Silk, Hz | Project scroll, Hz |
|---|---|---|---|---|
| [Previous](benchmarks/previous.json) · 1440 × 900 | 1116 / 360 / 280 | 60.1 / 60.1 / 60.1 | 56.4 / 60.1 / 60.0 | 57.9 / 59.5 / 59.9 |
| [Revised](benchmarks/desktop.json) · 1440 × 900 | 952 / 276 / 300 | 60.1 / 60.1 / 60.0 | 54.1 / 60.1 / 60.1 | 54.4 / 59.9 / 60.1 |
| [Revised](benchmarks/narrow.json) · 390 × 844 | 968 / 256 / 256 | 60.1 / 60.0 / 60.1 | 56.4 / 60.1 / 60.0 | 53.7 / 60.0 / 60.1 |

- Median desktop LCP went from 360 to 300 ms in this sample. Initial resource transfers grew from 898,939 to 1,100,920 bytes, mostly the 195,248-byte procedurally woven backdrop. The transfer count sums resource entries before interaction and excludes the HTML navigation.
- The first desktop project scroll fell from 57.9 to 54.4 Hz with the added motion. The next two reached 59.9 and 60.1 Hz. The first desktop run recorded nine intervals above 33.5 ms across all scenes. The first narrow run recorded six. Neither viewport recorded any that long on runs two or three.
- The 95th-percentile interval stayed at or below 17.1 ms in each revised sample. This statistic misses rare stalls. The raw records include gaps above 35 ms as pairs of vertical scroll position and elapsed milliseconds.
- After [an intermediate run](benchmarks/intermediate.json), I deferred the 3D import until the first contentful paint where supported, limited style updates to the affected elements and baked the contour fade into the route drawing. The longest observed main-thread task in the first desktop run dropped from 525 to 103 ms. The remaining scroll gaps did not coincide with recorded long tasks, so their cause remains unconfirmed.
- Unexpected layout shifts summed to 0.000021 on desktop and zero at 390 px over each revised run.

## Reproduce locally

Use installed Chrome with WebGL 2 available. Run each benchmark separately after the build.

```sh
npm run build
npm run measure -- dist desktop 3 1440 900
npm run measure -- dist narrow 3 390 844
```

[The test](tests/measure.mjs) serves the build on loopback and writes JSON to `.qa`. It waits for the WebGL canvas and 1.8 seconds of settling, then samples 2.4 seconds of synthetic pointer motion on the M, 3 seconds scrolling from the top to VAYANI and back, and 5.5 seconds scrolling through the five projects to About. It uses JavaScript animation frame timestamps. Actual displayed frames and physical input latency can differ.

These runs used Chrome 159.0.8154.108 on Windows, AMD Radeon via ANGLE Direct3D 11, device scale factor 1, with no network or CPU throttling. The small viewport used the same desktop GPU. Physical phones, other browser engines and public network conditions remain untested. Three local samples are sensitive to machine load and browser startup.
