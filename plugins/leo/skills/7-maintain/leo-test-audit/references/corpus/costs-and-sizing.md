# Costs and sizing (approximate, from the first run on about 3,100 Playwright tests)

Moved out of `SKILL.md` unchanged to keep the always-read body short.

- **Final layout:** core about 280, extra about 2,700, cosmetic about 690, analytics about 60, plus component about 240 and unit about 30 left in place.
- **A read wave:** 8 sonnet readers at 150-250 tests each take about 5-10 minutes of wall time per wave of about 1,500 tests.
- **C2 analysis:** 4 to 6 read-only analysts at about 40-70 tests each take about 5 minutes.
- **Re-bucketing 20 journeys:** coders capped at 4 in parallel took about 1.5 hours, including a spend-limit stop.
- **An apply or split wave:** 8 coders by journey group take about 5-30 minutes each, depending on size.
- **Context regrouping:** one coder takes about 30-60 minutes. The commit simulation (90 days of history) takes about 15 minutes.
- **Validation:**
  - Core runs at about 1.2 tests per second (modelled in the cache simulation, not measured), so about 2-3 minutes per core context cold.
  - All 21 per-journey contexts under load took hours and produced load noise.
- **Budget:** the run hit spend limits three times. An individual 5-hour limit stopped 2 coders. The org's monthly limit cut off 2 of 4 coders, and later stopped all 8. Expect the largest cost in the waves of coders, not in the readers.
