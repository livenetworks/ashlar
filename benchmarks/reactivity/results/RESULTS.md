# Reactivity benchmark results

## Environment

| Field | Value |
| --- | --- |
| date | 2026-12-13T21:17:33.845Z |
| cpu | 12th Gen Intel(R) Core(TM) i5-1250P |
| logicalCores | 16 |
| ramGb | 32 |
| os | win32 10.0.26300 x64 |
| node | v22.21.1 |
| chrome | Chrome/158.0.8127.108 |
| quick | false |
| rounds | 5 |
| durationSeconds | 636 |
| ashlar | 2.8.0 |
| ashlarBundleSha256 | 345f9fa5c0c0a031 |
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
| ashlar | 18.0 | 46.7 | 0.235 | 0.591 | 99% | 75 |
| ashlar-core | 22.0 | 44.0 | 0.205 | 0.401 | 57% | 75 |
| vue | 76.0 | 138.8 | 0.175 | 0.534 | 86% | 75 |
| svelte | 141.0 | 280.8 | 0.265 | 0.603 | 105% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 |
| vue | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |
| svelte | — | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

## S1 — 10,000 mutations of one value, held in an attribute

| Target | ns per mutation median | ns per mutation p95 | flush median (ms) | flush p95 (ms) | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- |
| ashlar | 877.0 | 1765.1 | 20.2 | 42.2 | 106% | 75 |
| ashlar-core | 878.0 | 1758.7 | 21.7 | 45.1 | 103% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 10000 | 0 | 1 | 1 | 0 | 0 | 10000 |
| ashlar-core | 1 | 10000 | 0 | 1 | 1 | 0 | 0 | 10000 |

## S2a — one source, 1,000 dependents

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 21.2 | 23.8 | 8.400 | 55.2 | 63.2 | 22.5 | 65% | 75 |
| ashlar-core | 11.0 | 13.9 | 4.205 | 46.1 | 54.5 | 18.6 | 68% | 75 |
| vue | 4.940 | 6.253 | 2.265 | 38.8 | 44.4 | 15.8 | 58% | 75 |
| svelte | 2.830 | 4.271 | 1.155 | 35.0 | 41.1 | 13.0 | 74% | 75 |

| Target | renders | effects | derived | value bindings | text writes | elements added | elements removed | attribute writes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1 | 0 | 0 | 1 | 1000 | 0 | 0 | 0 |
| ashlar-core | 1 | 0 | 0 | 1 | 1000 | 0 | 0 | 0 |
| vue | 1 | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |
| svelte | — | 0 | 0 | 1000 | 1000 | 0 | 0 | 0 |

## S2b — 1,000 independent cells, one changed

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 1.850 | 4.130 | 1.520 | 2.860 | 6.244 | 2.130 | 115% | 75 |
| ashlar-core | 3.200 | 3.955 | 1.560 | 4.450 | 5.654 | 2.155 | 68% | 75 |
| vue | 2.900 | 3.892 | 1.495 | 4.335 | 5.867 | 2.100 | 65% | 75 |
| svelte | 0.445 | 0.764 | 0.265 | 1.645 | 2.676 | 0.820 | 64% | 75 |
| ashlar-targeted (hand-written) | 0.270 | 0.511 | 0.235 | 0.970 | 2.019 | 0.830 | 65% | 75 |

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
| ashlar | 2.400 | 4.420 | 1.505 | 4.430 | 9.370 | 3.170 | 89% | 75 |
| ashlar-core | 1.490 | 3.183 | 0.985 | 4.150 | 8.063 | 2.595 | 110% | 75 |
| vue | 2.625 | 5.433 | 1.870 | 4.805 | 10.8 | 3.485 | 94% | 75 |
| svelte | 1.795 | 2.901 | 1.205 | 3.875 | 7.243 | 2.680 | 61% | 75 |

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
| create | 4.053 (3.345–11.3) | 2.282 (1.485–4.729) | 1.110 (0.735–1.857) | 1.735 (1.110–4.323) | — | 1.480 (0.890–3.302) |
| updateOne | 0.720 (0.480–1.339) | 0.623 (0.490–1.405) | 0.400 (0.290–0.710) | 0.185 (0.125–0.398) | 0.205 (0.130–0.445) | 0.150 (0.100–0.255) |
| updateEvery10 | 0.738 (0.460–1.294) | 0.650 (0.385–1.118) | 0.563 (0.335–0.978) | 0.285 (0.175–0.791) | 0.485 (0.240–0.763) | 0.235 (0.140–0.533) |
| swap | 0.748 (0.540–1.455) | 0.623 (0.420–1.497) | 0.515 (0.340–1.150) | 0.600 (0.355–1.055) | — | 0.360 (0.215–0.591) |
| prepend | 0.883 (0.485–1.337) | 0.657 (0.430–1.431) | 0.900 (0.510–1.396) | 0.960 (0.580–1.663) | — | 0.320 (0.190–0.526) |
| removeMiddle | 0.633 (0.455–1.171) | 0.600 (0.415–1.253) | 0.695 (0.450–1.325) | 0.690 (0.425–1.134) | — | 0.278 (0.185–0.435) |
| append100 | 5.128 (3.455–10.0) | 2.000 (1.535–5.379) | 1.505 (1.045–2.781) | 2.215 (1.445–4.888) | — | 1.430 (0.675–2.439) |
| replaceAll | 1.002 (0.755–2.018) | 1.013 (0.750–2.258) | 0.910 (0.645–1.576) | 1.520 (1.125–2.660) | — | 0.813 (0.485–1.377) |
| clear | 5.955 (5.000–13.0) | 1.462 (1.095–3.099) | 1.578 (1.075–2.887) | 1.718 (1.240–2.804) | — | 1.488 (1.010–2.607) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 7.275 (6.105–18.1) | 5.220 (4.305–12.3) | 4.140 (3.525–9.625) | 4.855 (3.930–12.2) | — | 5.235 (3.725–10.9) |
| updateOne | 1.073 (0.705–1.829) | 0.923 (0.715–2.348) | 0.700 (0.525–1.253) | 0.487 (0.330–0.961) | 0.653 (0.405–0.904) | 0.455 (0.305–0.740) |
| updateEvery10 | 1.505 (0.875–2.481) | 1.155 (0.780–2.207) | 1.360 (0.760–2.117) | 0.875 (0.520–2.161) | 1.302 (0.705–1.891) | 0.740 (0.465–1.516) |
| swap | 1.325 (0.930–2.400) | 1.225 (0.835–2.548) | 1.018 (0.750–2.202) | 1.125 (0.735–2.237) | — | 0.917 (0.585–1.491) |
| prepend | 1.450 (0.855–2.245) | 1.190 (0.760–2.307) | 1.538 (0.955–2.428) | 1.700 (0.995–2.911) | — | 0.940 (0.525–1.625) |
| removeMiddle | 0.850 (0.640–1.536) | 0.860 (0.560–1.705) | 0.978 (0.650–1.762) | 0.972 (0.585–1.468) | — | 0.548 (0.360–0.881) |
| append100 | 8.268 (6.350–19.1) | 5.160 (4.455–13.6) | 5.317 (4.125–11.2) | 5.745 (4.765–13.4) | — | 5.000 (3.840–10.7) |
| replaceAll | 1.335 (1.060–2.706) | 1.382 (1.045–2.897) | 1.350 (1.020–2.260) | 1.925 (1.415–3.410) | — | 1.305 (0.805–2.114) |
| clear | 6.070 (5.095–13.2) | 1.552 (1.180–3.281) | 1.695 (1.185–3.128) | 1.848 (1.340–3.046) | — | 1.645 (1.130–2.841) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 149% | 120% | 82% | 134% | — | 82% |
| updateOne | 69% | 92% | 81% | 73% | 46% | 50% |
| updateEvery10 | 81% | 78% | 81% | 109% | 37% | 67% |
| swap | 86% | 76% | 111% | 92% | — | 46% |
| prepend | 72% | 114% | 68% | 48% | — | 51% |
| removeMiddle | 77% | 106% | 82% | 59% | — | 46% |
| append100 | 109% | 163% | 78% | 121% | — | 101% |
| replaceAll | 94% | 114% | 87% | 84% | — | 59% |
| clear | 123% | 99% | 100% | 78% | — | 90% |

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
| create | 33.3 (30.3–86.1) | 12.5 (11.0–36.9) | 6.558 (5.095–12.8) | 13.9 (11.9–41.5) | — | 7.520 (5.210–15.6) |
| updateOne | 6.950 (5.695–13.3) | 4.540 (3.660–8.646) | 2.697 (1.750–4.571) | 0.273 (0.160–0.485) | 0.260 (0.150–0.355) | 0.220 (0.140–0.295) |
| updateEvery10 | 3.623 (3.230–8.795) | 3.103 (2.675–6.888) | 2.667 (2.205–5.677) | 0.948 (0.580–1.574) | 3.310 (1.405–4.329) | 0.682 (0.375–1.196) |
| swap | 2.987 (2.610–6.981) | 3.060 (2.465–7.606) | 2.377 (1.935–4.774) | 3.288 (2.600–6.686) | — | 0.725 (0.500–1.251) |
| prepend | 3.015 (2.495–6.039) | 2.810 (2.465–5.989) | 5.133 (4.135–11.7) | 4.923 (4.015–10.2) | — | 0.650 (0.405–1.274) |
| removeMiddle | 3.282 (2.565–6.711) | 2.678 (2.310–6.123) | 3.638 (2.710–7.762) | 4.188 (2.920–7.594) | — | 0.768 (0.415–1.241) |
| append100 | 6.650 (5.665–16.5) | 4.152 (3.555–10.5) | 3.395 (2.415–6.463) | 4.920 (3.915–10.6) | — | 1.685 (0.975–2.799) |
| replaceAll | 3.353 (2.760–6.780) | 4.275 (2.815–6.505) | 6.202 (2.945–11.9) | 10.0 (8.595–20.2) | — | 3.225 (1.870–5.933) |
| clear | 31.7 (28.7–71.8) | 6.043 (5.620–13.6) | 6.013 (5.065–12.8) | 6.090 (4.980–11.0) | — | 5.780 (4.490–10.5) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 64.3 (59.4–157.1) | 42.7 (39.9–111.6) | 36.1 (31.8–90.1) | 44.0 (39.3–110.0) | — | 46.3 (32.6–89.3) |
| updateOne | 7.982 (6.635–15.5) | 5.530 (4.925–10.2) | 4.473 (2.840–6.903) | 1.460 (0.885–2.217) | 1.735 (1.000–2.569) | 1.455 (0.890–2.287) |
| updateEvery10 | 6.485 (5.810–15.4) | 5.815 (5.165–12.8) | 5.760 (4.990–12.7) | 3.645 (2.775–7.806) | 9.440 (4.045–11.2) | 4.320 (2.520–7.623) |
| swap | 4.650 (4.105–9.699) | 4.572 (3.790–10.4) | 3.975 (3.085–7.734) | 4.763 (3.915–9.119) | — | 2.355 (1.485–3.857) |
| prepend | 4.377 (3.795–8.292) | 4.218 (3.745–8.491) | 6.520 (5.305–14.1) | 6.317 (5.300–12.7) | — | 2.638 (1.565–4.779) |
| removeMiddle | 4.655 (3.665–8.493) | 3.893 (3.160–7.987) | 5.050 (3.810–10.1) | 5.422 (4.015–9.465) | — | 2.180 (1.235–3.568) |
| append100 | 11.5 (10.1–26.0) | 8.872 (7.570–22.5) | 8.530 (6.750–17.1) | 9.485 (8.055–21.0) | — | 8.553 (5.175–13.8) |
| replaceAll | 4.695 (3.870–9.161) | 5.592 (3.965–8.402) | 7.638 (4.000–14.4) | 11.4 (9.720–22.3) | — | 4.480 (2.910–8.449) |
| clear | 31.8 (28.8–72.0) | 6.140 (5.715–13.8) | 6.140 (5.190–13.0) | 6.313 (5.095–11.2) | — | 5.897 (4.600–10.8) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 156% | 193% | 102% | 190% | — | 117% |
| updateOne | 70% | 98% | 93% | 49% | 52% | 47% |
| updateEvery10 | 104% | 112% | 97% | 55% | 71% | 108% |
| swap | 131% | 128% | 97% | 99% | — | 80% |
| prepend | 101% | 113% | 124% | 114% | — | 51% |
| removeMiddle | 99% | 129% | 128% | 91% | — | 55% |
| append100 | 128% | 145% | 94% | 124% | — | 92% |
| replaceAll | 106% | 79% | 129% | 103% | — | 85% |
| clear | 124% | 119% | 104% | 83% | — | 79% |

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
| create | 368.6 (357.3–890.0) | 143.5 (122.6–364.1) | 63.7 (57.6–119.7) | 1337.3 (1032.5–2033.8) | — | 112.4 (55.5–167.8) |
| updateOne | 44.2 (41.2–92.2) | 50.4 (39.5–100.4) | 25.2 (22.4–42.5) | 1.170 (0.715–1.681) | 0.800 (0.490–0.985) | 1.205 (0.480–1.796) |
| updateEvery10 | 44.5 (39.6–99.7) | 41.5 (34.7–75.4) | 31.3 (28.2–53.2) | 9.227 (6.870–22.5) | 15.5 (14.1–34.8) | 5.732 (3.455–8.498) |
| swap | 33.8 (29.9–68.3) | 37.2 (29.5–67.8) | 34.6 (30.3–56.4) | 143.1 (123.9–293.4) | — | 12.9 (7.180–26.6) |
| prepend | 32.8 (29.9–63.8) | 32.8 (29.7–62.7) | 56.3 (51.3–120.5) | 147.2 (136.6–305.0) | — | 7.463 (3.915–11.4) |
| removeMiddle | 32.2 (30.1–66.5) | 33.0 (31.0–65.8) | 54.7 (46.7–103.6) | 127.5 (118.7–261.7) | — | 6.630 (3.335–10.3) |
| append100 | 38.5 (35.3–73.5) | 35.2 (31.2–67.7) | 32.6 (28.1–52.6) | 93.7 (81.2–189.1) | — | 7.325 (4.605–11.1) |
| replaceAll | 30.1 (27.7–59.7) | 30.3 (27.0–65.7) | 42.8 (37.0–66.9) | 383.3 (370.2–843.6) | — | 35.0 (23.9–58.8) |
| clear | 304.6 (289.0–687.2) | 64.1 (59.6–122.2) | 58.5 (55.1–101.1) | 60.7 (50.8–103.0) | — | 67.8 (44.4–96.8) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 700.2 (670.4–1656.9) | 484.0 (437.6–1113.8) | 397.4 (361.7–861.7) | 1685.8 (1372.2–2812.6) | — | 663.8 (355.1–1010.2) |
| updateOne | 55.1 (50.9–107.5) | 59.0 (48.8–114.5) | 35.5 (32.1–58.1) | 11.8 (10.1–16.0) | 10.7 (7.935–16.3) | 12.9 (8.990–18.8) |
| updateEvery10 | 76.8 (71.0–171.7) | 74.9 (64.8–137.5) | 63.6 (59.9–117.4) | 37.3 (32.4–69.8) | 48.1 (44.3–101.5) | 45.6 (28.8–72.0) |
| swap | 45.3 (41.1–86.4) | 48.7 (39.0–85.3) | 46.9 (40.6–74.1) | 152.4 (134.5–311.2) | — | 28.2 (18.9–43.2) |
| prepend | 46.6 (41.3–85.4) | 46.0 (41.4–82.2) | 67.9 (63.4–142.6) | 160.4 (148.7–325.4) | — | 23.1 (15.7–34.8) |
| removeMiddle | 44.6 (39.4–84.7) | 43.8 (40.8–83.8) | 65.6 (58.6–122.8) | 138.9 (131.2–279.0) | — | 22.1 (14.6–28.2) |
| append100 | 55.2 (48.5–104.2) | 48.8 (43.0–93.8) | 48.6 (43.5–78.3) | 109.4 (94.7–216.1) | — | 27.2 (18.8–39.6) |
| replaceAll | 41.4 (35.9–76.6) | 40.8 (37.2–84.6) | 53.8 (47.9–83.5) | 393.1 (381.6–860.8) | — | 47.9 (33.1–78.8) |
| clear | 304.7 (289.1–687.5) | 64.2 (59.7–122.6) | 58.6 (55.3–101.3) | 60.9 (51.0–103.4) | — | 68.0 (44.5–97.1) |

### round spread of script

| Operation | ashlar | ashlar-core | vue | svelte | ashlar-targeted (hand-written) | svelte-raw (hand-tuned) |
| --- | --- | --- | --- | --- | --- | --- |
| create | 142% | 160% | 90% | 63% | — | 84% |
| updateOne | 109% | 105% | 74% | 19% | 52% | 76% |
| updateEvery10 | 129% | 95% | 76% | 134% | 132% | 74% |
| swap | 106% | 89% | 74% | 109% | — | 66% |
| prepend | 97% | 95% | 116% | 112% | — | 89% |
| removeMiddle | 108% | 104% | 98% | 107% | — | 61% |
| append100 | 98% | 98% | 74% | 111% | — | 65% |
| replaceAll | 106% | 99% | 66% | 122% | — | 97% |
| clear | 127% | 77% | 78% | 82% | — | 71% |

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
| create | 8.920 (3.785–10.3) |
| updateOne | 0.730 (0.430–0.993) |
| updateEvery10 | 1.065 (0.540–1.439) |
| swap | 1.145 (0.655–1.501) |
| prepend | 1.220 (0.660–1.855) |
| removeMiddle | 0.748 (0.415–1.209) |
| append100 | 0.645 (0.365–1.128) |
| replaceAll | 0.708 (0.360–1.077) |
| clear | 5.197 (2.410–5.971) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 14.3 (6.300–16.6) |
| updateOne | 0.740 (0.435–1.008) |
| updateEvery10 | 1.780 (0.895–2.197) |
| swap | 1.750 (0.975–2.493) |
| prepend | 1.917 (1.020–2.611) |
| removeMiddle | 1.095 (0.620–1.803) |
| append100 | 1.038 (0.610–1.773) |
| replaceAll | 0.720 (0.365–1.092) |
| clear | 5.447 (2.545–6.274) |

### round spread of script

| Operation | ashlar-ln-list |
| --- | --- |
| create | 65% |
| updateOne | 49% |
| updateEvery10 | 69% |
| swap | 64% |
| prepend | 78% |
| removeMiddle | 80% |
| append100 | 91% |
| replaceAll | 83% |
| clear | 54% |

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
| create | 9.482 (4.640–12.4) |
| updateOne | 0.997 (0.510–1.549) |
| updateEvery10 | 1.200 (0.680–2.215) |
| swap | 1.083 (0.810–1.430) |
| prepend | 1.762 (0.770–2.341) |
| removeMiddle | 0.758 (0.435–1.093) |
| append100 | 0.752 (0.510–0.941) |
| replaceAll | 1.450 (0.620–1.668) |
| clear | 5.388 (2.560–6.140) |

### total = script + style + layout, ms: median (min–p95)

| Operation | ashlar-ln-list |
| --- | --- |
| create | 15.8 (7.140–19.8) |
| updateOne | 1.012 (0.515–1.569) |
| updateEvery10 | 1.853 (1.055–3.385) |
| swap | 1.563 (1.150–2.212) |
| prepend | 2.425 (1.155–3.326) |
| removeMiddle | 1.180 (0.645–1.977) |
| append100 | 1.145 (0.700–1.548) |
| replaceAll | 1.462 (0.625–1.689) |
| clear | 5.815 (2.705–6.401) |

### round spread of script

| Operation | ashlar-ln-list |
| --- | --- |
| create | 75% |
| updateOne | 76% |
| updateEvery10 | 81% |
| swap | 44% |
| prepend | 78% |
| removeMiddle | 86% |
| append100 | 48% |
| replaceAll | 68% |
| clear | 60% |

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
| ashlar | 53.8 | 132.9 | 45.9 | 85.3 | 212.0 | 70.7 | 142% | 100 |
| ashlar-core | 19.3 | 52.3 | 14.2 | 51.2 | 127.3 | 40.2 | 148% | 100 |
| vue | 10.1 | 32.7 | 6.755 | 40.2 | 113.7 | 32.1 | 215% | 100 |
| svelte | 12.5 | 34.6 | 9.225 | 42.5 | 111.6 | 34.0 | 162% | 100 |

### unmount

| Target | script median (ms) | script p95 | script min | total median (ms) | total p95 | total min | round spread | samples |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ashlar | 38.2 | 88.7 | 29.8 | 38.3 | 88.9 | 29.9 | 121% | 100 |
| ashlar-core | 8.168 | 17.8 | 6.325 | 8.320 | 18.0 | 6.420 | 89% | 100 |
| vue | 7.140 | 20.5 | 5.370 | 7.275 | 20.7 | 5.495 | 131% | 100 |
| svelte | 5.275 | 10.3 | 4.345 | 5.405 | 10.6 | 4.455 | 93% | 100 |

### heap retained by the measured cycles, after forced GC

| Target | JS median (KB) | JS max (KB) | DOM median (KB) | DOM max (KB) | visits |
| --- | --- | --- | --- | --- | --- |
| ashlar | 54.5 | 59.6 | 14.0 | 27.9 | 5 |
| ashlar-core | 2.7 | 3.7 | 13.9 | 22.4 | 5 |
| vue | 209.8 | 209.8 | 50.0 | 116.6 | 5 |
| svelte | 81.8 | 82.8 | 22.2 | 51.2 | 5 |

### effect runs when the source changes

| Target | while 1,000 are mounted | after unmount |
| --- | --- | --- |
| ashlar | 1000 | 0 |
| ashlar-core | 1000 | 0 |
| vue | 1000 | 0 |
| svelte | 1000 | 0 |
