# Reactivity benchmark results

## Environment

| Field | Value |
| --- | --- |
| date | 2026-12-13T17:34:35.428Z |
| cpu | 12th Gen Intel(R) Core(TM) i5-1250P |
| logicalCores | 16 |
| ramGb | 32 |
| os | win32 10.0.26300 x64 |
| node | v22.21.1 |
| chrome | Chrome/158.0.8127.108 |
| quick | false |
| rounds | 5 |
| durationSeconds | 659 |
| ashlar | 2.8.0 |
| ashlarBundleSha256 | e21100f165cab7cf |
| @sveltejs/vite-plugin-svelte | 7.3.3 |
| @vitejs/plugin-vue | 6.1.1 |
| puppeteer-core | 25.1.0 |
| svelte | 5.60.2 |
| vite | 8.4.2 |
| vue | 3.5.47 |
| empty operation, script median (ms) | 0.015 |
| empty operation, total median (ms) | 0.035 |
| lifecycle registrations, ashlar | 60 |
| lifecycle registrations, ashlar-core | 1 |
| lifecycle registrations, ashlar-targeted | 60 |
| lifecycle registrations, ashlar-ln-list | 59 |

## S1 — 10,000 mutations of one value, held in state

| Target | ns per mutation median | ns per mutation p95 | flush median (ms) | flush p95 (ms) | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- |
| ashlar | 22.5 | 43.0 | 0.270 | 0.502 | 54% | 75 |
| ashlar-core | 23.5 | 55.1 | 0.260 | 0.461 | 74% | 75 |
| vue | 100.0 | 129.8 | 0.205 | 0.428 | 56% | 75 |
| svelte | 201.5 | 268.1 | 0.290 | 0.635 | 47% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| vue | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

## S1 — 10,000 mutations of one value, held in an attribute

| Target | ns per mutation median | ns per mutation p95 | flush median (ms) | flush p95 (ms) | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1496.5 | 1772.3 | 38.2 | 45.6 | 53% | 75 |
| ashlar-core | 1479.5 | 1742.2 | 39.8 | 49.7 | 58% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 10000 | 0 | 1 | 1 | 0 | 0 | 10000 |
| ashlar-core | 1 | 10000 | 0 | 1 | 1 | 0 | 0 | 10000 |

## S2a — one source, 1,000 dependents

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 19.9 | 23.5 | 9.210 | 54.3 | 64.1 | 25.7 | 54% | 75 |
| ashlar-core | 10.5 | 12.8 | 4.355 | 46.4 | 54.0 | 19.3 | 59% | 75 |
| vue | 4.440 | 6.411 | 2.340 | 29.7 | 45.2 | 17.3 | 62% | 75 |
| svelte | 2.075 | 3.891 | 1.205 | 28.0 | 38.6 | 13.3 | 90% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1 | 1000 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1 | 1000 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |

## S2b — 1,000 independent cells, one changed

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 3.320 | 4.031 | 1.630 | 4.505 | 5.850 | 2.280 | 56% | 75 |
| ashlar-core | 3.130 | 4.182 | 1.585 | 4.455 | 6.157 | 2.270 | 65% | 75 |
| vue | 2.885 | 3.745 | 1.545 | 4.175 | 5.491 | 2.240 | 49% | 75 |
| svelte | 0.365 | 0.696 | 0.255 | 1.380 | 2.392 | 0.840 | 62% | 75 |
| ashlar-targeted (hand-written) | 0.390 | 0.705 | 0.245 | 1.585 | 2.682 | 0.870 | 55% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1000 | 1 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1000 | 1 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 1000 | 1 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| ashlar-targeted (hand-written) | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |

## S3 — a → b → c → d, and an unrelated z

### a changes

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| vue | 1 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| svelte | — | 0 | 3 | 1 | 1 | 0 | 0 | 0 |

### only z changes

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 2 | 1 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1 | 1 | 0 | 0 | 0 |

## S5 — 1,000 mutations across 10 props and 100 rows

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 3.195 | 4.589 | 1.640 | 6.535 | 9.934 | 3.345 | 68% | 75 |
| ashlar-core | 1.840 | 3.091 | 1.075 | 4.920 | 7.946 | 2.725 | 74% | 75 |
| vue | 3.750 | 5.244 | 1.925 | 6.645 | 10.2 | 3.615 | 63% | 75 |
| svelte | 2.465 | 3.112 | 1.170 | 5.850 | 8.568 | 2.735 | 61% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 110 | 110 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 110 | 110 | 0 | 0 | 0 |
| vue | 1 | 1 | 0 | 110 | 110 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 110 | 110 | 0 | 0 | 0 |

## S5 — net-zero mutation (a → b → a)

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 110 | 0 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 110 | 0 | 0 | 0 | 0 |
| vue | 1 | 1 | 0 | 110 | 0 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 1 | 0 | 0 | 0 | 0 |

## S4 — list of 100

### script, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 4.080 (3.325–9.313) | 1.813 (1.480–5.216) | 1.550 (0.730–2.180) | 2.643 (1.110–4.445) | — | 1.897 (0.845–3.165) |
| updateOne | 0.563 (0.490–1.298) | 0.635 (0.475–1.301) | 0.535 (0.300–0.852) | 0.210 (0.125–0.301) | 0.210 (0.135–0.581) | 0.165 (0.100–0.221) |
| updateEvery10 | 0.770 (0.460–1.181) | 0.655 (0.400–1.031) | 0.657 (0.360–0.972) | 0.323 (0.180–0.519) | 0.510 (0.250–0.763) | 0.253 (0.130–0.412) |
| swap | 0.712 (0.505–1.205) | 0.657 (0.390–1.088) | 0.647 (0.350–1.057) | 0.760 (0.345–1.234) | — | 0.383 (0.210–0.938) |
| prepend | 0.755 (0.475–1.440) | 0.768 (0.425–1.121) | 1.100 (0.560–1.377) | 1.095 (0.575–1.681) | — | 0.375 (0.200–0.536) |
| removeMiddle | 0.610 (0.435–1.147) | 0.673 (0.390–1.120) | 0.820 (0.445–1.246) | 0.790 (0.445–1.178) | — | 0.300 (0.185–0.565) |
| append100 | 4.502 (3.420–10.1) | 2.547 (1.535–5.271) | 1.988 (0.980–2.635) | 2.770 (1.580–5.028) | — | 1.728 (0.665–2.126) |
| replaceAll | 0.823 (0.710–1.947) | 0.870 (0.735–2.220) | 1.212 (0.630–1.814) | 2.022 (1.125–2.953) | — | 1.000 (0.515–1.538) |
| clear | 5.947 (4.955–13.0) | 1.578 (1.095–2.728) | 2.022 (1.135–3.107) | 2.308 (1.150–3.369) | — | 2.100 (1.050–2.735) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 7.285 (6.090–16.7) | 4.905 (4.280–12.4) | 6.815 (3.615–11.8) | 8.405 (3.940–12.1) | — | 8.420 (3.670–12.2) |
| updateOne | 0.837 (0.735–1.754) | 0.930 (0.700–1.798) | 1.012 (0.550–1.367) | 0.595 (0.340–0.870) | 0.670 (0.410–1.153) | 0.528 (0.300–0.679) |
| updateEvery10 | 1.440 (0.850–2.078) | 1.232 (0.780–2.017) | 1.657 (0.850–2.053) | 1.147 (0.545–1.574) | 1.275 (0.690–1.855) | 0.980 (0.480–1.468) |
| swap | 1.313 (0.915–2.181) | 1.277 (0.825–2.072) | 1.415 (0.760–1.869) | 1.657 (0.790–2.198) | — | 1.190 (0.590–1.857) |
| prepend | 1.367 (0.835–2.204) | 1.390 (0.805–1.873) | 1.828 (1.030–2.227) | 1.805 (0.975–2.550) | — | 1.152 (0.675–1.441) |
| removeMiddle | 0.815 (0.590–1.516) | 0.935 (0.550–1.491) | 1.115 (0.625–1.658) | 1.152 (0.655–1.596) | — | 0.635 (0.380–0.940) |
| append100 | 7.623 (6.360–17.9) | 5.938 (4.465–14.0) | 7.612 (4.090–11.3) | 11.0 (4.785–15.2) | — | 8.367 (3.685–12.5) |
| replaceAll | 1.185 (1.000–2.504) | 1.203 (1.020–2.926) | 1.877 (0.985–2.492) | 2.625 (1.475–3.855) | — | 1.570 (0.820–2.266) |
| clear | 6.053 (5.055–13.1) | 1.692 (1.175–2.881) | 2.172 (1.245–3.280) | 2.518 (1.290–3.596) | — | 2.292 (1.180–2.939) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 96% | 166% | 76% | 85% | — | 79% |
| updateOne | 118% | 97% | 69% | 50% | 37% | 39% |
| updateEvery10 | 60% | 70% | 33% | 17% | 69% | 48% |
| swap | 74% | 70% | 52% | 62% | — | 78% |
| prepend | 75% | 50% | 39% | 33% | — | 49% |
| removeMiddle | 81% | 58% | 49% | 68% | — | 50% |
| append100 | 116% | 107% | 51% | 87% | — | 66% |
| replaceAll | 98% | 144% | 64% | 70% | — | 58% |
| clear | 122% | 83% | 51% | 67% | — | 59% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| updateOne | 100 / 1 / 0 / 0 | 100 / 1 / 0 / 0 | 100 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 |
| updateEvery10 | 100 / 10 / 0 / 0 | 100 / 10 / 0 / 0 | 100 / 10 / 0 / 0 | 10 / 10 / 0 / 0 | 10 / 10 / 0 / 0 | 10 / 10 / 0 / 0 |
| swap | 100 / 0 / 2 / 2 | 100 / 0 / 2 / 2 | 100 / 0 / 2 / 2 | 0 / 0 / 2 / 2 | — | 0 / 0 / 2 / 2 |
| prepend | 101 / 0 / 1 / 0 | 101 / 0 / 1 / 0 | 101 / 0 / 1 / 0 | 1 / 0 / 1 / 0 | — | 1 / 0 / 1 / 0 |
| removeMiddle | 100 / 0 / 0 / 1 | 100 / 0 / 0 / 1 | 100 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | — | 0 / 0 / 0 / 1 |
| append100 | 200 / 0 / 100 / 0 | 200 / 0 / 100 / 0 | 200 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| replaceAll | 200 / 1 / 0 / 0 | 200 / 1 / 0 / 0 | 200 / 1 / 0 / 0 | 200 / 1 / 0 / 0 | — | 200 / 1 / 0 / 0 |
| clear | 0 / 0 / 0 / 200 | 0 / 0 / 0 / 200 | 0 / 0 / 0 / 200 | 0 / 1 / 0 / 200 | — | 0 / 1 / 0 / 200 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | — / — | — / — | — / — | — / — | — | — / — |
| updateOne | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes |
| updateEvery10 | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes |
| swap | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| prepend | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| removeMiddle | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| append100 | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| replaceAll | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| clear | — / — | — / — | — / — | — / — | — | — / — |

## S4 — list of 1,000

### script, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 33.7 (30.2–77.6) | 12.8 (11.0–32.6) | 6.768 (5.340–12.8) | 14.6 (12.8–39.1) | — | 11.3 (5.305–16.3) |
| updateOne | 5.870 (3.765–11.2) | 4.765 (3.725–9.624) | 2.450 (1.735–5.034) | 0.212 (0.150–0.374) | 0.297 (0.160–0.478) | 0.220 (0.140–0.381) |
| updateEvery10 | 3.792 (3.345–8.580) | 3.327 (2.740–8.378) | 3.218 (2.250–5.444) | 0.750 (0.605–1.755) | 2.748 (1.480–5.270) | 0.712 (0.385–1.146) |
| swap | 3.063 (2.440–6.665) | 3.048 (2.485–5.592) | 2.418 (1.900–4.634) | 3.292 (2.760–6.325) | — | 0.770 (0.515–1.228) |
| prepend | 2.978 (2.325–6.607) | 2.875 (2.335–6.589) | 4.930 (4.170–11.2) | 4.842 (3.995–9.323) | — | 0.630 (0.420–0.999) |
| removeMiddle | 2.982 (2.415–6.527) | 2.652 (2.210–5.776) | 3.587 (2.700–6.940) | 3.413 (2.880–7.410) | — | 0.657 (0.420–0.920) |
| append100 | 6.457 (5.515–16.6) | 4.232 (3.580–9.300) | 3.145 (2.510–6.356) | 4.570 (3.890–10.2) | — | 1.933 (0.955–3.040) |
| replaceAll | 3.470 (2.855–7.161) | 4.145 (2.875–7.355) | 6.117 (2.970–11.7) | 9.835 (8.465–20.1) | — | 3.670 (1.975–7.244) |
| clear | 31.7 (28.5–70.2) | 6.490 (5.545–14.7) | 6.338 (5.165–13.1) | 5.828 (5.050–10.5) | — | 8.172 (4.590–10.2) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 66.2 (59.5–146.3) | 46.4 (40.0–100.7) | 39.0 (33.3–83.6) | 46.6 (40.4–101.8) | — | 71.1 (34.0–92.0) |
| updateOne | 6.965 (4.650–12.4) | 5.865 (4.795–11.2) | 3.920 (2.725–7.211) | 1.238 (0.875–2.178) | 1.975 (0.910–2.457) | 1.615 (1.010–2.229) |
| updateEvery10 | 6.683 (5.750–16.6) | 6.440 (5.455–14.6) | 6.533 (4.805–12.4) | 3.490 (2.925–9.086) | 8.885 (4.105–13.0) | 5.285 (2.785–8.129) |
| swap | 4.765 (3.785–8.757) | 4.835 (3.695–8.211) | 4.072 (3.095–7.651) | 4.647 (4.245–8.480) | — | 2.725 (1.580–3.667) |
| prepend | 4.402 (3.575–9.361) | 4.303 (3.665–8.571) | 6.635 (5.340–13.4) | 6.565 (5.180–11.4) | — | 2.780 (1.665–3.516) |
| removeMiddle | 4.183 (3.420–8.191) | 3.835 (3.235–7.717) | 5.075 (3.815–9.055) | 4.655 (3.985–9.350) | — | 2.252 (1.340–3.156) |
| append100 | 11.5 (9.695–28.8) | 9.372 (7.875–19.3) | 8.820 (6.815–17.3) | 9.643 (8.010–21.3) | — | 11.6 (5.280–13.8) |
| replaceAll | 4.705 (4.175–9.242) | 5.595 (3.870–9.645) | 7.537 (4.020–13.9) | 11.1 (9.600–22.3) | — | 5.290 (3.035–9.645) |
| clear | 31.8 (28.7–70.3) | 6.607 (5.650–14.9) | 6.470 (5.280–13.3) | 5.968 (5.170–10.8) | — | 8.425 (4.705–10.4) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 116% | 84% | 92% | 143% | — | 88% |
| updateOne | 77% | 100% | 106% | 35% | 56% | 59% |
| updateEvery10 | 123% | 124% | 78% | 117% | 90% | 54% |
| swap | 126% | 85% | 104% | 98% | — | 66% |
| prepend | 124% | 122% | 113% | 92% | — | 60% |
| removeMiddle | 119% | 109% | 102% | 110% | — | 54% |
| append100 | 153% | 107% | 91% | 114% | — | 76% |
| replaceAll | 98% | 93% | 118% | 96% | — | 51% |
| clear | 119% | 113% | 93% | 80% | — | 56% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 1000 / 0 / 1000 / 0 | 1000 / 0 / 1000 / 0 | 1000 / 0 / 1000 / 0 | 1000 / 0 / 1000 / 0 | — | 1000 / 0 / 1000 / 0 |
| updateOne | 1000 / 1 / 0 / 0 | 1000 / 1 / 0 / 0 | 1000 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 |
| updateEvery10 | 1000 / 100 / 0 / 0 | 1000 / 100 / 0 / 0 | 1000 / 100 / 0 / 0 | 100 / 100 / 0 / 0 | 100 / 100 / 0 / 0 | 100 / 100 / 0 / 0 |
| swap | 1000 / 0 / 2 / 2 | 1000 / 0 / 2 / 2 | 1000 / 0 / 2 / 2 | 0 / 0 / 2 / 2 | — | 0 / 0 / 2 / 2 |
| prepend | 1001 / 0 / 1 / 0 | 1001 / 0 / 1 / 0 | 1001 / 0 / 1 / 0 | 1 / 0 / 1 / 0 | — | 1 / 0 / 1 / 0 |
| removeMiddle | 1000 / 0 / 0 / 1 | 1000 / 0 / 0 / 1 | 1000 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | — | 0 / 0 / 0 / 1 |
| append100 | 1100 / 0 / 100 / 0 | 1100 / 0 / 100 / 0 | 1100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| replaceAll | 1100 / 1 / 0 / 0 | 1100 / 1 / 0 / 0 | 1100 / 1 / 0 / 0 | 1100 / 1 / 0 / 0 | — | 1100 / 1 / 0 / 0 |
| clear | 0 / 0 / 0 / 1100 | 0 / 0 / 0 / 1100 | 0 / 0 / 0 / 1100 | 0 / 1 / 0 / 1100 | — | 0 / 1 / 0 / 1100 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | — / — | — / — | — / — | — / — | — | — / — |
| updateOne | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes |
| updateEvery10 | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes |
| swap | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| prepend | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| removeMiddle | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| append100 | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| replaceAll | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| clear | — / — | — / — | — / — | — / — | — | — / — |

## S4 — list of 10,000

### script, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 418.6 (369.9–755.0) | 146.2 (128.4–353.2) | 69.7 (60.2–131.5) | 1556.1 (1151.0–2039.3) | — | 132.1 (66.6–163.6) |
| updateOne | 58.6 (42.6–97.2) | 48.8 (42.6–79.0) | 26.4 (21.7–47.3) | 1.002 (0.615–1.249) | 0.887 (0.515–1.267) | 0.877 (0.595–1.273) |
| updateEvery10 | 50.2 (42.0–83.7) | 43.4 (37.1–75.4) | 32.1 (28.8–55.8) | 12.6 (6.035–15.2) | 27.7 (15.0–36.7) | 6.575 (4.040–9.461) |
| swap | 37.8 (32.6–68.0) | 36.2 (31.2–63.4) | 42.2 (29.9–56.8) | 166.4 (125.7–293.8) | — | 13.0 (6.780–23.3) |
| prepend | 33.4 (30.2–58.6) | 33.5 (29.0–63.8) | 68.3 (50.2–112.2) | 182.4 (151.0–314.0) | — | 7.300 (5.175–9.628) |
| removeMiddle | 33.3 (29.0–55.2) | 30.5 (29.6–57.1) | 57.9 (51.1–89.6) | 156.2 (123.8–255.5) | — | 6.875 (5.090–8.506) |
| append100 | 34.3 (32.2–66.3) | 33.9 (29.5–64.6) | 36.0 (30.7–56.9) | 119.5 (79.5–180.6) | — | 7.433 (5.525–9.411) |
| replaceAll | 31.8 (28.4–54.1) | 31.3 (28.3–59.0) | 41.5 (38.1–75.3) | 433.2 (383.6–763.8) | — | 41.4 (27.6–54.7) |
| clear | 318.8 (291.4–595.9) | 64.3 (58.9–126.0) | 61.1 (55.7–104.0) | 58.5 (49.0–88.7) | — | 82.9 (48.0–93.6) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 806.5 (712.4–1542.1) | 520.6 (446.6–1163.0) | 430.5 (373.0–839.0) | 1974.8 (1545.3–2796.7) | — | 853.7 (415.2–1000.4) |
| updateOne | 67.9 (53.4–111.4) | 56.4 (52.2–91.1) | 36.0 (30.2–61.9) | 11.7 (9.365–16.1) | 13.7 (7.850–18.6) | 14.0 (8.020–15.9) |
| updateEvery10 | 87.3 (73.1–139.6) | 74.5 (64.8–144.0) | 68.7 (60.1–117.0) | 47.9 (34.6–73.1) | 83.6 (45.5–105.7) | 60.6 (31.0–67.8) |
| swap | 47.3 (42.4–83.8) | 48.1 (42.2–79.5) | 53.0 (40.6–73.9) | 178.6 (136.8–310.8) | — | 26.5 (19.0–40.4) |
| prepend | 46.0 (41.7–80.3) | 44.8 (40.8–85.1) | 82.6 (65.3–132.3) | 197.2 (163.2–333.2) | — | 27.6 (17.9–32.1) |
| removeMiddle | 44.2 (38.3–71.8) | 42.8 (38.9–76.6) | 68.5 (64.1–108.0) | 168.7 (137.4–272.7) | — | 24.1 (17.2–26.8) |
| append100 | 49.0 (45.0–90.1) | 48.8 (41.5–90.5) | 50.8 (46.3–82.1) | 138.4 (93.0–207.2) | — | 32.2 (19.1–38.8) |
| replaceAll | 40.9 (38.5–69.2) | 42.6 (38.3–75.8) | 50.8 (48.1–92.2) | 443.2 (394.4–778.6) | — | 57.9 (36.9–72.1) |
| clear | 318.9 (291.6–596.1) | 64.4 (59.0–126.2) | 61.3 (55.9–104.2) | 58.6 (49.1–88.9) | — | 83.1 (48.1–93.8) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 90% | 148% | 95% | 42% | — | 53% |
| updateOne | 85% | 68% | 91% | 30% | 58% | 65% |
| updateEvery10 | 65% | 84% | 83% | 46% | 75% | 75% |
| swap | 83% | 82% | 48% | 90% | — | 45% |
| prepend | 81% | 96% | 82% | 88% | — | 46% |
| removeMiddle | 74% | 89% | 57% | 79% | — | 20% |
| append100 | 95% | 99% | 65% | 74% | — | 33% |
| replaceAll | 76% | 90% | 84% | 71% | — | 43% |
| clear | 94% | 103% | 73% | 61% | — | 44% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 10000 / 0 / 10000 / 0 | 10000 / 0 / 10000 / 0 | 10000 / 0 / 10000 / 0 | 10000 / 0 / 10000 / 0 | — | 10000 / 0 / 10000 / 0 |
| updateOne | 10000 / 1 / 0 / 0 | 10000 / 1 / 0 / 0 | 10000 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 |
| updateEvery10 | 10000 / 1000 / 0 / 0 | 10000 / 1000 / 0 / 0 | 10000 / 1000 / 0 / 0 | 1000 / 1000 / 0 / 0 | 1000 / 1000 / 0 / 0 | 1000 / 1000 / 0 / 0 |
| swap | 10000 / 0 / 2 / 2 | 10000 / 0 / 2 / 2 | 10000 / 0 / 2 / 2 | 0 / 0 / 2 / 2 | — | 0 / 0 / 2 / 2 |
| prepend | 10001 / 0 / 1 / 0 | 10001 / 0 / 1 / 0 | 10001 / 0 / 1 / 0 | 1 / 0 / 1 / 0 | — | 1 / 0 / 1 / 0 |
| removeMiddle | 10000 / 0 / 0 / 1 | 10000 / 0 / 0 / 1 | 10000 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | — | 0 / 0 / 0 / 1 |
| append100 | 10100 / 0 / 100 / 0 | 10100 / 0 / 100 / 0 | 10100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| replaceAll | 10100 / 1 / 0 / 0 | 10100 / 1 / 0 / 0 | 10100 / 1 / 0 / 0 | 10100 / 1 / 0 / 0 | — | 10100 / 1 / 0 / 0 |
| clear | 0 / 0 / 0 / 10100 | 0 / 0 / 0 / 10100 | 0 / 0 / 0 / 10100 | 0 / 1 / 0 / 10100 | — | 0 / 1 / 0 / 10100 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | — / — | — / — | — / — | — / — | — | — / — |
| updateOne | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes |
| updateEvery10 | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes | yes / yes |
| swap | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| prepend | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| removeMiddle | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| append100 | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| replaceAll | yes / yes | yes / yes | yes / yes | yes / yes | — | yes / yes |
| clear | — / — | — / — | — / — | — / — | — | — / — |

## S4 — list of 1,000, ln-list — not equivalent DOM: windowed

### script, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 6.967 (3.605–10.4) |
| updateOne | 0.500 (0.285–0.699) |
| updateEvery10 | 1.065 (0.460–1.493) |
| swap | 0.885 (0.545–1.182) |
| prepend | 0.890 (0.560–1.927) |
| removeMiddle | 0.508 (0.320–0.772) |
| append100 | 0.613 (0.315–0.961) |
| replaceAll | 0.530 (0.275–0.747) |
| clear | 3.933 (2.305–5.933) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 11.7 (5.955–16.8) |
| updateOne | 0.512 (0.290–0.714) |
| updateEvery10 | 1.813 (0.810–2.507) |
| swap | 1.495 (0.860–2.011) |
| prepend | 1.540 (0.970–2.718) |
| removeMiddle | 0.825 (0.530–1.248) |
| append100 | 1.002 (0.565–1.469) |
| replaceAll | 0.540 (0.280–0.762) |
| clear | 4.133 (2.450–6.181) |

### round spread of script

| Operation | ashlar-ln-list |
| --- | --- |
| create | 79% |
| updateOne | 65% |
| updateEvery10 | 75% |
| swap | 52% |
| prepend | 110% |
| removeMiddle | 75% |
| append100 | 74% |
| replaceAll | 66% |
| clear | 89% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / 0 / 82 / 1 |
| updateOne | — / 0 / 0 / 0 |
| updateEvery10 | — / 8 / 0 / 0 |
| swap | — / 0 / 1 / 1 |
| prepend | — / 0 / 1 / 1 |
| removeMiddle | — / 0 / 0 / 0 |
| append100 | — / 0 / 0 / 0 |
| replaceAll | — / 0 / 0 / 0 |
| clear | — / 0 / 0 / 81 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / — |
| updateOne | yes / yes |
| updateEvery10 | yes / yes |
| swap | yes / yes |
| prepend | yes / yes |
| removeMiddle | yes / yes |
| append100 | yes / yes |
| replaceAll | yes / yes |
| clear | — / — |

## S4 — list of 10,000, ln-list — not equivalent DOM: windowed

### script, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 8.027 (4.105–11.5) |
| updateOne | 0.623 (0.320–0.950) |
| updateEvery10 | 1.292 (0.685–1.656) |
| swap | 1.110 (0.825–1.568) |
| prepend | 1.240 (0.740–1.784) |
| removeMiddle | 0.675 (0.330–0.845) |
| append100 | 0.948 (0.500–1.554) |
| replaceAll | 0.835 (0.520–1.284) |
| clear | 4.120 (2.385–5.545) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 13.9 (6.625–18.9) |
| updateOne | 0.627 (0.325–0.967) |
| updateEvery10 | 1.905 (1.330–2.470) |
| swap | 1.657 (1.180–2.187) |
| prepend | 1.968 (1.160–2.590) |
| removeMiddle | 1.067 (0.540–1.270) |
| append100 | 1.380 (0.775–2.006) |
| replaceAll | 0.850 (0.525–1.305) |
| clear | 4.435 (2.570–5.837) |

### round spread of script

| Operation | ashlar-ln-list |
| --- | --- |
| create | 83% |
| updateOne | 71% |
| updateEvery10 | 50% |
| swap | 64% |
| prepend | 78% |
| removeMiddle | 53% |
| append100 | 68% |
| replaceAll | 84% |
| clear | 56% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / 0 / 82 / 1 |
| updateOne | — / 0 / 0 / 0 |
| updateEvery10 | — / 8 / 0 / 0 |
| swap | — / 0 / 1 / 1 |
| prepend | — / 0 / 1 / 1 |
| removeMiddle | — / 0 / 0 / 0 |
| append100 | — / 0 / 0 / 0 |
| replaceAll | — / 0 / 0 / 0 |
| clear | — / 0 / 0 / 81 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / — |
| updateOne | yes / yes |
| updateEvery10 | yes / yes |
| swap | yes / yes |
| prepend | yes / yes |
| removeMiddle | yes / yes |
| append100 | yes / yes |
| replaceAll | yes / yes |
| clear | — / — |

## Extra nodes and attributes after creating 100 rows

| Target | comments | empty text nodes | attributes |
| --- | --- | --- | --- |
| ashlar | 0 | 0 | 201 |
| ashlar-core | 0 | 0 | 201 |
| vue | 0 | 2 | 0 |
| svelte | 0 | 2 | 0 |
| ashlar-targeted (hand-written) | 0 | 0 | 201 |
| svelte-raw (hand-tuned) | 0 | 2 | 0 |

## S6 — mount and unmount 1,000 components

### mount

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 59.6 | 129.4 | 47.3 | 94.5 | 200.9 | 73.3 | 116% | 100 |
| ashlar-core | 22.0 | 53.5 | 14.1 | 57.9 | 127.9 | 40.4 | 137% | 100 |
| vue | 11.0 | 22.6 | 7.170 | 44.9 | 78.1 | 32.0 | 93% | 100 |
| svelte | 12.8 | 28.6 | 8.930 | 44.1 | 93.9 | 32.0 | 100% | 100 |

### unmount

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 41.9 | 84.7 | 30.3 | 42.0 | 84.9 | 30.4 | 94% | 100 |
| ashlar-core | 9.965 | 16.2 | 6.565 | 10.2 | 16.4 | 6.660 | 73% | 100 |
| vue | 7.018 | 16.4 | 5.285 | 7.137 | 16.6 | 5.395 | 84% | 100 |
| svelte | 5.495 | 9.329 | 4.325 | 5.635 | 9.561 | 4.445 | 71% | 100 |

### heap retained by the measured cycles, after forced GC

| Target | JS median (KB) | JS max (KB) | DOM median (KB) | DOM max (KB) | visits |
| --- | --- | --- | --- | --- | --- |
| ashlar | 57.9 | 58.4 | 15.3 | 27.9 | 5 |
| ashlar-core | 2.9 | 3.1 | 12.3 | 13.9 | 5 |
| vue | 209.2 | 209.8 | 114.9 | 120.2 | 5 |
| svelte | 82.5 | 85.9 | 20.8 | 23.3 | 5 |

### effect runs when the source changes

| Target | while 1,000 are mounted | after unmount |
| --- | --- | --- |
| ashlar | 1000 | 0 |
| ashlar-core | 1000 | 0 |
| vue | 1000 | 0 |
| svelte | 1000 | 0 |
