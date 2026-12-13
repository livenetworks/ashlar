# Reactivity benchmark results

## Environment

| Field | Value |
| --- | --- |
| date | 2026-12-11T06:51:03.231Z |
| cpu | 12th Gen Intel(R) Core(TM) i5-1250P |
| logicalCores | 16 |
| ramGb | 32 |
| os | win32 10.0.26300 x64 |
| node | v22.21.1 |
| chrome | Chrome/158.0.8127.108 |
| quick | false |
| rounds | 5 |
| durationSeconds | 647 |
| ashlar | 2.8.0 |
| ashlarBundleSha256 | bfca764a7354b2b2 |
| @sveltejs/vite-plugin-svelte | 7.3.3 |
| @vitejs/plugin-vue | 6.1.1 |
| puppeteer-core | 25.1.0 |
| svelte | 5.60.2 |
| vite | 8.4.2 |
| vue | 3.5.47 |
| empty operation, script median (ms) | 0.010 |
| empty operation, total median (ms) | 0.020 |
| lifecycle registrations, ashlar | 60 |
| lifecycle registrations, ashlar-core | 1 |
| lifecycle registrations, ashlar-targeted | 60 |
| lifecycle registrations, ashlar-ln-list | 59 |

## S1 — 10,000 mutations of one value, held in state

| Target | ns per mutation median | ns per mutation p95 | flush median (ms) | flush p95 (ms) | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- |
| ashlar | 16.0 | 35.4 | 0.170 | 0.236 | 26% | 75 |
| ashlar-core | 14.5 | 35.6 | 0.135 | 0.209 | 38% | 75 |
| vue | 54.0 | 66.4 | 0.100 | 0.221 | 19% | 75 |
| svelte | 118.0 | 154.0 | 0.160 | 0.376 | 18% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| vue | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

## S1 — 10,000 mutations of one value, held in an attribute

| Target | ns per mutation median | ns per mutation p95 | flush median (ms) | flush p95 (ms) | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- |
| ashlar | 775.0 | 822.5 | 18.5 | 19.2 | 3% | 75 |
| ashlar-core | 752.0 | 784.8 | 20.1 | 20.8 | 1% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 10000 | 0 | 1 | 1 | 0 | 0 | 10000 |
| ashlar-core | 1 | 10000 | 0 | 1 | 1 | 0 | 0 | 10000 |

## S2a — one source, 1,000 dependents

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 8.330 | 9.709 | 7.770 | 22.5 | 24.5 | 21.1 | 5% | 75 |
| ashlar-core | 4.040 | 4.538 | 3.615 | 17.9 | 19.2 | 16.4 | 5% | 75 |
| vue | 2.430 | 3.098 | 2.150 | 16.1 | 17.3 | 14.9 | 9% | 75 |
| svelte | 1.430 | 1.647 | 1.250 | 13.7 | 14.8 | 12.9 | 11% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1 | 1000 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1 | 1000 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |

## S2b — 1,000 independent cells, one changed

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 9.665 | 10.3 | 9.160 | 23.1 | 24.8 | 21.7 | 3% | 75 |
| ashlar-core | 5.565 | 8.599 | 5.110 | 19.1 | 24.8 | 17.8 | 28% | 75 |
| vue | 1.620 | 2.097 | 1.480 | 2.370 | 3.363 | 2.105 | 5% | 75 |
| svelte | 0.295 | 0.447 | 0.240 | 0.905 | 1.723 | 0.780 | 17% | 75 |
| ashlar-targeted (hand-written) | 0.255 | 0.351 | 0.220 | 1.000 | 1.626 | 0.795 | 20% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 1000 | 1 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| ashlar-targeted (hand-written) | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |

## S3 — a → b → c → d, and an unrelated z

### a changes

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 3 | 2 | 2 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 3 | 2 | 2 | 0 | 0 | 0 |
| vue | 1 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| svelte | — | 0 | 3 | 1 | 1 | 0 | 0 | 0 |

### only z changes

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 3 | 2 | 2 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 3 | 2 | 2 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 2 | 1 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1 | 1 | 0 | 0 | 0 |

## S5 — 1,000 mutations across 10 props and 100 rows

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 4.375 | 4.830 | 4.245 | 7.330 | 8.082 | 7.120 | 2% | 75 |
| ashlar-core | 1.565 | 1.795 | 1.515 | 4.670 | 5.106 | 4.410 | 1% | 75 |
| vue | 2.160 | 2.588 | 1.885 | 4.160 | 4.689 | 3.530 | 18% | 75 |
| svelte | 1.460 | 1.857 | 1.135 | 3.230 | 4.008 | 2.540 | 16% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 110 | 110 | 100 | 100 | 0 |
| ashlar-core | 1 | 0 | 0 | 110 | 110 | 100 | 100 | 0 |
| vue | 1 | 1 | 0 | 110 | 110 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 110 | 110 | 0 | 0 | 0 |

## S5 — net-zero mutation (a → b → a)

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 110 | 110 | 100 | 100 | 0 |
| ashlar-core | 1 | 0 | 0 | 110 | 110 | 100 | 100 | 0 |
| vue | 1 | 1 | 0 | 110 | 0 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 1 | 0 | 0 | 0 | 0 |

## S4 — list of 100

### script, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 3.075 (2.980–3.214) | 1.343 (1.175–1.669) | 0.817 (0.715–0.995) | 1.292 (1.100–1.520) | — | 0.930 (0.800–1.157) |
| updateOne | 4.082 (3.975–4.337) | 1.415 (1.335–1.648) | 0.323 (0.280–0.393) | 0.140 (0.110–0.165) | 0.145 (0.110–0.411) | 0.110 (0.090–0.138) |
| updateEvery10 | 4.127 (4.020–4.474) | 1.433 (1.350–1.844) | 0.375 (0.320–0.453) | 0.190 (0.165–0.238) | 0.258 (0.215–0.356) | 0.145 (0.125–0.188) |
| swap | 4.160 (4.020–4.506) | 1.465 (1.355–1.811) | 0.400 (0.320–0.549) | 0.393 (0.330–0.530) | — | 0.245 (0.205–0.318) |
| prepend | 4.335 (4.210–4.673) | 1.495 (1.390–1.881) | 0.590 (0.500–0.746) | 0.623 (0.530–0.715) | — | 0.223 (0.180–0.299) |
| removeMiddle | 4.313 (4.125–4.966) | 1.488 (1.355–1.773) | 0.492 (0.435–0.576) | 0.500 (0.395–0.598) | — | 0.212 (0.185–0.266) |
| append100 | 7.377 (7.165–8.072) | 2.567 (2.395–2.946) | 1.120 (0.970–1.306) | 1.595 (1.350–1.800) | — | 0.765 (0.680–0.899) |
| replaceAll | 8.407 (8.210–11.4) | 2.900 (2.685–3.332) | 0.720 (0.620–0.923) | 1.315 (1.150–1.530) | — | 0.565 (0.500–0.780) |
| clear | 5.370 (5.105–8.628) | 1.215 (1.115–1.313) | 1.190 (1.050–1.329) | 1.277 (1.140–1.381) | — | 1.145 (0.990–1.425) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 5.838 (5.675–6.185) | 4.098 (3.930–4.471) | 3.720 (3.535–4.454) | 4.200 (3.930–4.607) | — | 3.893 (3.580–4.746) |
| updateOne | 6.960 (6.745–7.287) | 4.260 (4.130–4.626) | 0.575 (0.495–0.693) | 0.360 (0.305–0.430) | 0.432 (0.355–1.012) | 0.325 (0.290–0.416) |
| updateEvery10 | 7.107 (6.925–7.515) | 4.425 (4.235–5.059) | 0.835 (0.735–0.946) | 0.560 (0.500–0.689) | 0.715 (0.600–1.163) | 0.515 (0.460–0.675) |
| swap | 7.195 (6.935–7.538) | 4.547 (4.285–4.958) | 0.802 (0.685–0.955) | 0.810 (0.670–0.971) | — | 0.665 (0.565–0.779) |
| prepend | 7.457 (7.275–7.785) | 4.605 (4.350–5.306) | 0.985 (0.880–1.289) | 1.015 (0.905–1.158) | — | 0.657 (0.535–0.800) |
| removeMiddle | 7.425 (7.115–8.077) | 4.603 (4.360–4.953) | 0.680 (0.605–0.780) | 0.700 (0.570–0.815) | — | 0.407 (0.360–0.468) |
| append100 | 13.3 (12.9–14.5) | 8.695 (8.225–10.4) | 4.397 (4.030–4.816) | 4.867 (4.475–5.353) | — | 4.047 (3.765–4.677) |
| replaceAll | 14.6 (14.1–19.5) | 8.275 (7.980–9.170) | 1.098 (0.925–1.353) | 1.730 (1.470–1.981) | — | 0.920 (0.810–1.222) |
| clear | 5.467 (5.195–8.732) | 1.295 (1.195–1.400) | 1.295 (1.145–1.441) | 1.375 (1.235–1.491) | — | 1.255 (1.085–1.558) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 3% | 12% | 16% | 20% | — | 19% |
| updateOne | 5% | 5% | 12% | 13% | 119% | 14% |
| updateEvery10 | 6% | 7% | 21% | 13% | 33% | 17% |
| swap | 5% | 16% | 23% | 22% | — | 14% |
| prepend | 8% | 5% | 17% | 12% | — | 19% |
| removeMiddle | 7% | 8% | 15% | 12% | — | 16% |
| append100 | 5% | 5% | 13% | 9% | — | 10% |
| replaceAll | 4% | 4% | 16% | 17% | — | 15% |
| clear | 5% | 4% | 13% | 9% | — | 16% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| updateOne | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 100 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 |
| updateEvery10 | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 100 / 10 / 0 / 0 | 10 / 10 / 0 / 0 | 10 / 10 / 0 / 0 | 10 / 10 / 0 / 0 |
| swap | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 100 / 0 / 2 / 2 | 0 / 0 / 2 / 2 | — | 0 / 0 / 2 / 2 |
| prepend | 101 / 100 / 101 / 100 | 101 / 100 / 101 / 100 | 101 / 0 / 1 / 0 | 1 / 0 / 1 / 0 | — | 1 / 0 / 1 / 0 |
| removeMiddle | 100 / 100 / 100 / 101 | 100 / 100 / 100 / 101 | 100 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | — | 0 / 0 / 0 / 1 |
| append100 | 200 / 100 / 200 / 100 | 200 / 100 / 200 / 100 | 200 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| replaceAll | 200 / 200 / 200 / 200 | 200 / 200 / 200 / 200 | 200 / 1 / 0 / 0 | 200 / 1 / 0 / 0 | — | 200 / 1 / 0 / 0 |
| clear | 0 / 0 / 0 / 200 | 0 / 0 / 0 / 200 | 0 / 0 / 0 / 200 | 0 / 1 / 0 / 200 | — | 0 / 1 / 0 / 200 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | — / — | — / — | — / — | — / — | — | — / — |
| updateOne | yes / no | yes / no | yes / yes | yes / yes | yes / yes | yes / yes |
| updateEvery10 | yes / no | yes / no | yes / yes | yes / yes | yes / yes | yes / yes |
| swap | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| prepend | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| removeMiddle | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| append100 | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| replaceAll | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| clear | — / — | — / — | — / — | — / — | — | — / — |

## S4 — list of 1,000

### script, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 28.2 (27.3–29.2) | 9.630 (9.355–10.5) | 5.445 (5.140–5.844) | 12.7 (11.8–13.6) | — | 5.412 (5.010–6.193) |
| updateOne | 41.2 (40.1–43.9) | 13.4 (12.7–14.0) | 1.882 (1.745–2.006) | 0.232 (0.145–0.293) | 0.158 (0.140–0.201) | 0.210 (0.135–0.241) |
| updateEvery10 | 45.9 (44.4–47.6) | 13.9 (13.0–14.3) | 2.315 (2.090–2.543) | 0.710 (0.580–0.795) | 1.228 (1.175–1.313) | 0.465 (0.365–0.505) |
| swap | 41.8 (40.5–45.1) | 15.6 (13.3–16.3) | 2.072 (1.990–2.353) | 2.917 (2.525–3.245) | — | 0.635 (0.535–0.721) |
| prepend | 42.2 (40.7–43.5) | 13.8 (13.3–14.9) | 4.280 (4.120–4.634) | 4.310 (4.185–4.544) | — | 0.540 (0.405–0.645) |
| removeMiddle | 40.9 (39.4–42.2) | 13.7 (13.0–14.5) | 2.780 (2.670–3.433) | 3.188 (2.950–3.361) | — | 0.532 (0.420–0.600) |
| append100 | 44.3 (43.0–46.1) | 15.1 (14.2–16.7) | 2.638 (2.540–3.082) | 4.338 (3.785–4.561) | — | 1.152 (0.990–1.453) |
| replaceAll | 48.4 (46.2–49.7) | 14.3 (13.4–14.8) | 3.112 (2.965–3.740) | 9.072 (8.560–9.483) | — | 2.478 (1.845–3.144) |
| clear | 28.4 (26.7–29.8) | 6.225 (5.635–6.558) | 5.318 (5.160–6.252) | 5.295 (5.105–5.506) | — | 4.988 (4.555–5.380) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 54.1 (52.5–55.6) | 34.8 (34.0–35.9) | 31.4 (30.9–32.5) | 38.9 (37.3–40.1) | — | 32.1 (30.7–36.1) |
| updateOne | 69.2 (66.0–72.6) | 40.1 (38.3–42.0) | 3.007 (2.575–3.219) | 1.038 (0.875–1.158) | 1.052 (0.925–1.183) | 1.067 (0.870–1.179) |
| updateEvery10 | 74.3 (72.4–76.7) | 42.0 (40.8–42.8) | 4.920 (4.580–5.360) | 2.987 (2.810–3.131) | 3.933 (3.725–4.486) | 2.705 (2.500–2.913) |
| swap | 70.7 (68.8–74.3) | 44.0 (41.3–45.3) | 3.475 (3.245–3.877) | 4.348 (3.695–4.693) | — | 1.740 (1.515–2.043) |
| prepend | 78.5 (75.1–80.2) | 43.0 (41.7–44.3) | 5.623 (5.290–6.025) | 5.660 (5.540–5.980) | — | 1.833 (1.520–2.271) |
| removeMiddle | 68.9 (66.0–69.9) | 51.1 (49.1–53.0) | 4.005 (3.770–4.518) | 4.330 (3.955–4.532) | — | 1.488 (1.320–2.061) |
| append100 | 72.9 (71.2–75.0) | 44.8 (42.9–47.0) | 7.037 (6.835–7.655) | 8.715 (8.040–8.996) | — | 5.540 (5.155–6.008) |
| replaceAll | 76.5 (73.5–78.0) | 42.6 (41.0–43.6) | 4.363 (4.105–4.963) | 10.3 (9.645–10.7) | — | 3.710 (2.950–4.402) |
| clear | 28.5 (26.8–29.9) | 6.310 (5.735–6.650) | 5.430 (5.275–6.372) | 5.402 (5.220–5.616) | — | 5.098 (4.665–5.501) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 2% | 4% | 5% | 2% | — | 8% |
| updateOne | 3% | 4% | 3% | 9% | 13% | 27% |
| updateEvery10 | 3% | 2% | 3% | 4% | 3% | 15% |
| swap | 3% | 3% | 8% | 5% | — | 15% |
| prepend | 2% | 2% | 2% | 2% | — | 8% |
| removeMiddle | 2% | 2% | 4% | 2% | — | 12% |
| append100 | 3% | 5% | 12% | 3% | — | 11% |
| replaceAll | 1% | 3% | 4% | 2% | — | 12% |
| clear | 2% | 1% | 3% | 3% | — | 7% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 1000 / 0 / 1000 / 0 | 1000 / 0 / 1000 / 0 | 1000 / 0 / 1000 / 0 | 1000 / 0 / 1000 / 0 | — | 1000 / 0 / 1000 / 0 |
| updateOne | 1000 / 1000 / 1000 / 1000 | 1000 / 1000 / 1000 / 1000 | 1000 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 |
| updateEvery10 | 1000 / 1000 / 1000 / 1000 | 1000 / 1000 / 1000 / 1000 | 1000 / 100 / 0 / 0 | 100 / 100 / 0 / 0 | 100 / 100 / 0 / 0 | 100 / 100 / 0 / 0 |
| swap | 1000 / 1000 / 1000 / 1000 | 1000 / 1000 / 1000 / 1000 | 1000 / 0 / 2 / 2 | 0 / 0 / 2 / 2 | — | 0 / 0 / 2 / 2 |
| prepend | 1001 / 1000 / 1001 / 1000 | 1001 / 1000 / 1001 / 1000 | 1001 / 0 / 1 / 0 | 1 / 0 / 1 / 0 | — | 1 / 0 / 1 / 0 |
| removeMiddle | 1000 / 1000 / 1000 / 1001 | 1000 / 1000 / 1000 / 1001 | 1000 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | — | 0 / 0 / 0 / 1 |
| append100 | 1100 / 1000 / 1100 / 1000 | 1100 / 1000 / 1100 / 1000 | 1100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| replaceAll | 1100 / 1100 / 1100 / 1100 | 1100 / 1100 / 1100 / 1100 | 1100 / 1 / 0 / 0 | 1100 / 1 / 0 / 0 | — | 1100 / 1 / 0 / 0 |
| clear | 0 / 0 / 0 / 1100 | 0 / 0 / 0 / 1100 | 0 / 0 / 0 / 1100 | 0 / 1 / 0 / 1100 | — | 0 / 1 / 0 / 1100 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | — / — | — / — | — / — | — / — | — | — / — |
| updateOne | yes / no | yes / no | yes / yes | yes / yes | yes / yes | yes / yes |
| updateEvery10 | yes / no | yes / no | yes / yes | yes / yes | yes / yes | yes / yes |
| swap | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| prepend | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| removeMiddle | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| append100 | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| replaceAll | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| clear | — / — | — / — | — / — | — / — | — | — / — |

## S4 — list of 10,000

### script, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 302.7 (289.2–315.7) | 102.2 (99.0–105.1) | 54.1 (51.1–57.8) | 1223.8 (1010.4–1359.5) | — | 56.8 (49.7–64.3) |
| updateOne | 443.5 (428.2–458.1) | 153.0 (146.2–158.9) | 21.6 (20.8–22.7) | 0.958 (0.740–1.286) | 0.792 (0.475–0.917) | 0.715 (0.540–1.287) |
| updateEvery10 | 428.3 (422.6–439.5) | 154.0 (146.5–171.6) | 25.7 (24.4–28.1) | 7.465 (6.230–16.5) | 12.0 (11.7–12.4) | 4.250 (3.290–4.705) |
| swap | 434.8 (420.5–445.4) | 142.6 (140.1–145.9) | 28.7 (27.2–31.6) | 119.1 (117.3–137.0) | — | 11.0 (6.460–14.8) |
| prepend | 449.1 (438.8–454.7) | 144.6 (133.1–154.1) | 45.3 (42.1–63.4) | 128.1 (126.9–138.5) | — | 5.238 (4.610–5.402) |
| removeMiddle | 417.1 (406.5–424.4) | 167.2 (136.7–198.1) | 44.9 (41.7–46.7) | 111.0 (108.5–121.3) | — | 5.060 (3.065–5.550) |
| append100 | 431.2 (421.2–452.7) | 141.2 (136.1–143.2) | 25.5 (23.4–27.9) | 89.3 (77.1–92.1) | — | 5.340 (3.725–5.723) |
| replaceAll | 432.4 (421.6–441.1) | 139.8 (138.8–142.7) | 36.7 (34.0–41.0) | 349.4 (339.9–357.3) | — | 24.5 (21.2–26.6) |
| clear | 259.1 (254.7–262.4) | 58.3 (56.8–59.9) | 49.9 (48.2–51.9) | 49.8 (44.7–52.0) | — | 44.7 (42.6–48.8) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 595.5 (577.5–611.7) | 398.7 (393.3–407.9) | 336.1 (324.5–349.7) | 1511.2 (1297.6–1636.2) | — | 345.4 (317.3–376.8) |
| updateOne | 823.7 (807.0–845.4) | 481.9 (435.9–505.9) | 31.2 (30.5–32.5) | 10.3 (7.255–11.0) | 10.1 (7.145–10.7) | 10.2 (8.235–11.2) |
| updateEvery10 | 704.7 (696.8–717.2) | 454.9 (418.4–513.7) | 55.2 (50.2–57.6) | 31.8 (29.9–41.6) | 40.6 (38.6–41.8) | 28.3 (25.5–29.1) |
| swap | 740.8 (717.5–750.0) | 430.9 (407.2–458.6) | 39.5 (38.0–42.6) | 129.1 (128.1–147.8) | — | 22.2 (17.8–25.7) |
| prepend | 805.3 (791.7–818.8) | 431.6 (396.0–458.0) | 57.9 (54.7–74.9) | 139.9 (136.0–151.9) | — | 17.3 (15.0–18.5) |
| removeMiddle | 692.7 (677.3–701.0) | 479.7 (459.6–498.3) | 56.2 (53.1–58.3) | 122.0 (117.0–132.6) | — | 15.5 (12.5–17.0) |
| append100 | 699.7 (682.2–714.8) | 444.6 (406.8–487.0) | 40.0 (37.6–42.4) | 104.1 (91.2–106.5) | — | 19.3 (15.5–20.2) |
| replaceAll | 816.3 (798.2–833.0) | 406.6 (399.9–412.0) | 47.2 (42.0–51.5) | 359.8 (348.5–367.5) | — | 34.9 (30.6–38.4) |
| clear | 259.2 (254.8–262.5) | 58.4 (56.9–60.0) | 50.1 (48.3–52.0) | 49.9 (44.8–52.1) | — | 44.8 (42.7–48.9) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 3% | 2% | 3% | 20% | — | 16% |
| updateOne | 3% | 5% | 2% | 23% | 10% | 67% |
| updateEvery10 | 3% | 9% | 7% | 116% | 2% | 19% |
| swap | 4% | 3% | 3% | 8% | — | 10% |
| prepend | 2% | 3% | 39% | 6% | — | 12% |
| removeMiddle | 3% | 3% | 5% | 7% | — | 31% |
| append100 | 3% | 1% | 5% | 9% | — | 22% |
| replaceAll | 3% | 3% | 17% | 4% | — | 17% |
| clear | 2% | 3% | 4% | 8% | — | 8% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 10000 / 0 / 10000 / 0 | 10000 / 0 / 10000 / 0 | 10000 / 0 / 10000 / 0 | 10000 / 0 / 10000 / 0 | — | 10000 / 0 / 10000 / 0 |
| updateOne | 10000 / 10000 / 10000 / 10000 | 10000 / 10000 / 10000 / 10000 | 10000 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 | 1 / 1 / 0 / 0 |
| updateEvery10 | 10000 / 10000 / 10000 / 10000 | 10000 / 10000 / 10000 / 10000 | 10000 / 1000 / 0 / 0 | 1000 / 1000 / 0 / 0 | 1000 / 1000 / 0 / 0 | 1000 / 1000 / 0 / 0 |
| swap | 10000 / 10000 / 10000 / 10000 | 10000 / 10000 / 10000 / 10000 | 10000 / 0 / 2 / 2 | 0 / 0 / 2 / 2 | — | 0 / 0 / 2 / 2 |
| prepend | 10001 / 10000 / 10001 / 10000 | 10001 / 10000 / 10001 / 10000 | 10001 / 0 / 1 / 0 | 1 / 0 / 1 / 0 | — | 1 / 0 / 1 / 0 |
| removeMiddle | 10000 / 10000 / 10000 / 10001 | 10000 / 10000 / 10000 / 10001 | 10000 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | — | 0 / 0 / 0 / 1 |
| append100 | 10100 / 10000 / 10100 / 10000 | 10100 / 10000 / 10100 / 10000 | 10100 / 0 / 100 / 0 | 100 / 0 / 100 / 0 | — | 100 / 0 / 100 / 0 |
| replaceAll | 10100 / 10100 / 10100 / 10100 | 10100 / 10100 / 10100 / 10100 | 10100 / 1 / 0 / 0 | 10100 / 1 / 0 / 0 | — | 10100 / 1 / 0 / 0 |
| clear | 0 / 0 / 0 / 10100 | 0 / 0 / 0 / 10100 | 0 / 0 / 0 / 10100 | 0 / 1 / 0 / 10100 | — | 0 / 1 / 0 / 10100 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | — / — | — / — | — / — | — / — | — | — / — |
| updateOne | yes / no | yes / no | yes / yes | yes / yes | yes / yes | yes / yes |
| updateEvery10 | yes / no | yes / no | yes / yes | yes / yes | yes / yes | yes / yes |
| swap | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| prepend | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| removeMiddle | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| append100 | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| replaceAll | yes / no | yes / no | yes / yes | yes / yes | — | yes / yes |
| clear | — / — | — / — | — / — | — / — | — | — / — |

## S4 — list of 1,000, ln-list — not equivalent DOM: windowed

### script, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 5.465 (5.305–6.192) |
| updateOne | 7.090 (6.940–7.344) |
| updateEvery10 | 7.250 (7.120–7.652) |
| swap | 7.332 (7.175–7.841) |
| prepend | 7.470 (7.275–8.098) |
| removeMiddle | 7.595 (7.365–7.921) |
| append100 | 7.588 (7.455–7.786) |
| replaceAll | 7.710 (7.310–7.884) |
| clear | 2.255 (2.125–2.468) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 5.475 (5.310–6.201) |
| updateOne | 7.098 (6.950–7.354) |
| updateEvery10 | 7.258 (7.125–7.663) |
| swap | 7.338 (7.180–7.851) |
| prepend | 7.478 (7.280–8.107) |
| removeMiddle | 7.603 (7.370–7.931) |
| append100 | 7.598 (7.465–7.796) |
| replaceAll | 7.723 (7.320–7.889) |
| clear | 2.345 (2.215–2.555) |

### round spread of script

| Operation | ashlar-ln-list |
| --- | --- |
| create | 5% |
| updateOne | 1% |
| updateEvery10 | 3% |
| swap | 5% |
| prepend | 5% |
| removeMiddle | 5% |
| append100 | 2% |
| replaceAll | 3% |
| clear | 6% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / 0 / 82 / 1 |
| updateOne | — / 0 / 81 / 81 |
| updateEvery10 | — / 0 / 81 / 81 |
| swap | — / 0 / 81 / 81 |
| prepend | — / 0 / 81 / 81 |
| removeMiddle | — / 0 / 81 / 81 |
| append100 | — / 0 / 81 / 81 |
| replaceAll | — / 0 / 81 / 81 |
| clear | — / 0 / 0 / 81 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / — |
| updateOne | no / no |
| updateEvery10 | no / no |
| swap | no / no |
| prepend | no / no |
| removeMiddle | no / no |
| append100 | no / no |
| replaceAll | no / no |
| clear | — / — |

## S4 — list of 10,000, ln-list — not equivalent DOM: windowed

### script, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 5.963 (5.725–6.524) |
| updateOne | 7.480 (7.280–7.707) |
| updateEvery10 | 7.795 (7.360–8.059) |
| swap | 7.832 (7.610–8.119) |
| prepend | 7.838 (7.570–8.649) |
| removeMiddle | 7.900 (7.600–8.796) |
| append100 | 8.045 (7.610–8.652) |
| replaceAll | 8.145 (7.895–9.828) |
| clear | 2.388 (2.265–2.751) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 5.968 (5.735–6.534) |
| updateOne | 7.490 (7.285–7.716) |
| updateEvery10 | 7.805 (7.365–8.067) |
| swap | 7.843 (7.620–8.129) |
| prepend | 7.853 (7.580–8.662) |
| removeMiddle | 7.910 (7.615–8.809) |
| append100 | 8.053 (7.615–8.662) |
| replaceAll | 8.155 (7.910–9.841) |
| clear | 2.478 (2.360–2.912) |

### round spread of script

| Operation | ashlar-ln-list |
| --- | --- |
| create | 9% |
| updateOne | 5% |
| updateEvery10 | 6% |
| swap | 5% |
| prepend | 6% |
| removeMiddle | 14% |
| append100 | 7% |
| replaceAll | 16% |
| clear | 18% |

### value bindings evaluated / text writes / elements added / elements removed

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / 0 / 82 / 1 |
| updateOne | — / 0 / 81 / 81 |
| updateEvery10 | — / 0 / 81 / 81 |
| swap | — / 0 / 81 / 81 |
| prepend | — / 0 / 81 / 81 |
| removeMiddle | — / 0 / 81 / 81 |
| append100 | — / 0 / 81 / 81 |
| replaceAll | — / 0 / 81 / 81 |
| clear | — / 0 / 0 / 81 |

### surviving rows keep their node / focus in an unchanged row survives

| Operation | ashlar-ln-list |
| --- | --- |
| create | — / — |
| updateOne | no / no |
| updateEvery10 | no / no |
| swap | no / no |
| prepend | no / no |
| removeMiddle | no / no |
| append100 | no / no |
| replaceAll | no / no |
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
| ashlar | 48.5 | 53.7 | 44.4 | 75.1 | 85.4 | 67.7 | 3% | 100 |
| ashlar-core | 14.0 | 18.3 | 13.0 | 40.2 | 49.1 | 36.4 | 2% | 100 |
| vue | 8.340 | 17.3 | 6.285 | 34.9 | 44.7 | 29.3 | 9% | 100 |
| svelte | 11.2 | 18.7 | 9.100 | 36.0 | 46.7 | 32.6 | 8% | 100 |

### unmount

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 34.0 | 38.9 | 28.3 | 34.1 | 39.0 | 28.4 | 3% | 100 |
| ashlar-core | 6.845 | 11.8 | 6.185 | 6.938 | 11.9 | 6.280 | 2% | 100 |
| vue | 5.655 | 10.2 | 4.920 | 5.790 | 10.4 | 5.035 | 10% | 100 |
| svelte | 4.780 | 5.301 | 4.050 | 4.897 | 5.416 | 4.160 | 7% | 100 |

### heap retained by the measured cycles, after forced GC

| Target | JS median (KB) | JS max (KB) | DOM median (KB) | DOM max (KB) | visits |
| --- | --- | --- | --- | --- | --- |
| ashlar | 57.6 | 61.2 | 14.0 | 14.7 | 5 |
| ashlar-core | 8.1 | 8.2 | 2.5 | 18.6 | 5 |
| vue | 209.8 | 209.8 | 49.1 | 112.9 | 5 |
| svelte | 82.5 | 85.3 | -59.5 | 17.8 | 5 |

### effect runs when the source changes

| Target | while 1,000 are mounted | after unmount |
| --- | --- | --- |
| ashlar | 1000 | 0 |
| ashlar-core | 1000 | 0 |
| vue | 1000 | 0 |
| svelte | 1000 | 0 |
