# S1 — A stable economy: stage plan

**Stage:** S1 (Act I, `docs/statecraft/ACT_1_GROUND.md`).
**Branch:** `statecraft/s1-stable-economy`, from `main` at `d1987d9`.
**Status:** plan written 2026-11-17 and **approved by the designer on 2026-11-17** ("As
recommended"), with every question of §9 answered as recommended.

## 0. Answers

The designer answered on 2026-11-17 in the words "As recommended". Each question is answered as
recommended:

| Q | Answer |
|---|---|
| Q1 | Yes: seed 20261023, the default player, no player actions, country AI on, summary detail |
| Q2 | E1 to E6 as defined in Q2, plus E7 (country AI off) and E8 (the two strongest switches together) |
| Q3 | Yes: one throwaway `git worktree` per experiment outside the repository, never committed; at most two runs at a time |
| Q4 | Yes: `longRun.ts` and `flowOfFunds.ts` tracked in `packages/bench/src`; outputs in a git-ignored `packages/bench/out/`; `packages/bench/scratch/` untouched |
| Q5 | No decision on the bound now; the eight markets opening at the floor are checked in the P2b generator in S1 |
| Q6 | Approved for hash pins only: one re-recording commit after the last fix with old and new hashes and the reason; bands, tolerances and expectations still need a question |
| Q7 | The definitions of §7 as written |
| Q8 | Yes: the demographic year closes at the end of the 31 December tick |
| Q9 | Yes: opening stocks of imported goods equal to 1900 imports over the route's transit time |
| Q10 | (b): keep the P2b cotton mills at their 1900 share; cut the bast mills instead |
| Q11 | Yes: search the sources; no estimate where there is no source (no later-year provisional figure) |
| Q12 | The shape approved: a relief law group, the welfare path, sourced or provisional defaults, the Politics law interface, one rule in `planCountryActions` |
| Q13 | Approved as in scope for S1 if the diagnosis confirms H1 |
| Q14 | Yes: one bump each of schema, simulation and data; protocol only if needed |
| Q15 | Yes: full `pnpm test` at the baseline and at the close |
| Q16 | Yes: correct the brief and program §5.1 at the close |

**Later questions** (asked during the work on 2026-11-17, answered the same day):

| Q | Question | Answer |
|---|---|---|
| Q17 (QA) | The P4 data has no population after 1900: source for "the countries that grew historically" | The Maddison Project Database 2023 (CC BY 4.0), downloaded into a git-ignored `.cache-s1/` with provenance. The designer added: what happened historically need not happen in the game; 1900 to 1925 holds the Great War, the Spanish flu and other events the game does not model. So the list is taken from growth **1900 to 1913**, and 1925 figures are a reference, not a target |
| Q18 (QB) | The data has no famine marker | A country-year is a famine when the country's farm-output-weighted harvest weather factor is below 0.85; such years are excluded and listed |
| Q19 (QC) | An extra instrument E9 | Yes: upkeep, freight and military payments stay with the payer instead of going to the system reserve (which never spends) |
| Q20 (QD) | An extra instrument E10 for a mechanism the brief does not name (H7: the monthly profit payout is capped only by all of a building's operating cash, while inputs are bought from that cash) | Yes ("You can run E10"): a payout may use only the cash above one month of the building's own input, wage and upkeep costs |

**Progress (2026-11-17, for the next session):**

- Done: steps 1 to 7. Plan and answers (`307592f`, `b9c32f7`); baseline, the long-run tool and
  the flow-of-funds probe (`288f7bc`); cash by phase (`081d9d4`); the baseline test run
  (`89c64c3`); the day-0 basket fix of the tool (`45b70d0`); the diagnosis
  (`docs/statecraft/reports/S01_DIAGNOSIS.md`, this commit).
- The designer read the diagnosis ("Good") and asked to start **F1 (close the sink)** in a new
  session. Q21 to Q26 of the diagnosis are not yet answered one by one; F1's own design question
  is Q24.
- Outputs of every run (E0, E0b, E1 to E10) and the scratch scripts are in the git-ignored
  `packages/bench/out/`; E0 and E9 are the comparison for F1. The experiment worktrees and their
  branches were deleted (Q3); their patches are quoted in the diagnosis §3.
- Next: F1, then F2 to F7 in the diagnosis's order; each fix a commit with its cause-isolating
  test and a 24-month run against E0.

---

## 1. Orientation (handbook §5 step 1)

- **Read:** `AGENTS.md`; `docs/statecraft/README.md`; `HANDBOOK.md` (all); `CONTRACTS.md` (all;
  §1 to §3 and §14 closely); the Act I introduction and the S1 brief; program §1 to §5 and §14 to
  §18; the S0 report; P7 completion report §3 to §7; D-166 and D-167.
- **Repository:** `main` at `d1987d9` (S0 merged), clean except the untracked
  `packages/bench/scratch/` (left alone). The last completion report is
  `docs/statecraft/reports/S00_REPORT.md` (documents only; versions unchanged: world schema 36,
  simulation 0.32.0, data `m3-economy-v16`, protocol 25).
- **Machine:** AMD Ryzen 5 2600, 7.9 GB, Windows 11 Pro 10.0.26200, Node 24.22.1, pnpm 9.15.9.
  This is the reference desktop of D-161 and D-166, so the handbook §6 reference figures can be
  re-measured here as the baseline.
- **Files the brief names:** all exist and do what the brief says, with the exceptions in §2.

| Brief's name | Found |
|---|---|
| `economy/day.ts` `runEconomicDay` | yes (1,532 lines); `runLabourMonthPhase` is called from here |
| `economy/labourMarket.ts` `updateLabourMarketMonth`, `updateStaffingCeilings`, `buildingProfitability` | yes; `WAGE_RISE_PER_GAP` 0.1, `WAGE_FALL_PER_GAP` 0.04, `STAFFING_CEILING_RATE` 0.5 |
| `economy/mobility.ts` `runMobility`, `runLabourMigration`, `expectedIncome` | yes; `MOBILITY_THRESHOLD` 0.1, `MOBILITY_RATE_PER_PRESSURE` 0.02, `MOBILITY_AHEAD_OF_JOBS_SHARE` 0.05 |
| `population/demandSystem.ts`, `economy/householdDemand.ts` | yes; the constants are in `population/constants.ts` (F2) |
| `economy/market.ts` and the price constants | yes; `M3_PRICE_MAX_DAILY_CHANGE` 0.05, `M3_PRICE_MIN_RATIO` 0.25, `M3_PRICE_MAX_RATIO` 4 |
| `economy/profit.ts`, `economy/settlement.ts` | yes |
| `economy/construction.ts`, `economy/constructionModel.ts` | yes; state only, new buildings at level 1 (F3) |
| `economy/fiscal.ts`, `economy/ai.ts` | yes; welfare is per head, not means-tested (F4) |
| `economy/agriculture.ts`, `economy/land.ts` | yes |
| `economy/apportion.ts` (handbook §9) | yes |
| `packages/bench/scratch/longrun.mjs` | yes (181 lines, untracked); one defect (F5) |
| `packages/bench/src/perfPhases.ts` and its `observe` hook | yes (`phaseObserver` in the tick context) |

---

## 2. What differs from the brief

**F1. The "floor of 0.632 × the 1900 price" is not a rule of its own.** `updateMarketPrices`
(`market.ts:562`) bounds every price to `[0.25, 4] × basePrice1900RUSD`, the *world* base price.
But a market opens at `basePrice1900RUSD × initialPriceMultiplier` for goods that are not
international (`data/src/historical.ts:2625`), and in the scenario's markets file
(`historical/p5b/markets_1900.json`) the multipliers run from 0.25 to 1.435, with a median of 0.31.
So:

- in a typical market a price can fall only about 20 % below its opening price before it stops
  (0.25 ÷ 0.31);
- **8 of the 63 markets open at the floor** (multiplier exactly 0.25, which is also the data
  validator's minimum, so the generator probably clamped them there); their prices can never fall;
- the long-run script averages `priceRUSD ÷ opening price` over markets weighted by province
  count. With every market at its floor that average is the weighted mean of
  `min(1, 0.25 ÷ multiplier)`: 0.695 with the file's province lists. The live world's lists give
  the weights the script uses; I expect them to give 0.632. **To be confirmed in step 4.**

So the floor is an M3 safety bound on a world price, not an economic floor with a stated reason.
It goes into E5 and the diagnosis.

**F2.** `MARGINAL_PROPENSITY_TO_CONSUME`, `WEALTH_CONSUMPTION_RATE_PER_YEAR` and
`CASH_RESERVE_DAYS` are in `packages/sim/src/population/constants.ts`, not
`economy/constants.ts`. The brief's values are correct.

**F3. Nobody can invest privately today, and nobody can expand a building.** `construction.ts`
builds a *new* building at level 1 owned by the state (`ownerKind: "state"`, owner account the
treasury). `ConstructionProject` has no owner or payer field. The brief's intended channel ("an
owner ... orders an expansion through the existing construction system, paid from the owner's
cash") needs a private owner and payer on a project and a way to raise an existing building's
level. That is a save-schema change. Profit distribution (`profit.ts`) pays private owners a
payout share of retained profit; the rest stays as the building's cash. Building cash is a second
place where money can sit idle (H1).

**F4. Relief does not exist.** `fiscal.ts` pays the welfare budget to all blocks of a country in
proportion to population, not to those in need. Every one of the 67 countries opens with a welfare
budget of 0. None of the 20 laws is a relief law. The AI planner (`planCountryActions`) emits only
`set-fiscal-policy`; it never uses `propose-law`. A relief **law** would be the first law the AI
uses. A system the AI cannot use is not finished (handbook §8), so the AI rule is part of the work
(Q12).

**F5. The demographic record, and a defect in the long-run script.** `closeDemographyYear` runs
on the first tick of 1 January, before ageing. The record of year Y therefore exists only after
the 1 January Y+1 tick. A checkpoint taken when the date reaches 1 January misses it: this is the
P7 item. Separately, `longrun.mjs` sums `lastYear.countries ?? lastYear.rows`, but
`world.demography.years` is a flat list of one row per country and year. Its "last year" is one
country's row, and the sum it takes is over an empty list. Where the P7 table's per-thousand rates
came from must be checked before the tracked tool reproduces them. The tool will sum every row of
the year.

**F6. Long-run cost.** As the brief says: about 7.5 minutes per simulated year (4,508 s for ten
years in P7). The seven experiments of 24 months cost about 105 minutes in sequence.

**F7. Goods for an informal sector exist.** `personal-services` (good 56) and `commerce` (52) are
among the 61 goods, so town informal work can sell a real good in the local market without a new
good.

**F8. Hash pins will move.** Every fix changes results, so the 1900-world pins (replay,
`perf-hash-equality`, the others D-167 restated) will fail. D-172 decision 2 (envelopes in place
of pins) applies only from S3. S1 therefore needs the designer's approval to re-record them (Q6).

---

## 3. What I will build, and what not

**Build.**

1. A tracked long-run tool (`packages/bench/src/longRun.ts`) that writes the yearly table of P7
   §4.2 and the acceptance metrics (§7) as JSON and Markdown.
2. A tracked flow-of-funds probe (`packages/bench/src/flowOfFunds.ts`). It is bench only and reads
   the world after each month's close; it adds nothing to the simulation's result. It writes, per
   month and holder class: opening cash, income by source, spending by use, closing cash, and the
   check that all classes together close at what they opened at. It also writes employment,
   vacancies and staffing ceilings by profession, entries against vacancies by profession, stock
   cover of each good in days, goods at a price bound, the lower stratum's income by source, and
   the share of blocks with no wage income.
3. The reproduction run (two years) and the single-cause experiments (E0 to E6, and E7 and E8 if
   Q2 is approved) in scratch builds that are never committed.
4. The diagnosis, `docs/statecraft/reports/S01_DIAGNOSIS.md`. **Stop for approval.**
5. The approved structural fixes, one mechanism per commit, each with a cause-isolating test.
6. The "also in S1" items: the US first week, the Russian and Italian mills, the fibre coverage,
   the demographic record.
7. The 10-year run, the 25-year run, the measurements, the report.

**Not build.** Performance or cadence work (S2); new screens; firms as entities and banks
(S10, S11). Only the minimum investment closure needed to stop the leak, written so that S10
extends it. No coefficient tuning before the structure is fixed. None of the forbidden shortcuts
of the brief.

**Cadence.** S1 comes before S2, so the day is still fully daily. Even so, every new rule goes
where S2a can move it whole: an investment decision at the month's close; informal work and
relief on the existing daily paths they extend. No new loop over every building or block that
needs daily resolution.

---

## 4. Steps (each a commit on the branch)

| # | Step | Commit content | Checks before the commit |
|---|---|---|---|
| 1 | This plan | `S01_PLAN.md` | none (documents) |
| 2 | Answers | §0 of this plan | none |
| 3 | Baseline (handbook step 3) | Baseline figures recorded in this plan (§8) | full `pnpm test` (background, ~100 min), perfPhases `2 12` and `0 32` and perfBench `52`, three runs each |
| 4 | Long-run tool, then reproduction | `longRun.ts`, a bench script, a unit test of its table builder; the two-year result in the diagnosis draft | typecheck, lint, the new test; the two-year run against the 1901 column |
| 5 | Flow-of-funds probe | `flowOfFunds.ts`, its closure test on a small fixture | typecheck, lint, the closure test; a 24-month E0 run with the probe |
| 6 | Experiments (scratch) | Nothing committed but the table and each experiment's patch quoted in the diagnosis | E0 to E6 (E7, E8) at 24 months |
| 7 | Diagnosis | `S01_DIAGNOSIS.md` | none. **STOP for approval** |
| 8 to n | Fixes (provisional list, §5) | One mechanism each, with its cause-isolating, conservation, determinism and save tests | typecheck, lint, the touched suites; a 12- or 24-month run after each fix, compared with E0 |
| n+1 | Data items | US first week, mills, fibre coverage (data version v17, generator `--check`) | the generators' `--check`, the data suites, the 1900-world suite |
| n+2 | Pins | The 1900-world pins re-recorded once, with old and new hashes and the reason (Q6) | the determinism suites |
| n+3 | Relief law on the phone (if added) | The law in the existing Politics law interface; playtest script | `pnpm app:export`, the playtest at 844 × 390 |
| n+4 | Long runs and measurements | 10 years, then 25 years in the background; perfPhases and perfBench ×3 | the acceptance table (§7) |
| n+5 | Close | Report, decision entries, index, status table, corrected documents | handbook §7 close list, full `pnpm test` |

If the diagnosis shows that a fix in §5 is not needed, it is dropped. If it shows a cause not in
§5, I add it to the diagnosis as a proposal and wait.

---

## 5. Data model changes (expected; final list after the diagnosis)

| Candidate fix (brief's design intent) | Likely state, save and data change |
|---|---|
| Price bound with a stated reason (F1, H4) | None if the bound becomes relative to each market's opening price (that price is in the data). Possibly the removal of the floor, kept as a validation bound only |
| Producers respond to unsold stock: inventory target, spoilage of perishables (H4) | A per-good perishability (data, sourced or provisional) and a stock-cover target (constants); spoilage needs the age of a lot, which lots already carry or which is added (to check) |
| Lewis fallback: subsistence farming on the block's land with diminishing returns; town casual services sold at the market price (H2) | Probably no new authoritative state (derived from block, land and market); new constants; a new income source in the flows |
| Movers compare real incomes on one basis; arrivals tied to vacancies; a return flow; entry against vacancies (H3, H5) | Mobility constants; possibly a per-block record of the previous profession for the return flow (to check) |
| Private investment closure (H1; first slice of S10) | `ConstructionProject` gains an owner kind and a payer account; a project kind "expansion" that raises an existing building's level; schema bump |
| Relief law (H2) | A law group and laws in `politics.json`; a means test against the committed basket on the welfare path; the AI rule; maybe snapshot fields (protocol bump only if so) |
| Demographic record (F5) | No new state; the year closes at the end of the 31 December tick (Q8) |
| US first week (D-167) | Opening stocks of imported goods (data), Q9 |
| Russian and Italian mills (D-166) | Generator change, data v17, Q10 |

**Versions** (handbook §5): `WORLD_SCHEMA_VERSION` 36 → 37 once; `SIM_VERSION` 0.32.0 → 0.33.0
once; data `m3-economy-v16` → v17 once; `PROTOCOL_VERSION` 25 → 26 only if the relief law needs
new snapshot or command fields. Older saves are rejected.

**Expected files** beyond those of the brief's table: `packages/bench/src/longRun.ts`,
`flowOfFunds.ts`, `packages/bench/package.json`; `packages/sim/src/constants.ts`,
`economy/types.ts`, `serialization.ts`, `economy/demographyReport.ts`, `economy/day.ts`;
`packages/data/data/politics.json` and the p5b generators (`scripts/p5b/`); the Politics screen
and its string table in `packages/app` if a law is added; `packages/tests/src/economy/*` and
`determinism/*`; `DECISIONS.md`; the S1 brief and program §5.1 (corrections, Q16).

---

## 6. Tests first, and measurements

**Tests (written before each implementation):**

- Long-run tool: the yearly-table builder on a hand-made input (sums of demographic rows;
  weighted price ratio; F5 regression).
- Flow-of-funds: on a small fixture world over one month, every holder class closes at opening
  plus income minus spending, and all classes together close at what they opened at, exactly
  within `MONEY_TOLERANCE_RUSD`.
- One cause-isolating fixture per fix (handbook §7). Sketches, to be fixed after the diagnosis:
  - "a market whose stock cover is above target cuts its producers' output and labour; below
    target it does not";
  - "a laid-off worker in a rural block earns from the block's land, and the second worker added
    earns less than the first";
  - "town casual services sell at the market price, and informal income per head falls when more
    people enter";
  - "an owner with a building profitable for a year, staffed to its ceiling and with cash above
    the reserve orders an expansion; the money reaches construction workers and material sellers;
    the owner's cash falls by exactly the project's cost";
  - "with relief enacted, a block below the committed basket receives the gap from the treasury;
    the treasury's cash falls by exactly what the blocks receive; a block above the basket
    receives nothing";
  - "movers stop when real expected incomes on one basis are equal; with no vacancies, arrivals
    ahead of jobs are bounded by the stated share; a mover can return to the land".
- For each fix: conservation of people, goods and money; determinism (two runs, equal hash); save
  round trip (encode, decode, equal hash) for any new state.
- Regression: the demographic record of year Y exists at the end of the 31 December tick.
- Tests run as single suites from `packages/tests` (D-155 rules: the jest configuration, 900 MB,
  one 1900 world per test). The full `pnpm test` runs at the baseline and at the close.

**Measurements:** baseline and close, by the handbook §6 protocol (quiet machine, three runs,
median and all three): perfPhases `2 12`, `0 32`, perfBench `52`. Acceptance: the ordinary day
(`2 12` median) at most 10 % above the baseline median measured here. The long runs report their
wall time. The budget table of program §4.5 is reported for information (S2 owns it).

---

## 7. How the acceptance criteria will be measured

The bands are provisional (brief). These are my proposed definitions (Q7).

| Criterion | Proposed measurement |
|---|---|
| 25 years, no failed day | The run reaches 1 January 1925 with no exception; a checkpoint save each year loads and hashes equal |
| Under 15 % of the lower stratum below subsistence | World share on 1 January of every year from 1902, the P7 definition (smoothed income below the committed basket at smoothed prices); countries over 50 % listed |
| Births above deaths in the countries that grew historically | The countries whose population grew from 1900 to 1925 in the P4 demographic sources: their yearly births exceed deaths in every year outside war and famine |
| Unemployment between 2 % and 12 % | World rate of the labour force on 1 January of every year from 1902; the twelve major countries reported without a band |
| Textile output rising | The least-squares slope of world textile output (yearly mean, kg a day) from 1900 to 1925 is positive, and 1925 is above 1900 |
| No price at a bound for more than a year | For every market and good with supply or demand, the longest run of consecutive days at the lower or upper bound is at most 365 days |
| World product per head against Maddison's 1.3 % a year | Reported (real product per head at 1900 prices, yearly growth and the 1900 to 1913 mean); no band |
| "Outside war and famine" | Country-years with a war or a harvest shock marked as famine in the data are excluded and listed |
| Conservation, determinism, save round trip | The suites of §6; the long run's checkpoints |
| Ordinary day not more than 10 % slower | §6 |

---

## 8. Baseline

Measured 2026-11-17 on `b9c32f7` (the code of `main` at `d1987d9`), handbook §6 protocol: AMD
Ryzen 5 2600, 7.9 GB, Windows 11 Pro 10.0.26200, Node 24.22.1, `--max-old-space-size=4096`, quiet
machine, three runs each.

| Measurement | Run 1 | Run 2 | Run 3 | Median | D-166 |
|---|---:|---:|---:|---:|---:|
| perfPhases `2 12`, ordinary day (ms) | 947.8 | 937.7 | 992.9 | **947.8** | 928.8 |
| perfPhases `0 32`, month mean (ms) | 1,103.1 | 1,085.2 | 1,091.2 | **1,091.2** | 1,082.3 |
| perfPhases `0 32`, worst day (day 31, ms) | 4,125.0 | 4,116.5 | 4,285.7 | **4,125.0** | 4,167 |
| perfBench `52`, host step mean (ms) | 1,364 | 1,375 | 1,331 | **1,364** | 1,358 |
| perfBench `52`, snapshot build mean (ms) | 286 | 296 | 279 | 286 | about 285 |
| perfBench `52`, save / load (ms) | 2,930 / 2,475 | 2,912 / 2,514 | 3,081 / 2,627 | 2,930 / 2,514 | — |

perfBench's checks pass in all three runs (two independent runs identical; staged mode equals
phase mode; save round trip hash equal). The save is 17.4 M characters (program §4.4 says about
10.1 M; S2c's concern, noted only).

**S1's day budget:** the ordinary day may be at most 10 % above 947.8 ms, i.e. **≤ 1,042.6 ms**
(perfPhases `2 12` median, measured the same way at the close).

**Full `pnpm test`** (the simulation code of `main`, with the two new bench suites of steps 4
and 5): **116 of 116 suites, 1,497 of 1,497 tests passed**, 7,213 s. The time is longer than P7's
6,077 s because experiment runs shared the machine; it is not a measurement.

---

## 9. Questions

**Q1. Run configuration.** As in P7 §4.2: seed 20261023, the default player, no player actions,
country AI on, summary detail. **Recommended: yes.** All runs, experiments and long runs use it,
so they compare with the P7 table.

**Q2. The experiments.** I propose these exact definitions. E1: marginal propensity to consume 1
for every stratum. E2: `runMobility` and `runLabourMigration` skipped. E3:
`MOBILITY_AHEAD_OF_JOBS_SHARE` 0. E4: every building's staffing ceiling held at its value after
the first month. E5: `M3_PRICE_MIN_RATIO` 1e-6 (the upper bound unchanged). E6:
`WAGE_FALL_PER_GAP` = `WAGE_RISE_PER_GAP` = 0.1. I also propose two extras: **E7**, country AI off,
as a control (the AI moves taxes and welfare in response to hardship, which could mask or amplify
a cause), and **E8**, the two strongest switches together, because the brief expects more than one
cause and an interaction may matter. **Recommended: the six as defined, plus E7 and E8.** Adding
them costs about 30 minutes of run time.

**Q3. Scratch builds.** Each experiment runs from its own `git worktree` outside the repository
(`C:\vibe-games\century-s1-exp-E<n>`), on a throwaway local branch with its patch, installed
with `pnpm install` from the local store and built with `pnpm run build:libs`. Nothing is pushed
or merged, and the worktrees and branches are deleted after the diagnosis. The diagnosis quotes
each patch so the experiment can be reproduced. At most two runs at a time, because of the 7.9 GB
of memory. **Recommended: yes.** The alternative is patching one checkout in turn, which takes
longer and risks a patch leaking into a commit.

**Q4. Tracked tools and outputs.** `longRun.ts` and `flowOfFunds.ts` go in `packages/bench/src`,
with a bench script (`pnpm -F @century/bench longrun -- --years N --out <dir> [--funds]`). Their
outputs go to a git-ignored folder (`packages/bench/out/`). The diagnosis and the report quote the
tables. The untracked `packages/bench/scratch/` stays as it is. **Recommended: yes.** S3's
Observatory then builds on these two tools.

**Q5. The price bound (F1).** The fix depends on E5 and the diagnosis. The two candidates are a
bound relative to each market's opening price, or no floor at all, with the producers' response to
stock (H4) stopping the fall. **No decision now.** Do you agree that the eight markets that open
at the floor are a data fault, to be checked in the P2b generator during S1?
**Recommended: yes, check it in S1.**

**Q6. Pins.** The fixes will change the 1900-world hash pins (F8). I propose this:

- between fix commits the pin suites may fail;
- every other test must pass;
- after the last fix, I re-record every pin once in a single commit, with the old hash, the new
  hash and the fix that moved it, in the commit and the report.

Bands, tolerances and behavioural expectations are not covered by this approval. If one of those
must change, I stop and ask, as the handbook requires. **Recommended: approve this for hash pins
only.**

**Q7. Acceptance definitions.** The measurements of §7. **Recommended: approve them as written**,
or name the ones to change. The "countries that grew historically" list comes from the P4 sources
and will be shown in the diagnosis before it is used.

**Q8. The demographic record (F5).** Close the demographic year at the end of the 31 December tick
(the year's last civil day, as the month's accounting close runs on the last civil day) instead of
at the start of 1 January. The figures are the same, because the 1 January close already ran
before ageing; only the day on which they exist changes. **Recommended: yes.** The alternative is
to change only the tool, which leaves the record late for every other reader.

**Q9. The US first week (D-167).** Ten imported goods have no sellable supply until the first
imports arrive. I propose to give each market an opening stock of each imported good equal to its
1900 imports over the route's transit time. These are goods already in transit or in warehouses on
1 January 1900, taken from the same trade data (`p5b/trade_routes_1900.json`), with the derivation
documented in the generator. **Recommended: yes**, details in the data step. The alternative,
letting the first week rise at the bound, is what D-167 recorded as a fault.

**Q10. The Russian and Italian mills (D-166).** D-166 offers (a) spin only the hemp that went to
cloth (no 1900 split was found), (b) keep the P2b cotton mills at their 1900 share of the market
and cut the bast mills instead, or (c) wait for P8, now S9. **Recommended: (b).** Russia had a
large cotton industry in 1900, and (b) follows the sourced mills. Russia's low modelled textile
demand (about 1.3 kg of cloth a head a year) will be examined in the diagnosis, since it is a
demand question.

**Q11. Flax, hemp and ramie coverage (D-166).** I would search the sources D-166 used and the
international agricultural statistics nearest to 1900. If no figure is found, the gap stays
documented and no figure is invented, because buildings follow sourced output. If a site blocks
scripted downloads, I ask you to fetch the file. **Recommended: yes, with no estimate where there is
no source.** Tell me if you would accept a provisional figure from a later year (for example 1909
to 1913) marked as such.

**Q12. Relief and the AI.** Whether relief is needed is for the diagnosis. If it is, my default
design is:

- a relief law in a new law group (none; a poor law means-tested against the committed basket);
- paid from the treasury through the welfare path of `fiscal.ts`;
- 1900 defaults sourced where a source exists (the English Poor Law, the German *Armenpflege*,
  for example) and provisional otherwise;
- shown in the existing law interface of the Politics screen.

For AI use, I would add one rule to the existing planner (`planCountryActions`, which S8
replaces): propose the law when its existing relief goal fires and the treasury can fund it. The
reason would be stored with the existing planner record; there is no reason log until S8.
**Recommended: approve this shape now, so the diagnosis can cost it.** The alternative is to make
the existing welfare budget means-tested with no new law. That is smaller, but it gives the player
no law to choose.

**Q13. Private investment (F3).** This is the brief's intended channel and the first slice of S10.
It needs a private owner and payer on construction projects and an "expansion" project that raises
a building's level, with a schema change. The rule would be: an owner whose building has been
profitable for twelve months and is staffed to its ceiling orders an expansion at the month's
close, paid from cash above the reserve. **Recommended: approve it as in scope for S1, if the
diagnosis confirms H1.** I will write it as a module that S10's firms take over.

**Q14. Versions.** One bump each of schema, simulation and data version for the whole stage. A
protocol bump only if the relief law needs one. **Recommended: yes.**

**Q15. Full test runs.** The full `pnpm test` (about 100 minutes) runs in the background once at
the baseline and once at the close. During the work I run single suites. **Recommended: yes.**

**Q16. Document corrections.** At the close I would correct the brief's mechanism table (the
location of the demand constants, F2; the true source of the 0.632 floor, F1) and program §5.1.
**Recommended: yes.**
