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

**F1 questions** (§10.7; asked one at a time on 2026-11-17, all answered as recommended):

| Q | Answer |
|---|---|
| Q24 (diagnosis) | Yes: upkeep, freight and procurement become real purchases; the reserve receives nothing |
| Q27 | The §10.2 split as provisional now; the 1900 Census breakdown and Barger (1955) to be searched in F7 |
| Q28 | (a) goods and services; fall back to goods only if the ordinary day exceeds 1,042.6 ms or the 24-month run shows households displaced |
| Q29 | Idle buildings and warehouses buy maintenance per level |
| Q30 | (a) freight owed, bought on the origin's next market day; the unfilled part cancelled, the money stays with the shipper; schema 37 |
| Q31 | (a) buy armaments where the home market has them; otherwise the treasury keeps the money; the equipment rule unchanged; the goods gap recorded for S19 |
| Q32 | Delete the system reserve and the money-upkeep field; protocol 26 |
| Q33 | Regenerate the placement, show the diff, stop if any level changes |
| Q34 | Rewrite the listed tests and fixtures to the purchase rule; no band or tolerance changes |
| Q35 | A purchase-kind column: maintenance to `upkeep-expense`, freight to `freight-expense` |
| Q36 (asked during F1: the Q33 stop fired, placement levels moved: 19,513 → 20,678 buildings, 5,883 levels) | Keep the 1900 data for F1: placement sizes levels, technique and opening cash on the D-146 A6 basis; only the written definitions carry the F1 upkeep; the opening calibration is taken up in F7 |
| Q25 (diagnosis, F2) | Yes: the daily margin and stock-cover rule with spoilage, as §11 with the answers Q37 to Q43 |
| Q37 (F2) | (B): the daily rule counts inputs only; wages stay a monthly decision through the staffing ceiling. **To revisit in F7:** once F7 has set the opening price level against the sourced wages, reconsider (A), short time with a full-cost daily rule (recorded on the F7 row of the diagnosis §6) |
| Q38 (F2) | Yes: at the labour month `ceiling_next = min(today's rule, ceiling × ū)`, `ū` the month's mean utilisation; one saved sum per building, schema 37 |
| Q39 (F2) | Yes: a linear ramp from `R = 1` (nothing) to `R = 1.1` (full), `SUPPLY_MARGIN_RAMP = 0.10`, PROVISIONAL |
| Q40 (F2) | Yes, PROVISIONAL: cover targets 3 days (produce, dairy, fish), 60 days (other storable goods), none (gold, silver, non-storables); output stops at twice the target; offtake smoothed over 30 days; Abramovitz (1950) to search in F7 |
| Q41 (F2) | Yes, PROVISIONAL: `spoilageRatePerDay` produce 0.02, dairy 0.05, fish 0.03, every other good 0; transit spoilage charged on arrival; grain storage losses left at 0, to consider in F7 with FAO (2011) and USDA Handbook 66 |
| Q42 (F2) | (a): own-consumption farms are exempt for what the household keeps, `u_b = max(k_b, rule)`; the surplus they sell follows the rule (a deviation from the brief's full exemption, chosen by the designer) |
| Q43 (F2) | Yes: schema 37, data v17, protocol 26, no further bump; F1-build saves are rejected by validation (missing fields), not migrated; hash pins fail until the re-recording commit (Q6) |
| Q44 (F2) | Yes (2026-11-18): the two fixtures price the producer's output so `R ≥ 1.1` (M3f food products at 5, R ≈ 2; P5b food products at 2); every assertion unchanged |
| Q45 (F3) | (a) (2026-11-18): the alternative-income floor's measure is corrected in F5 (what a worker earns on the land, labour income per eligible worker, in kind at local prices, smoothed from a day-0 value); recorded on the diagnosis's F5 row. F3 goes ahead on F2 as it is, and its results carry the caveat |
| Q46 (F3) | Yes (2026-11-18): posts sized to what the treasury can pay, `s = clamp((R + D − X) ÷ A, 0, 1)`, every institution cut by the same share, the appropriation kept as the policy (§12.3, §12.4) |
| Q47 (F3) | Yes (2026-11-18): `TREASURY_DRAWDOWN_YEARS` = 1 year, PROVISIONAL |
| Q48 (F3) | (a) (2026-11-18): welfare (its budget) and debt interest (last closed period, annualised) are met before the posts; the institutions share the rest |
| Q49 (F3) | (b) (2026-11-18): the institutions' payroll paid in the last closed period (administration, education, training) is added to the AI's `annualOutlays`, so its existing solvency rule sees the whole budget. The rule itself is unchanged; the 24-month run reports the tax rates it sets. The tax rule that only rises stays a gap recorded for S8. **Reverted by Q53** |
| Q50 (F3) | (a) (2026-11-18): the opening deficit (appropriations 1.9 times revenue: a GNP revenue share applied to wages alone) goes to F7, recorded on the diagnosis's F7 row |
| Q51 (F3) | Approved (2026-11-18): no save, data or protocol change; simulation 0.33.0, schema 37, data v17, protocol 26 stay |
| Q52 (F3) | Fix it in S1 (2026-11-18): a reservation whose seller lot was emptied and removed earlier the same day takes nothing when its use is within float tolerance of zero (`QUANTITY_TOLERANCE × max(1, use)`), and its reservation is released; a larger use of a missing lot still fails. One helper (`takeFromSellerLot`) now takes every reservation's use from its lot in `runProductionCore`. E12's failed day 333 runs on the fixed build |
| Q53 (F3) | Revert Q49 (b) (2026-11-18): the AI's solvency test no longer counts the institutions' payroll; its observation field is removed. The means share alone keeps the treasury solvent, and the 24-month run with (b) drove income tax to 25 % and welfare to zero |
| Q54 (F3) | F5, then F7, then F4 (2026-11-18): labour flows to jobs and the wage floor first, then the opening state sized to its revenue, then investment. Each keeps its own step 1 (design and questions) before code |
| Q55 (F5) | Yes (2026-11-18): room for arrivals = vacancies + max(0, u_f × labour force − unemployed), `FRICTIONAL_UNEMPLOYMENT_RATE` u_f = 0.04 PROVISIONAL, for mobility and for migration (including into an existing block); `MOBILITY_AHEAD_OF_JOBS_SHARE` deleted (§13.3 rule 1) |
| Q56 (F5) | Yes (2026-11-18): a household move compares income per person, `P = ln((E_b × e_b) ÷ (E_a × e_a)) − θ`, `e` the household's eligible workers per person in each profession; literate individual moves keep the per-worker comparison (§13.3 rule 2) |
| Q57 (F5) | (b) (2026-11-18): the floor is the value added on the land ÷ everyone working it, `max(0, VA_p) ÷ (L_p + H_p)`: the subsistence blocks' own farms at realised throughput (capacity × ū) and smoothed prices, ÷ their eligible workers plus the hired workers on those farms; measured on day 0 and each labour month, one-year average. Stop and report if it floors more than a few million workers on day 0 (§13.3 rule 3) |
| Q58 (F5) | Yes (2026-11-18): no new rule for going back to the land in F5; rules 1 and 2 open the way and incomes decide; work on the land with diminishing returns is F6's (§13.3 rule 4) |
| Q59 (F5) | Yes (2026-11-18): no version change (simulation 0.33.0, schema 37, data v17, protocol 26); three commits, one per rule, tests first; one 24-month run (`out/f5`) and two scratch instruments in parallel, E13 (rule 1 only) and E14 (rules 1 and 2); `perfPhases 2 12` and `0 32` alternated with F3's commit |
| Q60 (F5) | Yes (2026-11-18): the cash concentration (half the lower stratum's cash in 4.7 % of its persons at day 333, 94 % below subsistence) is recorded on the diagnosis's F6 row as evidence for F6 and for the buffer-stock question; decided after F5's results |
| Q61 (F5) | Keep rule 3 as built (2026-11-18; the designer left it to the agent's judgement): on day 0 it floors 15.7 M workers (stop condition of Q57), 80 % of the added 101.5 bn a year in 17 UK and Australian provinces whose one subsistence farm adds 18,000 to 63,000 RUSD a year per worker, against laborers' wages of 5,194 to 7,333. The measure is right; those farms' opening data are not. They are fixed in F7 (opening data). Measured on day 333 of the final F3 run, the same rule floors only 0.18 M workers |
| Q62 (F5) | (a) (2026-11-18): `money-calibration.test.ts` now requires every day-0 wage (base and paid) to be the larger of the table wage and the province's floor where the floor applies, and that the floor binds somewhere but not for most province-professions |
| Q63 (F7) | Yes (2026-11-18): five sub-stages in this order, each its own task (plan note, approval, change, run, record, stop): F7a the textile chain, F7b opening supply, F7c the family farms, F7d the opening budgets, F7e the price bound; then Q37 |
| Q64 (F7) | (a): re-solve the ranch's joint wool per throughput unit so world wool output at today's ranch capacity equals the listed 1900 clip (D-148 item 12's rule, computed in the generator) |
| Q65 (F7) | Yes: every producer opens with one day of its output; every market opens with each imported good's 1900 imports over the route's transit time (Q9 widened to all markets) |
| Q66 (F7) | Yes: add the routes the 1900 trade data records; report the remaining pairs by cause and ask before placing anything |
| Q67 (F7) | (a): the S12 labour-share rule (`restoreLabourShare`) applied to peasant-owned farms; output and owners unchanged |
| Q68 (F7) | (a): appropriations sized to the revenue the 1900 world raises on the opening rules, measured in F7d after F7a to F7c |
| Q69 (F7) | (a): an instrument with a bound relative to each market's opening price, then the decision; the eight markets then open at their own price levels |
| Q70 (F7) | Yes: Q37 after F7e, with one instrument run of the full-cost daily rule |
| Q71 (F7) | Yes: data v18 at F7a's commit, covering every F7 sub-stage; simulation 0.34.0 only with F7e; no save or protocol change; the pins once at the close |
| Q72 (F7a) | (a) (2026-11-18, "I approve"): wool solved on the placed ranch capacity, fully staffed, with the technology factor (D-148's basis); the day-0 staffed output reported beside it |
| Q73 (F7a) | (a): the day-1 test asserts the world total; the market-level shortage is reported, and asserted in F7b |
| Q74 (F7a) | (a): the cotton mills' 1900 share is cotton spun ÷ (cotton + bast fibre spun) in the territory, from sourced 1900 figures; stop and ask if none is found |
| Q75 (F7a) | (a): a fibre Q11 finds adds production rows only; spinning only where a source prints it |
| Q76 (F7a) | Yes: `world-1900.test.ts:429` (wool 34.4) becomes "the ranch's wool per unit equals the calibration's solved value"; every other line of that test unchanged |
| Q77 (F7b) | (b) (2026-11-19, "All as recommended"): producers open with one day of the market's demand (households and producers), split by output; read as at most their own output, the rest being the import of Q78 (§16, departures) |
| Q78 (F7b) | (a): the import is the generator's modelled one, (demand − own output) × the transit days, held by the largest warehouse; documented as modelled, not sourced |
| Q79 (F7b) | (a): the food processors' grain is reported in F7b and carried on as a simulation question |
| Q80 (F7b) | (a): the market-level wool is asserted on day 0 and reported on day 1 |
| Q81 (F7c) | (a): a family farm hires laborers, at the province's laborers' wage, until its wage bill is the labour share of its value added |
| Q82 (F7c) | (a): S12's limit is kept (95 % of the territory's laborers); the territories with no room keep their floors, carried as C8 |
| Q83 (F7c) | (a): the floor stays F5's measure and settles near twice the wage where the rule applies; carried as C9 |
| Q84 (F7d) | (b): F7d is held; F3's rule already sizes the state to its means, and the opening deficit costs the posts of month 1 only (C10); reconsidered after Q85 |
| Q85 (F7d) | (a): a diagnosis step before F7e, no code committed: E17 and E18 on F7c, 24 months, seed 20261023, then a plan note with the options |
| Q86 (F7d) | (a): a production probe before F7e, no code committed: one F7c run with checkpoints, a scratch script on the worlds of days 31, 365 and 730, then a plan note |
| Q87 (F7d) | (a): E19, F7c without the ceiling's utilisation cap c × ū, 24 months, seed 20261023, in a scratch worktree, no code committed; the probe on its days 365 and 730; then a plan note |
| Q88 (F7d) | (a): a sub-stage F7f, the staffing ceiling, before F7e; first E20 (no cap, the profitability rule at the month's utilisation, R × ū), with E19 and E20 on both seeds, then the F7f plan note |
| Q89 (F7d) | (a): after F7f, a scratch probe of the capacity factors (productivity, qualification, hours), then a plan note on them and the input chains |
| Q90 (F7f) | (a): the staffing ceiling is the profitability rule alone (E19); F2's cap c × ū is removed |
| Q91 (F7f) | (a): the two tests that assert the cap are replaced by two that assert the new rule |
| Q92 (F7f) | (a): the utilisation record is kept, recorded and reset as today, with no schema change. Correction to §23.1: F5's land-income floor still reads it (`peekMonthUtilisation`), so it is not without a reader and is not to be removed |
| Q93 (F7f) | (a): simulation 0.34.0 at F7f; F7e lands in 0.34.0 too |
| Q94 (Q89) | (a): an instrument, E21, no code committed: F7f with `productionStrikeFactor` held at 1 (the crisis stages, unrest and revolutions as today), 24 months on both seeds, the production probe on day 730, then a plan note |
| Q95 (Q89) | (a): after E21, one plan note ordering the remaining layers: the inputs not in the market (C1 to C3), the strikes, F7e |
| Q96 (Q95) | (a): the approved order: F7e, then Q37's instrument, then F4 (investment), then F6 (informal work, relief); the input chains (C1 to C3) after F6, measured again then |
| Q97 (Q95) | (a): no change to the strike rule in S1; C11 recorded as a symptom, looked at again in the ten-year run after F6 |
| Q98 (F7e) | (a): E16 first, the relative bound alone, data unchanged, both seeds, then the decision |
| Q99 (F7e) | (a), if E16 is adopted: a saved scalar per market, `openingPriceLevel`, schema 37 → 38, old saves rejected (a second schema bump in S1, granted) |
| Q100 (F7e) | (a): the validator's range for the opening level is 0.2 to 4 |
| Q101 (F7e) | (a): the relative bound is not adopted; F7e closes with no simulation or data change; the bound stays [0.25, 4] × base, the eight markets stay at 0.25, Q99's schema bump is not used; C14 carries the price-bound band to after F4 and F6; then Q37's instrument |
| Q102 (Q37) | (a): keep (B); the daily rule counts inputs only, wages stay a monthly decision through the staffing ceiling; Q37 closed |
| Q103 (C15) | (a): a sub-stage F7g before F4: plan note, a regression test reproducing the overshoot on a fixture, the fix in `mint.ts`, simulation 0.34.0, the touched suites and both seeds |
| Q104 (F7g) | (a): the ledger-consistent remainder with an ulp step-down guard, for the mint's purchases and its sales to the dealer |
| Q105 (F4) | (a) (2026-11-20, "I approve your recommendations"): the brief's year of profit and full staff, plus the month's ū ≥ 0.95 and an expected return of at least 5 % a year on the cost of a level |
| Q106 (F4) | (a): a spend-rate rule for expansions (the labour cost ÷ 365 days at most a day); public projects keep the crew cap, their pace recorded as C16 for S9 |
| Q107 (F4) | (a): the owner's household cash above its reserve, tested at the order against the whole cost and the unpaid cost of its live expansions, then paid day by day |
| Q108 (F4) | (a): no capital asset; the owner's booked equity falls by what it pays |
| Q109 (F4) | (a): idle eligible workers of the project's province first, then the rest of the country, in block-id order |
| Q110 (F4) | (a): a project that cannot pay waits; after 365 days with no progress it is abandoned, what was spent stays spent |
| Q111 (F4) | (a): nothing new for the player; the snapshot leaves expansions out; the indicator and the event recorded for S5 and S6 |
| Q112 (F4) | (a): schema 37 → 38 (a second schema bump in S1, granted), simulation 0.35.0, data v18 and protocol 26 unchanged |
| Q113 (F4) | (a) (2026-11-21, "I approve your recommendation"): an instrument, E23, before any change: an expansion buys its materials at the pace of its wages (at most each material's quantity ÷ 365 a day); both seeds, 24 months, scratch worktrees, no code committed; then the decision |
| Q114 (F4) | (a) (2026-11-21, "Ok"): adopt E23 into F4 (an expansion buys at most each material's quantity ÷ 365 a day and pays wages before its materials are complete; public projects unchanged), tests first, both seeds again, timing, full suite, records; then F6. To be done in a new session |
| Q115 (F4) | (a) (2026-11-21, "I approve your recommendations, go on"): an expansion's labour runs at most one day's share ahead of its scarcest material; one that can pay no wage for want of materials is reported waiting for them, with no workers, and the abandonment rule applies; tests first, both seeds again, records, full suite; then F6 |
| Q116 (F4) | (a) (2026-11-21, same answer): the three schema-version assertions F4's bump broke are raised to 38, in a separate test commit |
| Q117 (F6) | (a) (2026-11-21, "Approve as recommended"): three sub-stages, each its own task: F6a (the family works its own land), then F6b (casual trade and carrying in towns, its own plan note), then F6c (poor relief) |
| Q118 (F6) | (a): the owner block's work-sharers count as labour on its farms with the P5 elasticity, `(s + σ)^α`, day 0 normalised |
| Q119 (F6) | (a): F6b sells commerce and transport services, the retail-margin services |
| Q120 (F6) | (a): poor relief means-tests the existing welfare budget |
| Q121 (F6) | (a): 1900 poor relief where a national or general poor law was in force, from sourced statutes; none elsewhere, marked provisional; the source table before the data change |
| Q122 (F6) | (a): the rejection of AI law proposals is lifted for the welfare slot only; one rule in relieve-hardship |
| Q123 (F6) | (a): no buffer-stock rule; Q60 closed |
| Q124 (F6) | (a): no version bump in F6 (schema 38, simulation 0.35.0, data v18, protocol 26); F4-build saves rejected by validation |
| Q125 (F6) | (a): `land-resources.test.ts:207` extended to technique × land factor × family-labour factor = the scenario technique, same tolerance, in a separate test commit |
| Q126 (F6a) | (a) (2026-11-22, "Run instrument E25"): an instrument, E25, on seed 1 alone, no code committed: a family farm's labour is all its workers plus its sharers ÷ its jobs, and the ceiling's profitability rule reads the same function |
| Q127 (F6a) | (a) (2026-11-22, "Revert F6a"): F6a's four code commits are reverted, the records kept; the return to the land stays as F5 left it; then F6b's plan note |
| Q128 (F6b) | (a) (2026-11-22, "Approve as recommended"): one casual building per market and service, selling only into the households' demand left unmet, in a third market pass |
| Q129 (F6b) | (a): `q` = a tenth of the formal makers' output per worker (5.9 commerce, 4.5 transport services a day), PROVISIONAL; a source searched before the change and brought to the designer if it differs |
| Q130 (F6b) | (a): casual workers stay unemployed for the labour market, reported as in casual work |
| Q131 (F6b) | (a): the lower stratum's wage professions (laborers, attendants) only |
| Q132 (F6b) | (a) (2026-11-23, "Revert F6b"): F6b's two code commits are reverted, the records kept; then a short note on F6c and on what F6 leaves for the ten-year run |
| Q133 (F6c) | (a) (2026-11-23, "Close F6, go on"): F6 closes without the relief law; relief is left to S14's law catalogue ("welfare and relief"); the input chains (C1 to C3) next, measured again (Q96) |
| Q134 (C19) | (a) (2026-11-23, "I approve"): a sub-stage F8, the buildings with no cash, next, in a new session: a plan note that measures (A) a ceiling bounded by the wages paid, (B) owner refinancing and (C) a payout that keeps working capital as scratch instruments on seed 1, 24 months, one run at a time, before proposing a rule; C1 to C3 recorded as measured and small, carried to the ten-year run |
| Q135 (F8) | (a) (2026-11-23, "Approve as recommended"): rule (B), the owner refinances, is built in S1 as the first slice of S10's financing, written as F4 was (the decision in its own module, which S10 replaces; the injection, the reserve test and the month-end slot kept); (C) is not built |
| Q136 (F8) | (a): (B) is built alone; then (A) is measured again as an instrument on the (B) build, with the oscillation removed (a building that left wages unpaid may not raise its ceiling until it pays a month in full), seed 1, 24 months; C20 recorded meanwhile |
| Q137 (F8) | (a): `WORKING_CAPITAL_DAYS` 30, PROVISIONAL |
| Q138 (F8) | (a): C21 (the owners' food under (B)) is verified inside F8's build, with the upper blocks' demand plan on the (B) day-730 world, before the long runs |
| Q139 (F8) | (a) (2026-11-23, "Yes, (a) both rules"): one owner's reserve for the refinancing and for F4's expansion orders, `CASH_RESERVE_DAYS` × the owner's planned spending a day (its demand plan's consumption at the month-end's smoothed prices), in place of × its committed cost (Q107) |
| Q140 (F8) | (a) (2026-11-23, "Yes, (a) B alone"): F8 closes with (B) alone; C20 is carried to S10's contraction with the measurement of (A′) (§35.13); the ten-year run reports, beside unemployment, the workers paid nothing and the wage share unpaid; then F8's close (the full suite, the records) and the ten-year run |
| Q141 (§36) | (a) (2026-11-24, "(a) Run 25 years"): the 25-year run now, one run with nothing beside it, reported with the same tables; then a plan note on the bands not met |
| Q142 (C22) | (a) (2026-11-24, "(a) Fix all three"): the debt postings bounded by every account they move, a test first, then the 25 years again from 1900 (§37.5) |
| Q143 (§38) | (a) (2026-11-24, "(a) Measure first"): a one-day full-detail tick from the ten-year run's 1904 checkpoint (a scratch script, no code committed, one world loaded with nothing beside it), each food row's desired, funded and fulfilled quantity reported by profession and market; then a plan for the lower stratum below subsistence with the measured cause |
| Q144 (§39) | (a) (2026-11-24, "(a) Measure first"): §39.3 measured first as the instrument of §39.4 (a scratch build, never committed, seed 20261023, 24 months, nothing beside it), against F8 at 24 months; then the decision whether to build it |
| Q146 (§40) | (a) (2026-11-25, "Yes, I approve your recommendations"): the 90-day check of §40.3 with the proposed thresholds (purchases at least 90 % of funded demand every day; producers' revenue at least their costs over each week; unpaid wages under 2 % of the wage bill; food sufficiency at least 0.98; the death rate within 10 % of day 0's), on seed 20261023 and a second seed; then the items of §40.3 in order, items 1 and 2 first as scratch instruments on the check, each alone and together; Q145 held until the check passes |
| §40.10 (C23) | (2026-11-25, "Yes, fix the savings of EVERYONE" then "I approve your recommendations"): S4max in the generators as data v19: every block's opening savings = max(the carried savings, its P7 income × 365 × `P7_HOUSEHOLD_CASH_MONTHS` (4, provisional) ÷ 12); a block without the `p2b-money-calibration` source gets its wealth level by the P2b rule from its P7 income; the data tests, money totals, data hash and Q6 pins that change are re-recorded with the designer's approval of each value |
| Q147 (§40.12) | (a) (2026-11-25, "Do what you think is best"): the trace of the unpaid wages first; it showed them to be losses, not liquidity (§40.13) |
| Q148 (§40.13) | (a) (2026-11-25, "I approve your recommendation"): the inputs and prices of the losing buildings traced before item 3; item 5 waits (§40.14) |
| Q149 (§40.14) | (a) (2026-11-25, "Yes, run both"): the two trade instruments on the 90-day check; neither cures it, and unbounded trade makes it worse (§40.15) |
| Q150 (§40.15) | (a) (2026-11-25, "Yes, run the audit"): the day-0 supply audit; the opening is out of balance before any rule acts (§40.16) |
| Q151 (§40.16) | (c) (2026-11-25, "Yes, rank the gaps"): the three gaps closed crudely, each alone; none moves the check, and a slide in the first five days common to all is the next thing to trace (§40.17) |
| Q152 (§40.17) | (a) (2026-11-25, "Yes, trace days 0–7"): the first week traced; supply falls, not demand, the service makers get no paper (§40.18; the cause given there, the allocation order, refuted in §40.19) |
| Q153 (§40.18) | (a) (2026-11-25, "I approve your recommendation"): the order and paper instruments; neither moves the check (§40.19) |
| Q154 (§40.19) | (a) (2026-11-26, "Yes, combined run"): g1 + routes ×2 with the cap raised + (O) together; the check still fails on every criterion it failed (§40.20) |
| Q157 (§40.22) | (a) (2026-11-26, "Yes, I approve your recommendations"): free prices (R9) and wage feedback (R10) as instruments on the year run; neither corrects the drift, free prices make it worse, and the drift is falling supply of the wrong goods, not growing demand (§40.23) |
| Q158 (§40.23, amended §40.24) | (a) amended (2026-11-26, "I approve your recommendation"): R10′ (points 1 to 3), R12 and R13 as instruments on the year run, each alone and together, with the four traces; none makes the market correct itself, R13 alone helps, R10′ and R12 deepen hunger by cutting incomes; the treasuries' drain is the opening budget, steel stops in the USA and Germany, food falls with China's strike (§40.25) |
| Q159 (§40.25) | (a) (2026-11-26, "Ok, I approve your recommendation", with the peasants' savings and spending by class to trace): two years of D and R13; the year-end expansions come a year late and partly to goods not short; the US mills stop for want of cash; China's unrest starts from subsistence judged good by good; peasants keep less than they need, their surplus goes to hired hands and upkeep, and they spend kept food as cash (§40.26) |
| Q160 (§40.26) | (a) (2026-11-26, "I approve your recommendations"): R15 (spending follows means) and R16 (subsistence by calories) as instruments on the year run; R15 keeps the poor's savings but, bounding the rich too, cuts wages and jobs; R16 delays China's unrest, but by calories the hunger is real and grows (§40.27) |
| Q161 (§40.27) | (a) (2026-11-26, "I approve your recommendation"): R14 (the family keeps food to 1,950 kcal, by calories) as an instrument, alone, with R16, and with R15 bounded to the poor; R14 feeds the peasants and moves the hunger to the buyers; R14 with R16 is the best year so far (food 0.923, deaths 37.4) and still fails (§40.28) |
| Q162 (§40.28) | (a) (2026-11-26, "I approve your recommendation"): the food-balance audit, 180 days of D and of R14R16; the world makes enough, but 40 to 48 % of people live in markets eating under 1,950 kcal; the poor farming markets are short from the first month because of their 1900 supply; elsewhere farm labour leaves, funded food is not delivered, grain overflows when processors stop, and little food is traded (§40.29) |
| Q163 (§41.10) | (a) and (a) (2026-11-28, "I approve your reccomendation"): built, the two tests pass as written (§41.10); was: (a) item 7's 1900 intake reference from the block's 1900 means (opening income ÷ committed basket at opening prices, capped at 1), recommended; (b) keep item 7 and restate the two tests; and the world-1900 bands and snapshot bound measured again after O2 to O4 (recommended) or restated now |

**How F1 was built** (differences from §10, for the report):

- Q35 needed no new column through the market: a definition may not buy one good in two
  roles, so settlement books each purchase by (definition, good) from a new `inputGood` flow
  column. A shipper whose maintenance includes transport services buys them and its freight in
  one row, split by the requested quantities.
- Military procurement needs the armaments good id where no catalogue is passed
  (`applyMilitaryAction`), so `MilitaryState.armamentsGoodId` is fixed at world creation (saved).
- `TradeState.freightOwed` is a list ascending by building id, like the shipment list, not a
  typed column: a few hundred shippers a day, cleared daily (CONTRACTS §14 asks for a column
  per building; noted as a deviation).
- In a catalogue without transport services (the M3 and M5 fixtures), freight is still costed
  at its reference value in the shipper's decision and its cash stays committed, but nothing is
  owed: nobody can sell it.
- `ProducerSettlement.inputCostsRUSD` includes freight bought; the upkeep obligation and
  shortfall fields are removed (only tests read them).
- More tests encoded the reserve than Q34 listed: also `money/settlement`, `period-close`,
  `accounts`, `account-table`, `fiscal`, `monetary-authority`, `economy/economic-day`,
  `multi-market`, `world-state` and `trade/trade`. Each was rewritten to the purchase rule;
  three rollback tests that forced a failure by deleting the reserve now delete the
  `wage-expense` accounts instead.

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
- 2026-11-17, F1 step 1 (no code): the F1 design is §10 of this plan, with questions Q24 and
  Q27 to Q35, all answered as recommended the same day (§0). Next: F1's tests, then its code.
- 2026-11-17, F1 implemented (tests first; versions bumped once for the stage: simulation
  0.33.0, schema 37, data v17, protocol 26). 24-month run and timing: diagnosis §9. The
  ordinary day is 1,023.8 ms against the 1,042.6 ms ceiling: about 19 ms left for F2 to F7.
  Hash pins fail until the re-recording commit (Q6). Next: F2.
- 2026-11-17, F2 step 1 (no code): the F2 design is §11 of this plan, with diagnosis Q25 and
  questions Q37 to Q43, asked one at a time. Day-0 measurements from two git-ignored scratch
  scripts (`packages/bench/out/f2-opening-margins.mjs`, `f2-opening-cover.mjs`). All answered the same day (§0):
  as recommended, with Q37 (B) to revisit in F7 (recorded on the diagnosis's F7 row). Next: F2's
  tests, then its code.
- 2026-11-18, F2 implemented (versions unchanged; the save gains fields inside schema 37; the
  protocol is unchanged). Results, timing and the S2 proposals: diagnosis §9, F2. Departures from
  §11:
  - The code was written before most of its tests, against §11.7's order.
  - Q38's cap applies only when `ū < 1`. The literal formula stopped every ceiling from rising
    (correction in §11.4, regression test added).
  - Offtake is counted from explicit outflows: clearing use, exports, construction materials
    and procurement, passed to `updateOfftake`. A residual of the stock does not work, because
    the mint and the province transfers also move lots.
  - Spoilage is recorded in its own phase result, not in the market's flows.
  - The utilisation record is in its own module (`utilisationRecord.ts`), so the labour market
    does not import the rule's dependencies, which would form a runtime cycle.
  - The 1900-world determinism check runs outside Jest (heap).
  - Two fixes outside F2 were needed:
    - the app's `SUPPORTED_SAVE_SCHEMA_VERSION` was still 36 after F1's bump to 37;
    - the P2 build report's `buildingDefinitions` checksum was stale from before F2.

    Both are regenerated or aligned.
  - Q44, two older fixtures that made money-losing producers, was answered yes: the
    fixtures now price the output so the margin holds, and every assertion is unchanged.
  - Hash pins fail until the re-recording commit (Q6).

  Next: F3.
- 2026-11-18, F3 step 1 (no code): the F3 design is §12 of this plan, with questions Q45 to Q51,
  asked one at a time. The diagnosis's F3 claim does not hold as written: no institution hires
  beyond its appropriation. What does hold is that the appropriations are 1.9 times revenue and
  nothing ties posts to cash. A defect was found in the wage floor (Q45), with one instrument, E11
  (`out/e11`). Its worktree is deleted. Scratch scripts: `packages/bench/out/f3-*.mjs`. Waiting
  for the answers.
- 2026-11-18, F3 implemented (`29f5bba`; versions unchanged, no save, data or protocol change).
  Results, timing, E12 and the failed day: diagnosis §9, F3. Departures from §12:
  - **Revenue read per country.** `governmentPeriodTotals` scans every account of the summary,
    50.8 ms a call on the 1900 world. The share reads each country's own revenue and interest
    accounts instead (`countryPeriodMeansTotals`): 0.16 ms, same results. It is in its own
    module (`economy/countryPeriodMeans.ts`), because importing `period.ts` into the labour
    market closed a runtime import cycle (`check:sim-deps`).
  - **The shares are not passed through the labour month.** `planInstitutionSlots` takes them
    as an optional argument and computes them when absent. At 0.16 ms a call, four calls a
    month need no plumbing.
  - **Welfare in `X` is the welfare budget** (the forward claim), and interest is last month's
    expense, as §12.3 says. Recorded here because the AI's own test uses
    `max(budget, paid)`.
  - **The over-time fixture tests.** The P7 institution fixture's country spends 43 times its
    revenue on training, so its treasury is empty within January. The 60-day tests first set
    modest appropriations, then raise them to six times the means. They set the reserve target
    to half the treasury's cash, because the test helper cannot set treasury cash.
  - **The probe** (`flowOfFunds.ts`) now records labour force, employment and offers by
    profession, institution staff and next posts, the means shares and the tax rates (§12.7).
  - **The 1900-world determinism check** ran outside Jest over 33 days (two runs, equal hashes).
  - **Two extra instruments.** E11 was run in step 1. E12 (F3 without the AI change) failed on
    day 333 with a defect that predates F3 (diagnosis §9). Its worktree is deleted; its failed
    day's save is in `out/e12`.

  The 24-month run is worse than F2 (unemployment 17.0 % against 15.2 %), mainly through Q49
  (b): the AIs reach a 25 % income tax by month 5 and pay no welfare. Questions for the
  designer before F4 are in the F3 report. The ordinary day costs no measurable time (median
  1,133.3 against F2's 1,121.8 ms in the same sitting, where the new code does not run), and the
  full suite fails only on the six hash pins (Q6).
- 2026-11-18, Q52 and Q53 (`301e672`). Q49 (b) is reverted; the emptied-lot failure is fixed
  (`takeFromSellerLot` in `production.ts`, two regression tests). The 24-month run (`out/f3b`)
  completes; it is no better than the first F3 run (unemployment 17.4 % at 24 months), because
  revenue falls and the share with it (diagnosis §9, F3 final). Stopped before F4.
- 2026-11-18, F5 step 1 (no code): §13 written from measurements on day 0 and day 333 of the
  final F3 run (`out/f5-*.mjs`). Q55 to Q60 answered (all as recommended; Q57 (b)).
- 2026-11-18, F5 (`0234563`, `b293049`, `339491c`). Rules 1 to 3 built, each with its tests.
  Rule 3 floored 15.7 M workers on day 0 (Q57's stop condition): Q61 keeps it and puts those
  farms' data in F7; Q62 (a) changes the older day-0 wage test. The 24-month run (`out/f5`) has
  unemployment 9.4 % / 11.3 % and 83.1 % below subsistence at 24 months (F3 final 17.4 % and
  93.6 %); E13, E14 and E15 separate the rules, and rule 2 stays because with rule 3 it improves
  every column (diagnosis §9, F5). Departures: mobility and migration share one tally of the
  room used; a household mover uses room at the destination's earners per person; rule 3 was
  built before its tests, to measure the stop condition. Stopped before F7.
- 2026-11-18, F7 step 1 (no code): §14 written from measurements on the 1900 world at
  `2b22a6f` (`out/f7-*.mjs`). Questions Q63 to Q71, all answered as recommended the same day.
  Next: F7a.
- 2026-11-18, F7a step 2 (no code): the F7a plan note is §15, measured at `4cdef11`
  (`out/f7a-ranch.mjs`, `f7a-markets.mjs`). Questions Q72 to Q76. Waiting for the answers.
- 2026-11-18, F7a steps 3 and 4 (data v18): the designer approved §15 with Q72 to Q76 as
  recommended. The ranch's wool is solved in the placement to the 1900 clip (89.2369 kg a
  throughput unit, was 34.4; ranch levels 12,196 → 13,982); the Russian and Italian cotton
  mills keep their sourced share (s 0.4277 and 0.4741) and the bast mills take the cut; Q11
  found five production rows (United States and Japanese hemp, Formosan ramie and jute,
  Swedish flax and hemp) and nothing for the others. Four new tests in `world-1900.test.ts`,
  each failing on `4cdef11`'s data. Generator `--check`, typecheck, lint, check:sim-deps,
  check:worker and the 20 touched suites pass, except the allowed Q6 pin in naming-audits.
  The long run, the timing and the diagnosis records follow.
- 2026-11-19, F7a step 5 (records): the 24-month run (`out/f7a`, hash `d112048712f1a125`, no
  failure) is better than F5 in year 1 (textile output 4.38 M against 3.96 M kg a day) and
  worse at 24 months: unemployment 15.5 % against 11.3 %, below subsistence 90.4 % against
  83.1 %. The work stopped to ask. At the designer's choice (a), a second seed (20261024) was
  run for F5 and F7a: unemployment at 24 months 12.1 % against 14.0 %, so the regression holds
  on both seeds, smaller on the second; year-2 textile output and product per head depend more
  on the seed than on F7a. The designer accepted F7a on that record (a); the regression is open
  for F7b to F7e. Timing (alternated with `2b22a6f`): ordinary day median 1,091.0 against
  1,102.6 ms; labour-month mean day 1,208.0 against 1,175.9 ms, within the sitting's spread.
  Diagnosis §3 rows (F7a, and F5 and F7a on seed 2) and §9 F7a. Scratch worktrees removed.
  Full `pnpm test` (6,413 s): 1,644 tests, 1,638 pass; the 6 failures are the Q6 hash pins.
- 2026-11-19, F7b step 1 (no code): the F7b plan note is §16, measured at `5bcb6ab`
  (`out/f7b-*.mjs`). Two premises do not hold: no per-good 1900 import data exists (Q9's "same
  trade data" has only route capacities), and no pair lacks a route (Q66). Questions Q77 to Q80.
  Waiting for the answers.
- 2026-11-19, F7b steps 2 to 4 (answers all as recommended): producers open with min(demand,
  output) of the market's day, split by output (Q77 (b), read as at most their own output; the
  rest is the import); the largest warehouse holds the modelled import × the transit days of the
  shortest route to a surplus market (Q78 (a)), replacing D-148's merchant stock. Lots 5,337 →
  9,708; opening stock 359.5 → 1,331.6 M RUSD. Four tests in `world-1900.test.ts`; three fail on
  `5bcb6ab`'s data, the day-0 wool test already passed there. Commits `5382929` and `06fd007`.
  Generator `--check`, typecheck, lint, check:sim-deps, check:worker and the 21 touched suites
  pass, except the allowed Q6 pin. Two 24-month runs (seeds 20261023 and 20261024, no failure):
  unemployment at 24 months 15.9 % and 12.3 % (F7a 15.5 % and 14.0 %); the first months are
  better (month 2: 3.7 % against 6.3 %). The opening stock covers days 0 and 1; from day 3 the
  shortages are back near F7a's. Day-1 wool by market (Q80 (a)): 26 of 62 markets short. Timing
  alternated with `5bcb6ab`: ordinary day median 1,054.0 against 1,050.2 ms, labour-month mean
  day 1,166.6 against 1,155.8 ms. Correction to §16.3: its count of pairs "with no supply" used
  `sellableSupply`, which is net of producers' funded demand; diagnosis §9 F7b measures demand
  met instead. Full `pnpm test`: 1,610 tests, 1,604 pass, the 6 failures the allowed Q6 pins;
  `world-1900.test.ts` ran out of its 900 MB heap through the new day-0 cache, which now keeps
  only the figures asserted, and passes alone (38 tests). Diagnosis §3 rows and §9 F7b.
- 2026-11-19, after F7b (designer: "record anything you think needs to be addressed later"):
  the items found in F7a and F7b and outside their scope are §17 (C1 to C7), kept current and
  moved to `DECISIONS.md` at the close.
- 2026-11-19, F7c step 1 (no code): the F7c plan note is §18, measured at `0aa3c86` with a
  prototype in a removed worktree. §14.1's 157 provinces compared the floor with the market's
  reference wage; against each province's own wage there are 128 (53 above twice). S12's
  limit leaves room for hires in nine territories only: the prototype raises 58 farms, adds
  459,000 laborer jobs, and brings the provinces above twice the wage from 53 to 16. Questions
  Q81 to Q83.
- 2026-11-19, F7c steps 2 to 4 (answers Q81 (a), Q82 (a), Q83 (a)): after R8, a peasant-owned
  farm whose wage bill is below half its value added hires laborers at the province's wage until
  it is, within the territory's free laborers (`restoreFamilyFarmLabourShare`); level up and
  technique down by the same factor, owner, output and jobs held unchanged. 749 farms want hires
  (8.78 M), nine territories have room, 58 farms are raised and 459,000 laborer jobs added; the
  report is `p7.placementSteps.familyFarmHires` (not `placement.`, §18.4). Three tests in
  `world-1900.test.ts`, failing on `0aa3c86`'s data. Commits `f4b8968` and `952b59c`. Generator
  `--check`, typecheck, lint, check:sim-deps, check:worker and the 21 touched suites pass, except
  the allowed Q6 pin. Day 0: provinces with floor above their laborers' wage 128 → 126, above
  twice 53 → 16 (Britain's highest 8.4 → 2.8). Two 24-month runs, no failure: unemployment at
  12 / 24 months 8.7 % / 13.0 % and 8.7 % / 12.5 % (F7b 10.2 % / 15.9 % and 9.7 % / 12.3 %).
  Timing alternated with `0aa3c86`: ordinary day median 1,072.8 against 1,039.3 ms (+3.2 %, the
  runs overlap), labour-month mean day 1,171.8 against 1,173.0 ms. Items C8 (territories with
  no room) and C9 (the floor near twice the wage) added to §17. Diagnosis §3 rows and §9 F7c.
  Full `pnpm test` (107 min): 1,651 tests, 1,645 pass, the 6 failures the allowed Q6 pins;
  `world-1900.test.ts` (41 tests) ran inside it. Scratch worktrees removed.
- 2026-11-19, F7d step 1 (no code): the F7d plan note is §19, measured at `823d650` and on the
  F7c runs. F3's means rule already funds s × A = R + D − X wherever s < 1 (all 67 countries
  from month 3), so Q68 (a) would change only month 1, cutting 4.8 M posts on day 0. Revenue
  falls sevenfold in 24 months (13.1 → 1.8 bn a year) with the wages actually paid, while the
  upper households' cash rises from 1.5 to 34.3 bn. Questions Q84 and Q85. Waiting for the
  answers.
- 2026-11-19, Q84 (b) and Q85 (a): F7d held (C10). E17 (middle and upper propensity to consume
  0.94) and E18 (E17 + wealth consumption 0.25 a year) on F7c, seed 20261023, in scratch
  worktrees, no code committed; both ran 730 days. They refute §19.2's reading: the upper
  households' cash falls (34.3 → 29.9 / 23.1 bn) and the lower's rises, with unemployment,
  revenue and sales unchanged within the seeds' spread; real output falls from about 310 to 120
  RUSD a head in every run. §20 and diagnosis §9 Q85; question Q86. Waiting for the answer.
- 2026-11-19, Q86 (a): one F7c run with checkpoints (the F7c hash, so the F7c run) and two
  scratch probes, no code committed. Output falls from 104 % of nameplate on day 0 to 20 % at
  day 730; the staffing ceilings withhold 39 points (22 of their 42 in profitable buildings,
  held by F2's utilisation cap c × ū), inputs not in the market 23, unidentified capacity
  factors 15; workers, cash and margins under 3. §21 and diagnosis §9 Q86; question Q87.
  Waiting for the answer.
- 2026-11-19, Q87 (a): E19 (F7c without the ceiling's cap c × ū) in a scratch worktree, no code
  committed, 730 days, seed 20261023: unemployment 6.4 % / 7.5 % at 12 / 24 months (F7c 8.7 % /
  13.0 %), product per head 321 / 170 (310 / 125); output at day 730 23.9 % of nameplate (20.0 %).
  §22 and diagnosis §3 and §9 Q87; questions Q88 and Q89. Waiting for the answers.
- 2026-11-20, Q88 (a) and Q89 (a): E20 (no cap, the rule at R × ū) on both seeds and E19 on
  seed 20261024, scratch worktrees, no code committed, no failure. Unemployment at 24 months:
  E19 7.5 % / 6.8 %, E20 11.5 % / 8.4 % (F7c 13.0 % / 12.5 %). The F7f plan note is §23;
  questions Q90 to Q93. Waiting for the answers.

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

---

## 10. F1 design: close the sink (step 1 findings and proposal)

Written 2026-11-17 on `1b5728a`. No code has changed. Diagnosis §2.2, §3 (E0, E9) and §6 F1.

### 10.1 What the code says

**What `dailyUpkeepRUSDAtLevelOne` is.** It is half of a building's depreciation, not all of it.

- P2b (`scripts/p2b/build-money-calibration.mjs:335`) sets the whole upkeep to
  `constructionCostRUSD × depreciation-rate / 365`. The rate is 0.03 a year, row
  `depreciation-rate` of `historical/p2b/sources_1900.json`, status **provisional** ("Provisional
  depreciation of structures and equipment"; no source).
- P5b (`scripts/p5b/build-goods-1900.mjs:429`, D-146 A6) takes `MAINTENANCE_SHARE_OF_UPKEEP` = 0.5
  of it as goods (`maintenanceInputs`, quantities per level per day at reference prices; mix
  `MAINTENANCE_MIX` = machinery 0.5, construction materials 0.5, `scripts/p5b/catalogue.mjs:229`;
  definition-specific mixes: power stations and post offices add electrical equipment, transport
  companies add ships). The other half stays as `dailyUpkeepRUSDAtLevelOne`, the money that
  `settlement.ts:1621` pays to the system reserve after wages. Example: a textile-mill level costs
  6,859,510 RUSD, so 563.8 RUSD a day of upkeep: 281.9 in goods, 281.9 in money.
- A definition that makes or uses one of the mix's goods drops it and renormalises; one with none
  left keeps all its upkeep in money (motor works: 676.21 RUSD a day, no goods).

**How `maintenanceInputs` work today** (`day.ts:470` to `530`). They are producer-demand rows at
tier 5, `quantityPerLevelPerDay × level`, merged into the building's input list by good, and
funded by the same cash ratio as the recipe inputs (`available ÷ desiredCost`, operating cash at
the start of the day). They are bought in the clearing, consumed whole and posted as
`input-expense`. An unfilled share keeps its cash in the building. Two limits matter for F1:

1. **Only staffed production buildings buy them**: `day.ts:497` skips a building whose capacity is
   zero or that is not a production building (warehouses). Such buildings still pay the money
   upkeep today.
2. **The validator forbids a non-storable maintenance good** (`definitions.ts:543`: "optional and
   maintenance purchases come from stock, so they must be storable"). Services (goods 52 to 56)
   and electricity are not storable. When any producer in a market has funded demand for a
   non-storable good, that market runs two production waves (`market.ts:663`): the producers of
   non-storable goods first; then Pass A2 gives their same-day output to producers' demand at
   tiers 2 and 5, **before households buy** (Pass B); then the rest produce. A producer of a
   non-storable good may not itself buy one (it produces in the first wave).

**Freight** (`trade.ts:797`). Dispatch runs after settlement. Freight is
`transportCostPerUnit × route distance × quantity`, paid at once from the shipper's operating cash
(the owner funds a shortfall, D-079 §12a) to the system reserve. The day's market is already
cleared, so freight cannot be a same-day purchase.

**Military procurement** (`military.ts:788`) has two callers: the equipment of `recruit-army`
(`equipmentUnits × equipmentPriceRUSD`) and the equipment part of an army's daily upkeep
(`equipmentUnits × equipmentDailyUpkeepRUSD`, 7.83 RUSD). Both are paid from the treasury to the
reserve. `equipmentPriceRUSD` (28,581.29) equals the armaments base price, so one equipment unit
is one unit of armaments. Construction already buys from market lots outside the clearing
(`construction.ts:235` `procureProjectMaterials`: a real sale; the lot shrinks, the seller gets
cash and sales revenue), which is the pattern for a treasury purchase.

**Size of each sink** (E0 flow of funds, 24 months): upkeep 13.44 bn RUSD, freight 0.136 bn,
military **0** (no armies exist in 1900 and the planner never recruits). The reserve's whole
income is 13.58 bn.

**Sellers in 1900** (`historical/p5b/buildings_1900.json`, 19,513 rows):

| Good | Producer | 1900 buildings, levels | Markets with one (of 63) |
|---|---|---:|---:|
| transport-services | transport-company | 1,209, 9,789 | **63** |
| armaments | arsenal | **0, 0** | **0**, and no opening stock of armaments anywhere |
| construction-materials | cement-and-brick-works | 946, 5,838 | 60 (not Andorra, New Zealand, Tonga) |
| machinery | machine-works | 330, 979 | 10 (the rest import) |
| commerce | trading-house, shop | levels 4,116 and 5,725 | to count per market in the data pass |
| finance-services | bank-and-office, professional-practice | levels 312 and 466 | to count per market in the data pass |

**Corrections to the diagnosis.** (a) F1's cost is not "one more row per building": services add
up to three rows per building, unstaffed buildings and warehouses add maintenance rows, and every
market would run the two-wave path every day (§10.6). (b) "Military procurement buys armaments in
the home market": nobody sells armaments in 1900, so as written the purchase never fills (§10.3).

### 10.2 Upkeep: the data table

Upkeep stays `constructionCostRUSD × depreciation-rate / 365` per level and day (provisional,
unchanged). F1 buys **all** of it; the money part and the field `dailyUpkeepRUSDAtLevelOne` go.
The reasoning for the mix: repair labour is the building's own workforce (its jobs are already
paid); what upkeep buys from others is materials and parts, their carriage and trade margin, and
insurance of the property.

| Share of the whole upkeep value at reference prices | Today | F1 | Status | Note |
|---|---:|---:|---|---|
| construction-materials (structures) | 0.25 | 0.35 | provisional | the goods keep their 1 : 1 mix |
| machinery (parts, replacement) | 0.25 | 0.35 | provisional | |
| transport-services (carriage of those goods) | — | 0.12 | provisional | |
| commerce (merchants' margin on them) | — | 0.12 | provisional | |
| finance-services (property insurance) | — | 0.06 | provisional | |
| money to the system reserve | 0.50 | **0** | — | removed |

Rules, applied by the generator as today's `maintenanceMixWithout` does:

- **Producers of non-storable goods** (the eight service definitions and the five power stations)
  cannot buy services (first wave). Their mix is goods only, scaled to the whole upkeep: the
  existing electrical and ships mixes; the default goods 0.5 / 0.5 otherwise.
- A definition drops a good it makes or uses and renormalises (cement works: machinery and the
  services; machine works: construction materials and the services; motor works, which today
  buys no maintenance goods: the three services).
- A new generator check: every definition with a construction cost has a non-empty maintenance
  list whose value at reference prices equals `constructionCostRUSD × 0.03 / 365` within rounding.

**Where it lives.** The table goes into `historical/p5b/sources_1900.json` as `upkeepSplit1900`
(one row per good: share, status, note), read by `scripts/p5b/build-goods-1900.mjs`, which writes
`buildings_definitions_1900.json` and has `--check`. Provenance: a section of
`docs/P5B_GOODS_PROVENANCE.md`. Every value is provisional. The only sourced figure near it is the
P2b citation of the 1900 Census of Manufactures (miscellaneous expenses 1.03 bn USD against
products 13.06 bn), with no breakdown in our files (Q27).

**Placement.** `scripts/p5b/placement.mjs` uses upkeep in its cost target (line 228) and in the
opening operating cash (line 990). The money share was a fixed RUSD figure; as goods and services
it is valued at each market's prices (multipliers 0.25 to 1.435), so the regenerated 1900
buildings' technique and opening cash change. Levels follow sourced output and must not change
(Q33).

### 10.3 Freight and procurement: who sells, and with no seller

**Freight: a purchase on the origin's next market day** (recommended, Q30).

- At dispatch, freight becomes a quantity of transport services:
  `transportCostPerUnit × distance × quantity ÷ basePrice1900RUSD(transport-services)` (the base
  price is 1, so at reference prices the charge is unchanged). Its cost for the dispatch's margin
  and cash tests is that quantity at the origin's posted transport price. Duty is paid at dispatch
  as now.
- The quantity is recorded as the shipper's **freight owed** (new state, §10.4). On the origin
  market's next clearing the shipper has a tier-5 producer-demand row for it, funded from its
  operating cash like its other purchases, and bought from that market's transport companies.
- Where the market has no seller, or not enough, the unfilled part is cancelled and the money
  stays with the shipper, as an unfilled maintenance share does today. Every 1900 market has
  transport companies.
- The alternative (Q30 b): pay at dispatch from the transport companies' same-day unsold output
  (otherwise lost as overflow). Physically neat, but trade would then depend on household demand
  for transport, which is 29 % unmet in the first week; much trade would stop.

**Military procurement: a treasury purchase of armaments in the home market** (Q31).

- The home market is the market of the army's `homeProvinceId` (for recruitment, the recruiting
  province). The treasury buys armaments from that market's lots at the posted price, in canonical
  lot order, as construction buys materials; the seller gets operating cash and sales revenue; the
  lot shrinks.
- With no seller (all of 1900): nothing is bought and the money stays in the treasury. The army's
  equipment units and the supply rule are unchanged (they depend on the treasury's ability to pay,
  as now). So an army is still equipped from nothing: an existing gap in the conservation of
  goods, now visible, recorded in `DECISIONS.md` for S19 to close. Stopping the equipment instead
  would change the military rules, which are S19's system.
- In the AI-only 1900 run this path does not run at all.

**The system reserve** then receives nothing. Recommended (Q32): delete it (the scenario's system
account, the `system-reserve-cash` subtype and its `system-income` and `owner-equity` legs, the
upkeep step of settlement, the `UpkeepSettlement` result), per the no-legacy rule.

### 10.4 State, save, data and protocol

| Change | Where | Version |
|---|---|---|
| Upkeep table; every definition's `maintenanceInputs` regenerated; `dailyUpkeepRUSDAtLevelOne` removed from `BuildingDef`; the scenario's system account removed; placement regenerated (Q33) | data, `economy/types.ts`, `definitions.ts` | data `m3-economy-v16` → **v17** |
| Validator: a non-storable maintenance good allowed for a building that makes storable goods; still forbidden as an optional input and for producers of non-storable goods | `definitions.ts:543` | (with v17) |
| Maintenance rows for every operational building, staffed or not, per level (Q29) | `day.ts` | SIM 0.32.0 → **0.33.0** |
| A purchase-kind column on producer demand (input, maintenance, freight), carried to settlement, so maintenance posts to `upkeep-expense` and freight to `freight-expense` (Q35) | `day.ts`, `market.ts`, `settlement.ts` | (with SIM) |
| Freight owed: a `Float64Array` by building id in `TradeState`, canonical serialization, validation (finite, non-negative, known building) and hash | `tradeState.ts`, `serialization.ts` | schema 36 → **37** |
| System reserve deleted; `trade-freight` and `military-procurement` legs changed (purchases from sellers); the `upkeep` money posting deleted; the leg checks of `accounts.ts` updated | `accounts.ts`, `settlement.ts`, `trade.ts`, `military.ts`, `state.ts`, `validation.ts` | (with schema 37) |
| Snapshot: `dailyUpkeepRUSDAtLevelOne` replaced by `dailyMaintenanceRUSDAtLevelOne` (derived, reference prices); construction working capital becomes 30 days of it | `sim-worker/protocol.ts`, `snapshot.ts`, `constructionModel.ts`, `ConstructionScreen.tsx` | protocol 25 → **26** |

These are the stage's single bumps (plan Q14); later fixes ride on them. Schema-36 saves are
rejected. The Construction screen's text change goes to the phone with the export at the close.

### 10.5 Tests (written first)

A new suite, `packages/tests/src/economy/upkeep-purchases.test.ts`, on a small fixture (one
market; a building that buys maintenance; a cement works, a machine works, a transport company, a
trading house and a bank as sellers):

1. **Cause isolation, upkeep.** After one day the sellers' operating cash and sales revenue rise by
   exactly the maintenance purchases; the buyer's `upkeep-expense` equals them; no system account
   receives anything (the reserve no longer exists). Remove the sellers: the buyer keeps its cash,
   the unfilled quantity is reported, nothing else moves.
2. **Unstaffed and storage buildings** buy maintenance per level (Q29).
3. **Services through Pass A2.** A maintenance service row is filled from the same day's output;
   the validator rejects a producer of a non-storable good that lists a service.
4. **Freight.** Day d: a profitable route dispatches, duty is paid, freight owed is recorded. Day
   d+1: the shipper buys that quantity of transport services in the origin market; the transport
   company's revenue equals the freight; owed returns to zero. With no transport seller, owed is
   cancelled and the shipper keeps the cash.
5. **Procurement.** With armaments in the home market's lots, recruiting pays the seller exactly
   and the lot shrinks; without, the treasury keeps the money and the army is raised as now.
6. **Conservation.** Every day of the fixture and of a 7-day 1900-world run: designated cash total
   exact; goods inventory identity (services produced = sold + overflow); people unchanged.
7. **Determinism.** Two 7-day 1900-world runs, equal state hash.
8. **Save round trip** with non-zero freight owed: encode, decode, equal hash; a schema-36 save is
   rejected.
9. **Data.** `build-goods-1900.mjs --check`; per definition, maintenance value at reference prices
   equals the whole upkeep; no definition without maintenance; placement levels unchanged.

Existing tests whose **expectations** change, not weaken (Q34): `economy/integration.test.ts`
(upkeep obligation to the reserve), `economy/construction.test.ts` (working capital from money
upkeep), `money/fiscal-management.test.ts` (sets money upkeep to 0), the fixtures with money
upkeep (`fixtures/m5.ts`, `m5a.ts`, `m9.ts`, `fixtures/data/buildings.json`), the accounts leg
tests of `trade-freight` and `military-procurement`, and `economy/goods-catalogue.test.ts`. Hash
pins fail until the re-recording commit (Q6).

**Measure.** `node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/f1 --funds` in
`packages/bench`, against `out/e0` and `out/e9`, reported in the diagnosis §3 columns, plus the fill
rate of maintenance by good and the freight bought against freight owed. `perfPhases 2 12` three
times against the 1,042.6 ms ceiling.

### 10.6 Cost

Producer-demand rows per day rise by up to three service rows per building that makes a storable
good, and by the maintenance rows of unstaffed buildings and warehouses (of the order of 50,000 to
60,000 rows on 19,513 buildings); and all 63 markets run the two-wave path every day (an extra
production pass, copies of the reservation columns, Pass A2, a merge). The headroom is 94.8 ms
(947.8 to 1,042.6 ms). I cannot estimate this reliably without measuring; if it exceeds the
ceiling, the lever is fewer service goods (Q28).

### 10.7 Questions

**Q24 (diagnosis). F1's design.** Upkeep as purchases of maintenance goods and services in the
building's market; freight as transport services from the origin market; procurement as armaments
bought at home until S19. **Recommended: yes, with the details of Q27 to Q35.** The alternative
(the reserve spends its receipts as household income) is a transfer with no payer.

**Q27. The upkeep split.** The table of §10.2, every value provisional. **Recommended: approve it as
provisional now.** If you want a source, the candidates are the breakdown of miscellaneous expenses
in the 1900 Census of Manufactures and Barger (1955) for distribution margins; I would look for
them in F7 and ask you to fetch a file if the site blocks scripted downloads.

**Q28. Services in upkeep.** They need the D-146 rule relaxed (`definitions.ts:543`); they run the
two-wave path in every market every day; and Pass A2 gives producers' service demand the same-day
output before households, so in a market short of services (transport 29 % unmet in the first
week) maintenance displaces household purchases and that household cash stays idle. (a) Goods and
services as §10.2. (b) Goods only: the whole upkeep as construction materials and machinery; no
rule change and no waves; the money reaches cement and machine works, and in the 53 markets
without machine works it mostly stays with the payer until machinery is imported.
**Recommended: (a)**, as you asked, with (b) as the fallback if `perfPhases` exceeds the ceiling or
the 24-month run shows households displaced. Say if you prefer (b) from the start.

**Q29. Unstaffed buildings and warehouses.** Today they pay money upkeep but buy no maintenance.
**Recommended: they buy maintenance per level, staffed or not**, so idle capacity still costs its
upkeep, as it does today. The alternative makes idle buildings free of upkeep, a change of
behaviour beyond closing the sink.

**Q30. Freight.** (a) A purchase on the origin's next market day, with freight owed as saved
state. (b) Bought at dispatch from the transport companies' unsold same-day output.
**Recommended: (a).** It needs schema 37; (b) would stop much trade in markets short of transport.

**Q31. Procurement with no seller.** Armaments have no producer and no stock in 1900. (a) Buy when
the home market has armaments; otherwise the treasury keeps the money and the army is equipped as
now (the goods gap recorded for S19). (b) Equip only up to what is bought, so that in 1900 no army
can be equipped. **Recommended: (a)**; (b) changes the military rules, which are S19's system.
Whether the 1900 world needs arsenals (the state arsenals, the private gun makers) is a data
question for F7 with a sourced 1900 armaments output; our data has none.

**Q32. Delete the system reserve**, with the money-upkeep field, the upkeep step of settlement and
the reserve's legs. **Recommended: yes.** The alternative keeps the account with an invariant that
it never receives anything.

**Q33. Placement.** Regenerating the 1900 buildings with the moved share valued at market prices
changes each building's technique and opening operating cash; the levels must stay identical.
**Recommended: regenerate, show the diff, and stop if any level changes.** The alternative (value
the moved share at reference prices in placement only) keeps the data identical but gives
placement a cost basis the simulation does not use.

**Q34. Tests whose expectations change.** The suites and fixtures of §10.5 are rewritten to the
purchase rule (the same quantities, now reaching sellers). **Recommended: approve.** No band or
tolerance changes; hash pins as Q6.

**Q35. Booking.** Maintenance posts to `upkeep-expense` and freight to `freight-expense` through a
purchase-kind column, so profit, business tax, the Ledger's "Upkeep" line and the flow of funds
keep their meaning. **Recommended: yes.** The alternative (all as `input-expense`) needs no column,
but leaves the Ledger's upkeep line always empty and mixes upkeep into input cost.

---

## 11. F2 design: producers respond to prices (step 1 findings and proposal)

Written 2026-11-17 on `e73f612` (F1 committed). No code has changed. Diagnosis §2.4, H4 and H10
(§4), §6 F2, Q25. Two scratch measurements, git-ignored and never committed:
`packages/bench/out/f2-opening-margins.mjs` (each building's margin at day-0 posted prices) and
`out/f2-opening-cover.mjs` (opening stock against the first days' offtake).

### 11.1 What the code says

**Throughput today** is `capacityTU`, cut only by what was reserved of each input:

- `computeBuildingCapacity` (`production.ts:488`) sets capacity from staffing alone:
  `reference × level × condition × technique × staffing term × productivity × qualification ×
  hours × strikes` (× deposit quality for a mine). Nothing in it reads a price.
- `buildProductionDemands` (`day.ts:439`) asks for every recipe and optional input at
  `perUnit × capacityTU`, plus maintenance per level and freight owed (F1). In cash mode one ratio
  `min(1, available ÷ desiredCost)` scales every row, `available` being the building's operating
  cash at the start of the day. No margin enters.
- `runProductionCore` (`production.ts:1125`) then runs `executedTU = capacityTU`, reduced only by
  what was reserved of each input, a deposit's remainder or a river's flow. A building with no
  purchased inputs (farms, mines, most services) always runs at full staffed capacity.
- **Prices as the day began.** All production demand is built in `runMarketAttempt`
  (`day.ts:1022`) before any market clears, from `market.priceRUSD`, which `updateMarketPrices`
  rewrites only at the end of each market's clearing. So the rule can read the posted prices and
  opening stocks of the day, as CONTRACTS §1.5 requires, with no change of order.

**Wages are not a variable cost today.** Settlement (`settlement.ts:1391`) owes each assigned
worker `paid wage × hours factor × qualification ÷ days in the year` every day, whatever the
building produced; an owner block working its own building is paid the residual instead (P7 R2).
A building that cut its throughput while paying the same wages would be worse off. A daily rule
that counts wages is rational only if the wage owed falls with the work done (short time). This is
the main open choice (Q37).

**The staffing ceiling** (`labourMarket.ts:1497`, at the labour month) moves each building's
ceiling by `STAFFING_CEILING_RATE × (r − 1)`, with `r = (output value − input cost) per TU ×
technique ÷ wage bill per TU` at smoothed prices (`buildingProfitability`, `labourMarket.ts:1459`).
It is the full-cost test, monthly; it limits hiring and keeps or releases assigned workers. It does
not see unsold stock, nor how much of its capacity a building used.

**Spoilage.** `GoodDef.spoilageRateAnnual` exists and is validated (0 to 1), but every good of
every data file has 0 (a constant in `scripts/p5b/build-goods-1900.mjs:389`), and no code reads it.
**Lots have no age**: a market holds one lot per (good, owner building) with a quantity
(`lotList.ts`), and the clearing pools them. So spoilage must be memoryless: a fixed share of each
lot per day, the first-order decay that needs no age.

**Own-consumption farms** are identified in `planOwnConsumption` (`agriculture.ts:145`):
operational, `ownerKind` private, owner account a population block's household cash, and
`isOwnFoodBuilding` (sector agriculture, no recipe inputs, an output among the subsistence-tier
foods: grain, livestock, fish, food products). **Every 1900 building is owned by a population
block** (measured), so the set is every instance of five definitions:

| Definition | Levels | Output |
|---|---:|---|
| subsistence-farm | 107,865 | grain |
| commercial-farm-peasant | 17,508 | grain (fertiliser optional) |
| ranch | 12,196 | livestock, wool |
| fishery | 7,039 | fish |
| commercial-farm | 2,461 | grain (fertiliser optional) |

Market gardens (produce), dairy farms, sugar, cotton and the other crops are not own-consumption
farms: produce and dairy are comfort goods. The produce glut of H4 is within reach of the rule.

**Opening margins** (day 0, posted prices, share of opening output value):

| R = output value ÷ variable cost | Inputs and wages | Inputs only |
|---|---|---|
| R < 1 | 14.7 %: food processing 5,637 of 6,144 levels (median R 0.69), textile mills 2,882 of 4,706 (median 0.86), hydro stations 158 of 212 (median 0.02), some coal, gold and iron mines, post offices, power stations | 79 levels (jewellery workshops) |
| 1 ≤ R < 1.1 | 3.2 % | **none** |
| 1.1 ≤ R < 1.25 | 2.8 % (measured to 1.2) | 6,177 levels (food processing, median 1.17; fertiliser works) |

Goods open at 0.25 to 1.435 × their reference price while wages are sourced in RUSD, so at opening
prices many buildings do not cover their wage bill. That is the opening-calibration question of F7
(H9), not F2's; but a full-cost daily rule would act on it on day 1.

**Opening stocks** are about one day of offtake or less for every storable good (grain 0.8 days,
textiles 0.9, coal 0.8; dairy 17.6 only because day-1 dairy offtake is tiny). By month 24 of F1:
produce 567 days, dairy 192, fish 259, livestock 446, sugar 3,132, cotton 18,225 (world stock ÷ the
month's use), and 1,727 market-good pairs at the lower price bound (990 already in month 1, mostly
the markets that open on the floor: F7).

**Corrections to the diagnosis.** (a) "Wages at its paid wage" cannot be added to today's daily
cost without making wages variable (Q37). (b) "The cost is computed today already
(`desiredCost`)": only the input cost at today's capacity; the output value, the cover and (under
A) the wage per TU are new. (c) Spoilage needs no lot age.

### 11.2 The rule

For each operational production building *b* with capacity `K_b > 0` (TU a day), in market *m*,
owned by country *k*, on day *d*, with `p_g` the posted price of good *g* in *m* as the day began
(RUSD a unit):

```
V_b = θ_k,s × Σ_o q_o × p_o                      output value per TU (RUSD/TU)
I_b = Σ_i a_i × p_i + Σ_j a_j × p_j              recipe and optional inputs per TU (RUSD/TU)
c_b = I_b                                        variable cost per TU (option B, recommended)
c_b = I_b + W_b ÷ K_b                            (option A: W_b the hired wage bill, RUSD/day)
R_b = V_b ÷ c_b                                  dimensionless; R_b = ∞ when c_b = 0

u_margin = clamp((R_b − 1) ÷ ρ, 0, 1)            ρ = SUPPLY_MARGIN_RAMP = 0.10
u_cover  = Σ_o w_o × clamp((M − C_m,o ÷ T_o) ÷ (M − 1), 0, 1)      M = STOCK_COVER_STOP_MULTIPLE = 2
u_b      = min(u_margin, u_cover)                dimensionless, 0..1
```

- `θ_k,s` is the M9 technology factor of the building's sector (output per TU, as production uses
  it); `q_o` output per TU; `a_i`, `a_j` inputs per TU, optional inputs at full fill (the recipe's
  output assumes it). Maintenance (per level, owed whether or not the building produces, Q29) and
  freight owed (yesterday's dispatches) are not variable costs and stay as they are.
- **Cover.** `C_m,o = S_m,o ÷ ŝ_m,o` days: the market's stock of the output at the day's start ÷ its
  smoothed offtake (§11.3). `T_o` is the good's stock-cover target in days. At or below target the
  cover term is 1; it falls linearly to 0 at twice the target. `w_o` are the outputs' value shares
  `q_o p_o ÷ Σ q p`. A non-storable output, or one without a target, contributes 1. Stock `S > 0`
  with no offtake gives `C = ∞` (term 0); `S = 0` gives 1; with no offtake history yet (day 0) the
  term is 1.
- **Effect.** Recipe and optional inputs are asked for at `a × K_b × u_b`, and production runs
  `executedTU ≤ K_b × u_b` before today's limits (inputs reserved, deposit, river) apply. The cash
  ratio then scales the purchases as today.
- **Why this form.** It is the shutdown rule of a constant-cost producer: nothing is produced whose
  output is worth less than the materials it uses. The linear ramp over `ρ` makes the response
  continuous in price, so a building does not switch between full and nothing as its prices move by
  up to 5 % a day; `ρ` is chosen so that no opening building is cut on inputs (none has `R` in
  [1, 1.1); 79 jewellery levels are below 1). The cover term is the brief's inventory target: a
  producer does not add to a stock its market will take more than `T` days to sell. `min` keeps
  the two causes apart, so a later "why" can name the binding one.
- **Cadence and bounds.** Daily, once, in the production-demand pass, before any market clears.
  Every input is validated finite; `u` is in [0, 1] by construction (the bound of a model domain,
  not a clamp of an accounting quantity). The per-TU values are taken once per (definition, market,
  country) a day: every building of one definition in one market faces the same prices.

### 11.3 Offtake, stock cover and spoilage

**Offtake** of good *g* in market *m* on day *d*, units a day: its input use and household
purchases in the clearing (both waves; the inventory flow's `usedAsInput + householdConsumption`),
plus the quantity dispatched as exports from *m*, plus construction purchases in *m*. Smoothed at
the day's end, after construction:

```
ŝ ← ŝ + (x − ŝ) × (1 − exp(−Δ ÷ τ))     Δ = 1 day; τ = OFFTAKE_SMOOTHING_DAYS = 30 (PROVISIONAL)
```

with the first observation copied, as `priceSmoothedRUSD` is. τ equals the households' price
smoothing (`DEMAND_PRICE_SMOOTHING_DAYS`).

**Stock-cover targets** (PROVISIONAL, data per good):

| Goods | Target `T` | Note |
|---|---:|---|
| produce, dairy, fish | 3 days | perishables move from producer to table within days; at target, with the rates below, a market loses 6 % (produce) to 15 % (dairy) of a day's sales a day, of the order of distribution losses (to verify) |
| every other storable good | 60 days | about two months of sales; Abramovitz (1950, NBER) on manufacturers' stocks is the candidate source |
| gold, silver | none | monetary metals: the mints' purchases are not market offtake |
| non-storable goods (services, electricity) | none | no stock |

**Spoilage.** A lot of good *g* loses `Q × (1 − (1 − r_g)^Δ)` over Δ days, `r_g` the good's spoilage
rate a day. It runs once a day on the lots as they stand at the day's start, before trade arrivals
and the market (a new phase, `spoilage`). A consignment in transit loses `Q × (1 − (1 − r_g)^T)` on
arrival, `T` the days it travelled, so a long route is no escape. A lot left below
`QUANTITY_TOLERANCE` is removed and its remainder counted as spoiled. The loss is recorded per
(market, good) as a new `spoiled` term of the market's inventory flow (opening + production −
input use − household − overflow − spoiled = closing) and per arrival in the trade result. No
money moves: stocks are not on the accounts; the owner loses the sales.

| Good | Rate a day | Half-life | Status | Note |
|---|---:|---:|---|---|
| produce | 0.02 | 35 days | PROVISIONAL | a mix: greens and soft fruit last days; roots, onions and apples months |
| dairy | 0.05 | 14 days | PROVISIONAL | fresh milk a day or two without refrigeration; butter and cheese months |
| fish | 0.03 | 23 days | PROVISIONAL | fresh fish days; much 1900 fish was salted, dried or smoked |
| every other good | 0 | — | | unchanged |

Candidate sources (F7): FAO (Gustavsson et al. 2011) for losses by stage of the chain; USDA
Agriculture Handbook 66 for storage life (refrigerated, so an upper bound for 1900).

**Where it lives.** `GoodDef.spoilageRateAnnual` is replaced by `spoilageRatePerDay` (0 ≤ r < 1),
because a perishable good's annual rate is within 1e-4 of 1 and unreadable. A new optional
`GoodDef.stockCoverTargetDays` (finite, > 0; absent = no cover rule, which keeps the fixtures'
behaviour). Both come from one table in `historical/p5b/sources_1900.json` (one row per good
family: value, status, note), read by `scripts/p5b/build-goods-1900.mjs` (writes `goods_1900.json`,
`--check`), with a section in `docs/P5B_GOODS_PROVENANCE.md`. The other goods files and the fixtures
only rename the field (all 0). `SUPPLY_MARGIN_RAMP`, `STOCK_COVER_STOP_MULTIPLE` and
`OFFTAKE_SMOOTHING_DAYS` go in `economy/constants.ts` with units, justification and PROVISIONAL
status.

### 11.4 What is exempt, and the staffing ceiling

- **Own-consumption farms** (the five definitions of §11.1, by the same predicate, factored into one
  exported function so the plan and the rule cannot diverge). The family feeds itself whatever the
  price, and its own labour, paid the residual, has no other use until F6. Recommended (Q42): the
  exemption covers what the household keeps, `u_b = max(k_b, rule)`, `k_b` the kept share of the
  building's sure output (the plan's own measure), so the surplus it brings to market follows the
  rule like any other producer's. The alternative is the brief's full exemption; then the livestock
  glut (446 days at month 24 of F1) is untouched and fish is bounded by spoilage only.
- **Not exempt:** state-owned buildings (none in 1900), essential infrastructure (food processing,
  warehouses), producers of non-storable goods (the margin applies, the cover does not). Warehouses
  have no recipe and buy maintenance only, as today.
- **The ceiling sees utilisation** (Q38). At the labour month, `ceiling_next = min(today's rule,
  ceiling × ū_b)`, `ū_b` the mean of `u_b` over the days since the last labour month. Without it a
  building held below capacity by unsold stock keeps, and pays, every worker indefinitely: the
  ceiling's `r` reads prices, not sales. It needs one saved column per building (the sum of `u_b`,
  reset at the labour month); the day count comes from the calendar.
  *Correction found in implementation (2026-11-18):* read literally, `min(rule, ceiling × ū)` at
  `ū = 1` is `min(rule, ceiling)`, so no ceiling could ever rise again, against criterion 5 of
  §11.7 ("at `u = 1` the ceiling follows today's rule exactly") and the P7 test that a ceiling
  recovers with prices. The code applies the cap only when `ū < 1`. The first 24-month run had
  the literal form (diagnosis §9, F2). The saved state is sparse: the days counted and a list of
  (building, Σ(1 − u)) for buildings that ran below capacity, not a column by building id.

### 11.5 Moving to the market week of S2a and S2b

Nothing rescales (CONTRACTS §1.3, §1.4):

| Piece | Daily (F2) | Weekly round (S2b), Δ days elapsed |
|---|---|---|
| Margin and cover | `u_b` from posted prices and stocks as the day began | the same formula at the round, from prices and stocks as the round began; per-TU values and `R` are dimensionless |
| Throughput | `K_b × u_b` a day | `K_b × u_b × Δ` for the period |
| Offtake | `x` per day, weight `1 − exp(−1/τ)` | `x` = the period's offtake ÷ Δ, weight `1 − exp(−Δ/τ)` (already the exact form) |
| Cover | days | days (stock ÷ offtake per day) |
| Spoilage | `1 − (1 − r)^1` | `1 − (1 − r)^Δ`; in transit, `T` days as now |
| Ceiling | Σ `u_b` over the month's days | Σ `u_b × Δ` over the month's rounds, ÷ the month's days |

A unit test runs the offtake smoothing and the spoilage at Δ = 7 against seven Δ = 1 steps with the
same inputs (equal to 1e-12 relative): the two-cadence test S2b will need.

### 11.6 State, save, data and protocol

| Change | Where | Version |
|---|---|---|
| `Market.offtakeSmoothed: number[]` (units a day, per good; empty until the first day); canonical serialization, validation (finite, ≥ 0, goods length or empty), hash | `economy/types.ts`, `state.ts`, `serialization.ts`, `validation.ts` | schema 37 (no bump; Q43) |
| The labour month's utilisation sum per building (Q38): a `Float64Array` by building id, saved, validated, hashed, reset at the labour month | `labourMarket.ts`, `serialization.ts` | schema 37 |
| `GoodDef.spoilageRatePerDay` (replaces `spoilageRateAnnual`) and `stockCoverTargetDays?`; validator; the p5b table, generator and `--check`; the other goods files and fixtures renamed | `economy/types.ts`, `definitions.ts`, data, `scripts/p5b/` | data v17 (no bump) |
| `SUPPLY_MARGIN_RAMP`, `STOCK_COVER_STOP_MULTIPLE`, `OFFTAKE_SMOOTHING_DAYS` | `economy/constants.ts` | SIM 0.33.0 (no bump) |
| Day result only (not saved): per building the decided `u_b` and its binding cause (margin, cover, exempt) in the production columns; `spoiled` in the inventory flow; transit spoilage in the trade result | `production.ts`, `market.ts`, `trade.ts` | — |
| Protocol: **none** (the worker reads none of these fields) | | protocol 26 unchanged |

Saves written by the F1 build (schema 37 without the new fields) are rejected on load, not migrated.
Under option A of Q37, settlement would also owe `wage × u_b` (short time); no state.

### 11.7 Tests (written first)

A new suite, `packages/tests/src/economy/supply-response.test.ts`, on a small fixture (one market:
a workshop buying textiles and selling clothing; a profitable mill; a market garden; an
own-consumption farm; sellers for their inputs):

1. **Cause isolation, margin.** Post textiles above the value of the clothing they make: the
   workshop's funded textile purchase and its executed throughput fall to exactly
   `K × clamp((R − 1)/ρ)` (0 at the textile chain's day-50 prices, diagnosis §2.4), while the
   mill's purchases and throughput are unchanged. Inside the ramp `u` is the formula's value. Raise
   the clothing price and the workshop returns to full.
2. **Cause isolation, cover.** Give the market garden's market a produce stock of 1, 1.5 and 2.5
   times target cover at a fixed offtake: its throughput is full, half and zero. A non-storable
   output has no cover rule.
3. **Exemption.** The own-consumption farm at a loss and over its cover still produces at least
   what its household keeps (Q42), and the household's kept food is unchanged.
4. **Spoilage.** A produce lot of Q decays to `Q(1 − r)` in one day, the market's `spoiled` is `Qr`
   and the inventory identity holds; a grain lot is unchanged; a lot below tolerance is removed and
   counted; a consignment arriving after T days has lost `Q(1 − (1 − r)^T)`, recorded.
5. **Ceiling** (Q38). A building at `u = 0.4` all month leaves the labour month with a ceiling at
   most 0.4 of its previous one; at `u = 1` the ceiling follows today's rule exactly.
6. **Two cadences** (§11.5): offtake smoothing and spoilage at Δ = 7 equal seven daily steps.
7. **Conservation.** Every day of the fixture and of a 7-day 1900-world run: designated cash exact;
   the goods inventory identity with the `spoiled` term; people unchanged.
8. **Determinism.** Two 7-day 1900-world runs, equal state hash.
9. **Save round trip** with non-empty `offtakeSmoothed` and utilisation sums: encode, decode, equal
   hash; a save without the fields, and one with a negative or NaN entry, rejected.
10. **Data.** `build-goods-1900.mjs --check`; the validator accepts `0 ≤ r < 1` and a positive
    finite target, and rejects `r ≥ 1`, NaN and a non-positive target.

**Existing tests.** The field rename touches five test files (mechanical). Some fixtures may set
prices at which a building runs at a loss; under F2 it would cut its output, and a test that expects
full output would fail. I will list every such failure with its cause and ask before changing any
expectation (Q6 covers hash pins only).

**Measure.** `node --max-old-space-size=4096 dist/longRun.js --years 2 --out out/f2 --funds` in
`packages/bench`, against `out/e0`, `out/e9` and `out/f1` (`out/compare-f.mjs`): the diagnosis §3
columns, the textile chain of §2.4 for the first quarter, produce stock cover, goods at a price
bound, the capacity cut by margin and by cover, and the spoilage by good. `perfPhases 2 12`, three
runs, with the per-phase breakdown.

### 11.8 Cost

Expected small, not yet measured: per building one product and one sum over its two to five goods
inside the existing production-demand loop, with the per-TU values computed once per (definition,
market, country) a day; the cover from one pass over each market's lots (the day already makes one
for the need gate, which I will share); the offtake update over 63 markets × 61 goods; spoilage
over the lots of three goods; one multiplication in production; under Q38 one addition per
building. No new loop over buildings, blocks or provinces. Under option A of Q37 the wage bill
needs a pass over the employment assignments (settlement's own wage calculation, done earlier and
reused): a few milliseconds more. I estimate under 10 ms of the 19 ms left to the stage ceiling;
F2 may also lower the clearing cost where fewer purchase rows remain. Measured by phase (production
demand, clearing, settlement, the new spoilage phase) and reported, with any waste found removed.

### 11.9 Questions

Asked one at a time; the answers go in §0.

**Q25 (diagnosis). F2's design.** A daily margin rule with a stock-cover target and spoilage of
perishables, own-consumption farms exempt for what they keep, the ceiling kept for hiring and
firing and informed by utilisation, as §11.2 to §11.6. **Recommended: yes, with Q37 to Q43.**

**Q37. Wages in the daily rule.** Wages are owed per assigned worker whatever the building
produces (§11.1), so the rule and the wage must be decided together. (A) **Short time**: the wage
owed falls with throughput (`wage × u_b`) and the rule counts wages (`c = I + W ÷ K`). Coherent, and
close to 1900 practice in textiles; but at opening prices it cuts 14.7 % of opening output on day
1, food processing (92 % of its levels; a subsistence good) and most textile mills, because goods
open at 0.25 to 1.4 × reference against sourced wages (F7's question), and those workers lose most
of their wage at once. (B) **Wages stay a monthly decision**: the daily rule counts inputs only,
the assigned workers are paid as now, and the monthly ceiling, which already compares value added
with the wage bill, keeps or releases workers, now also seeing utilisation (Q38). Coherent with
S2's monthly labour; cuts nothing at opening but 79 jewellery levels; catches the textile chain
(at the day-50 prices the workshops' textiles cost 2.5 times their clothing). **Recommended: (B)**,
with (A) to reconsider once F7 has set the opening price level against wages.

**Q38. The ceiling sees utilisation.** `ceiling_next = min(today's rule, ceiling × ū)`, `ū` the
month's mean `u`, one saved column per building. **Recommended: yes.** Without it, under (B), a
building held back by unsold stock pays idle workers indefinitely; under (A) they stay on short
time instead of moving to other work.

**Q39. The ramp.** Linear from `R = 1` (no output) to `R = 1.1` (full), `ρ = 0.10`, PROVISIONAL.
**Recommended: yes.** No opening building lies in [1, 1.1) on inputs, so nothing is cut on day 0
except where the margin is negative. A step (full or nothing at `R = 1`) is the alternative; whole
buildings would switch as prices move.

**Q40. Stock cover.** Targets of 3 days for produce, dairy and fish and 60 days for every other
storable good; none for the monetary metals and the non-storable goods; output stops at twice the
target; offtake = clearing use and purchases + exports + construction purchases, smoothed over 30
days. All PROVISIONAL, with Abramovitz (1950) to search in F7. **Recommended: approve as
provisional.**

**Q41. Spoilage.** Produce 0.02, dairy 0.05, fish 0.03 a day, PROVISIONAL; every other good 0;
`spoilageRateAnnual` replaced by `spoilageRatePerDay`; consignments spoil in transit, charged on
arrival. **Recommended: approve as provisional**, with FAO (2011) and USDA Handbook 66 to search in
F7. Say if grain storage losses (a few per cent a year) should also be in.

**Q42. The exemption.** (a) Own-consumption farms are exempt for what the household keeps; the
surplus they sell follows the rule. (b) Exempt entirely, as the brief says. **Recommended: (a).**
Under (b) the livestock glut (446 days at month 24 of F1) is untouched and the commercial farms'
grain surplus ignores prices; the families' own food is the same under both.

**Q43. Versions.** F2 changes the save (the smoothed offtake, the utilisation sums) and the data
(the spoilage field, the cover targets) inside the stage's schema 37 and data v17, with no second
bump; saves written by the F1 build are rejected, not migrated. The protocol does not change.
**Recommended: approve.**

**Q44 (found in implementation, 2026-11-18). Two older fixtures make money-losing producers.**
Two tests fail because their fixtures build a producer whose inputs cost more than its output is
worth, and F2 now stops such a producer. Neither test is about profitability:

- M3f "releases unused production inputs when another input limits throughput"
  (`economic-day.test.ts`) adds 5 textiles a TU to the processor's recipe.
- P5b "the consumer buys the same day's output" (`goods-catalogue.test.ts`) turns 5 livestock
  into 2 food products.

At the fixture's prices both run at `u = 0` on the margin. **Recommended:** set the output's
posted price in each fixture high enough that `R ≥ 1.1`, leaving every assertion unchanged, so
each test again isolates what it is about. The alternative is to keep the fixtures and assert
the new behaviour, which would lose their original coverage.

---

## 12. F3 design: the state lives within its means (step 1 findings and proposal)

Written 2026-11-18 on `d0ae931` (F2 committed). No code has changed. Diagnosis §2.5, §2.6, §6
F3. Scratch tools, git-ignored and never committed, in `packages/bench/out/`:

- `f3-institutions.mjs`: 12 months of the 1900 world on the F2 code, recording each month the
  institutions' appropriations, posts, staff and payroll owed, and their professions' labour
  market. `f3-institutions-table.mjs` prints the tables.
- `f3-treasury.mjs`: treasuries by month from a run's `funds.jsonl`.
- `f3-wagejump.mjs`, `f3-differential.mjs`, `f3-floor.mjs`, `f3-floor-provinces.mjs`: the wage
  floor of §12.2.
- `f3-means-mock.mjs`: the rule of §12.3 replayed on F2's monthly revenue.
- One instrument, E11 (no alternative-income floor), in a throwaway worktree, deleted after the
  run (plan Q3).

The probe reproduces F2's treasury cash at every month end (8.26, 7.64, 6.37 bn …), so it
measures the F2 run.

### 12.1 What the code says

**Who hires, and how many.** Five institutions, each staffed by one profession: administration
(bureaucrats), health (medics), education (teachers), research and training (academics).

- **The appropriation** of each is a policy value (`institutionFundingRUSDPerYear`,
  `labourMarket.ts:313`). Administration and health split `country.institutions.fundedAnnualRUSD`
  by the health share. Education and research split `country.education.fundedAnnualRUSD`.
  Training is `labor.trainingBudgetRUSDPerYear`. The 1900 values come from the P2b and P7
  calibration. Only actions change them, and the AI never proposes one.
- **The posts** (`planInstitutionSlots`, `:352`) are `floor(appropriation ÷ the profession's
  population-weighted mean paid wage)`, spread over the provinces by population.
- **The allocator** (`refreshLabourEmployment`, `:727`) runs on the 1st of each month and
  whenever employment is dirty. It keeps and hires staff only up to those posts.

So **no institution hires beyond what its appropriation funds**, at the wages of the refresh.

**Who pays.** Each day, every assigned worker is owed `paid wage × hours ÷ days in the year`:

- administration and health in the fiscal phase, after welfare (`fiscal.ts:517`);
- education and research in the technology phase (`technology.ts:1050`);
- training in the labour phase (`labor.ts:519`).

Each pays down to the treasury's reserve target. What it cannot pay is a shortfall, and the staff
stay assigned. On a short treasury the claims are therefore met in this order: welfare,
administration and health, schools and research, training.

**Revenue** is income tax on wages received (institution payroll is not taxed), business tax
(rate 0 in 1900) and customs duty (none collected in the F2 run). **Nothing links an
appropriation or a post to revenue or cash.**

**The AI.** `planCountryActions` (`ai.ts:778`) tests solvency against welfare and interest only
(`annualOutlays`), not payroll, which is more than 90 % of spending. It never changes an
appropriation. When the cash falls below six months of welfare (`AI_TREASURY_BUFFER_MONTHS`), it
raises income tax by one point (`AI_TAX_STEP`) at each decision, up to 25 %. No rule lowers the
rate again.

**Quality.** `refreshInstitution` (`politics.ts:1155`) takes the administration's staffing ratio as
staff ÷ the posts the appropriation funds. Quality feeds tax collection
(`0.6 + 0.4 × quality − 0.2 × overload`, `politics.ts:1289`). A payroll shortfall costs quality
only `0.1 × shortfall share`.

### 12.2 Measurements

**Day 0** (world totals):

| | Value |
|---|---:|
| Appropriations | 21.91 bn RUSD a year (administration 14.99, health 1.78, education 4.58, research 0.26, training 0.31) |
| Posts funded | 16.12 M |
| Staff | 9.41 M (bureaucrats: 4.74 M eligible against 7.56 M posts) |
| Payroll owed | 15.07 bn a year |
| Income tax | 11.50 bn a year (January, annualised) |
| Treasury cash | 8.57 bn; reserve targets 0 everywhere |

The appropriations are 1.9 times revenue. P2b sets them as shares of each country's covered
value added: the US 1902 revenue share (7.8 %) less school revenue, times the administration
share, plus school revenue. It then applies the same 7.8 % as the income-tax rate, but to wages
alone. Every country uses the same ratios, so every country opens with a deficit of about the
same proportion.

**The first year** (`f3-institutions-table.mjs`; bn RUSD, M persons):

| Month end | Cash | Payroll owed a year | Posts | Staff | Vacancies | Bureaucrats: persons, unemployed | Teachers unemployed |
|---|---:|---:|---:|---:|---:|---|---:|
| day 0 | 8.57 | 15.07 | 16.12 | 9.41 | 6.71 | 14.66, 15.8 % | 8.0 % |
| 1 | 8.26 | 15.07 | 16.11 | 9.41 | 6.71 | 14.67, 15.8 % | 8.0 % |
| 2 | 7.64 | 21.15 | 11.60 | 9.80 | 1.80 | 19.05, 23.5 % | 26.7 % |
| 3 | 6.37 | 21.59 | 10.68 | 9.68 | 1.00 | 20.03, 29.6 % | 26.0 % |
| 6 | 2.17 | 21.69 | 9.71 | 9.27 | 0.45 | 22.22, 42.9 % | 25.3 % |
| 9 | 0.00 | 21.66 | 9.99 | 9.59 | 0.39 | 24.93, 48.7 % | 22.6 % |
| 12 | 0.00 | 21.69 | 10.34 | 9.94 | 0.40 | 27.50, 52.3 % | 21.6 % |

Treasuries by month in F2 (`f3-treasury.mjs f2`): income tax 0.98 bn in January, 0.49 in June,
0.67 in December and 0.41 in month 24. Administration and health are paid 0.89 bn in January and
1.37 to 1.42 bn a month from March to July. From month 9, when the cash is gone, they get 0.49 to
0.58 bn a month, about 30 % of what is owed. Education gets 0.36 bn a month until July, and
nothing from October.

**The AI's taxes in F2** (the probe's country fields): the mean income-tax rate is 7.8 % until
month 3. It is 8.4 % in month 6 (9 countries raised), 16.1 % in month 9 and 24.3 % in month 12,
with 65 of 67 countries at or near 25 %. Revenue rises only from 0.44 bn in month 8 to 0.67 bn in
month 12, because the wage base it taxes is falling.

**The claim checked.**

- **"Administration and the other institutions hire beyond what their budgets fund": wrong.**
  Staff never exceed posts, and posts never exceed appropriation ÷ wage.
- **"Over-entry into the bureaucracy raises the payroll 60 %": wrong.** The payroll rises 40 %
  from month 1 to month 2 (15.07 → 21.15 bn a year) while staff rise 4 % (9.41 → 9.80 M). It is
  the paid wage that jumps. In Britain the bureaucrats' population-weighted wage goes from 1,732 to
  4,155 RUSD a year in one labour month, and teachers' from 545 to 3,824, while the territory's
  reference wages move 2 % (`f3-wagejump.mjs`). The cause is the wage floor described next. The
  same appropriation then buys fewer posts: 16.1 → 9.7 M by month 6. Without the floor (E11
  below) the payroll reaches the same 1.42 bn a month by month 3, by filling the vacant posts
  instead. Either way the payroll rises to the appropriation within three months: the
  appropriation is what binds.
- **The over-entry is real, and it is F5's.** Bureaucrats grow from 14.66 to 27.50 M persons in
  12 months while their unemployment rises from 15.8 % to 52.3 %.
- **What is true.** From month 2 the payroll sits at the appropriation (21.7 of 21.9 bn a year),
  and the appropriation is 1.9 times revenue. The cash lasts nine months. After that the staff
  stay employed and are paid about 30 % of their wage. Schools and training get nothing, because
  they are paid last. Quality barely notices.

**A defect found: the alternative-income floor.** Every wage profession's wage is floored at the
province's "peasant alternative income" (`earnsAlternativeFloor`; `labourMarket.ts:93`, applied in
`buildLabourWageTable`'s `base`). Laborers, clerks, attendants, engineers, teachers, medics,
bureaucrats, academics, servicemen, officers and clergy are all floored. The labour month measures
the floor (`labourMarket.ts:1423`) as the subsistence blocks' **whole** income (wages, profits,
transfers: `incomeSmoothedRUSDPerCapitaDay × persons × 365`) divided by their **assigned** building
workers. It copies the first measurement raw, because the field opens at 0.

| After labour month | Wage workers employed | Paid at the floor | Their wage bill, with / without the floor (bn a year) | Floor, population-weighted (RUSD a year) | Peasant income per eligible worker |
|---|---:|---:|---|---:|---:|
| 0 (day 0) | 154.2 M | 0 | 205.2 / 205.2 | 0 | 217 |
| 1 | 135.3 M | 30.2 M | 299.3 / 184.5 (× 1.62) | 398 | 214 |
| 2 | 127.9 M | 20.5 M | 200.5 / 149.9 (× 1.34) | 406 | 206 |

- The divisor is wrong. Only 103.6 M of the 197 M eligible peasants hold building assignments;
  the rest share work on their own farms. So the floor is about twice the peasants' income per
  worker (median over provinces 2.05, 90th percentile 3.91, maximum 14.1).
- The numerator is wrong too. It counts profits: every 1900 building is owned by a population
  block, so a peasant block can own the farms of its province. In Britain proper and Australia,
  blocks of a few thousand peasants with about 1,000 assigned workers have incomes of 12,000 to
  45,000 RUSD per eligible worker. They set the floor for every wage profession of the province:
  laborers are paid 52,000 to 86,000 RUSD a year against a reference of 5,200 to 7,200
  (`f3-floor-provinces.mjs`).
- In the large Indian and Chinese provinces the floor is 162 to 198 RUSD a year, near the
  laborers' 185 to 205, so it barely binds there.

**E11, no floor at all** (scratch worktree at `d0ae931`, `earnsAlternativeFloor` returning false;
24 months, 943 s, hash `19b34ba26daee8bc`; `out/e11`), against F2:

| Run | Unemployment 12 / 24 months | Below subsistence 12 / 24 | Textiles, kg a day, year 1 / 2 | Product per head, year 1 / 2 | Laborers' unemployment, 24 months | Treasury cash gone |
|---|---|---|---|---|---:|---|
| F2 | 11.5 % / 15.2 % | 76.2 % / 85.2 % | 3,377,079 / 910,098 | 256 / 126 | 25.1 % | month 9 |
| E11 | 13.8 % / 16.2 % | 79.6 % / 91.2 % | 3,747,823 / 126,264 | 279 / 92 | 27.4 % | month 9 |

Removing the floor makes the world worse on every column but year-1 textiles. Lower-stratum wages
in month 2 fall from 15.6 to 11.0 bn. The floor's measure is wrong, but it also holds up wages
and demand where it binds. Removing it is not a fix, and the right floor is an income question:
what a worker earns on the land, on one basis with the town. That is F5's ground. The treasuries
empty in month 9 in both runs. Q45 asks where the defect goes.

### 12.3 The rule

At each employment refresh (the 1st of the month, and whenever employment is dirty), for each
country `k`:

```
R_k = revenue of the last closed finance period (income tax + business tax + customs duty)
      × yearDays ÷ periodDays                                          RUSD/year
X_k = claims met before the posts: welfare budget
      + interest expense of the last closed period × yearDays ÷ periodDays   RUSD/year
D_k = max(0, C_k − Z_k) ÷ H                                             RUSD/year
      C_k treasury cash at the refresh, Z_k its reserve target,
      H = TREASURY_DRAWDOWN_YEARS = 1 (PROVISIONAL)
A_k = Σ_i appropriation_i over the five institutions                    RUSD/year

s_k = 1                                     no closed period yet (day 0), or A_k = 0
s_k = clamp((R_k + D_k − X_k) ÷ A_k, 0, 1)  otherwise                   dimensionless

funded_i = s_k × appropriation_i            replaces appropriation_i in planInstitutionSlots
```

- **Effect.** Posts become `floor(funded_i ÷ wage)`. The refresh keeps staff up to them and
  releases the rest, in its existing keyed order, as unemployed of their profession in their own
  block. Every institution is cut by the same share. The daily payroll is unchanged: it pays the
  staff it has, so it is bounded by what the refresh allowed.
- **Why this form.** It is a cash-limited budget. The state spends its revenue plus a share of
  its cash above the reserve. With revenue `R` below the appropriations, the cash obeys
  `dC/dt = R − (R + (C − Z)/H) = −(C − Z)/H` when the posts are filled, so it falls
  exponentially towards the reserve and never crosses it. Spending then converges on revenue.
  There is no cliff in month 9 and no staff left unpaid. Revenue is taken from the last closed
  month: a wrong estimate shows up in the cash, and the `D` term corrects it the next month.
- **The appropriation stays the policy** (the player's and the AI's lever), and `s` is what the
  treasury can honour. `s` is not a stored meter: it is recomputed from saved state (period
  summaries, balances, policy fields) at every refresh.
- **Quality** keeps measuring staff against the posts the full appropriation funds, so a state
  that cannot pay for its administration has a weaker one. That loop (fewer staff, lower tax
  collection, less revenue) is stable. On the day-0 figures, a revenue/appropriation ratio of
  0.53 settles at `s ≈ 0.41`: each round of the loop has a gain of about 0.2.

**Checked against its own criteria** (§12.7 tests each):

1. Revenue at or above the appropriations with cash at or above the reserve gives `s = 1`:
   today's behaviour exactly.
2. Revenue below the appropriations: the cash approaches the reserve from above and never goes
   below it. On F2's monthly revenue (`f3-means-mock.mjs`, world totals, no feedback), H = 1 gives
   `s` = 0.88, 0.55, 0.49 and 0.28 at months 2, 6, 12 and 24, and cash of 7.29, 4.58, 2.86 and
   0.84 bn. In F2 the cash was 0 from month 9. H = 0.5 empties it by month 24, because revenue
   keeps falling; H = 2 leaves 2.57 bn.
3. **The posts can rise again** (the lesson of Q38). Revenue or cash that recovers raises `s` at
   the next refresh, and `s` reaches 1 whenever the means cover the appropriations. No term
   depends on the previous `s`.
4. No revenue and no cash above the reserve give `s = 0`: a state that cannot pay employs nobody.
5. Day 0 has no closed period, so `s = 1`. The first cap applies on 1 February, from January's
   revenue.
6. Wages move at the labour month, after the refresh, so a month's payroll can exceed
   `funded_i` by that month's wage change. The daily reserve limit still holds, and the next
   refresh corrects it.
7. Deterministic: it reads only saved state, in country-id order.

### 12.4 What is exempt

- **Welfare and debt interest are met first**, as today's daily order already does (Q48).
  Welfare is a statutory transfer, like F6's relief law, and interest is an obligation. Neither
  is a post.
- **Training stipends** stay as they are: they are paid with the training payroll and are not
  posts. The whole training expense is 0.02 bn a month in F2. Training posts are scaled like the
  others.
- **Military pay and procurement**: no armies exist in 1900; S19's system.
- **Borrowing** is not added. Where a debt policy is enabled, its month-end issuance raises the
  cash and so enters `D`; a borrowing rule belongs to S11.
- **A country without politics or technology enabled** has appropriations of 0, and nothing
  changes for it.

### 12.5 Moving to the monthly wheel of S2a

Nothing rescales. The rule is a monthly job per country (slot of the country's labour month):
`R` and `X` from the last closed month, `D` from the cash at the run, all in RUSD a year. The
drawdown is a spending rate, not a compounding process, so the CONTRACTS §1.3 form
`(1 − exp(−Δ/τ))` does not apply: the cash evolves by the actual flows between runs. When S2b
pays payroll weekly, the payroll multiplies by the days elapsed as today's daily rate does.

### 12.6 State, save, data and protocol

| Change | Where | Version |
|---|---|---|
| `s_k` and the funded amounts are derived at each refresh from saved state: the latest period summary (through `governmentPeriodTotals`, the AI's own source), treasury balances, reserve targets and policy fields. Nothing is stored | `labourMarket.ts` (a helper `institutionMeansShares`, passed to `planInstitutionSlots`) | **no save change**; schema 37 |
| `TREASURY_DRAWDOWN_YEARS` (years, PROVISIONAL) | `economy/constants.ts` | SIM 0.33.0 (no bump) |
| The comment on `countryFiscalTotals` ("not used by simulation decisions") corrected: the AI already uses it, and the refresh will | `economy/types.ts` | — |
| Only under Q49 (b): the AI's observed period gains payroll paid (administration, education, training); transient | `economy/ai.ts` | — |
| Protocol: **none**. The worker's labour view reads `planInstitutionSlots` and will show the means-funded posts in the same fields | | protocol 26 |
| Data: **none** | | data v17 |

For S4 and S5 the rule leaves an indicator, `country.budget.means-share` (share, month, country):
`explain` gives `R`, `D` and `X` against `A`, with the appropriation and the tax rate as levers.
For S6 it leaves an event: an institution releasing staff for want of funds (magnitude by the
share released).

### 12.7 Tests (written first)

A new suite, `packages/tests/src/economy/fiscal-means.test.ts`. Its fixture is one country with
one province, bureaucrats and teachers, a treasury, and a closed period with a set revenue.

1. **Cause isolation.**
   - (a) With `R ≥ A`, posts are `floor(appropriation ÷ wage)` exactly, at any cash.
   - (b) With `R = A/2` and `C = Z`, `s = 0.5`: posts are `floor(0.5 × appropriation ÷ wage)`, and
     the staff above them are released at the refresh as unemployed of their profession.
   - (c) Cash above the reserve adds `(C − Z) ÷ H ÷ wage` posts; `C = Z` gives (b).
   - (d) Welfare and interest lower `s` by `X ÷ A`.
   - (e) Revenue that recovers raises the posts at the next refresh.
2. **Within its means.** Over 90 days with `R < A` and cash above the reserve: the cash never goes
   below the reserve; the payroll shortfall is 0 outside the wage-change tolerance of §12.3
   item 6; the schools are paid.
3. **Day 0.** With no closed period, `s = 1`.
4. **Conservation.** Designated cash exact every day. People: for each profession, eligible =
   employed + unemployed, so released staff remain in their blocks.
5. **Determinism.** Two 33-day runs of the 1900 world, crossing the first capped refresh on
   1 February, give equal hashes. Outside Jest, as in F2 (heap).
6. **Save round trip.** No state is added. A fixture saved after a capped refresh decodes to the
   same hash, and the shares recomputed after load equal those before.
7. **The AI.** Under Q49 (a): the same rule caps an AI country's posts in a 1900-world run.
   Under (b): an observation whose payroll exceeds revenue gives the restore-solvency goal.

**Existing tests.** Most of the P7 institution tests (`labour-institutions.test.ts`,
`labour-market`, `labour-household`, the worker's `labour-snapshot`) check posts before any
period closes, where `s = 1`. Three run 70 to 95 days (the acceptance fixture and the replay test
in `labour-institutions`, two in `labour-market`) and so close two or three months. Where their
revenue is below their appropriations, their posts will change. I will list every failure with
its cause and ask before changing any expectation (Q6 covers hash pins only).

**Measure.** The 24-month run of the task (`out/f3`) against E0, E9, F1 and F2, with the
diagnosis §3 columns; the treasuries, institution employment and vacancies by month (this probe
promoted into the tracked `flowOfFunds.ts`, which promises employment and vacancies by profession
but records only persons); unemployment overall and for laborers; ceilings by sector;
`perfPhases 2 12` against F2's commit.

### 12.8 Cost

Monthly and per country: one `governmentPeriodTotals` over the latest summary (computed once and
shared by the three slot plans of the labour month), one treasury lookup and a few
multiplications. The AI change adds three sums per country on its day. The ordinary day does none
of this. I expect no measurable change to `perfPhases 2 12`; the month's first day will be
measured with `perfPhases 0 32`.

### 12.9 Questions

Asked one at a time; the answers go in §0.

**Q45 (found in step 1). The alternative-income floor.** Every wage profession is floored at a
"peasant alternative income" measured as the peasants' whole income, profits included, ÷ their
assigned workers only, and copied raw at the first labour month. It is about twice the peasants'
income per worker, and in Britain proper and Australia it is ten times the laborers' reference
wage. It inflates the world wage bill 1.62 times in month 2 (§12.2). E11 shows that removing it
makes every outcome worse, so the fix is a corrected measure, not a switch.

- (a) Record it now and correct the measure in F5. F5 already has movers compare incomes on one
  basis. The floor would become what a worker earns on the land: the value of the block's own
  output and wages per eligible worker, labour income only, in kind at local prices, smoothed
  from a day-0 value. F3 goes ahead on F2 as it is.
- (b) Correct the measure now, as its own fix before F3's code, with its own design and
  questions.

**Recommended: (a).** F3's rule is in money and is right whatever wage it meets. The floor's
correct value is the same question as F5's (real incomes on one basis), and designing it twice
would split one mechanism over two fixes. The cost of (a): F3 is measured on inflated wages in the
provinces where the floor binds. I will report its results with that caveat.

**Q46. F3's design.** Posts are sized to what the treasury can pay, `s_k = clamp((R + D − X) ÷ A,
0, 1)`, every institution cut by the same share, the appropriation kept as the policy, as §12.3
and §12.4. **Recommended: yes.**

**Q47. The drawdown horizon.** `H = 1` year, PROVISIONAL: the state spends its revenue plus a
twelfth of its cash above the reserve each month. **Recommended: yes.** Shorter empties the
treasury on a falling revenue; longer cuts posts faster than the cash requires.

**Q48. What comes first.** (a) Welfare and interest are met before the posts (today's daily
order). (b) Everything is cut pro rata, welfare included. **Recommended: (a).** Under (b) the
welfare phase would also change, and a relief law (F6) would be cut whenever posts are.

**Q49. The AI's budget.** Its solvency test ignores payroll, and its only response is a tax
rate that rises one point per decision to 25 % and never falls (F2: 24.3 % on average by month
12). (a) Leave the AI's rule to S8, and record both gaps there. The means rule applies to the
player and the AI alike, so the AI needs no new action for F3. (b) Add payroll to `annualOutlays`
now. Every AI whose appropriations exceed revenue (all of them in 1900) would then raise its tax
from the first weeks, reaching 25 % within months. **Recommended: (a).** Under F3 the cash falls
slowly, so the AI's existing trigger fires later than in F2; (b) would make it fire at once.

**Q50. The opening deficit.** Appropriations open at 1.9 times revenue, because P2b applies a
GNP revenue share to wages alone. **Recommended: leave it to F7** (record it on the F7 row): F3
makes the state live within whatever revenue it has. The alternative is to recalibrate now, with
indirect taxes the model lacks.

**Q51. Versions.** F3 changes no save field, no data and no protocol. **Recommended: approve**:
simulation 0.33.0, schema 37, data v17 and protocol 26 stay.

---

## 13. F5 design: labour flows to jobs (step 1 findings and proposal)

Order of the remaining fixes: F5, then F7, then F4 (Q54). Measured on the 1900 world at day 0
and at day 333 of the final F3 run. E12's saved day 333 is that run's state: E12 is the same
code without the Q52 fix, which changes nothing before the day that failed. Scripts (git-ignored):
`packages/bench/out/f5-measure.mjs`, `f5-cash.mjs`, `f5-farms.mjs`, `f5-cost.mjs` and
`f5-professions.mjs`. Labour flows by month come from the `out/f3b` probe.

### 13.1 What the code does

- **The monthly labour phase** (`mobility.ts` `runLabourMonthPhase`, first civil day of a month):
  wages, differentials, the floor and the ceilings (`labourMarket.ts`
  `updateLabourMarketMonth`); then mobility between professions inside each province; then
  migration between provinces (same profession); then a forced employment refresh.
- **Expected income** (`expectedIncome`): for a wage profession, `E = paid wage × (1 − u) × H`.
  For a residual profession (peasants, farmers, shopkeepers, capitalists, aristocrats),
  `E = the block's smoothed income × persons × 365 ÷ eligible workers × H`. `u` is the
  province's rate, or the territory's where the profession has no block there. `H` is the
  housing factor.
- **Mobility** (`runMobility`): pressure `P = ln(E_b ÷ E_a) − θ`, θ = 0.1. A block sends
  `ρ·P·persons` (ρ = 0.02 a month, at most 2 % of its persons) to each better profession, within
  that profession's **room**: `vacancies + β × labour force`, β = `MOBILITY_AHEAD_OF_JOBS_SHARE`
  = 0.05, renewed every month whatever the unemployment there. Movers into a literacy-gated
  profession are literate individuals; other moves take whole households.
- **Migration** (`runLabourMigration`): pressure `ln(E_d ÷ E_s) − 0.2`, ρ_m = 0.01, a 1 % inflow
  cap per province and month. The room limit applies only where the profession has no block
  yet; a destination block that exists takes migrants whatever its unemployment.
- **Peasants are paid the residual** of farms their own block owns (`settlement.ts`: a block
  working in a building it owns is paid the building's residual): the food they keep, valued
  at the market's opening price (`updateHouseholdIncomeAndHousing`), plus the farm's profit when
  it is paid out. At day 333, all 103.6 M peasant workers with an assignment work on farms their
  own block owns; 80.6 M eligible peasants share that work without an assignment.
- **The floor** (`labourMarket.ts:1532`, as §12.2 found): every wage profession's wage is at
  least the province's "peasant alternative income": the subsistence blocks' **whole** income ÷
  their **assigned** workers, the first value copied raw (the field opens at 0 in
  `labourInit.ts`), then a one-year exponential average.
- **Rural and urban prices.** A province has one market, so in-kind food and a wage are already
  valued at the same prices. The "one basis" the brief asks for fails elsewhere (§13.2).
- **Going back to the land is already possible.** Peasants have no gate and are not closed; their
  room today is β × 184 M = 9.2 M workers a month. Hardly anyone goes because the pressure is
  negative (§13.2).

### 13.2 Measurements

**Arrivals ahead of jobs make most of the unemployment.** Final F3 run, persons gained by
mobility over 24 months, and the profession's state:

| Profession | Gained by mobility (M persons) | Labour force, month 1 → 24 (M) | Vacancies | Unemployment, month 24 |
|---|---:|---|---|---:|
| peasants | −74.6 | 198.4 → 168.7 | – | 0.1 % |
| laborers | +57.2 | 128.4 → 139.5 | 9.3 M in month 2, 1.1 M in month 24 | 29.5 % |
| clerks | +22.1 | 8.6 → 20.1 | none from month 2 | 68.7 % |
| attendants | +16.6 | 31.0 → 33.8 | none from month 2 | 38.3 % |
| bureaucrats | +4.2 | 4.7 → 7.1 | none from month 2 | 90.4 % |

At day 333, β gives laborers 6.5 M places a month against 4.2 M vacancies, while 29.0 M laborers
are unemployed; clerks get 0.7 M against no vacancy and 7.2 M unemployed. E3 (β = 0) had 8.8 %
unemployment at 24 months against E0's 14.7 % (diagnosis §3): the largest single effect after
the staffing ceilings.

**Incomes are compared per worker, but households move.** A peasant household (participation 0.6)
that becomes laborers (0.4) keeps its persons and loses a third of its earners, but the pressure
compares one peasant worker's income with one laborer's wage. Pressure, person-weighted over
source blocks (median; share of persons with a positive pressure):

| Move | Day 0, per worker | Day 0, per person | Day 333, per worker | Day 333, per person |
|---|---|---|---|---|
| peasants → laborers | 0.57; 97.9 % | 0.16; 87.7 % | 1.20; 99.7 % | 0.79; 97.4 % |
| peasants → attendants | 0.17; 89.6 % | −0.24; 10.8 % | 0.64; 99.7 % | 0.23; 91.3 % |
| laborers → peasants | −0.76; 6.2 % | −0.36; 12.1 % | −1.36; 6.9 % | −0.95; 10.4 % |
| bureaucrats → laborers | −0.96; 10.3 % | −1.16; 0.5 % | 1.14; 99.0 % | 0.82; 86.6 % |
| teachers → laborers | 0.20; 94.4 % | −0.21; 10.0 % | 1.04; 97.7 % | 1.02; 85.1 % |

Literacy-gated moves (into clerks, bureaucrats) take individuals, so per worker is already the
right basis there. Even per person, peasants want to leave at day 333: their measured income is
48 RUSD a person a year (25.9 bn over 537.8 M), of which kept food is 20.

**Peasant incomes, and the farms.** At day 333 the farms peasants work on sold 1.38 bn in the
last closed month, bought 0.06 bn of inputs and paid 0.83 bn of wages to 25.2 M hired workers.
Their value added with the kept food is about 21 bn a year: about 102 RUSD per worker on the
land (184.2 M eligible peasants and the 25.2 M hired).

**The floor, three measures** (person-weighted over provinces; wage workers at the floor; the
wage bill of the employed wage workers at their market wage or the floor, bn a year):

| Measure | Day 0: median / p90 (RUSD a year) | Day 0: workers at it; bill | Day 333: median / p90 | Day 333: workers at it; bill |
|---|---|---|---|---|
| No floor (market wages) | – | –; 205.2 | – | –; 101.0 |
| Today's measure, unsmoothed: whole income ÷ assigned workers | 189 / 627 | 79.0 M; 397.5 | 142 / 353 | 2.9 M; 115.3 |
| Today's stored floor (one-year average) | 0 (opens at 0) | 0; 205.2 | 178 / 530 | 7.9 M; 134.4 |
| (a) whole income ÷ eligible workers | 97 / 318 | 9.9 M; 326.1 | 77 / 191 | 0.2 M; 101.2 |
| (b) value added on the land ÷ workers on it | to measure (§13.7) | | about 102 (mean) | |
| (c) kept food ÷ eligible workers | 61 / 101 | 0.8 M; 205.2 | 57 / 63 | 0; 101.0 |

- The first labour month copies today's measure raw: 79 M workers floored, the wage bill up
  94 %. That is the jump §12.2 found (× 1.62 after month 1).
- (a) still floors 9.9 M workers on day 0, because the opening incomes contain the profits of
  large farms owned by small peasant blocks (Britain, Australia; §12.2).
- (c) binds almost nowhere: it is E11, no floor, and E11 was worse than F2 on every column but
  year-1 textiles.

**Where the cash is.** At day 333 the lower stratum holds 55.9 bn (36.4 bn on day 0), half of
it in 4.7 % of its persons: laborer blocks in the high-wage provinces, at up to 817 RUSD a
person. Peasants hold 0.36 bn (5.50 on day 0) and farmers 0.13 bn (7.20). Lower-stratum wage
income falls from 15.5 bn in month 2 to 1.9 bn in month 24 while its cash rises 24 bn. This is
not F5's: it is evidence for F6 and for the buffer-stock question of diagnosis §6 (Q60).

**Cost.** One own-consumption plan takes 26 to 39 ms on the 1900 world; a pass over the 1,615
farms with peasants takes 7 ms.

### 13.3 The rules

1. **Room for arrivals: vacancies, plus a frictional pool only while unemployment is below it.**
   `room_b = vacancies_b + max(0, u_f × labour force_b − unemployed_b)`, in worker equivalents,
   for mobility and for migration (a block that exists and one to be created alike). `u_f` =
   `FRICTIONAL_UNEMPLOYMENT_RATE` = 0.04, dimensionless, PROVISIONAL (a source to find in F7;
   Lebergott (1964) on United States unemployment 1900 to 1913 is the candidate).
   `MOBILITY_AHEAD_OF_JOBS_SHARE` is deleted.
   - Intended effect: people arrive ahead of jobs only while a profession's unemployment is
     below the frictional rate; above it, only vacancies draw. Entry into salaried professions is
     then against vacancies (H5) without a rule of its own: bureaucrats, at 15.8 % on day 0,
     take only their 3.6 M vacant posts.
   - Cause: vacancies are counted from jobs; the pool from the labour force and unemployment.
   - Bounds: room ≥ 0; `u_f` in [0, 1).
   - Cadence: monthly, at the labour phase, from the month-start measurement, as today.
2. **One basis: household moves compare income per person.** For a move that takes whole
   households (the destination has no literacy gate), `P = ln((E_b × e_b) ÷ (E_a × e_a)) − θ`.
   `e = eligible workers ÷ persons` is the household's earners per person in each profession:
   the source block's working-age persons × the profession's participation ÷ persons. Literate
   individual moves keep the per-worker comparison. Migration (same profession) is unchanged:
   both sides have the same participation.
   - Units: RUSD a person a year inside the log; dimensionless pressure.
   - Intended effect: a household compares what it will live on. Day 0: peasants → laborers
     median 0.57 → 0.16; laborers → peasants −0.76 → −0.36.
   - Bounds: a source block with no working-age persons (`e_a` = 0) makes no household move;
     it has no earner whose income could change.
3. **The floor is what a worker earns on the land** (Q45; measure (b), the average product of
   labour on the land, as in Lewis): `floor_p = VA_p ÷ (L_p + H_p)`, RUSD a year.
   - `VA_p` is the value added of the farms the province's subsistence blocks own and work:
     realised throughput × (output − inputs) at smoothed prices, a year. Realised throughput is
     capacity × the month's mean utilisation, the F2 sum (Q38) that the labour month already
     reads; on day 0 it is capacity.
   - `L_p` is the eligible workers of the subsistence blocks; `H_p` is the hired workers on
     those farms.
   - It is measured on day 0 at world creation and then each labour month, with a one-year
     exponential average (`PEASANT_ALTERNATIVE_MONTHLY_WEIGHT`, unchanged). It no longer opens
     at 0, and no raw first value is copied.
   - Kept food is part of the output, so it counts in kind at the market's prices. Profit paid
     out and transfers do not count.
   - Bounds: the floor is `max(0, VA_p) ÷ (L_p + H_p)`. A farm whose inputs cost more than its
     output is worth at smoothed prices earns its workers nothing on the land; that is the
     model's domain, not a repair of a conservation failure. A province with no such farms, or
     with `L_p + H_p` = 0, has no floor.
   - The utilisation sum is read before the labour month resets it (to confirm in the code).
4. **Going back to the land: no new rule.** Rule 1 gives peasants a pool of about 7 M places a
   month (their unemployment is 0.1 %), and rule 2 raises the pressure toward the land. Whether
   anyone goes is the comparison of incomes. A mechanism that makes going back pay (work on the
   block's land with diminishing returns) is F6's.

### 13.4 What is exempt

- The self-employed and owners are never floored (unchanged).
- Closed professions, the literacy, training and capital gates, the 2 % monthly cap, θ and ρ:
  unchanged.
- Institutions' posts (F3) and the wage rule: unchanged.

### 13.5 Moving to the monthly wheel of S2a

All three rules run in the labour phase, which is monthly already. Rule 3's day-0 value is
computed at world creation. Nothing is added to the day.

### 13.6 State, save, data and protocol

- No new state. `peasantAlternativeIncomeRUSDPerYear` keeps its meaning (a province's floor)
  and its field; only its measure and its opening value change. The utilisation sum exists.
- No data change. No protocol change. One constant added, one deleted.
- Versions: none, as for F3 (Q51), unless you prefer otherwise (Q59).
- Every hash pin changes (Q6).

### 13.7 Tests (written first)

- **Room** (fixture: one province, two professions): a destination above `u_f` with no vacancy
  receives nobody; with vacancies it receives at most the vacancies; below `u_f` it receives up
  to `u_f × labour force − unemployed`. A migration into an existing block obeys the same room.
- **One basis:** equal per-worker incomes and participations 0.6 → 0.4 give no household move;
  the same incomes give a move to a literate individual.
- **Floor:** on a small world with one subsistence farm, the day-0 value equals
  `VA ÷ (L + H)` worked by hand; hired workers raise the divisor; profits paid out to a peasant
  block do not change the floor; the stored value moves by 1/12 of the gap each month.
- **Conservation** of people, cash, literate persons and dwellings over a month with all three
  rules (`moveBlockPeople` already conserves them; the test checks the month).
- **Determinism:** two runs give equal hashes. **Save round trip:** no new state; the existing
  round-trip test covers it.
- **The 1900 world:** the day-0 floor measured by (b), in the table of §13.2. If it floors more
  than a few million workers on day 0, I stop and report before going on.
- **Older tests at risk.** Three P7 tests move people in a fixture and may depend on β:
  `labour-institutions.test.ts` "movers into a literate profession are literate…" (it expects
  clerks to gain) and "the rollback runner reproduces months with mobility…", and
  `labour-market.test.ts` "three months run deterministically, with mobility…". If one fails
  because F5 rightly changes what it relied on, I stop and ask.

### 13.8 Cost

- Rules 1 and 2 change two formulas already evaluated; no new loop.
- Rule 3 is one pass over the farms at the labour month (7 ms measured for a pass of that
  size), plus their capacity; and once at world creation.
- To measure: `perfPhases 2 12` (ordinary days, unchanged) and `perfPhases 0 32` (the labour
  month), three runs each, alternated with F3's commit.

### 13.9 Questions

**Q55. Room for arrivals.** `room = vacancies + max(0, u_f × labour force − unemployed)`,
`u_f` = 0.04 PROVISIONAL, for mobility and for migration (including migration into an existing
block); β deleted (§13.3 rule 1). **Recommended: yes.** E3 (β = 0) cut unemployment by six
points at 24 months. `u_f` = 0 would be E3 itself: nobody could arrive to search, even where a
profession has almost no unemployment.

**Q56. One basis.** Household moves compare income per person, using each profession's
participation; literate individual moves keep per worker (§13.3 rule 2). **Recommended: yes.**

**Q57. The floor's measure.** (b) value added on the land ÷ all workers on it, smoothed from a
day-0 value (§13.3 rule 3). (a) the subsistence blocks' whole income ÷ eligible workers: the
simplest, but it floors 9.9 M workers on day 0 through farm profits. (c) kept food only: no
floor in practice (E11). **Recommended: (b).**

**Q58. Going back to the land.** No new rule in F5; rules 1 and 2 open the way and incomes
decide; work on the land with diminishing returns is F6's (§13.3 rule 4). **Recommended: yes.**

**Q59. Versions and commits.** No version change (as Q51); three commits, one per rule, each
with its tests; then one 24-month run (`out/f5`), and two scratch instruments run in parallel
to separate the rules: E13 (rule 1 only) and E14 (rules 1 and 2). **Recommended: yes.**

**Q60. The cash in the high-wage blocks.** Half the lower stratum's cash sits in 4.7 % of its
persons while 94 % are below subsistence (§13.2). F5 does not touch it. **Recommended:** record
it on the F6 row of the diagnosis as evidence for F6's scope and for the buffer-stock question,
and decide it after F5's results.

**Q62. An older test the floor changes.** `money/money-calibration.test.ts`, "starts every
province at the wage of its table", requires every profession's paid wage on day 0 to equal its
table wage wherever no statutory minimum is above it. Rule 3 opens the floor on day 0 (§13.3,
Q57), and it binds for 15.7 M workers (Q61), so their wage is the floor. The base wage carries
the floor too (`base` = max(W·d, floor) for the professions it covers; the question first said
the base still equalled the table, which was wrong). **Recommended:** require the base and paid
wages to be the larger of the table wage and the province's floor, where the floor applies (the
statutory minimum case unchanged). The alternative, opening the floor at 0 and letting the first labour
month set it, would leave the day-0 world without the rule Q57 chose.

---

## 14. F7 design: the opening calibration (step 1 findings and proposal)

F7 holds eight items, all from earlier answers: the family farms of Q61; the per-good table of
Q23 (day-0 funded demand against supply); the eight markets at the price floor (Q5); the US first
week (Q9); the Russian and Italian mills (Q10); fibre coverage (Q11); the opening deficit (Q50);
and, last, Q37 (F2's daily rule, inputs only) revisited once opening prices are set. Every
measurement below is on the 1900 world at `2b22a6f` (F5), seed 20261023, from scratch scripts in
`packages/bench/out/f7-*.mjs` (git-ignored). The data generator
(`node scripts/p7/build-labour-1900.mjs --check`) reproduces today's data: "P5b outputs are
current".

### 14.1 Measurements

**Day 0 balances in total, not by good** (`f7-goods.mjs`, full detail, M RUSD a day at opening
prices). World funded demand is 1,408.3 (households 1,165.8, producers 369.0) against 1,429.1 of
sellable supply, and 220.3 (15.6 %) is short. Households' day-0 funded spending is 425.5 bn a
year against the P6 plan the supply was sized to, 419.8 bn (`f7-spend.mjs`, ratio 1.01; the
largest gaps are Russia 1.41 and China 1.17). So the demand side is not too high in aggregate
(Q23): the shortages are in particular goods and places.

| Good | Short, day 0 (share of funded) | Short, days 1 to 9 | Kind |
|---|---|---|---|
| wool | 63 % | 72 to 94 % | input too small (below) |
| machinery | 62 % | 65 to 77 % | made far from buyers (steel countries); 18 markets short |
| construction materials | 49 % | 56 to 70 % | input too small, 23 markets short |
| textiles | 2 % | 69 to 85 % | follows wool: output 101.6 → 31.0 on day 1 |
| clothing | 1 % | 0 to 50 % | follows textiles from day 2 |
| household goods | 18 % | 26 to 100 % | follows textiles from day 2 |
| food products | 46 % | 9 to 18 % | no opening stock; 19 markets short |
| dairy | 100 % | 3 to 17 % | no opening stock, no output on day 0 |
| sugar | 55 % | 44 to 64 % | made far from buyers |
| coffee, tea and cocoa | 72 % | 74 to 84 % | made far from buyers, and too little |
| transport services | 19 % | 19 to 31 % | |
| grain, livestock, produce, timber, dwellings | 0 to 3 % | 0 to 5 % | balanced or in surplus |

**Wool caps the textile chain** (`f7-chain.mjs`, `f7-wool.mjs`). Every mill uses one recipe,
246.7 kg of cotton and 70 kg of wool a throughput unit, so wool limits all of them. The ranches'
joint wool (34.4 kg a unit, D-148 item 12) makes 329 M kg a year at today's ranch capacity
against the mills' 836 M kg. D-148 item 12 set 34.4 kg so that wool output met the listed 1900
clip (913 M kg, Cherington 1916) at the P5b ranch levels (46,767); the ranches now have 12,196
levels, because P5b sizes them to livestock demand, which the P6 demand system lowered. Nothing
re-checked the mills' wool. The mills burn their one day of opening wool on day 0; on day 1 textile
output falls from 101.6 to 31.0 M RUSD a day, and clothing and household goods follow. This is
the first link of the textile collapse that every S1 run has shown.

**Goods with demand and no supply all week** (`f7-us.mjs`): 302 market-good pairs in 63 markets,
the largest China's food products (2.4 M RUSD a day) and machinery (3.8 M). The US first week
(Q9) is not fixed: 14 goods have no supply on 5 to 7 of the first 7 days (wool, rubber, bauxite,
nitrates, tin, silk, bast fibre, textiles, aluminium, fertiliser, household goods, electrical
equipment and, for a day, dairy and ships). Opening stocks exist only for the P2b goods (one day,
DECISIONS line 2454).

**The eight markets at the floor** (`calibration_1900.json`). China, Afghanistan, Nepal,
Thailand, Brazil, Haiti, the Dominican Republic and Tonga have population-weighted price levels of
0.218 to 0.239; the P2b generator clamps them to 0.25 (`build-money-calibration.mjs:442`), the
data validator's minimum and the simulation's world bound `0.25 × basePrice1900RUSD`. They open at
the bound, so their prices can never fall. Opening them at their own level would put them below
the simulation's bound, so the data alone cannot fix them (Q5).

**The family farms of Q61** (`f7-farms.mjs`, `f7-grain.mjs`). In 157 provinces the day-0 land
income per worker is above the laborers' market wage (38 British, 31 French, 10 Dutch, 10 Belgian,
9 German, 9 Ottoman, 6 Canadian, 5 Australian, 5 Portuguese, 5 Brazilian and 29 others). The
worst are British and Australian: one subsistence farm a province, with a capacity of 60 to 1,570
throughput units a day against a staff sized for 1 to 14 (Wexford: technique 149, 766 peasants),
40,000 to 85,000 RUSD a year per worker, where the same country's other farms make 8,000 to
15,000. The cause: P5b scales the farm's grain to the market's demand (D-148), and P7 staffs it
with the province's peasant block. P7's labour-share rule (S12, `restoreLabourShare`) ties staff
to value added only for capitalist and aristocrat buildings, so a peasant farm keeps the output
P5b gave it with whatever peasants the province has.

**The opening deficit (Q50)** (`f7-fiscal.mjs`, January, annualised): revenue 14.70 bn RUSD a year
against appropriations of 21.91 bn (1.49 times); 64 of 67 countries appropriate more than they
raise, the median 3.25 times (quartiles 1.90 and 4.72). Britain (0.72) and Australia (0.68) raise
more, through wages lifted by the Q61 floor.

**The mills and fibres (Q10, Q11).** Approved, not built: keep the P2b cotton mills of the Russian
and Italian markets at their 1900 share and cut the bast mills instead (Q10 (b)); search the
sources for flax, hemp and ramie coverage, with no estimate where none is found (Q11).

### 14.2 Proposal: five sub-stages, then Q37

Each sub-stage changes the data generator (no simulation code, except F7e), regenerates the
data, adds its data test to `data/world-1900.test.ts`, and runs 24 months against F5 with the
per-good table of §14.1 again. Order, by what each unblocks:

1. **F7a, the textile chain.** Wool (Q64), then Q10 (b) and Q11 as approved.
2. **F7b, opening supply.** Opening stocks (Q65, including Q9) and the pairs with no supply
   (Q66).
3. **F7c, the family farms** (Q67).
4. **F7d, the opening budgets** (Q68), measured again after F7a to F7c, since revenue follows
   wages and output.
5. **F7e, the price bound and the eight markets** (Q69): the only sub-stage with simulation code.

Then Q37 with one instrument run (Q70). Each sub-stage is its own task: plan note, approval, the
change, the run, the record, then stop (handbook §5).

### 14.3 What each sub-stage would change

- **Wool (F7a).** Re-solve the ranch's joint wool per throughput unit so world wool output at
  today's ranch capacity equals the listed 1900 clip, by D-148 item 12's own rule (34.4 kg × 913 ÷
  today's output, about 95 kg; computed in the generator, not typed). The ranch's value added
  rises, so its D-135 A3 technique or level re-solves; the run measures it.
- **Opening stocks (F7b).** Every producer opens with one day of its output in its own lots (the
  P2b goods' rule extended to all goods), and every market opens with each imported good's 1900
  imports over the route's transit time (Q9, approved for the US; here every market).
- **No supply (F7b).** For the 302 pairs: add the 1900 trade routes where the trade data records
  the flow; report the rest with their cause (a good placed by share proxy, upkeep demand from F1,
  a missing basic producer) and bring them back as a question. No producer is placed without a
  sourced output or workers.
- **Family farms (F7c).** Apply the S12 labour-share rule to peasant-owned farms: a farm whose
  value added would pay its workers more than the labour share raises its level by `k` with its
  job mix's hired workers (laborers), its technique lowered by the same factor, output unchanged,
  within 95 % of the province's ungated workforce (`LABOUR_SHARE_WORKFORCE_LIMIT`). The hired
  workers then share the farm's value added, so F5's floor there falls toward the market wage.
- **Opening budgets (F7d).** Size each country's appropriations to the revenue its 1900 world
  raises on the opening rules (income tax on wages, business tax, customs), keeping the
  institutions' shares. Posts fall by about a third on day 0; the bureaucrats and teachers left
  without posts are a consequence to measure (P7 sized those professions from the census).
- **The bound (F7e).** One instrument (E16) with a bound relative to each market's opening price,
  `[0.25, 4] × opening price`, against F7d; then the decision. The eight markets then open at
  their own price levels (the generator's clamp removed, the validator's minimum lowered).

### 14.4 State, save, data and protocol

No save field or protocol change is expected. Q14 allowed one bump each of schema, simulation and
data for S1, and F1 used it (simulation 0.33.0, schema 37, data v17). F7 changes the data, so the
data version must move again: v18 at F7a's commit, with every F7 sub-stage landing in v18 (Q71).
F7e changes simulation code, so it would also move the simulation version (0.34.0). The hash pins move with every sub-stage and are re-recorded once at the close
(Q6). The before/after reports the generator writes (`docs/P5B_BEFORE_AFTER.md`,
`docs/P6_BEFORE_AFTER.md`, `docs/P7_BEFORE_AFTER.md`) regenerate with each change.

### 14.5 Cost

Data only: no day cost, except opening stocks (more lots on day 0, sold within days; measured in
F7b). F7e changes one comparison in `updateMarketPrices`.

### 14.6 Questions

**Q63. The split and the order.** Five sub-stages, F7a to F7e in the order of §14.2, each its own
task; then Q37. **Recommended: yes.** The textile chain first, because wool breaks it on day 1 in
every run; the budgets after the farms and supply, because revenue follows wages and output.

**Q64. Wool.** (a) Re-solve the ranch's wool per unit so world output meets the listed 1900 clip
at today's ranch capacity (D-148 item 12's rule, about 95 kg a unit); (b) lower the mill's wool
share to today's ranch wool (70 → about 28 kg, cotton up), which leaves cotton short (the mills
would want about 3,450 M kg against 2,844 M kg from the cotton farms); (c) a wool-led sheep run
placed at the clip in the eight sourced producers (a new definition, with workers to find).
**Recommended: (a).** It is the rule you approved in D-148, applied to the ranches the world now
has.

**Q65. Opening stocks.** One day of output for every producer, and 1900 imports over transit time
for every market (Q9 widened from the US to all markets). **Recommended: yes.** Day 0 is then not
a day with nothing on the shelves for goods made daily (food products, dairy) or imported.

**Q66. Goods with no supply.** Add the routes the 1900 trade data records; report the rest by
cause and ask before placing anything. **Recommended: yes.** Your rule of 2026-11-10 (buildings
follow sourced output or workers) holds.

**Q67. The family farms.** (a) The S12 labour-share rule for peasant-owned farms (more hired
workers, output and owners unchanged); (b) cap the farm's technique at its country's other farms
and move the excess output to the province's commercial farm (output moves owner).
**Recommended: (a).** It changes only staffing, by a rule you already approved for the other
owners.

**Q68. The opening budgets.** (a) Appropriations sized to the revenue the 1900 world raises on
the opening rules; (b) raise the opening income-tax rate until revenue meets the appropriations
(a tax on wages far above 1900's); (c) leave it to F3's rule. **Recommended: (a)**, measured in
F7d after F7a to F7c.

**Q69. The bound and the eight markets.** (a) An instrument with a bound relative to each
market's opening price, then the decision, and the eight markets opened at their own levels;
(b) lower the world bound and the validator's minimum to 0.2 × base, so the eight open just above
it (a smaller change; the bound stays a world safety bound that binds in 1,727 market-good pairs
by month 24); (c) leave both. **Recommended: (a)**, because the floor binds everywhere by month
24, not only in the eight markets; E5 (no floor) failed before F2, so the instrument comes first.

**Q70. Q37 last.** After F7e, one instrument run with the full-cost daily rule (short time), then
the choice. **Recommended: yes.**

**Q71. Versions.** F1 used Q14's one bump for S1. F7 needs a second data bump: v18 at F7a's
commit, covering every F7 sub-stage; simulation 0.34.0 only with F7e; no save or protocol change;
the pins once at the close. **Recommended: yes.** The alternative, changing the data under v17,
would leave two different worlds with one data version.

---

## 15. F7a plan note: the textile chain (2026-11-18, before any change)

F7a applies Q64 (a), Q10 (b) and Q11, with data v18 (Q71). It changes only the data generator
and the data it writes. Simulation 0.33.0, schema 37 and protocol 26 stay. Every figure below
was measured on the 1900 world at `4cdef11`, whose simulation equals F5's `339491c`. The
scratch scripts are `packages/bench/out/f7a-ranch.mjs` and `f7a-markets.mjs` (git-ignored).

### 15.1 What the code does today

- **Ranch size.** The ranch is a P2b producer. Placement scales its main good, livestock, to
  each market's livestock demand (`placement.mjs` `SCALED_P2B_GOODS`). Wool is a fixed joint
  output (`FIXED_P2B_OUTPUT`), 34.4 kg per throughput unit, typed into `catalogue.mjs`
  `TEXTILE_CALIBRATION.ranchWoolPerTU` and applied in `build-goods-1900.mjs:444`. Step 4 of
  placement then solves level and technique by D-135 A3:
  `level = round(capacity × value added per unit ÷ target)`, and `technique` keeps the capacity.
  So **capacity does not depend on the wool per unit**. A larger wool output raises the value
  added per unit, so the level rises and the technique falls by the same factor, and output is
  unchanged. Wool can therefore be solved in closed form once the placement iteration has
  settled. No fixed point is needed.
- **Wool on day 0** (300 ranches). The simulation's output is capacity × wool per unit × the
  technology factor (`production.ts:1282`). The plan's 329 M kg (§14.1) left out the
  technology factor. Measured:

  | Basis | M kg a year |
  |---|---:|
  | Placed capacity, fully staffed (the generator's basis; its P5b report says 352.0) | 351.0 |
  | Day-0 capacity in the simulation (`computeBuildingCapacity`, staffing^0.6); equals day-0 output | 337.4 |
  | The listed clip (Cherington's eight producers, 2,013 M lb) | 913.1 |
  | The mills' wool at capacity | 836 |

  192 of the 300 ranches are understaffed on day 0 (the lowest at 2.6 %).
- **Where the wool is.** The ranches stand where meat is eaten, not where the 1900 clip was
  shorn (Australia, Argentina, New Zealand). With every ranch's wool scaled to the clip, a
  market's own ranches can cover 84 % of its mills' wool. The rest has to be shipped. The
  largest gaps are in the two largest mill markets (market 0: 249 M kg a year of demand
  against 166 M kg of its own wool; market 1: 188 against 176). The remaining 16 % is a trade
  and opening-stock question, which is F7b's (Q65: imports in transit at the opening).
- **The Russian and Italian cut** (`placement.mjs` step 3, `textileMillsReplaced`). The bast
  mills are placed first, at the sourced spinning, up to the market's textile demand. The P2b
  cotton mills make whatever is left, so in Russia (61 provinces) and Italy (13) they make
  nothing and are not placed.
- **Fibres.** `bastFibre1900.production` sets the fibre farms' output shares and the bast
  fibre's reference price, which is weighted by each fibre's sourced output
  (`build-goods-1900.mjs:288`). `spinning` places the bast mills. Hemp spinning is
  provisional: the crop where it grew.

### 15.2 The changes

1. **Wool (Q64 a).** `TEXTILE_CALIBRATION.ranchWoolPerTU` (34.4) becomes a rule that names its
   source: `ranchWool: { clip: "woolWorld1900" }`. Inside placement, after the iteration has
   converged and before step 4:
   `w = (Σ woolWorld1900.rows × kg-per-lb ÷ 365) ÷ Σ_ranches (capacityTU × technology factor)`,
   on the basis Q72 fixes. The value is written to the ranch definition (6 significant figures)
   and reported in `calibration_1900.json`, with the clip, the capacity and the output. Step 4
   then re-solves level and technique. The P5b report gains a section "ranch re-solve": levels,
   technique, jobs and value added, before and after. Expected value: about 89.5 kg on basis
   (a), 93.1 kg on basis (b).
2. **The cotton mills of Russia and Italy (Q10 b).** In a market where the sourced bast cloth
   would leave the P2b cotton mills less than their 1900 share `s` of the market's textiles,
   the cotton mills make `s × demand` and the bast mills make the rest. The cut of bast cloth
   is reported by territory. Every other market is unchanged (cotton mills make demand less
   bast cloth). Q74 asks how `s` is defined; today only Russia and Italy qualify. The 61 + 13
   mills are placed again and staffed by the P7 steps. Cotton demand rises, and the cotton
   farms follow it at the USDA shares. The band "cotton within 0.85 to 1.15 of the 1905 crop"
   is expected to hold (0.893 today).
3. **Fibre coverage (Q11).** Search first the sources already cached, then archive.org
   (licences as in D-166):
   - Statistisches Jahrbuch für das Deutsche Reich 1909 and 1910 (flax and hemp areas and
     harvests);
   - the Japan Year Book 1905 and 1907 and the Financial and Economic Annual 1906 (flax, hemp);
   - the China Year Book 1919, 1922 and 1925 (hemp, ramie);
   - the Italian yearbook `ita-1901` (flax);
   - Sveriges officiella statistik (flax);
   - Historical Statistics of the US 1975 and the USDA Yearbooks 1900 to 1906 (hemp);
   - Webb 1911 and Mulhall 1899, already read for D-166 (Webb has no ramie entry).

   A row is added only where a figure for about 1900 is printed (the same rule as D-166:
   nearest years where the source gives a run). No estimate and no later-year figure. Each
   gap is recorded as found, with its locator, or not found, with what was read. A site that
   blocks scripted downloads is not worked around; I will ask you to fetch the file. A new
   production row moves the fibre farms' shares and the bast fibre's reference-price weights;
   what it means for spinning is Q75.
4. **Data v18** (Q71): `m3-economy-v17` → `v18` in the 15 files that carry it (the data package,
   scenarios, fixtures, `technology.json`, `politics.json`, the sim's default,
   `scripts/m11/build-world-data.mjs`, the generated worker files). The P2b and P5 build
   reports' input checksums refresh, as in D-166. Then `node scripts/p7/build-labour-1900.mjs`;
   `--check` must pass. The worker scenario and bundle are regenerated.

### 15.3 Tests first (`packages/tests/src/data/world-1900.test.ts`; each fails on today's data)

1. **Wool at the clip.** World wool output at day-0 capacity (the Q72 basis, with the
   technology factor) is within 0.5 % of 2,013 M lb × 0.45359237 kg a year, and the ranch's
   wool per unit equals the value the calibration reports. Today: 351.0 (or 337.4) against
   913.1 M kg.
2. **The mills' wool is covered on day 1.** Tick the world twice. On day 1, world wool sellable
   supply (opening stock + output) is at least the mills' funded wool demand. Today: 10.9 M
   RUSD of output against about 29 M of funded demand. The market-level shortage on day 1 is
   measured and reported, not asserted (Q73).
3. **Russia and Italy keep their cotton mills.** In the Russian and Italian markets, the P2b
   cotton mills' cloth capacity is `s × textile demand` within 1 % (`s` from the calibration
   report). The bast mills make at most the rest, and the cut is reported. Today neither
   market has a cotton mill.
4. **Fibre rows** (only if Q11 finds any): each new production row carries a source, a locator
   and status `sourced`, and the bast price weights follow.

Older test that F7a changes by design (asked here, as instructed): `world-1900.test.ts:429`
pins the ranch's wool at `34.4` (Q76). No other test outside the Q6 pins encodes the wool or the
cut. `naming-audits` mentions 34.4 only in a comment above its hash pin.

### 15.4 Runs and records (as the task sets them)

- **Checks before the commit.** Typecheck, lint, `check:sim-deps`, the touched suites (data,
  `p7-*-1900`, `upkeep-split-1900`, `p6-world`, `catalogue-coverage`), the generator
  `--check`, `pnpm -F @century/app build:worker`, then `pnpm run check:worker`.
- **Run.** One 24-month run, `out/f7a`, from a scratch worktree outside the repository.
- **Comparisons.** `compare-f.mjs f3b f5 f7a`, `compare-f2.mjs f5 f7a`, and the goods, days,
  chain and wool scripts again.
- **Timing.** `perfPhases 2 12` and `0 32`, three runs each, alternated with `2b22a6f`.
- **Records.** The diagnosis §3 row and §9 F7a section; a plan progress note; a full
  `pnpm test` in the background.
- **Hash pins** (Q6) are expected to fail.
- **Stop conditions:** mass unemployment, a failed day, a disagreement with the code, or work
  that would touch F7b to F7e.

### 15.5 What I expect the run to show (risks)

- **Wool by market.** If 16 % of the mills' wool must be shipped, mills in the importing markets
  may still idle in the first weeks. F7a then fixes the world total but not the first days'
  textile output in the UK and on the continent. That is F7b's opening stock in transit, and I
  will report it rather than work around it.
- **Thin margin.** At the clip on basis (a), day-0 staffed output is about 0.96 × 913 =
  876 M kg, against the mills' 836 M kg plus the Russian and Italian cotton mills' wool (about
  15 to 25 M kg). The re-solve adds ranch jobs (levels up by about the rise in value added per
  unit, roughly 15 to 20 %), so day-0 staffing may fall further. Test 2 may fail on basis (a).
  If it does, I stop and report rather than move the target.
- **Incomes.** The ranch owners' profits rise, and P7's measured opening incomes and the F5
  floor move with them.

### 15.6 Questions

**Q72. The basis of "output at day-0 capacity."**
- (a) **The placed capacity, fully staffed.** This is the generator's own capacity and the basis
  D-148 used ("912 M kg against the clip of 913"). `w` ≈ 89.5 kg, and day-0 staffed output is
  then about 0.96 of the clip.
- (b) **The simulation's day-0 capacity, with day-0 staffing.** The generator would also have
  to compute each ranch's day-1 staffing. That staffing depends on the re-solved levels, so
  this is a small fixed point inside the P7 steps. `w` ≈ 93 kg or more.

**Recommended: (a).** It is D-148's rule applied to the ranches the world now has, and
understaffing is a labour fact the run should show rather than hide. The day-0 staffed output
is reported beside it.

**Q73. What "covered on day 1" asserts.**
- (a) **The world total:** wool supply on day 1 is at least the mills' funded demand, and the
  market-level shortage is reported.
- (b) **Every market.** This cannot pass in F7a: wool from other markets has not arrived by
  day 1, and opening stocks in transit belong to F7b (Q65).

**Recommended: (a).** F7b then adds the market-level assertion.

**Q74. The cotton mills' "1900 share" `s` (Q10 b).**
- (a) **A sourced fibre share.** `s` = cotton spun ÷ (cotton spun + bast fibre spun) in the
  market's territories around 1900. Cotton spun is taken as net raw-cotton imports plus the home
  crop less exports: for Italy, net imports; for Russia, imports plus the Central Asian crop
  already in `outputs1900.cotton`. Sources to read: the Board of Trade foreign abstract no. 29
  (cached) and the Italian yearbook (`ita-1901`, cached). Already read and not usable: Mulhall's
  per-country cotton tables end at 1881–87, and Webb's are for 1907–08, a later year. If no 1900
  figure is found, I stop and ask. Rough expectation: Russia `s` ≈ 0.4, Italy `s` ≈ 0.5.
- (b) **Cotton first.** The cotton mills keep all the demand they had before D-166, and the bast
  mills get only what is left: nothing in either market. This removes the sourced linen and hemp
  spinning there.
- (c) **No new source.** Split the market's demand by the world ratio of cotton to bast cloth.

**Recommended: (a).** It is the only reading that keeps both industries at sourced sizes.

**Q75. Spinning for a fibre Q11 newly finds.** A new *production* row (German, Italian, Swedish
or Japanese flax) moves only the farms' shares and the price weights. A new hemp or ramie row
(United States, Japan, China) also raises the question of spinning. D-166's provisional hemp
rule ("spun where it grew") would place bast mills in those markets, which would cut their
cotton mills (or, under Q74, their bast mills).
- (a) Production rows only; spinning only where a source prints it.
- (b) D-166's provisional rule for every new hemp or ramie row.

**Recommended: (a).** US hemp in 1900 went mostly to cordage and twine, and (b) would turn it
into cloth.

**Q76. The older wool line.** `world-1900.test.ts:429` expects the ranch's wool
`toBeCloseTo(34.4, 6)`, and F7a replaces that value with the rule. **Recommended:** replace that
one assertion with "the ranch's wool per unit equals the calibration's solved value" (test 1
checks the clip). The cotton band and every other line of that test stay unchanged.

---

## 16. F7b plan note: opening supply (2026-11-19, before any change)

The task is Q65 (opening stocks, including Q9) and Q66 (the pairs with no supply), and the
market-level wool assertion left to F7b by Q73 (a). Every measurement is on the 1900 world at
`5bcb6ab` (F7a, data v18), seed 20261023, from scratch scripts in `packages/bench/out/`
(git-ignored): `f7b-measure.mjs`, `f7b-inputs.mjs`, `f7b-empty.mjs`, `f7b-food.mjs`,
`f7b-size.mjs`. Two premises of the approved answers do not hold in the code or the data
(§16.2); the questions of §16.6 ask how to proceed.

### 16.1 What the code does today

- **Opening stock (D-136, D-148; `scripts/p5b/placement.mjs`, step 7).** For a storable good the
  market makes, its producers open with one day (`opening-stock-days` = 1) of the market's
  *producer* demand for it, split by output; households' demand is not counted. For a storable
  good the market makes none of, the market's largest warehouse (the "merchant") opens with one
  day of producer plus household demand. Non-storable goods (services, electricity) have none.
  Today: 5,337 lots, 359.5 M RUSD at opening prices.
- **Who buys the opening stock (`market.ts`, Pass A).** The opening stock is allocated by tier:
  households' subsistence (1), producers' first inputs (2), households' basic (3), producers'
  other inputs (5), comfort (6). Producers buy inputs only from the opening stock (D-136);
  households also buy the same day's output (Pass B). So households at tier 1 take the opening
  grain before food processors and dairy farms at tier 5, and this happens every day, not only
  on day 0: the next day's opening stock is the previous day's closing stock.
- **Trade (`trade.ts`).** A producer ships only its own surplus after clearing, when the
  destination price covers origin value, freight, duty and the margin. Routes are market pairs
  with a distance and a capacity; they carry no goods. Transit is `ceil(distance)` days: 163 of
  the 168 routes take 1 day, 2 take 2, and one each take 3, 4 and 5.

### 16.2 Two premises that do not hold

- **"1900 imports" (Q9, Q65).** No per-good import figure exists in the repository: the routes
  file (`p5b/trade_routes_1900.json`) holds capacities in RUSD only, and the one trade table
  (USGS DS-140) is US minerals. Q9 said the stock would be taken "from the same trade data"; it
  cannot be. The only import figure the generator has is its own: a market's demand less its
  own output at the generator's balance (the trade the placement assumes).
- **"Add the routes the 1900 trade data records" (Q66).** No market lacks a route, and no pair is
  empty for want of one (`f7b-empty.mjs`, "market has no route": 0 of 302). The causes are
  others (§16.3).

### 16.3 Measurements

**The opening day** (`f7b-measure.mjs`, world, M RUSD a day at opening prices):

| Good | Opening stock, day 0 / 1 / 2 | Output, day 0 / 1 / 2 | Funded day 0: producers / households |
|---|---|---|---|
| grain | 111.7 / 184.2 / 199.3 | 188.1 / 186.3 / 180.2 | 109.2 / 86.1 |
| food products | 0.0 / 0.1 / 21.0 | 55.9 / 101.6 / 95.9 | 0 / 118.6 |
| dairy | 0.0 / 0.0 / 4.4 | **0.0** / 37.6 / 29.5 | 0 / 40.6 |
| clothing | 0.0 / 32.4 / 65.8 | 177.5 / 151.5 / 94.1 | 0 / 175.8 |
| livestock | 0.0 / 6.1 / 20.8 | 95.6 / 95.0 / 93.3 | 0 / 95.9 |
| produce | 0.0 / 7.1 / 20.0 | 56.9 / 51.9 / 52.1 | 0 / 55.5 |
| sugar | 1.4 / 9.0 / 15.2 | 15.6 / 13.2 / 13.0 | 0 / 18.7 |
| textiles | 87.6 / 87.1 / 61.9 | 101.6 / 48.4 / 51.3 | 86.8 / 17.6 |
| wool | 30.8 / 29.8 / 41.9 | 28.2 / 28.2 / 28.4 | 30.0 / 0 |

Dairy farms make nothing on day 0: they want 12.7 M RUSD of grain and get none (`f7b-inputs.mjs`;
households took the opening grain at tier 1). Food processors get 47.8 of the 96.5 M they want.

**The pairs with no supply all week (Q66)** (`f7b-empty.mjs`, days 0 to 6, 302 pairs in 63
markets; k RUSD a day of funded demand):

| Good | Pairs | Demand | Who demands | The market makes it | A neighbour makes it | Markets that make it |
|---|---:|---:|---|---:|---:|---:|
| machinery | 54 | 8,872 | upkeep (F1) 100 % | 1 | 38 | 10 of 63 |
| food products | 20 | 4,016 | households 100 % | **20** | 20 | 63 |
| finance services | 39 | 1,068 | upkeep 98 % | 39 | 39 | 63 |
| ships | 61 | 1,008 | upkeep 100 % | 7 | 52 | 9 |
| fertiliser | 54 | 391 | farm inputs | 0 | 29 | 4 |
| electrical equipment | 62 | 189 | upkeep 100 % | 0 | 31 | 1 |
| transport, construction materials, commerce | 12 | 101 | upkeep 76 to 81 % | | | |

- *Food products, 20 markets* (China, Russia, the Netherlands, Romania, Korea, Afghanistan,
  Nepal, Thailand, Ethiopia, Brazil, Haiti, the Dominican Republic and eight others;
  `f7b-food.mjs`): the market has food processors, and their grain is never served. In each, the
  households' grain demand exceeds the opening grain stock, so the processors at tier 5 get none,
  on every day of the week. This is the tier order of Pass A, not missing data. One day of
  output as opening stock helps on day 0 only.
- *Upkeep goods* (machinery, ships, electrical equipment; 177 pairs, 10.1 M RUSD a day): F1's
  upkeep demand in markets that make none of the good. The makers are few and short themselves
  (machinery 62 % short in the world), so they have no surplus to ship; a neighbour makes the
  good in 121 of the 177 pairs.
- *Fertiliser:* a farm input made in 4 markets.
- *Finance services:* non-storable; the market's own banks serve its households, and their
  upkeep demand is left (98 % of the demand).

**The US first week (Q9)** (`f7b-empty.mjs`): goods with no supply on some of days 0 to 6:
electrical equipment 7 days; rubber, bauxite, nitrates, tin, silk and bast fibre 6; aluminium,
fertiliser and household goods 5; dairy, ships and jewellery 1. Wool is no longer on the list
(F7a).

**The size of the change** (`f7b-size.mjs`): one day of every producer's day-0 output of storable
goods is 1,106.4 M RUSD (14,448 producer-good pairs), against today's 359.5 M (5,337 lots) and a
world day-0 funded demand of 1,422.4 M. After today's opening stock and day-0 output, 475
market-good pairs are still short on day 0, by 123.5 M RUSD (food products 49.2, dairy 37.7,
sugar 9.3, coffee, tea and cocoa 6.7, household goods 6.1).

### 16.4 The changes proposed (generator only; `scripts/p5b/placement.mjs`, step 7)

1. **Producers' opening stock (Q65; the basis is Q77).** Each producer of a storable good opens
   with one day of that good in its own lots. Approved as "one day of its output", this
   is 1,106 M RUSD, on top of day-0 output. Opening stock plus day-0 output against day-0 funded
   demand would be about 1.9 for grain, 2.0 for clothing and 4.6 for dwellings, and 0.94 for
   food products.
   The alternative is one day of the market's demand (households plus producers) split among
   its producers by output. That fills the day-0 gaps of §16.3 without a glut, and it is D-136's
   own rule with households counted.
2. **Market imports (Q65, Q9; the basis is Q78).** A market whose demand for a storable good
   exceeds its own output at the generator's balance opens with the difference × the transit
   days of the shortest route to a market with a surplus of it. The stock is held by the market's
   largest warehouse, as in D-148's merchant stock, which this replaces and widens (today it covers
   only goods the market makes none of). Mostly 1 day.
3. **The pairs with no supply (Q66; Q79).** No route is added, since none is missing. The causes
   above are reported; nothing is placed. Items 1 and 2 give the upkeep goods, fertiliser and the
   US goods an opening stock, which lasts until it is used.
4. **Data.** No version, save or protocol change: data v18 (Q71), and `stockLots` exists. The
   number of lots grows from 5,337 to about 14,500 (under item 1 as approved) or to between
   5,337 and 14,500 (under the alternative), plus the imports' lots; measured.

### 16.5 Tests first (`packages/tests/src/data/world-1900.test.ts`; each fails on today's data)

- Every producer of a storable good holds its opening stock under the chosen basis of Q77
  (sum of its lots by good, within 1e-6 relative to the generator's figure).
- Every market's opening stock of each storable good it imports is at least the generator's
  import × transit days (Q78).
- Q73's market-level wool: in every market with textile mills, the opening stock of wool covers
  the mills' funded wool demand on day 0. Day 1 is measured and reported (Q80).
- Dairy farms and food processors produce on day 0 (world output > 0 in every market with
  either). This is a test of the stock, and it can fail through the tier order (§16.3); if it
  does, I report it.

Runs and records as in F7a: the generator `--check`, typecheck, lint and check:sim-deps; the
touched suites; the worker bundle; one 24-month run, plus the second seed if you want it; the
comparison and per-good scripts; timing alternated with `5bcb6ab`; the diagnosis §3 row and §9
section; the full suite.

### 16.6 Questions

**Q77. The basis of the producers' opening stock.**
- (a) **One day of each producer's output**, as approved: 1,106 M RUSD. Day-0 supply of grain
  and clothing is about twice their funded demand, and of dwellings 4.6 times, so their prices
  fall from day 1.
- (b) **One day of the market's demand** (households plus producers), split among the market's
  producers by output. This is D-136 with households counted: about the size of day-0 demand,
  where it is.

**Recommended: (b).** It fills the shelves Q65 was about (food products, dairy, livestock,
produce) without moving opening prices, which F7e is to set.

**Q78. "1900 imports."**
- (a) **The generator's modelled import**, the market's demand less its own output, × the
  transit days, documented as the trade the placement assumes, not a sourced flow.
- (b) **A sourced import table.** None is in the repository; I would search for 1900 imports by
  good and country, with a fallback to (a) where none is found.
- (c) **Leave the merchant stock as it is.**

**Recommended: (a).** No sourced table of imports by good exists for the 63 markets, and the
modelled import is the quantity the generator already balances to.

**Q79. The food processors' grain (20 markets).** The processors are present and starved by
the tier order every day, not by the opening data. (a) Report it in F7b and carry it to a later
stage as a simulation question; (b) a data change in F7b, so that a market's opening grain
covers its households and its processors. That holds for day 0 only.
**Recommended: (a).** A stock cannot fix a daily allocation; a rule change is simulation work
outside F7b.

**Q80. The market-level wool on day 1.** (a) Assert day 0 by market and report day 1, since day 1
depends on the first day's trade, not on the opening data; (b) assert day 1 by market as well,
and stop if it fails. **Recommended: (a).**

---

## 17. Items carried to later work (kept current; moved to `DECISIONS.md` at the close)

Each item was found in an F7 sub-stage and is outside that sub-stage's scope. "Kind" says where a
fix would live; none is scheduled yet.

| # | Item | Found | Evidence | Kind |
|---|---|---|---|---|
| C1 | **Pass A serves households before producers' inputs every day.** Households' subsistence (tier 1) takes the opening grain before food processors and dairy farms (tier 5); with F7b's opening stock grain is short 0 % and 1 % on days 0 and 1, and about 10 % again from day 3. | F7b (Q79 (a)) | diagnosis §9 F7b, opening-week table; measured again in §34: 0.1 points of nameplate on day 730 | simulation: the market's purchase order |
| C2 | **Trade ships only a maker's own surplus after clearing.** Imports stop after day 0: rubber, tin and silk are 78 to 98 % short from day 1; on day 1 the wool of 26 of the 62 markets with mills is short (the United States 66 %, Britain 93 %). | F7b (Q80 (a)) | diagnosis §9 F7b; `out/f7b-wool1.mjs`; measured again in §34: on day 0 the largest cause of the inputs short (71 % of the shortfall), on day 730 3 % | simulation: `trade.ts` |
| C3 | **The simulation's demand for upkeep goods and fertiliser is larger than the generator's.** The import stock, sized on the generator's demand, covers part: on day 0 machinery is 27 % short, fertiliser 42 % (the farms buy fertiliser where the generator does not count it, C-9; F1's upkeep is not in the generator's balance). | F7b | diagnosis §9 F7b; measured again in §34: upkeep acts through condition, and the probe's condition layer is 0.0 points on day 730 | generator: count the simulation's demand |
| C4 | **Dwellings' opening supply exceeds demand.** Opening stock plus output is about 4.6 times funded demand; the stock grows from 174.4 to 268.3 M RUSD over days 0 to 2 (funded 53.7). | F7b | diagnosis §9 F7b (departures) | data or prices (F7e) |
| C5 | **Unemployment rises in year 2.** At 24 months, seed 20261023: F5 11.3 %, F7a 15.5 %, F7b 15.9 %; seed 20261024: F5 12.1 %, F7a 14.0 %, F7b 12.3 %, F7c 12.5 %; seed 20261023 F7c 13.0 %. F7b moved it within the seeds' spread; F7c lowered it on seed 1 only. E17 and E18 (households spend more) leave it unchanged; real output falls from about 310 to 120 RUSD a head in year 2 (plan §20). E19 (no utilisation cap on the staffing ceilings) brings it to 7.5 % (plan §22). | F7a | diagnosis §3, §9 F7a and F7b | open: diagnose after F7e |
| C6 | **The 1900-world tests run near their heap.** `world-1900.test.ts` (38 tests) runs in 900 MB and ran out once in the full suite when a test kept a world alive; a new test that builds a world must keep only what it asserts. | F7b | diagnosis §9 F7b, full suite | tests |
| C7 | **The Q6 hash pins** (`perf-hash-equality`, `naming-audits`, `replay`, `tick-validation`, `economy-roundtrip`, the population `calibration` WPP test) fail until one re-recording commit at the close. | S1 (Q6) | full-suite runs of F7a and F7b | close |
| C8 | **Most territories have no laborers for the family farms to hire.** S12's limit leaves room in nine territories; the Netherlands, Canada, the Ottoman Empire, Brazil and most of Australia keep floors above the laborers' wage (after F7c, 126 provinces above the wage, 16 above twice). | F7c (Q82 (a)) | plan §18.2 and §18.3; diagnosis §9 F7c | generator: the farms' output (Q67 (b)) or the territories' labour |
| C9 | **Where F7c applies the floor settles near twice the wage.** The farm pays the labour share in wages and the floor divides all its value added by its workers, so floor ≈ wage ÷ labour share. | F7c (Q83 (a)) | plan §18.3; diagnosis §9 F7c | simulation: F5's floor rule |
| C10 | **The opening appropriations exceed revenue (F7d held).** January revenue 13.1 bn RUSD a year against 22.2 bn appropriated (65 of 67 countries); F3's rule funds revenue plus drawdown wherever the means share is below one, so the gap costs the posts of month 1 only. | F7d (Q84 (b)) | plan §19 | generator: Q68 (a), after Q85 |
| C11 | **Strikes halve the output of the hungriest provinces.** `productionStrikeFactor` (D-076) sets output to 0.5 in provinces with unrest ≥ 0.6 in countries at the strike stage or later: 53.0 % of world nameplate struck on day 365, 68.3 % on day 730 (F7f, seed 20261023); six revolutions in the last 90 days. Driven by unmet subsistence through militancy. | Q89 (a) | plan §24; diagnosis §9 Q89 | symptom (E21, plan §25): holding it at 1 raises output, not jobs; Q97 |
| C12 | **Britain's middle and upper strata start below a quarter of their subsistence basket.** On day 0, 55.9 M people spend under ¼ of the basket's cost, nearly all in Britain's territories (shopkeepers 14.0 M, bureaucrats 4.5 M, clerks 4.2 M). To verify: which market and which goods. | Q89 (a) | diagnosis §9 Q89 | open: verify |
| C13 | **Hunger barely moves mortality.** Food intake falls from 2,533 to 1,512 kcal a head a day over two years while population falls 1.0 %. | Q89 (a) | diagnosis §9 Q89 | open: demography (to verify against the famine model) |
| C14 | **Prices sit at the bound for the whole run.** F7f: 1,774 market-good pairs at the lower bound and 636 at the upper at month 24; the longest run at a bound 730 days (acceptance: under a year). E16 (a bound relative to the opening price) doubled unemployment; prices reach any floor because demand falls. | F7e (Q101 (a)) | plan §26, §27; diagnosis §9 F7e | open: measure again after F4 and F6 |
| C15 | **A mint can overdraw its reserve by one ulp.** E22 seed 20261024 failed on day 80: the monetary phase's batch would leave Mexico's silver reserve (account 450352) at 189,103.23372242055 − 189,103.23372242058. Reading of `mint.ts` (to reproduce): the purchase loop's running cash and the ledger's sum of postings round differently. | Q37 (E22) | plan §28; diagnosis §9 Q37 | closed: F7g (`b80cfc0`), reproduced by its regression test |
| C16 | **Public construction cannot finish a level within the game.** The crew cap `constructionWorkers` is 4 for 68 of the 78 buildable definitions (3 to 40 for the rest); a level costs 3.4 to 14.3 M RUSD of labour, so a crew of four at the laborers' reference wage needs 45,625 to 164,024 days (sector medians), 125 to 450 years. Nobody has met it because nobody builds (the AI cannot; the player has not). | F4 step 1 | plan §30.2 | simulation and data: S9 (Q106) |
| C17 | **The middle stratum is hungrier than the lower.** Day 730 of F4 final with Q115 (seed 20261023): 63.7 % of the middle stratum below a food sufficiency of 0.9 against 32.8 % of the lower; farmers 77.9 % at a mean of 0.29 with 122 RUSD a head; 30 % of the middle stratum's hungry have an income that buys their committed basket. A question of supply or of the demand plan, not of income; related to C12. | F6 step 1 | plan §31.2 | open: verify |
| C18 | **The AI's hardship test fires almost everywhere.** It counts a block whose subsistence need has gone unmet 7 days or more for any item, so on day 730 it holds for 95 % of all persons (capitalists 89 %), and relieve-hardship is the goal of every solvent country. | F6 step 1 | plan §31.2 | AI: S8 replaces the planner |
| C19 | **Buildings with no cash keep their staff and pay them nothing.** On day 730 of F4 final with Q115 (seed 20261023), 6,269 of 19,339 producing buildings start the day with no operating cash, so they buy no inputs and produce nothing. They keep 69.6 M workers, because the staffing ceiling reads prices, not cash. Producers leave 278.0 M of the day's 362.2 M RUSD of wages unpaid (77 %); 94.7 M workers are paid nothing and are counted as employed. Nothing pays a building's loss back. | input chains (Q133) | plan §34; diagnosis §9 Q96 | open: Q134 |
| C20 | **Under F8's rule (B), workers paid nothing remain.** Instrument (B), day 730 (seed 20261023): 49.3 M workers in producing buildings paid nothing on the day (F4 final 94.7 M). F8 as built (Q139): 55.7 M; 9,830 buildings qualify at month 24 and 1,868 are refinanced, the rest of their owners being at their reserve. They count as employed. | F8 (B) | plan §35.3, §35.12 | carried to S10's contraction (Q140 (a)); (A′) on F8 releases them at 21.3 % unemployment and doubled hunger (§35.13); reported in the ten-year run |
| C21 | **Under F8's rule (B), the owners eat less.** Instrument (B), day 730: 73.4 % of the upper stratum (16 M) below a food sufficiency of 0.9, against 36.8 % in F4 final; cause found (Q138): the reserve was a month of the committed basket, about three days of an owner's plan. With Q139's reserve: 60.3 %, owners' cash a median 22.7 days of their plan, yet 54.4 % of owners hungry; a second cause, probably the markets (C17), is not measured. | F8 (B) | plan §35.11, §35.12 | open: with C17 |
| C22 | **Debt payments are bounded on one side only.** Day 6,359 (30 May 1917) of the 25-year run (seed 20261023) failed: an interest payment of 2.5175649822408093 RUSD exceeded the holder's interest receivable, 2.5175649822408084, by an ulp. The principal and refinancing repayments have the same exposure. | S1 25-year run | plan §37 | Q142 |
| C23 | **55.9 M persons open without savings.** `scripts/p7/labour-build.mjs` creates a profession's block in a territory with no block of the profession it is drawn from and gives it a default of literacy 0.5, wealth level 20 and savings 0: shopkeepers 25.0 M, clerks 6.9, bureaucrats 6.2, academics 5.1, capitalists 3.9, teachers 3.8, engineers 2.0, aristocrats 1.8, medics 1.1. Owners are paid at the month's close, so these blocks cannot buy food in January. | §40.9 | plan §40.9 | closed: data v19 (§40.11) |

---

## 18. F7c plan note: the family farms (2026-11-19, before any change)

The task is Q67 (a): the S12 labour-share rule (`restoreLabourShare`) applied to peasant-owned
farms, output and owners unchanged. Every measurement is on the 1900 world at `0aa3c86` (F7b,
data v18), seed 20261023, from scratch files in `packages/bench/out/` (git-ignored):
`f7c-farms2.mjs` (the floors), `f7c-wage.mjs` (the wages), and a prototype of the rule in a
temporary worktree (`f7c-proto.patch`, `f7c-proto-gen.log`, `f7c-proto-p7.diff`,
`f7c-farms2-proto.txt`; the worktree is removed). Two findings change the premise of §14.1
(§18.2); the questions of §18.6 ask how to proceed.

### 18.1 What the code does today

- **S12 (`scripts/p7/labour-build.mjs`, `restoreLabourShare`).** For each building owned by a
  profession with the `owns-capital` or `owns-land` role (capitalists, aristocrats), k = labour
  share × value added ÷ wage bill, at opening prices and the reference throughput; above 1, the
  level is raised by k and the technique lowered by k, so output is unchanged, and all the
  building's jobs grow by k. The extra jobs of a territory and profession are scaled down to
  fit 95 % of its ungated workforce less its jobs already placed (`LABOUR_SHARE_WORKFORCE_LIMIT`).
  The labour share is 0.5 for agriculture (`labour-share-agriculture`, provisional) and 0.58 for
  the rest.
- **Peasant farms are outside it.** Peasants have the `subsistence` role, not an owner role, so
  their 1,026 subsistence farms and 219 peasant commercial farms (P5b counts) keep the output P5b
  gave them, worked by the province's peasants. R8 (`assignJobMixes`, which runs after S12) turns
  a share h_t of their peasant jobs into laborer jobs, the census farm hands.
- **The floor (F5, `measureLandIncome`).** floor = VA ÷ (L + H): the family farms' value added,
  over the province's eligible peasants (assigned or not) plus the hired workers on those farms.
  Every wage profession's wage in the province is at least the floor.

### 18.2 Two findings that change §14.1

- **§14.1 compared the floor with the wrong wage.** Its 157 provinces "above the laborers'
  market wage" used the market's reference wage, the population-weighted mean of the market's
  provinces. Britain's market 1 holds 233 British provinces, and its laborers' reference wage is
  732 RUSD a year, while each British home province pays 5,194 (the P2b, P5 and P5b province
  tables agree; a province keeps its own wage through its differential). Against each
  province's own wage (`f7c-farms2.mjs`): **128 provinces** have a floor above their laborers'
  wage and **53** above twice (Britain 46, the Netherlands 11, the Ottoman Empire 10, the United
  States 7, Belgium and Canada 6, Switzerland, Brazil and Australia 5, and 21 others); the
  ratio's quartiles are 1.16 / 1.54 / 3.79, the largest 8.7 (New South Wales: floor 62,556
  against 7,333).
- **Almost no territory has laborers to hire.** S12's limit is the territory's free laborers.
  The prototype (§18.3) finds 749 peasant-owned farms that pay less than the labour share,
  wanting 8.78 M hired workers (China 3.50 M, British India 1.58 M, Russia 0.92 M, the
  Philippines 0.49 M, Britain 0.43 M, Brazil 0.42 M), and room in only nine territories: Britain
  (room 1.94 M), Belgium, Switzerland, Germany, New Zealand, Iceland, Khiva, Bukhara, and
  Australia (14 % of its want). Everywhere else P7 has already placed 95 % of the laborers.

### 18.3 The prototype (measured, not committed)

The rule as §14.3 describes it, run in the generator after R8: a peasant-owned peasant farm
whose wage bill (its own peasants and R8's farm hands at their province wages) is below the
labour share of its value added hires laborers, at the province's laborers' wage, until the
wage bill is the labour share. Its level rises by the jobs added and its technique falls by the
same factor (output unchanged); its owner and its own peasant jobs are unchanged; the hires of
a territory are scaled to its room as in S12. Levels are whole numbers.

| | Today (`0aa3c86`) | Prototype |
|---|---:|---:|
| Farms that want hires | | 749 |
| Farms raised | | 58 (most in Britain) |
| Laborer jobs added | | 459,000 |
| Provinces with floor > laborers' wage | 128 | 126 |
| Provinces with floor > 2 × laborers' wage | 53 | **16** |
| Britain: floor ÷ laborers' wage, the five highest | 8.4, 6.2, 6.0, 5.7, 5.7 | 2.8, 2.2, 2.1, 1.9, 1.9 |
| Britain: provinces above the wage | 46 | 46 |
| Australia (New South Wales and others) | 6.2 to 8.7 | 3.9 to 5.5 |
| The Netherlands, Canada, the Ottoman Empire, Brazil | | unchanged (no room) |
| Generator day-1 unemployment, Britain / world | 15.1 % / 2.0 % | 10.9 % / 1.9 % |

The hires are laborers P7 had placed nowhere, so Britain's day-1 unemployment falls; R3's
conserving split moves them inside the territory to the farms' provinces. Other data changes:
the P7 pops and demography files (the split), and the P5b buildings and calibration report.

Where the rule applies in full the floor settles near **twice** the wage, not at it: the farm
pays half its value added in wages, and the floor divides all of it by the workers, so with
hires dominating, floor ≈ wage ÷ labour share (Britain's 46 provinces stay above the wage, the
highest at 2.8 times; above 2 where a
level-1 farm rounds down, or where the simulation's capacity differs from the generator's
reference throughput, the item 5g note in `build-labour-1900.mjs`).

### 18.4 The change proposed (generator only; `scripts/p7`)

1. A step after R8, `restoreFamilyFarmLabourShare` in `labour-build.mjs`, as in §18.3 (the basis
   of the hires is Q81; the limit is Q82). Peasant workshops are left out, as R8 leaves them out
   of the farm hands (Q67 names farms).
2. The placement report records, per territory, the hires wanted, the room and the scale, and
   the farms raised and jobs added (`calibration_1900.json`, `placement.familyFarmHires`).
3. No simulation change; data v18 (Q71); no save or protocol change; the pins move (Q6).

### 18.5 Tests first (`packages/tests/src/data/world-1900.test.ts`; each fails on today's data)

- Every raised farm keeps its owner, its own peasant jobs and its output (level × technique,
  within the technique's 7-digit rounding), and its added jobs are laborers.
- Every peasant-owned farm in a territory with room for all its hires pays the labour share of
  its value added at the generator's prices, within one level's rounding; elsewhere its hires
  are scaled by the territory's scale in the report.
- No territory's laborer jobs exceed 95 % of its laborer workforce through the rule.
- Day 0 (reported, not asserted, because the simulation's capacity differs from the generator's
  reference throughput): the floor against each province's laborers' wage, by country.

Runs and records as in F7b: the generator `--check`, typecheck, lint, check:sim-deps and
check:worker; the touched suites; two 24-month runs (both seeds); the floor script and the §3
comparison; timing alternated with `0aa3c86`; the diagnosis §3 rows and §9 section; the full
suite.

### 18.6 Questions

**Q81. The size of the hires.** (a) **Hire laborers until the wage bill is the labour share**,
each hire at the laborers' wage (§18.3); (b) S12's k read literally: level × k with
k = labour share × VA ÷ today's wage bill, every added job a laborer. Laborers earn twice what
peasants do, so (b) adds about twice the jobs (a) does and pays out more than the labour share.
**Recommended: (a).** It meets the rule's target, the labour share, with the workers it hires.

**Q82. The territories with no laborers to hire.** (a) **Keep S12's limit** and report the rest:
the Netherlands, Canada, the Ottoman Empire, Brazil and most of Australia keep their floors (126
provinces above the wage, 16 above twice), carried as an item (§17); (b) as (a), and where the
limit leaves a farm short, Q67 (b) for that farm: cap its technique at its country's other farms
and move the excess output to the province's commercial farm (output moves owner); (c) lift the
limit for these farms: the jobs would stay unfilled, and the farm's output would fall with its
staffing (`FARM_LABOUR_ELASTICITY`), which Q67 (a) excludes.
**Recommended: (a).** It is the rule you approved; hiring workers who do not exist cannot lower
the floor, and (b) is the option Q67 set aside.

**Q83. The floor after the rule is about twice the wage.** (a) **Accept**: F7c changes staffing,
and the floor stays F5's measure (the average product on the land, the owner's return included;
Q45 and Q57 (b)); (b) also change the floor, a simulation change outside F7c.
**Recommended: (a)**, with the result reported; whether the floor should sit nearer the wage is
a question for F5's rule, carried as an item.

---

## 19. F7d plan note: the opening budgets (2026-11-19, before any change)

The task is Q68 (a): size each country's appropriations to the revenue its 1900 world raises on
the opening rules, keeping the institutions' shares. Every figure is from the 1900 world at
`823d650` (F7c, data v18) or the two F7c 24-month runs (diagnosis §9 F7c), from scratch files
in `packages/bench/out/` (git-ignored): `f7-fiscal.mjs` → `f7d-fiscal0.txt` (January), and the
runs' `funds.jsonl` and `years.json`. Three findings change the premise of §14.3; the questions
of §19.4 ask how to proceed. No code is changed.

### 19.1 What the code does today

- **Appropriations** (`institutionFundingRUSDPerYear`; P2b, P5b and P7 generators). Each country
  appropriates 4.42 % of its covered value added: education 1.04 % (US school revenue ÷ US GDP,
  1900) and administration 3.38 % ((7.8 % general-government revenue share, US 1902, − the
  education share) × 0.5). P7 splits them over administration, health, education, research and
  training (R9). January total: 22.22 bn RUSD a year.
- **Revenue** (`fiscal.ts`, `businessTax.ts`, customs). The income tax is 7.8 % (the same US
  1902 share) of each block's wages above the allowance, × the country's collection efficiency;
  then business tax and customs. January, annualised: 13.12 bn (1.69 times short; 65 of 67
  countries appropriate more than they raise, median 3.31 times; Britain 1.06, Australia 0.69).
  The gap is built in: the rate is a share of GNP applied to wages only, and collected below 1.
- **F3's means rule** (`institutionMeansShare`, plan §12.3). At every employment refresh a
  country funds s × A, with s = clamp((R + max(0, C − Z) ÷ H − X) ÷ A, 0, 1): R the last
  month's revenue a year, C − Z the treasury's cash above its reserve, H = 2 years, X welfare
  and interest. Before the first month closes s = 1.

### 19.2 Three findings

- **Wherever s < 1, the appropriations drop out.** Then s × A = R + D − X: a country funds
  exactly its revenue plus its drawdown, whatever A is. In the F7c run s is below 1 in 55 of 67
  countries at month 1, 66 at month 2 and all 67 from month 3. So F3 already sizes the posts to
  the means; Q68 (a) would change only day 0 to the end of month 1, and the path of the
  treasuries' cash.
- **What (a) would do on day 0.** A falls from 22.22 to about 13.1 bn, so about 41 % of the
  11.7 M institution posts (4.8 M) go on day 0 instead of over months 1 to 3. P7 sized the
  bureaucrats and teachers from the census, so they would open unemployed, as §14.3 expected.
  The treasuries would keep about 8 bn of cash longer, which they then draw down over the same
  two years.
- **Revenue falls sevenfold in 24 months, and that is what empties the posts** (seed 20261023;
  seed 2 the same within a few points).

  | Month | 1 | 3 | 6 | 12 | 24 |
  |---|---:|---:|---:|---:|---:|
  | Revenue, bn RUSD a year | 13.12 | 8.89 | 5.23 | 2.80 | 1.84 |
  | Means share s (appropriation-weighted) | 0.89 | 0.62 | 0.37 | 0.21 | 0.09 |
  | Bureaucrat / teacher posts, M | 5.91 / 4.97 | 3.86 / 3.45 | 2.29 / 2.16 | 1.60 / 1.48 | 0.71 / 0.71 |
  | Wages paid to households, bn a month | 19.2 | 11.4 | 7.6 | 4.3 | 2.8 |
  | Buildings' sales, bn a month | 28.4 | 24.1 | 12.8 | 10.1 | 4.9 |
  | Upper households' cash, bn | 3.1 | 9.1 | 13.8 | 23.9 | 34.3 |

  The treasury takes a steady 5.2 to 6.6 % of wages paid, and the AI raises the mean tax rate
  from 7.8 % to 10.8 %, so revenue follows the wages actually paid. Those fall sevenfold while
  wage *rates* barely move (laborers 1,504 → 1,334 RUSD a year) and laborer employment falls
  from 124 M to 97 M: settlement pays min(the employer's cash, the wages owed)
  (`settlement.ts`), and the buildings' cash falls with their sales.
- **Where the money goes.** The world's 111.58 bn is conserved. Over 24 months the buildings'
  cash falls 31.5 → 5.7 bn, the treasuries' 8.7 → 1.0, the middle households' 32.3 → 23.8;
  the upper households' rises 1.5 → 34.3, the lower's 36.4 → 45.8 (seed 2: upper 1.5 → 30.6).
  The upper households receive the owners' payouts and spend, beyond their committed cost, 60 %
  of their income (`MARGINAL_PROPENSITY_TO_CONSUME.upper`, provisional, no source) plus 4 % a
  year of their cash (`WEALTH_CONSUMPTION_RATE_PER_YEAR`, provisional). Nothing else returns
  their saving to spending, so their cash levels off only near ten years of their saving. At
  month 24 they spend 0.6 bn a month on 34 bn. This is a measurement, not yet a tested cause:
  E1 (propensity to consume 1) changed little, but it ran before F1 closed the money sink.

### 19.3 What this means for F7d

The opening deficit is real (§14.1), but it costs the posts of one month: F3's rule already
sizes the state to its means. What empties the posts, and very likely a large part of C5 (the
year-2 unemployment), is the fall in the money that circulates, as the owners' payouts collect
in the upper households' cash. Q68 (a) cannot change that, and it would open 4.8 M census
bureaucrats and teachers without posts on day 0.

### 19.4 Questions

**Q84. F7d.** (a) Do Q68 (a) as approved: the generator sizes each country's appropriations to
its opening revenue (income tax on the generator's day-1 wages at the opening rates and
collection efficiency, plus business tax and customs), keeping the institutions' shares; the
posts fall about 41 % on day 0, and little changes after month 2. (b) **Hold F7d**: record that
F3's rule already sizes the state to its means and that the opening deficit costs the posts of
month 1 only; carry it as an item, and reconsider it after Q85.
**Recommended: (b).** The change would move the posts' loss from month 1 to day 0 and leave the
cause of the loss untouched.

**Q85. The money that collects in the upper households.** (a) **A diagnosis step before F7e**,
no code committed: two instrument runs on F7c in a scratch worktree, 24 months, seed 20261023 —
E17, the upper and middle strata's propensity to consume set to the lower stratum's 0.94; E18,
E17 plus a wealth consumption rate of 0.25 a year instead of 0.04 — measuring wages paid,
revenue, posts, unemployment and the cash by class, against F7c; then a plan note with what
they show and the options, sourced where a source exists (for instance, saving lent back to
producers or spent on construction); (b) go on to F7e as planned and carry this as an item.
**Recommended: (a).** It is the largest flow the runs show, it is measured in two days of runs,
and F7e's instrument (E16, the price bound) is hard to read while the money stock that sets
prices is shrinking in circulation.

---

## 20. Q85: what E17 and E18 show (2026-11-19, no code committed)

The instruments, their runs and the full table are in diagnosis §9 ("Q85"). In short:

- **Saving is not the cause.** With the middle and upper strata spending like the lower (E17),
  and with wealth drawn down at 25 % a year instead of 4 % (E18), the upper households' cash at
  month 24 falls from 34.3 to 29.9 and 23.1 bn, and the lower households' rises from 45.8 to
  50.1 and 52.7 bn. Consumption, sales, wages paid, revenue and unemployment move by less than
  the spread between F7c's two seeds (unemployment at 24 months 13.0 / 12.4 / 13.3 %; revenue
  1.84 / 1.84 / 1.95 bn a year).
- **Real output falls in every run.** Product per head at 1900 prices falls from about 310 in
  year 1 to about 120 in year 2. Households hold cash they do not spend because what they would
  buy is short (690 to 790 market-good pairs at the upper price bound from month 3) or already
  at its floor (1,100 to 1,700 pairs at the lower bound). §19.2's reading, that the money
  collecting in the upper households drives the fall, is withdrawn: the cash is where money
  ends when output falls.
- **Why output falls is not in the records.** A building produces at most its capacity
  (staffing) × u, F2's utilisation from its margin and its market's stock cover
  (`supplyResponse.ts`), and only with the inputs it can buy from its cash (31.5 → 5.7 bn for
  all buildings). With 1,666 pairs at the lower bound by month 24, margins at the floor are a
  candidate, as are inputs (C1 to C3) and cash. None is measured by sector over time.

F7d stays held (Q84 (b), C10): revenue follows real output.

### 20.1 Questions

**Q86. The next step.** (a) **A production probe before F7e**, no code committed: one F7c
24-month run with checkpoints (`longRun.js --checkpoints`, seed 20261023), then a scratch script
that loads the worlds of days 31, 365 and 730 and reports, by sector and for the largest
markets, capacity used against capacity, and the limit of each building on its last day:
utilisation (margin or stock cover), inputs, cash, or staff; then a plan note with the options.
(b) Go to F7e (E16, the bound relative to each market's opening price) as planned, and read the
probe's questions from its run. **Recommended: (a).** E16 tests one of the candidate causes;
the probe says which of them binds, in about one run's time, before any change.

---

## 21. Q86: what limits production (2026-11-19, no code committed)

The probe, its scripts and its tables are in diagnosis §9 ("Q86"). Output falls from 104 % of
nameplate on day 0 to 75 % at day 31, 29 % at day 365 and 20 % at day 730. At day 730 the
loss is:

- **The staffing ceilings, 39 points.** Of the 41.6 points they withhold, 19.2 are in buildings
  that cannot pay their wages from their value added (R < 1; textiles, energy, mining), where
  the ceiling falls as intended. 22.1 are in profitable buildings (R ≥ 1), and 11.9 of those
  have R ≥ 2, where the profitability rule would raise the ceiling by at least half a ceiling a
  month. What holds them is F2's utilisation cap, min(the rule, c × ū) (Q38): each month below
  full utilisation multiplies the ceiling by ū, and only the profitability rule raises it again.
  Agriculture is most of it (34 of its 43 points at R ≥ 2).
- **Inputs not in the market, 23 points** (food processing 49 %, services 42 %, energy 35 %,
  manufacturing 31 %): C1 to C3, which F7b found.
- **Other capacity factors, 15 points**, from −13 on day 0: productivity, hours or training,
  not yet identified.
- **Utilisation, workers and cash: under 3 points together.**

So the fall is mostly two mechanisms: ceilings that ratchet down and do not come back, and
input chains that empty. The money results of §19 and §20 follow from them. F7e's price bound
binds no layer directly at day 730 (the margin rule withholds nothing).

### 21.1 Questions

**Q87. The next step.** (a) **An instrument on the ceiling's cap**: E19, F7c without the cap
c × ū (the ceilings follow the profitability rule only, as before Q38), 24 months, seed
20261023, in a scratch worktree, no code committed; the probe run again on its days 365 and
730; then a plan note with the result and, if it helps, the options for the cap (for instance a
cap that recovers, or one read from the stock cover only). (b) The input chains first (C1 to
C3): a plan note on Pass A's order, trade of own surplus only, and the upkeep demand. (c) F7e
as planned. **Recommended: (a).** The ceilings are the largest layer, the cap is one comparison
in `updateStaffingCeilings`, E4 already pointed at the ceilings, and the instrument is one run;
(b) follows with its result.

---

## 22. Q87: E19, the ceiling without its cap (2026-11-19, no code committed)

The run and its tables are in diagnosis §9 ("Q87"). Without F2's cap c × ū, unemployment at
12 / 24 months is 6.4 % / 7.5 % (F7c 8.7 % / 13.0 %), laborers' 10.9 % / 13.4 % (17.7 % /
27.3 %), below subsistence 74.9 % / 81.8 % (76.8 % / 92.4 %), product per head 321 / 170
(310 / 125), and wages paid and revenue at month 24 are 50 % and 37 % higher. Output at day
730 rises only from 20.0 to 23.9 % of nameplate: the farms keep their workers, and their output
is limited by the day's utilisation (unsold stock) instead of by their ceilings.

What the cap does and why removing it is not yet a fix: Q38 added it so that a building held
below capacity does not keep paying workers it does not use (plan §11.4). It does that by
multiplying the ceiling by the month's utilisation every month, and nothing but the
profitability rule raises the ceiling again; the rule measures R per throughput unit at full
capacity, so it never sees the utilisation. The two together ratchet down. Without the cap, a
building at utilisation 0.3 with R ≥ 2 keeps all its staff.

### 22.1 Questions

**Q88. The ceiling rule.** This is a simulation change to F2's rule, outside F7d and F7e, so it
needs its own sub-stage. (a) **A sub-stage F7f, the staffing ceiling, before F7e**, preceded by
one more instrument, E20: the cap removed and the profitability rule measured at the month's
utilisation, R × ū (value added at the output actually made ÷ the wage bill of the staff kept),
so the ceiling falls with sustained idleness and rises again when utilisation recovers; E19 and
E20 both on seed 20261024 too; then the F7f plan note choosing between them, with tests
(handbook §5). (b) F7f with E19's rule (the cap removed), plan note next. (c) Record E19 and go
on to F7e; the ceiling with the input chains later.
**Recommended: (a).** E19 shows the size of the effect; E20 keeps Q38's purpose without the
ratchet. Two runs per instrument fit in one sitting (at most two in parallel).

**Q89. What remains after the ceiling.** The inputs not in the market (23 points, C1 to C3)
and the unidentified capacity factors (19 points in E19: productivity, hours or training) are
the next layers. (a) **After F7f, one probe of the capacity factors** (each building's
productivity, qualification and hours factors on days 365 and 730, scratch script only), then
a plan note on them and the input chains; (b) leave them to the program's later stages.
**Recommended: (a).**

---

## 23. F7f plan note: the staffing ceiling (2026-11-20, before any change)

The task is Q88 (a): a sub-stage for F2's staffing-ceiling rule, before F7e. The instruments
are in diagnosis §9 ("Q87" and "Q88"): E19 (no cap) and E20 (no cap, the rule at the month's
utilisation), each on both seeds.

### 23.1 What the code does today

`updateStaffingCeilings` (`labourMarket.ts`), at each labour month, for each building with
hired jobs: fromProfit = clamp(c + 0.5 × (R − 1), 0, 1), with R the value added per throughput
unit at smoothed prices ÷ the wage bill (`buildingProfitability`, plan §4.3); then the cap
(Q38, plan §11.4): the ceiling is min(fromProfit, c × ū), ū the month's mean utilisation from
the record `utilisationDays` / `utilisationShortfall` (`utilisationRecord.ts`, saved state,
schema 37), which the market phase adds to each day and the labour month resets. *Corrected
during F7f:* F5's land-income floor also reads the record (`peekMonthUtilisation`, the farms'
realised throughput), so it keeps a reader after the cap is gone (Q92).

### 23.2 What the instruments show

| Unemployment at 24 months, seeds 1 / 2 | F7c | E19 | E20 |
|---|---:|---:|---:|
| | 13.0 % / 12.5 % | **7.5 % / 6.8 %** | 11.5 % / 8.4 % |
| Product per head, year 2 | 125 / 122 | **170 / 189** | 106 / 176 |

E19 is better on both seeds and on every outcome of §3; E20 keeps part of the ratchet (R × ū
falls below 1 when the stock cover holds a building back, and the ceiling then falls).

### 23.3 The change proposed (simulation; `packages/sim/src/economy/labourMarket.ts`)

1. The ceiling is the profitability rule alone: min(1, max(0, c + 0.5 × (R − 1))). The day's
   utilisation still limits output every day (F2's supply response is unchanged); the ceiling
   no longer compounds it into the staff.
2. The utilisation record: Q92.
3. Simulation version 0.33.0 → 0.34.0 (Q93); data v18 unchanged; the hash pins move (Q6).
4. No player-facing change: outside the labour market only `mobility.ts` reads the ceilings
   (the posts movers look for), and the app reaches them only through the worker bundle; no Desk
   card, lens, Gazette event or AI rule reads the cap.

### 23.4 Tests first (`packages/tests/src/economy/supply-response.test.ts`)

The two tests of "F2 ceiling: the labour month keeps at most the share of capacity used (Q38)"
assert the cap: (1) "ū = 0.4 caps the ceiling at 0.4 of its previous value", (2) the
regression's second expectation, "ū = 0.5 caps it at 0.25". They fail with the change (Q91).
Proposed in their place, failing on today's code: at ū = 0.4 the ceiling equals the rule's; a
ceiling of 0.5 with R ≫ 1 rises with the rule at ū = 0.5 as at ū = 1. The record test (each
market day adds 1 − u) stays or goes with Q92. Then the touched suites, two 24-month runs (both
seeds) against F7c, the probe on days 365 and 730, timing alternated with the parent commit,
the diagnosis records and the full suite.

### 23.5 Questions

**Q90. The rule.** (a) **E19's: the profitability rule alone**; (b) E20's: the rule at the
month's utilisation; (c) keep the cap. **Recommended: (a)**: better on both seeds, and the
simplest. Its cost is idle staff paid while the day's utilisation is low; the
profitability rule still lowers the ceiling of a building that cannot pay its wages.

**Q91. The two tests that assert the cap.** (a) **Replace them with the two tests of §23.4**,
which assert the new rule; (b) keep them and do not change the rule. **Recommended: (a)**; they
test the rule being changed, not a property it must keep.

**Q92. The utilisation record** (saved state with no reader once the cap is gone). (a) **Keep
it, recorded and reset as today**; no schema change; (b) remove it, with a schema bump (37 → 38, old saves rejected,
per the no-legacy-saves rule). **Recommended: (a)** for F7f, with its removal carried as an
item for the close of S1, where the schema moves anyway (Q6's re-recording); keeping a record
no rule reads is the smaller change now.

**Q93. The simulation version.** F7f changes simulation code, as F7e will. (a) **0.34.0 at
F7f, and F7e lands in 0.34.0 too** (as Q71 did for the data); (b) 0.34.0 at F7f and 0.35.0 at
F7e. **Recommended: (a).**

### 23.6 Result (2026-11-20)

F7f is done: commits `9be439f` and `11d9f1a`, simulation 0.34.0, data v18. The two 24-month
runs are byte-identical to E19's on both seeds (unemployment at 24 months 7.5 % and 6.8 %, F7c
13.0 % and 12.5 %), with no failed day; timing is within the spread between runs. Figures in
diagnosis §3 and §9 ("F7f"). The touched suites: 426 of 427 tests pass, the one failure the
1900 world-hash pin, which moves with the simulation version (Q6). The utilisation record keeps
a reader, F5's land-income floor (§23.1, corrected), so Q92's removal item is withdrawn.

**Progress (2026-11-20, for the next session):** F7f is closed. Next, with the designer's
go-ahead: Q89 (a), the capacity-factor probe (each building's productivity, qualification and
hours factors on days 365 and 730 of F7f's checkpoints, scratch only), then a plan note on the
capacity factors and the input chains; F7e after that, in simulation 0.34.0 (Q93).

---

## 24. Q89: the capacity factors (2026-11-20, no code committed)

The probes and their tables are in diagnosis §9 ("Q89"). The "other factors" layer is fully
identified (the factors' product reproduces every building's capacity). At day 730 it is a net
loss of 17.6 points of nameplate: **strikes −27.0**, offset by the farms' land factor +8.7
(farms produce about 1.5 times their nameplate), the professions' modifiers +1.1 and farm
labour's returns +0.6; deposit quality −1.0. Qualification, training and hours are 1.

**Strikes.** `productionStrikeFactor` (`politics.ts`, D-076) halves the output of each province
with unrest ≥ 0.6 in a country at the strike stage or later. Struck nameplate: 0 % on day 0,
53.0 % on day 365, 68.3 % on day 730; six countries reached revolution in the last 90 days of the
run. The cause is hunger: the population whose subsistence tier is not fully met rises from 7.6 %
to 65.8 % and 99.1 %, more than half of it spending under a quarter of the basket, and militancy
follows (0.08, 0.47, 0.76). Strikes are a consequence of the fall in incomes and a feedback on
it; they were the unidentified 15 to 19 points of §21 and §22.

This changes the reading of §21: after the staffing ceiling (F7f), the largest layer at day 730
is the inputs not in the market (23.2 points), then strikes (27.0 within "other factors"), the
ceilings (17.5) and the stock cover (12.3). The strike rule belongs to politics (D-076), not to
S1's economy; S1's acceptance asks for a world without famine-level hunger, in which the rule
would not fire.

### 24.1 Questions

**Q94. The strikes.** (a) **An instrument, E21: F7f with the strike factor held at 1** (a scratch
worktree; `productionStrikeFactor` returns 1; the crisis stages, unrest and revolutions run as
today), 24 months on both seeds, with the production probe on day 730; it measures how much of
year 2's fall is the strikes' feedback; then a plan note. (b) E21 and also E22, the crisis stages
frozen (no strikes and no revolutions), to separate the strikes from the regime changes. (c) No
instrument; treat the strikes as a consequence and go on to the input chains and F7e.
**Recommended: (a).** It measures the feedback for one more pair of runs; any change to the
strike rule itself is politics and would be the designer's call (handbook: another stage).

**Q95. What follows.** (a) **After E21, one plan note ordering the remaining layers**: the
inputs not in the market (C1 to C3), the strikes (if E21 shows them large), and F7e (the price
bound); (b) F7e next whatever E21 shows. **Recommended: (a).**

**Progress (2026-11-20, for the next session):** Q89 (a) done; Q94 and Q95 wait for the
designer. Recorded: C11 to C13 (§17).

---

## 25. Q95: the remaining layers, in order (2026-11-20, no code committed)

E21 is in diagnosis §9 ("Q94"). Without strikes output at day 730 rises from 23.9 to 37.8 % of
nameplate, but unemployment moves by under half a point on both seeds, sales by 9 % and 27 %,
and 85 % of the population still has its subsistence tier unmet. **Production is not what limits
incomes; the extra output waits in stock.** The same holds for the inputs not in the market
(C1 to C3): with more output, the inputs' supply withholds more (33.9 points), but the output
it would allow would not be sold either.

What limits incomes is the brief's H1 and H2, which F4 and F6 are for: saving with no way back
into spending (private investment, F4, Q13) and a lost wage with nothing to replace it (work on
the block's land and town casual services, and a relief law, F6, Q12). F7e (the price bound,
Q69) and Q37 (the full-cost instrument, Q70) are the approved steps before them.

### 25.1 Questions

**Q96. The order of what remains.** (a) **The approved order: F7e, then Q37's instrument, then
F4 (investment), then F6 (informal work, relief); the input chains (C1 to C3) after F6, measured
again then**; (b) F6 next, then F7e, Q37 and F4: hunger drives the strikes and the crisis, and F6
is the rule that answers it directly; (c) the input chains (C1 to C3) next. **Recommended: (a).**
E21 says incomes are the binding layer, which F4 and F6 address; F7e is small, already designed
and approved, and moves the prices F6's informal work will sell at. (b) is defensible if the
designer wants the hunger answered first; the evidence does not decide between (a) and (b).

**Q97. The strike rule.** (a) **No change in S1**: record C11 as a symptom, and look at it again
in the ten-year run after F6; a change to D-076 would be the politics stage's; (b) an instrument
of the rule's parameters now. **Recommended: (a).**

**Progress (2026-11-20, for the next session):** Q94 (a) done (E21); Q96 and Q97 wait for the
designer.

---

## 26. F7e plan note: the price bound and the eight markets (2026-11-20, before any change)

The task is Q96 (a): F7e as designed in §14.3 and approved in Q69 (a), "an instrument with a
bound relative to each market's opening price, then the decision; the eight markets then open
at their own price levels". F7e lands in simulation 0.34.0 (Q93) and data v18 (Q71).

### 26.1 What the code and the data do today

- **The bound.** `updateMarketPrices` (`market.ts`) clamps every price to
  `[M3_PRICE_MIN_RATIO, M3_PRICE_MAX_RATIO] × basePrice1900RUSD`, 0.25 to 4, the same for every
  market. A market opens at `basePrice1900RUSD × initialPriceMultiplier` (an internationally
  priced good at its base price; `historical.ts`, `createEconomyWorld`). The multipliers are 0.25
  to 1.435, mean 0.3957 (diagnosis §2.1).
- **The eight markets.** P2b's generator (`build-money-calibration.mjs`) sets each market's
  multiplier to clamp(population-weighted price level of its territories, 0.25, 4), and the
  validator (`historical.ts`) requires 0.25 to 4. Eight markets are clamped up to 0.25: China
  0.2347, Afghanistan and Nepal 0.2319, Thailand and Tonga 0.2389, Brazil 0.2182, Haiti and the
  Dominican Republic 0.2270. Every one of their goods opens at the lower bound.
- **What a market stores.** `Market` (`types.ts`) holds prices, smoothed prices, offtake, lots and
  the customs country. **Nothing records its opening price level**, so a bound relative to it
  cannot be computed after a save is restored without new saved state (§26.3).
- **F7f's run, pairs (market, good) at a bound,** of 63 × 61 = 3,843: month 1, 1,003 at the lower
  bound and 36 at the upper; month 12, 1,617 and 692; month 24, 1,774 and 636. The longest run at a
  bound is 730 days, against the acceptance band of under a year.

### 26.2 Step 1: the instrument E16 (scratch, never committed)

On F7f (`9673836`): the bound becomes `[0.25, 4] × the market's opening price of the good`. In the
scratch build each market's opening prices are taken from the first price update of a fresh run
(day 0, before any change), kept in the scratch module for the run (a fresh run only; no save is
restored in `longRun.js`), and the bench's `pairsAtBound` measures the same relative bound. Data
unchanged: the eight markets stay at 0.25, so their floor becomes 0.0625 × base. Runs: 24 months,
both seeds, seed 20261023 with checkpoints, the production and subsistence probes on day 730;
then the decision (§26.5), recorded in the diagnosis.

### 26.3 Step 2, if E16 is adopted: the change

1. **Simulation (`market.ts`, `types.ts`, serialization).** Each market keeps its opening price
   level as saved state (Q99), set when the world is created; the bound is
   `[0.25, 4] × basePrice1900RUSD × (internationalPrice ? 1 : openingPriceLevel)`. Validation:
   the level must be finite and in the validator's range.
2. **Data (generator, validator).** The clamp in `build-money-calibration.mjs` is removed and the
   validator's minimum lowered (Q100), so the eight markets open at their own levels (0.2182 to
   0.2389); data v18 regenerated, generator `--check`, the before/after reports.
3. **Versions.** Simulation 0.34.0 (Q93), data v18 (Q71); schema per Q99; the pins move (Q6).
4. **Player-facing.** None: the bound has no Desk card or lens; the AI does not read it. The
   bench's bound measure (`flowOfFunds.ts` `pairsAtBound`, `longRunTable.ts`) follows the rule.

### 26.4 Tests first

A market whose opening level is L stops falling at 0.25 L and rising at 4 L (fails today, which
stops at 0.25 and 4 × base); an internationally priced good keeps the base bound; the level
survives a save round trip and an invalid level is rejected; the data validator accepts the eight
markets' levels; the bench's bound counter counts against the relative bound. No existing test
names `M3_PRICE_MIN_RATIO` or `M3_PRICE_MAX_RATIO`; any older test that fails because the bound
moves is reported before it is touched (the standing rule).

### 26.5 Questions

**Q98. E16 first.** (a) **E16 as §26.2: the relative bound alone, data unchanged, both seeds**,
then the decision with the results; (b) E16 with the eight markets' unclamped levels in the same
scratch run. **Recommended: (a)**: one cause per instrument; the eight markets' levels differ
from 0.25 by 5 to 13 % and are measured by step 2's data change.

**Q99. Where the opening level is kept, if E16 is adopted** (asked now, decided after E16).
(a) **A saved scalar per market, `openingPriceLevel`, schema 37 → 38**, old saves rejected (no
legacy saves); this is a second schema bump in S1, beyond Q14's one; (b) the opening price of
every good saved per market (63 × 61 numbers), schema 38 too; (c) no saved state: the level in
the market definitions of the data, which the simulation does not have today (a larger change to
`EconomyDefinitions` and the loader). **Recommended: (a)**: the smallest state that states the
rule; the bump is the designer's to grant (Q14).

**Q100. The validator's range for the opening level.** (a) **0.2 to 4**, which admits the eight
markets (lowest 0.2182) and keeps a stated minimum; (b) any positive value. **Recommended: (a).**

**Progress (2026-11-20, for the next session):** F7e's plan note written; Q98 to Q100 wait for
the designer. No code changed.

---

## 27. F7e: what E16 shows, and the decision (2026-11-20, no code committed)

E16 is in diagnosis §9 ("F7e — E16"). The bound relative to each market's opening price doubles
unemployment on both seeds (24 months: 14.6 % and 14.7 %, F7f 7.5 % and 6.8 %), halves product
per head in year 2 (88 and 87, F7f 170 and 189) and nearly ends textile output. Both sides move
against it: the lower floor lets prices, sales and the buildings' cash fall further, and the
lower ceiling in the cheap markets stops a good in shortage from drawing supply by its price
(705 pairs at the upper bound in month 1, F7f 36). Prices reach the floor at any floor: they are
at a bound because demand falls.

This is a long run with mass unemployment, so I stop here (standing rule).

### 27.1 Questions

**Q101. F7e.** (a) **Do not adopt the relative bound; F7e closes with no simulation or data
change**: the bound stays `[0.25, 4] × base`, the eight markets stay at 0.25 (at their own levels,
0.218 to 0.239, they would open below the absolute floor), Q99's schema bump is not used, and the
acceptance band "no price at a bound for more than a year" is carried as an item (C14) to measure
again after F4 and F6; then Q37's instrument (Q96 (a)). (b) One more instrument, E16b: the floor
relative to the opening price and the ceiling at 4 × base, to separate the two sides; then the
decision. (c) Adopt E16's rule. **Recommended: (a).** E16 shows the bound is not what holds prices
down; (b) would measure the ceiling's share of a slump whose floor side already rules the rule out.

**Progress (2026-11-20, for the next session):** E16 done; Q101 waits for the designer.

---

## 28. Q37: what E22 shows, and a failed day (2026-11-20, no code committed)

E22 is in diagnosis §9 ("Q37 — E22"). Short time with a full-cost daily rule cuts a third of
the wages in the first month and is worse than F7f on every outcome of the seed that ran
(24-month unemployment 8.4 %, below subsistence 88.1 %, product per head in year 2 77 against
170). The second seed failed on day 80, so I stop here (standing rule).

**The failed day (C15).** `runMonetaryPhase` posts the day's mint purchases in one batch; the
batch would leave the reserve of Mexico's silver peso (account 450352) one ulp below zero
(189,103.23372242055 against 189,103.23372242058). In `mint.ts` the purchase loop keeps the
reserve's cash in a running variable (`reserveCash -= amount`) and spends "exactly the cash left"
on the last purchase; the ledger checks the sum of the postings against the balance, which can
round the other way. **This is my reading of the code, not yet reproduced.** The code is committed
(P2b, D-149), so any world in which a mint spends its whole reserve in one day over two or more
lots can fail the same way; E22 reached that state, F7f's runs have not.

### 28.1 Questions

**Q102. Q37.** (a) **Keep (B)**: the daily rule counts inputs only and wages stay a monthly
decision through the staffing ceiling; Q37 is closed; then F4 (Q96 (a)). (b) A second E22 run on
seed 20261024 once C15 is fixed, before deciding. **Recommended: (a)**: the seed that ran is worse
on every outcome, and the mechanism (a third of the wage bill cut on day 1) does not depend on
the seed.

**Q103. The failed day (C15).** (a) **A small sub-stage, F7g, before F4**: a plan note, then a
regression test that reproduces the overshoot on a fixture (a reserve spent to its last unit over
several sellers' lots), then the fix in `mint.ts` (the last purchase spends the ledger's
remaining balance, so the batch's sum cannot exceed it), simulation 0.34.0, the touched suites
and both seeds; (b) record C15 and fix it at the close of S1; (c) leave it to the money stage.
**Recommended: (a)**: S1's acceptance asks for no failed day, the fault is in committed code, and
F4 and F6 will move money through more paths.

**Progress (2026-11-20, for the next session):** E22 done; Q102 and Q103 wait for the designer.

---

## 29. F7g plan note: the mint's last purchase (2026-11-20, before any change)

The task is Q103 (a): C15, the failed day of E22 seed 20261024 (day 80, Mexico's silver reserve
one ulp below zero).

### 29.1 What the code does today

`runMintWindow` (`mint.ts`, D-140, D-149) appends the day's mint postings to the monetary phase's
entries; `runMonetaryPhase` (`monetary.ts`) posts them in one batch, and `assertBatchAffordable`
(`accounting.ts`) rejects the batch if any asset account's balance plus the batch's summed delta
is below zero.

- **Buy.** The loop keeps the reserve's cash in a local `reserveCash`, starting at the account's
  balance B, and subtracts each purchase (`reserveCash -= amount`). When a lot is limited by the
  cash, the purchase spends "exactly the cash left": `amount = reserveCash`. The batch then sums
  the purchases a₁ + a₂ + … from zero. The two sums round differently: with two purchases,
  fl(a₁ + fl(B − a₁)) can be B plus one ulp. A scratch sweep (no code) over 400,000 two-purchase
  cases near E22's balance found 5,348 that overdraw (for example B = 189,103.27154306727, a₁ =
  26,634.263597615107: a₁ + (B − a₁) = 189,103.2715430673).
- **Sell.** The dealer's cash is computed the same way, `available = balance − spentByBuilding`,
  and a sale limited by it spends `available`: the same rounding can overdraw the dealer's
  operating cash when a dealer serves two currencies in one day.

Any world in which a mint spends its whole reserve in one day over two or more sellers' lots can
fail; F7f's runs have not reached that state, E22 seed 20261024 did.

### 29.2 The change proposed (`packages/sim/src/economy/mint.ts`)

1. **Buy.** Keep `spent`, the sum of the day's purchases accumulated in posting order as the
   batch will sum them; a purchase limited by the cash spends `B − spent`, and if `spent + amount`
   still exceeds B, the amount steps down by one representable ulp until it does not (at most a
   few steps; the same guard as settlement's wage rounding, `settlement.ts`). Nothing else
   changes: a purchase that does not reach the last of the cash is computed as today.
2. **Sell.** The same guard on the dealer's cash: the sale's amount is at most what keeps the
   dealer's committed total within its balance, in the order the batch sums it.
3. **Versions.** Simulation 0.34.0 (Q93); no data, schema or protocol change. The guard changes a
   result only where today's code would fail, so F7f's runs should be byte-identical (verified).

### 29.3 Tests first (`packages/tests/src/money/metal-standard.test.ts`)

1. **Buy, regression.** A fixture with one silver authority whose reserve B is spent over two
   sellers' lots, over a fixed list of balances that includes overdrawing cases from the sweep:
   the day posts, the reserve ends at zero or above, and goods and money are conserved. Fails on
   today's code (`insufficient funds`).
2. **Sell, regression.** One dealer serving two currencies in one day, its cash just enough for
   both sales: the dealer's cash ends at zero or above. Written first; if the fixture cannot make
   today's code fail, it is kept as a guard and reported.
3. **No change elsewhere.** The existing metal-standard tests pass unchanged.

Then the touched suites, F7f's two 24-month runs again (expected byte-identical; any difference is
reported), E22 seed 20261024 again in a scratch worktree with the fix, to show day 80 passes, the
records and the full suite. No timing run: the guard runs only for a mint's last purchase of the
day.

### 29.4 Questions

**Q104. The fix.** (a) **The ledger-consistent remainder with an ulp step-down guard, for buying
and selling (§29.2)**; (b) stop buying when the cash left is below a tolerance, which does not
remove the overdraft (the sum still rounds up); (c) let `assertBatchAffordable` accept a balance of
minus one ulp, which changes the accounting rule for every account. **Recommended: (a).**

**Progress (2026-11-20, for the next session):** F7g's plan note written; Q104 waits for the
designer. No code changed.

### 29.5 Result (2026-11-20)

F7g is done: commits `b80cfc0` and `0c2def2`, simulation 0.34.0, no data, schema or protocol
change. The regression test reproduces C15 on the old code and passes with the guard; F7f's two
runs are byte-identical; E22 seed 20261024 now runs 730 days. The full suite: 1,647 of 1,653 tests pass in 6,614 s; the six failures are the Q6 hash pins that fail in F7f's full run (C7). **Departures from §29.2:** the guard
keeps the old running remainder and only steps an amount down where the batch's sum would exceed
the opening cash (rather than computing the last purchase as `B − spent`), so that no other
amount changes; and it also covers demonetisation's sale to the dealer (`currencyActions.ts`),
which computes the dealer's cash the same way. The sale-side test cannot make the old code fail
in the 1900 world (no dealer serves two currencies) and is kept as a guard. Figures in diagnosis
§9 ("F7g").

**Progress (2026-11-20, for the next session):** F7g is closed. Next, with the designer's
go-ahead: F4, private investment (Q13, Q96 (a)), its step 1 (design and questions) first.

---

## 30. F4 plan note: private investment (2026-11-20, before any change)

The task is Q96 (a) and Q13: the brief's H1 design intent, "an owner whose building has been
profitable for a year and is staffed to its ceiling orders an expansion through the existing
construction system, paid from the owner's cash above the reserve", written as the first slice
of S10. Every measurement is on F7f's run, seed 20261023 (`out/f7f`, the same worlds as F7g's
run): the fresh world (day 0) and the checkpoints of days 365 and 730, read by two scratch scripts
in the git-ignored `packages/bench/out/`, `f4-owners.mjs` (→ `f4-owners.txt`) and `f4-streak.mjs`
(→ `f4-streak.txt`, a fresh 24-month run that keeps each building's run of profitable months).
No code has changed.

### 30.1 What the code does today

- **Construction is public only** (E3, D-074; `construction.ts`, `constructionModel.ts`). A
  `ConstructionProject` holds a country, a province, a definition, the labour cost
  (`totalCostRUSD`, the definition's `constructionCostRUSD`), the materials and a working-capital
  target; it has no owner and no payer. Each day, for each live project in id order, the phase
  buys the materials in the province's market from the sellers' lots, then hires idle eligible
  workers (not assigned to a building or institution) of the whole country, any profession, in
  block-id order, at each worker's paid wage, up to a crew cap of `constructionWorkers ×
  constructionProgressFactor` (the institutions' quality and overload); it withholds income tax.
  Everything is paid from the treasury (the D-165 batch guard) into the country's
  `construction-in-progress`, a country-only account subtype. On completion it creates a **new**
  state-owned building at level 1 (`createCompletedBuilding`), capitalises the work into
  `public-capital` and endows 30 days of upkeep as working capital. Nothing raises an existing
  building's level.
- **Nobody builds in the runs.** The country AI rejects construction actions ("AI public
  construction is not implemented", `ai.ts`); only the player can start a project. F7f's worlds
  hold no project. At most 32 projects may be live in the whole world
  (`MAX_ACTIVE_CONSTRUCTION_PROJECTS`), 32 terminated ones are kept, 256 history aggregates.
- **The owners are households.** All 19,612 buildings of the 1900 world are private (none is
  state-owned). A building's `ownerAccountId` is its owner block's household cash; 5,857 blocks
  own them. When a block retires, `reclassify.ts` moves its buildings to the recipient block.
- **Profit.** At each month-end, `runProfitDistributionPhase` (`profit.ts`, M5a) books each
  building's period net (sales less inputs, wages, upkeep and business tax) into retained profit
  and pays the owner 50 % of positive retained profit (`DEFAULT_PRIVATE_PAYOUT_RATE`), capped by
  the building's operating cash. Only the latest closed period keeps its account totals
  (`MAX_DETAILED_PERIOD_SUMMARIES` = 1): **nothing records whether a building was profitable for a
  year**, so the rule needs new saved state.
- **"Staffed to its ceiling" and the market.** The staffing ceiling (F7f: the profitability rule
  alone) is saved per building below 1; the assigned workers come from the employment list; the
  month's mean utilisation ū (`peekMonthUtilisation`, F2's record, reset on day 1 of each month)
  says whether the building made what it could (the margin and stock-cover rule).
- **The reserve.** A household's reserve is `CASH_RESERVE_DAYS` (30) × its committed cost a day
  (`demandSystem.ts`), computed in the day's demand plan and not stored.

### 30.2 What the measurements show

**Where the owners' money is** (bn RUSD; the cash above each block's 30-day reserve in brackets):

| Owner blocks' profession | Blocks | Buildings | Persons, day 0 (M) | Day 0 | Day 365 | Day 730 |
|---|---:|---:|---:|---:|---:|---:|
| capitalists (upper) | 1,484 | 11,193 | 11.6 | 1.36 (1.26) | 24.37 (24.07) | 33.51 (33.24) |
| shopkeepers (middle) | 1,158 | 1,974 | 84.2 | 14.18 (13.41) | 14.41 (12.90) | 9.79 (8.10) |
| farmers | 1,066 | 3,235 | 160.5 | 7.17 (6.22) | 0.57 (0.34) | 0.26 (0.11) |
| peasants | 1,193 | 2,163 | 563.5 | 5.49 (3.16) | 0.59 (0.45) | 0.34 (0.26) |
| academics, medics, aristocrats, laborers | 956 | 1,047 | 22.9 | 1.41 (1.22) | 0.94 (0.78) | 0.57 (0.48) |
| **Buildings' operating cash** | | 19,612 | | 31.54 | 8.10 | 4.94 |
| Buildings' retained profit, sum | | | | 0.00 | −23.30 | −26.34 |

- **H1 holds where the brief put it.** The upper stratum's cash rises from 1.52 to 33.69 bn in two
  years, and 33.65 bn of it is the capitalists' who own 57 % of the buildings; almost all of it
  is above their reserve. The buildings themselves run their cash down (31.5 → 4.9 bn) and carry
  losses in aggregate: the profitable ones pay half their profit out every month, the others
  lose. **The money to invest is the owners', not the buildings'.** This differs from program
  §5.1's wording for H1 ("owners reinvest retained profit"), and agrees with the brief ("paid from
  the owner's cash above the reserve"); §30.4 follows the brief (Q107).

**Who would qualify** (private buildings with hired jobs, by `f4-owners.mjs`; the one-month
filters only, since one world has one month of profit):

| Filter, applied in turn | Day 0 | Day 365 | Day 730 |
|---|---:|---:|---:|
| Hired jobs (R defined) | 18,821 | 18,821 | 18,821 |
| Ceiling 1 | 18,821 | 14,729 | 14,354 |
| Staffed ≥ 98 % of its jobs | 10,137 | 9,292 | 9,871 |
| The month's ū ≥ 0.95 | – | 7,116 | 6,828 |
| The last month's net > 0 | – | 2,465 | 1,528 |
| R ≥ 1 | 9,007 | 2,465 | 1,527 |
| Owner's cash above the reserve pays one level (in id order) | 1,036 | 686 | 437 |

**With the year of profit** (`f4-streak.mjs`: the same 24 months replayed, each building's run of
consecutive profitable months kept from the month-end allocations; the filters in the order of
§30.4):

| On the first day of | 1901 | 1902 |
|---|---:|---:|
| Buildings with a run of at least 1 / 6 / 12 months | 5,689 / 3,267 / 2,261 | 3,068 / 2,178 / 1,774 |
| + ceiling 1 | 2,255 | 1,737 |
| + staffed ≥ 98 % | 1,484 | 1,336 |
| + the month's ū ≥ 0.95 | 1,162 | 1,008 |
| Expected return a year on a level (run's mean net × 12 ÷ level ÷ cost), p10 / median / p90 | 6.3 % / 21.5 % / 63.5 % | 9.0 % / 22.8 % / 173 % |
| … of which at least 5 % a year | 1,105 | 968 |
| + the owner's cash above the reserve pays one level (owners in turn, id order) | **365** | **320** |
| Those levels' cost (of which labour), bn RUSD | 4.80 (3.60) | 3.20 (2.91) |
| By sector, passing ū / payable | services 633 / 257, agriculture 447 / 58, manufacturing 49 / 27, energy 16 / 16, textiles 7 / 7 | services 608 / 239, agriculture 291 / 15, manufacturing 81 / 55, textiles 23 / 10 |

- **The rule would fire, at a size that matters and is not absurd.** About 300 to 370 levels on
  the first eligible day, 3 to 5 bn RUSD, most of it wages to idle workers: against the upper
  stratum's saving of about 16 bn a year and the households' consumption of about 77 bn a year
  at month 24. Later months order fewer (a building orders at most one level a year, §30.4).
- **The returns are high, so the 5 % test (Q105) removes few** (57 of 1,162 and 40 of 1,008);
  it stops the buildings that earn little, not the bulk.
- **Who expands is services and farms, the sectors whose output still sells**; textiles, mining
  and food processing barely appear, because their margins or their stock cover hold them below
  full output (diagnosis §9 Q86, Q87).
- **The owners' cash limits it**: about two-thirds of the qualifying buildings cannot be paid for
  from their owners' cash above the reserve, most of all the farms (58 of 447 payable in 1901),
  whose owners are farmers and peasants (their cash falls from 12.7 to 0.6 bn in two years).
- One seed, measured on F7f with no expansion happening; with F4 the profits, cash and markets
  move, so the long runs decide.

**The construction system cannot build a level within the game.** The crew cap
`constructionWorkers` is 4 for 68 of the 78 buildable definitions and 3 to 40 for the others (the
P5b generator writes 4, `build-goods-1900.mjs`; P2b scaled the older ones,
`build-money-calibration.mjs`). A level costs 3.4 to 14.3 M RUSD of labour (sector medians 3.4 M in agriculture
to 12.3 M in services: a level's yearly reference wage bill, 1,000 jobs, × P2b's capital per job
in years) plus 20 % in materials. At the laborers' reference wage (6,860 RUSD a year) a crew of
four needs **45,625 to 164,024 days (the sector medians), 125 to 450 years**, for one level. The
player's public construction has the same fault today; nobody has met it because nobody builds.
The mean level's labour is about 1,170 worker-years at the laborers' wage: built in a year, it
employs about as many people as the level will.

**The construction phase does not scale to hundreds of projects.** Measured on the day-730 world
(20,751 blocks, 36,715 employment rows): `constructionIdleWorkersByBlock` takes 185 ms per call
(one per country with a live project; it recounts each block's eligible workers without the
day's block totals), and each project copies, filters and sorts every block (0.9 ms) and scans
the buildings in validation. With a few public projects that is nothing; with the hundreds of
live expansions the table above implies (a level takes about a year, §30.4), it would cost
seconds a day.

### 30.3 What differs from the brief

1. **"The existing construction system" needs three changes to carry the rule**: a private
   payer, a project that raises an existing building's level, and a pace that finishes a level in
   a stated time (the crew cap above). The first two are the brief's; the third is a defect in
   the existing system (Q106).
2. **Program §5.1 and the brief name different payers** (retained profit against the owner's
   cash); the measurements favour the brief's (Q107).
3. **S10's brief says S10 deletes the S1 closure** ("This replaces the investment closure of S1;
   delete that code"), while the S1 brief says "write it so S10 extends it". The two agree if the
   decision rule is the part S10 replaces (its firms compare a return with a cost of funds) and
   the construction mechanics (an expansion project, a private payer, the pace) are the part it
   keeps. §30.4 is written that way: the rule in its own module, the mechanics in the
   construction system.

### 30.4 The rule proposed

1. **The profit record** (new saved state, `economy/investment.ts`). At each month-end, after the
   profit allocation, each private building's run is updated from that allocation's period net
   (after tax): a month with net > 0 adds one month and its net; a month with net ≤ 0 ends the
   run; a completed expansion ends it too, so a building orders at most one level a year. Saved as
   a list ascending by building id, `{ buildingId, months, netSumRUSD }`, only for runs of at least
   one month (the pattern of the staffing ceilings).
2. **The order** (month-end, after the record). A private, operational building is a candidate
   when all hold:
   - its run is at least 12 months (`EXPANSION_PROFITABLE_MONTHS`, the brief's year);
   - its staffing ceiling is 1 and its assigned workers fill at least 98 % of its jobs
     (`EXPANSION_STAFFED_SHARE`, PROVISIONAL: the employment refresh rounds to whole workers);
   - the month's ū ≥ 0.95 (`EXPANSION_MIN_UTILISATION`, PROVISIONAL): it sold what it could make,
     so neither its margin nor its market's unsold stock held it back (Q105);
   - the expected return of one more level is at least the required return (Q105): the run's mean
     monthly net × 12 ÷ the building's level, ÷ the cost of one level (labour cost + materials at
     today's market prices) ≥ `EXPANSION_REQUIRED_RETURN_PER_YEAR`, PROVISIONAL, 0.05 (S10 replaces
     it with its cost of funds);
   - nothing physical forbids it: no live expansion of the building; a farm's province still has
     land of its use (the land factor's diminishing returns then lower R by themselves); an
     extraction building's deposit is not exhausted; a hydro station's province has room
     (`hydroRoomPerDay`).

   Each owner block's candidates are taken in order of expected return (highest first, ties by
   lowest building id), and a level is ordered while the owner's household cash, less its reserve
   (`CASH_RESERVE_DAYS` × the block's committed cost a day, computed for the candidates' owners at
   the month-end's smoothed prices) and less the cost still unpaid on its live expansions, covers
   the level's cost. Owners are processed in block-id order; one owner's orders do not depend on
   another's.
3. **The project.** `ConstructionProject` gains `kind: "public" | "expansion"`. An expansion names
   its building from the start (`buildingId`), and its payer is that building's owner at each
   payment (so it follows `reclassify.ts` when the owner block retires; no payer is stored). Each
   day the project buys its materials, then pays its wages, from the owner's household cash, with
   the same batch guard as the treasury (D-165, generalised to the payer's account). Income tax on
   the wages as today. On completion the building's level rises by one, the employment is marked
   for refresh (the new jobs are vacancies at ceiling 1), the run ends; no new building, no
   working capital (the owner's building has its own cash). The player's cancel and pause actions
   reject an expansion (it is not the state's). A project that cannot pay waits (Q110).
4. **The pace** (Q106). An expansion's labour spend a day is at most its labour cost ÷
   `EXPANSION_BUILD_DAYS`, PROVISIONAL, 365 days: it hires idle eligible workers of its province
   first, then of the rest of the country (Q109), in block-id order, until the day's spend is
   reached. So a level takes a year when the labour is there and longer when it is not; the crew
   follows the wages paid instead of a fixed count. Public projects keep the crew cap: changing
   it changes the Construction screen, which shows the crew (`constructionWorkers` in the
   snapshot's project types and in `constructionPreview.ts`), and the protocol. Their pace is
   recorded as item C16 (§17) for S9, whose roads, railways and ports are construction projects.
5. **Accounting** (Q108). Two transaction kinds with their structure checks:
   `expansion-wage` (owner household cash credit, owner household `owner-equity` debit; workers'
   cash debit, `wage-income` credit) and `expansion-material-purchase` (owner cash credit and
   equity debit; seller's operating cash debit and `sales-revenue` credit). The capital is not
   booked as an asset, as no private building's capital is today; the owner's booked equity falls
   by what it pays and the building's level carries the value. Designated cash is unchanged by
   every posting.
6. **Cost** (§30.6). The construction phase computes the idle workers once a day for every
   country with a live project, from the day's block totals, and keeps the projects, blocks and
   buildings in maps by id (validation too). The world cap becomes one live expansion per
   building, with the public cap of 32 unchanged.
7. **Player-facing and AI.** No lever in F4: the rule is the same for every country's owners and
   the player has none the AI lacks (business tax, which the AI sets, already moves the period net).
   The snapshot's `constructionProjects` leaves expansions out, so the Construction screen and the
   protocol are unchanged (Q111); the worker bundle is rebuilt. Left for S5 and S6 (handbook §8,
   S1 leaves figures, indicators and events): an indicator `country.private-investment` (RUSD a
   year, flow, explained by sector and province) and an event type for a completed expansion,
   both recorded in this plan, neither built. The bench's flow of funds adds investment spending
   by holder class and the number of live, waiting and completed expansions.
8. **Versions** (Q112). Schema 37 → 38 (the profit record and the project's new fields; F4-build
   saves are rejected, not migrated), simulation 0.35.0, data v18 unchanged (the constants are in
   the simulation), protocol 26 unchanged.

### 30.5 Tests first (`packages/tests/src/economy/investment.test.ts`, new; and `construction.test.ts`)

1. **The record.** A building with net > 0 for 12 closed months has a run of 12 with the sum of
   its nets; one month at a loss ends it; a completed expansion ends it.
2. **Cause isolation, the order.** On a small fixture: a building profitable for 12 months,
   staffed, at ū = 1, whose owner holds cash above the reserve, orders one level; the same
   building with 11 months, with ū = 0.9 (stock cover), with a ceiling below 1, with an expected
   return below the required one, or with an owner whose cash above the reserve is below the cost
   (including the unpaid cost of a live expansion) orders nothing. Two candidates of one owner
   are ordered by return.
3. **Cause isolation, the money.** Over the project's days the owner's cash falls by exactly the
   wages and materials paid; the workers' cash rises by the wages less income tax, the treasury by
   the tax, the sellers' cash by the materials; designated cash is unchanged every day; the
   materials leave the market's lots; on completion the level is one higher and its new jobs are
   vacancies.
4. **The pace.** With enough idle workers a level completes in 365 days (± one day of rounding);
   with a tenth of the labour it is about ten times slower; the workers of the project's province
   are hired before those of the rest of the country (Q109); a public project is unchanged
   (Q106).
5. **The payer follows the owner.** The owner block retires during a project: the recipient block
   pays from then on.
6. **Rejected actions.** The player's cancel and pause of an expansion are rejected; the snapshot
   lists no expansion.
7. **Determinism and save.** Two runs, equal hash; a save with a live expansion and a profit
   record round-trips to an equal hash; a save with an invalid record (unknown building, months
   below 1, non-finite sum) is rejected.
8. **Older tests.** `construction.test.ts` (15 tests) covers the public phase, which keeps its
   behaviour; it must pass unchanged. Any older test that fails because of F4 is reported before
   it is touched (the standing rule).

Then the touched suites, the two 24-month runs (seeds 20261023 and 20261024) against F7f, the
probes on days 365 and 730, the timing (§30.6), the records and the full suite.

### 30.6 Cost

- **Month-end:** one pass over the buildings (19,612) for the record and the candidates, and one
  demand-plan call per candidate's owner (at most 5,857) for the reserve: a few ms, measured.
- **Daily:** the construction phase with N live expansions. `perfPhases 2 12` and `0 32` start
  from day 0, when no building has a 12-month run, so they cannot see it; they are run as usual
  (alternated with the parent, expected unchanged), and the phase is timed on the F4 run's
  day-730 checkpoint, which holds the live expansions, three runs, reported with N. The target is
  that the phase stays a small part of the day (a few ms per hundred projects), within the
  ordinary-day ceiling of 1,042.6 ms that S1 must keep.

### 30.7 Questions

**Q105. The trigger.** (a) **The brief's year of profit and full staff, plus ū ≥ 0.95 and an
expected return of at least 5 % a year on the cost of a level**; (b) the brief's rule and ū only;
(c) the brief's rule only. **Recommended: (a).** Without ū a building whose output already sits
unsold expands into a glut; without a return test a building that earned one RUSD a month for a
year would spend ten million. The return test is the seed of S10's "return against the cost of
funds". Measured (§30.2), it removes 57 of 1,162 qualifying buildings on 1 January 1901 and 40 of
1,008 a year later; ū removes 322 and 328.

**Q106. The pace of construction.** (a) **A spend-rate rule for expansions: the labour cost ÷ 365
days at most a day, the crew following the wages; public projects keep the crew cap, and their
pace (125 to 450 years a level) is recorded as item C16 for S9**; (b) the same rule for every
project, public ones keeping their institutions factor: one rule for one system, but the field
`constructionWorkers` then has no reader and goes from the definitions, the two generators, the
snapshot's project types, the preview and the Construction screen (data v19, protocol 27, app
work, and the two tests that assert it, `construction.test.ts:181` and `:634`); (c) regenerate
`constructionWorkers` in the data from the cost and a build time (data v19), for both. **Recommended:
(a).** It is what F4 needs, inside S1's scope (no screen); (b) is right for the game but is a change
to the player's construction, which S9 rebuilds; (c) still ties the pace to a count of workers
whatever their wage.

**Q107. Who pays.** (a) **The owner's household cash above its reserve (the brief), tested at the
order against the whole cost and the unpaid cost of its live expansions, then paid day by day**;
(b) the building's own cash first, then the owner's (program §5.1's "retained profit"); (c) the
owner moves the whole cost to the building at the order. **Recommended: (a).** The money is the
owners' (33.5 of 33.7 bn of the upper stratum at month 24), the buildings hold little and need it
as working capital, and (c) leaves money idle in a building that could spend it on inputs.

**Q108. The accounting.** (a) **No capital asset: the owner's booked equity falls by what it pays,
as for every private building today**; (b) a building-owned work-in-progress and a new
fixed-capital asset, capitalised at completion. **Recommended: (a).** (b) is S10's balance sheet
(firms with assets and debt); in S1 it would be the only private capital on the books.

**Q109. Whom a project hires.** (a) **Idle eligible workers of its province first, then of the
rest of the country, in block-id order, any profession, at their paid wage**; (b) as today, the
whole country in block-id order. **Recommended: (a).** Today the first provinces by id get every
job; with (a) the wages go where the building is.

**Q110. A project that cannot pay.** (a) **It waits; after 365 days with no progress it is
abandoned and what was spent stays spent** (the owner's equity has already fallen; nothing is
written off); (b) it waits for ever. **Recommended: (a)**, so that no project holds a building's
one expansion slot for ever.

**Q111. What the player sees in F4.** (a) **Nothing new: the snapshot leaves expansions out, the
indicator and the event are recorded for S5 and S6, the bench reports them**; (b) list them in the
Construction screen (protocol 27, app work, strings). **Recommended: (a).** S1 adds no screen
(brief, "Out of scope"); a feature the player cannot act on belongs to S5's legibility.

**Q112. Versions.** (a) **Schema 37 → 38 (a second schema bump in S1), simulation 0.35.0, data v18
and protocol 26 unchanged**; (b) the same with simulation 0.34.0 kept, as Q93 did for F7e.
**Recommended: (a)**: F4 changes the save and the results; the hash pins move once at the close
either way (Q6).

**Progress (2026-11-20, for the next session):** F4's plan note written; Q105 to Q112 wait for
the designer. No code changed.

### 30.8 Result: the materials crowd out house building (2026-11-20)

F4 is built as approved (commits `6b45c2e`, `f45a529`, `199d6ec`; schema 38, simulation 0.35.0).
Its two 24-month runs have no failed day and are **worse than F7f in year 2 on both seeds**
(unemployment at 24 months 7.9 % and 7.2 % against 7.5 % and 6.8 %; household consumption at
month 24 3.61 and 5.21 against 6.39 and 7.30 bn a month). Diagnosis §9 ("F4") isolates the cause
with four 20-day variants from F4's day-365 world: **the expansions' material purchases**, not
their wages. An expansion buys all its materials first, after the day's market, from the lots
left; construction materials are the residential builders' input, so the builders cannot make
dwellings and households cannot buy them. The purchase rations the next day's buyers without
reaching the price. So I stop here (standing rule).

**Departures from §30.4** (found while building): (1) a household's day's income is measured
as its change in cash, so an owner's payments would have read as a fall in its income and cut
its consumption; the day's payments by each owner block are added back
(`updateHouseholdIncomeAndHousing`, a regression test shows the difference); (2) an expansion
hires a block's workers in one step (the same wages; the per-worker loop of public projects cost
more than the rest of the phase with hundreds of projects); (3) inside the integrated day the
phase leaves the whole-finance checks to the day's invariants, as the business-tax phase does;
(4) `construction.test.ts`'s compaction fixture needed the two new fields on its project literal
(`kind`, `lastProgressDay`), with no assertion changed; (5) the "a tenth of the labour" pace
test of §30.5 is replaced by "with idle labour to spare a day's wages are the labour cost ÷ 365"
(the small fixture cannot ration its idle labour); the province-first test uses the M5 sample.

**Cost** (smoke test on the 1900 world, `out/f4-smoke.mjs`, 1,288 expansions injected): the
construction phase takes 40 to 47 ms a day after the bulk hiring (113 to 195 ms before), about
3 ms per hundred live expansions; the month-end order 124 ms with 19,612 runs. The timing
alternated with the parent and the full suite are not yet run.

#### 30.8.1 Questions

**Q113. The materials.** (a) **An instrument, E23, before any change: an expansion buys its
materials at the pace of its wages** (at most the materials' quantity ÷ 365 a day, in the same
phase), so a level's demand for construction materials and machinery is spread over its year and
the residential builders compete with it day by day; both seeds, 24 months, scratch worktrees, no
code committed; then the decision. (b) E23 and E24: E24 buys the materials through the day's
market clearing (as producers' input demand), so price rations them; a larger change (the market
phase, item C1's area). (c) Keep F4 as built and go on to F6. (d) Revert F4.
**Recommended: (a).** It is the smallest change that keeps the approved design (the spend-rate
rule of Q106 applied to materials as to wages), and it tests the mechanism the isolation found.
(b) is the structural answer if (a) is not enough, since a purchase outside the clearing can
never draw supply by its price; it touches the market phase, so I would bring it as its own plan
note.

**Progress (2026-11-20, for the next session):** F4 built and run; Q113 waits for the designer.
Scratch outputs: `packages/bench/out/f4`, `f4-s2`, `f4-isolate.mjs` and its `f4-iso-*.txt`,
`f4-smoke.mjs`, `f4-production.txt`, `f4-months.mjs`.

### 30.9 E23: the materials at the pace of the wages (2026-11-21, no code committed)

E23 is in diagnosis §9 ("F4", E23). Buying the materials over the year, with the wages paid from
the first day, removes most of F4's year-2 loss on both seeds (24-month unemployment 7.6 % and
7.0 %, F4 7.9 % and 7.2 %, F7f 7.5 % and 6.8 %; household consumption at month 24 4.88 and 8.76 bn
a month, F4 3.61 and 5.21, F7f 6.39 and 7.30). Against F7f it is mixed: seed 2 is better on sales,
consumption and textiles, seed 1 worse; unemployment is within 0.2 points on both. Only 1 and 3
expansions have completed by month 24, so the runs measure the spending of investment, not yet
its capacity.

#### 30.9.1 Questions

**Q114. F4's materials.** (a) **Adopt E23 into F4**: tests first (an expansion buys at most each
material ÷ 365 a day; it pays wages before its materials are complete; a public project
unchanged), the change, the worker bundle, both seeds again (expected byte-identical to E23),
then the timing alternated with the parent and the full suite, the records; then F6. (b) E24
first: the materials bought through the day's market clearing, so price rations them (its own
plan note; the market phase). (c) Revert F4. **Recommended: (a).** It is the approved spend-rate
rule applied to materials as to wages, it removes the crowding out that the isolation found, and
the remaining difference from F7f is within the seeds' spread; the investment's capacity arrives
from year 3, which the ten-year run after F6 measures. (b) remains the structural answer if the
ten-year run shows the materials still rationing the builders.

**Progress (2026-11-21, for the next session):** E23 done on both seeds; Q114 waits for the
designer. Outputs: `packages/bench/out/e23`, `e23-s2`.

### 30.10 Result: E23 adopted (2026-11-21)

Q114 (a) is done. Commits `19abea4` (the rule and its tests) and `fd0c1d3` (the worker bundle);
simulation 0.35.0, schema 38, data v18 and protocol 26 unchanged. Diagnosis §9 ("F4", "F4
final") has the figures.

- **The rule** (`construction.ts`, documented there and at `EXPANSION_BUILD_DAYS`): an expansion
  buys at most each material's required quantity ÷ `EXPANSION_BUILD_DAYS` a day, and missing
  materials no longer hold back its wages; a public project buys all its materials first, as
  before.
- **Tests first** (`investment.test.ts`, four new, all failing before the change): the day's
  purchase is at most the quantity ÷ 365; wages are paid on a day when the materials are not
  complete; over the build year the materials complete (still arriving in its last days) and
  the level is finished within the test's bound of 365 to 368 days; a public project in the same phase still buys every
  material on its first day while the expansion processed before it buys one day's share. The
  older completion-time test passes unchanged; only its comment ("the materials first") was
  corrected. `construction.test.ts` passes unchanged. The touched suites: 150 of 151 pass; the
  one failure is the `economy-roundtrip` M3a digest, a Q6 pin (C7).
- **Both seeds are byte-identical to E23** (`funds.jsonl`, `funds.md`, `years.md`, both
  checkpoints by `cmp`; final hashes `ca23c842d829fbec` and `9f50ea64f0f907ba`), with no failed
  day. Against F7f at 24 months: unemployment 7.6 % and 7.0 % (7.5 % and 6.8 %); on seed 1 sales
  and consumption still lower, on seed 2 higher (diagnosis §9).
- **Cost.** The ordinary day and the month are unchanged within the spread (`2 12`: median
  1,103.7 against 1,093.7 ms at `697d741`; `0 32`: median 1,196.8 against 1,204.5 ms), both still
  above the 1,042.6 ms ceiling as F7f was. The construction phase with 702 live expansions takes
  about 47 ms a day on the day-730 checkpoint (6.7 ms per hundred).
- **Found: the materials lag the wages.** At day 730, 226 of the 702 live expansions (the first
  wave, ordered on 31 December 1900) have paid all their wages without having all their
  materials, all short of construction materials and machinery (135 above 90 %, 1 with none). A
  day without a lot is never made up. In that state the phase leaves the project "active" with
  the workers of its last wage day (the bench reports no expansion waiting for materials) and
  skips the abandonment check, so one whose market never has the goods would hold its
  building's expansion slot for ever. The state began on day 730, so the 24-month figures do
  not yet show its effects; the ten-year run would. E23's record that no expansion waits for
  materials is corrected in diagnosis §9.
- C16 (the public projects' pace) stays open for S9.

#### 30.10.1 Question

**Q115. The materials that lag.** (a) **The work keeps step with its materials**: an
expansion's wages on a day are at most what brings its labour's progress to its materials'
progress plus one day's share, so a day without materials slows the building instead of
leaving the wages done and the materials owed; and an expansion that cannot progress for want
of materials is reported as waiting for them, with no workers, and the abandonment rule applies
to it. (b) Catch-up: an expansion may buy up to what is due by its day (required × days since
it started ÷ 365, less what it has), so missed days are made up when lots return, plus the same
reporting and abandonment fix. (c) Only the reporting and abandonment fix. (d) Nothing now:
measure it in the ten-year run after F6. **Recommended: (a).** A crew cannot build with bricks
and machines it does not have, so the materials are what limits the work; (a) keeps the wages
and the purchases at the same pace with no bulk purchase, while (b) brings back buying many
days' materials at once when a market's lots return, the crowding that E23 removed. (a), (b) and
(c) change results (new runs of both seeds, the worker bundle; no schema change, the fields
exist); (d) leaves a hole in which a project can hold its slot without end.

**Full `pnpm test`** at `fd0c1d3`: 1,662 of 1,671 tests pass in 6,352 s. Six of the nine
failures are the Q6 hash pins (C7). The other three are schema-version assertions that still
expect 37 and get 38: `naming-audits.test.ts:217`, `local-currency-display.test.ts:576` and
`money-calibration.test.ts:369`. They broke with F4's schema bump (`6b45c2e`), and this is the
first full run since F7f; E23 does not touch them. They are left unchanged (Q116).

**Q116. The schema assertions F4 broke.** (a) Raise the three to 38, with a comment line
"Statecraft S1 (F4) 38: the private expansions and the buildings' runs of profit", in a separate
test commit. (b) Leave them for the close with the Q6 pins. **Recommended: (a)**: the bump is
deliberate and recorded, and a schema assertion left failing hides the next one.

**Progress (2026-11-21, for the next session):** Q114 (a) done and recorded; full suite run;
Q115 and Q116 wait for the designer. The next sub-stage after it is
F6 (informal work and a relief law, Q12), which starts with its own step 1 plan note. Scratch
outputs: `packages/bench/out/f4e`, `f4e-s2`, `f4e-compare*.txt`, `f4e-months.txt`,
`f4e-production.txt`, `f4e-timing/`, `f4e-cphase.txt`, `f4-cphase.mjs`, `f4e-lag.mjs`,
`f4e-lag2.mjs`.

### 30.11 Result: Q115 (a) and Q116 (a) (2026-11-21)

Both done. Commits `a75e6b0` (Q116: the three schema-version assertions at 38), `c49504e` (Q115:
the rule and its tests) and `87757c9` (the worker bundle); simulation 0.35.0, schema 38, data v18
and protocol 26 unchanged. Diagnosis §9 ("F4 final with Q115 (a)") has the figures.

- **The rule** (`runConstructionPhase`, documented there, at `constructionScarcestMaterialShare`
  and at `EXPANSION_BUILD_DAYS`): an expansion's wages on a day are at most what brings its
  labour's progress to its scarcest material's delivered share plus one day's share; one that
  can pay no wage for want of materials, its labour done or at that bound, is reported waiting
  for materials with no workers, the abandonment rule applies to it, and it completes on the day
  its last material is in. The scarcest material, not the materials' total, bounds the work: a
  crew short of machines cannot build with bricks alone. Missed purchases are not made up.
- **Tests first** (`investment.test.ts`, five new, all failing before the change): a day without a
  material stops the wages one day's share past it; the work resumes at its pace when the
  material returns; an expansion with no materials to buy waits after its first day and is
  abandoned after the abandonment period; one whose wages are paid with two days' materials owed
  waits for them and completes the day they are in; in that state with nothing to buy it is
  abandoned. Every older test passes unchanged; the economy and serialization suites: 369 of 370
  pass, the one failure the `economy-roundtrip` M3a digest (Q6 pin, C7).
- **Both seeds** run 730 days with no failed day (hashes `f2a613f5e0ef2397`, `8aca96b7a1a1e449`),
  equal to E23 through month 12. At day 730 (seed 1) no expansion has paid its wages with a
  material owed (E23: 226) and 433 of 635 wait for materials, reported as such; the expansions
  build at about a third of the planned pace, held back by machinery (574 of them). Unemployment
  at 24 months 7.7 % and 7.0 %. Seed 1's sales and consumption at month 24 rise towards F7f's;
  seed 2's fall to about half of E23's, from month 17 (not probed: no checkpoint).
- **Cost.** The construction phase with 635 live expansions: median 42.9 ms a day on the day-730
  checkpoint (6.8 ms per hundred, as E23). The ordinary-day windows run no expansion and were not
  timed again.
- **Observation for the ten-year run (no question now):** with the materials setting the pace,
  the 1900 world's machinery output decides how fast owners can expand; manufacturing ran at
  3.1 % of nameplate on day 730, most of it lost to its own inputs' supply. F6 does not touch
  this; the ten-year run after F6 shows whether expansions complete or are abandoned.

**Progress (2026-11-21, for the next session):** Q115 (a) and Q116 (a) done and recorded; the
full suite at `87757c9`: 1,670 of 1,676 tests pass in 6,730 s, the six failures the Q6 hash pins
(C7). The next sub-stage is F6 (informal work and a relief law, Q12), which starts with its own
step 1 plan note. Scratch outputs: `packages/bench/out/q115`, `q115-s2`, `q115-compare*.txt`,
`q115-months.txt`, `q115-lag*.txt`, `q115-goods.txt`, `q115-production.txt`, `q115-cphase.txt`,
`q115-lag.mjs`, `q115-goods.mjs`.

---

## 31. F6 plan note: informal work and relief (2026-11-21, before any change)

The task is diagnosis F6 (H2; plan Q12, Q26, Q58, Q60). The brief's design intent: a person
without a wage job does low-productivity work that produces something real, on the block's land
in the countryside and as casual services sold in the local market in towns; relief is a law,
paid from the treasury through the existing welfare path and tested against the committed
basket. Q26 asked that relief be added only if the evidence still asks for it after F1 to F5, and
Q60 that the buffer-stock question be decided with F6.

Every measurement is on the run of F4 final with Q115 (`out/q115`, seed 20261023): the
checkpoints of days 365 and 730, and the fresh world for day 0. Three scratch scripts in the
git-ignored `packages/bench/out/` read them: `f6-measure.mjs` (→ `f6-measure.txt`),
`f6-commerce.mjs` (→ `f6-commerce.txt`) and `f6-farms.mjs` (→ `f6-farms.txt`). "Hungry" means a
food sufficiency below 0.9 (diagnosis Q22 (c), still open); "below the basket" is the P7 measure.
No code has changed.

### 31.1 What the code does today

- **Welfare** (`fiscal.ts`, its second pass). Each day the country pays its welfare budget ÷ the
  days of the year, from the treasury's cash above its reserve target, to every block at or below
  the wealth ceiling, in proportion to persons. The ceiling is 99 in all 67 countries, so this is a
  payment per head to everyone; nothing tests need. Since F3 the welfare budget is met before the
  institutions' posts (Q48). Every country opened with a budget of 0; the AI sets it.
- **Laws** (`politics.ts`, `politicsActions.ts`). `LAW_SLOTS` holds nine slots, seven of them
  implemented, with twenty laws. A regime template names a default law per slot (0 is none). The
  1900 world reads `historical/p7/politics_1900.json`, and each country's 1900 laws are in
  `historical/p5b/countries_1900.json`, each written by its generator. A law carries typed fields
  for its slot (tax bounds, suffrage, minimum wage, working week, schooling floor, health staff,
  currency regime), an administrative load and authored stances of the seven interest groups. No
  slot or law concerns welfare. The data validator and the save decoder require every slot in each
  regime's defaults and in each country's laws.
- **The AI** (`planCountryActions`, `ai.ts`) sets income tax and the welfare budget, nothing else.
  Its relieve-hardship goal fires when at least 5 % of its persons have gone 7 days or more with
  an unmet subsistence need, or mean militancy is at least 0.15. The goal raises the welfare
  budget to at least a quarter of the tax revenue, annualised from the last month. Restoring
  solvency comes first. `validateCountryAction` rejects every law proposal from the AI ("AI law
  proposals are not implemented in M8"), and `politics.test.ts` asserts that rejection.
- **The interface.** The snapshot lists every slot of `LAW_SLOTS` with its options. `slot` is a
  string, so a new slot changes no type. The Politics screen shows each slot under a label from
  its own table (`SLOT_LABELS`) and proposes through the same validator.
- **Informal work: none.**
  - Peasants and farmers are self-employed (`isSelfEmployedProfession`). Wherever their province
    has a farm their block owns, all their eligible workers count as employed and share its
    residual (work-sharing, `measureLabourMarket` R2).
  - A farm's labour term is `staffing^0.6`, with staffing capped at 1 (`production.ts:559`), so
    the sharers beyond its jobs add nothing to output.
- **The land** (P5, `land.ts`). A farm's output ∝ staffing^0.6 × (hectares per level)^0.4 ×
  weather × technology. World creation divides each farm's technique by its 1900 land factor, so
  day 0 keeps the calibrated output (`normaliseFarmTechniques`).
- **Town services and the retail margin.**
  - Personal services (made by the personal-services and medical-practice buildings) and commerce
    (trading houses and shops, which use paper) are non-storable and non-tradeable.
  - Households want them as goods only in the comfort and luxury tiers (wealth level 25 and up).
  - But every purchase by a town household also buys `urban share × margin` units of commerce and
    of transport services in the same tier (`householdDemand.ts`; `retailPrice` in
    `demandSystem.ts`). The retail margin is a real purchase; for food it is part of the
    subsistence tier.
- **The market** sells each lot its pro-rata share of what clears (D-133). Only buildings own lots
  (`StockLot.ownerBuildingId`), so nothing else can sell.

### 31.2 What the measurements show

**Hunger rises by 73 % in year 2, and it follows the lower stratum's income** (lower stratum):

| | Day 365 | Day 730 |
|---|---:|---:|
| Hungry (food sufficiency < 0.9) | 235.1 M (19.0 %) | 407.0 M (32.8 %) |
| … laborers / attendants / peasants | 9.1 % / 77.7 % / 15.4 % | 41.8 % / 76.9 % / 13.1 % |
| Below the basket (P7) | 74.9 % | 82.0 % |
| Income, bn RUSD a year | 137.5 | 89.9 |
| Gap: committed basket at smoothed prices − smoothed income, bn RUSD a year | 44.3 | 74.4 |
| Cash, bn RUSD; of which held by the hungry | 45.3; 0.11 | 51.0; 0.06 |

1. **The hungry cannot buy the basket, and most of them have jobs.**
   - On day 730 almost none of the hungry lower stratum has an income that covers its committed
     basket at local prices. Median income ÷ the basket's cost: laborers 0.52, attendants 0.06,
     peasants 0.57.
   - Hungry laborers live in blocks with jobs. In blocks with at most 10 % of their eligible
     workers unassigned, 59.4 % of 376.3 M persons are hungry, at 33 RUSD a head a year. In blocks
     with more idle workers, 9.2 % of 202.5 M are, at 235 RUSD: the high-wage provinces, where the
     employed carry the idle. Attendants: 95.2 % of 62.5 M against 57.9 % of 60.1 M.
   - **H2's premise, a lost wage with nothing to replace it, is not where the hunger is. The
     working poor are.** Unemployment is 7.7 % (35.6 M), inside the band.
2. **In towns the basket is mostly retail margin.**
   - The margins' share of the committed basket's cost on day 730: attendants (urban share 0.74)
     90.0 % (commerce 47.3 %, transport services 42.7 %); laborers (0.12) 56.5 % (26.3 %, 30.2 %);
     peasants 0.1 %.
   - Food sits at the lower price bound (grain in 49 of 63 markets, produce 61, livestock 55,
     clothing 60), while commerce sits at the upper bound in 32 markets and transport services in
     53. A town household pays several times the food's price to have it sold and carried.
   - In those markets the desired quantity (before funding) exceeds the makers' capacity by 11.6 M
     units of commerce a day and 11.4 M of transport services. The idle lower-stratum town workers
     there (1.6 M and 5.4 M) would close the gaps at 7.1 and 2.1 units a worker a day; the formal
     makers make 59.4 and 45.0.
   - **Personal services are the opposite case**: at the lower bound in 53 of 63 markets, wanted
     only by the 101.9 M persons at wealth level 25 or more, their makers at a mean ceiling of
     0.62. Casual personal services would only take sales from them.
3. **The treasuries cannot relieve the gap.**
   - The lower stratum's gap is 74.4 bn RUSD a year on day 730, against all 67 treasuries' tax
     revenue of 2.53 bn a year (29 times; 13.6 times on day 365) and their cash of 0.99 bn.
   - China's gap is 115 times its revenue, Russia's 192, Britain's 9.7, Germany's 5.1. The
     institutions are funded at 12 % of their appropriations (the means share).
   - Welfare paid is 0.80 bn a year, per head to everyone. Relief from the treasury can redirect
     that money, but not close the gap: income tax on wages is the only revenue (diagnosis §2.5,
     C10).
4. **The family farms' idle hands.**
   - On day 730 the peasant blocks that own farms have 82.0 M work-sharers beyond 123.3 M jobs
     (0.75 per job at the median); the farmers have 31.6 M beyond 28.4 M. Today they add nothing.
   - Counted as labour with the P5 elasticity, they would raise those farms' output by 36 % and
     54 % if day 0 were not normalised.
   - With day 0 kept at its calibrated output, as the land factor is, the rule's output on day 730
     would be 3.4 % below today's on peasant farms and 0.5 % below on farmers'. Peasants have left
     the land: 93.8 M sharers on day 0, 82.0 M on day 730.
   - So the rule acts at the margin: leaving the land costs output and coming back adds it, each
     with diminishing returns.
5. **The cash is not with the poor (Q60).**
   - The top 5 % of lower-stratum persons hold 52.7 % of its 51.0 bn, and the top 25 % hold 99.7 %.
     The hungry hold 0.2 RUSD a head, the others 61.1. Upper-stratum cash is 32.8 bn, middle 21.7.
   - E17 and E18 made households spend more: the middle and upper strata's propensity at 0.94,
     then also wealth drawn down at 25 % a year. They left unemployment at 24 months unchanged
     (12.4 % and 13.3 % against F7c's 13.0 %; diagnosis §9 Q85).
   - A buffer-stock rule would spend the fed blocks' cash on their own consumption. It would not
     reach the hungry.
6. **Found, not F6's** (items C17 and C18, §17):
   - The middle stratum is hungrier than the lower (63.7 % on day 730), and 30 % of its hungry
     could buy the basket: a question of supply or of the demand plan, related to C12.
   - The AI's hardship test counts any unmet subsistence item, so it fires for 95 % of persons on
     day 730, capitalists included.

### 31.3 What differs from the brief

1. **H2's premise is not where the hunger is** (§31.2, 1). The hungry are mostly employed at wages
   below the basket. Informal work and relief still apply, but through lost wages they reach few
   of the hungry.
2. **Relief cannot be funded at the scale of the gap** (§31.2, 3). A relief law can decide who
   receives the welfare budget a treasury can pay, but not raise that budget.
3. **Town casual work should sell commerce and transport services, not personal services**
   (§31.2, 2). Plan §2 F7 named personal services and commerce as candidates; the measurements
   choose the two retail-margin services.
4. **"The block's land."** A block holds no land: a province's land is shared among its farm
   buildings (P5). The block's land is therefore the land of the farms the block owns. A laborer
   block owns none; its way to the land is the existing household move into the peasants'
   profession (F5 rule 2), which the rural rule makes pay.
5. **Only buildings can sell in a market.** Town casual work needs a seller the market does not
   have.
6. **A relief law needs a tenth law slot.** `LAW_SLOTS` holds the nine slots of the archived
   GDD's politics rules (v2.19 §9.2). Program §7.10 lists "welfare and relief" among the law areas
   S14 builds on. The tenth slot is recorded at the close with its decision entry, and GDD C5 is
   corrected then (Q16).

### 31.4 The rules proposed

Three sub-stages, each its own task (tests first, the change, both seeds, the records, stop), as
F7's were (Q63).

**F6a. The family works its own land** (rural; the farm factor in `production.ts`, `land.ts`).

1. A land-using farm owned by a block of a self-employed profession (peasants, farmers) counts
   the owner block's work-sharers as labour. Its labour term becomes `(s + σ)^α` instead of `s^α`:
   - `s` is today's staffing (at most 1);
   - `σ` is the owner block's work-sharers (eligible workers − workers assigned anywhere) ÷ the
     jobs of all its farms;
   - α is `FARM_LABOUR_ELASTICITY` (0.6).
   The land is unchanged, so each added hand adds less (diminishing returns).
2. Day 0 keeps the calibrated 1900 output. World creation also divides each such farm's
   technique by `((s₀ + σ₀) ÷ s₀)^α`, as it already does for the land factor (D-143 §1).
3. The residual goes to the owner block as today. F5's floor (value added on the land ÷ the
   workers on it) reads the larger or smaller output by itself.
4. Intended effect: a family that loses members to the towns loses output, and one that takes
   them back gains it, each by the marginal product. A laborer household weighs that income when
   it moves (F5 rule 2). This is F5's rule 4, left to F6.
5. No new state. `σ` is derived each day from the block totals and the employment list, cached
   with the capacities; the techniques are set at world creation, as today.

**F6b. Casual trade and carrying in towns** (with its own plan note before code).

1. A lower-stratum town worker without a job sells commerce or transport services in the block's
   market. The worker is a wage profession's eligible worker not assigned, × the block's urban
   share. There is no input and no capital, and productivity is low: PROVISIONAL, with a source
   to search (informal against formal productivity; town surveys near 1900).
2. The sales are pro rata with the formal makers' lots at the market price (D-133), and unsold
   services are lost. The revenue is the block's income, not a wage (no income tax). Income per
   casual worker therefore falls as more crowd in, or as the price falls from the bound.
3. A casual worker counts as employed (self-employed, as for work-sharing).
4. The seller, two candidates:
   - one building per town block of a lower-stratum wage profession (3,016 blocks in 1,595
     provinces on day 730), sized each day by the block's idle town workers, owned by the block
     and paid its residual, like a family farm;
   - or a household seller in the market (`StockLot` and settlement).
   F6b's note chooses between them with the code read and a prototype measured, and says how the
   casual workers divide between the two services.

**F6c. A poor-relief law** (the shape approved in Q12).

1. A tenth law slot, `welfare` ("Welfare and relief"), with one law, **poor relief**: relief of
   households whose income does not buy the subsistence basket, means-tested by local officers.
   0 is no law.
2. With poor relief in force, the fiscal phase pays the day's welfare budget to the blocks whose
   smoothed income is below their committed basket. Each block receives in proportion to its gap,
   and at most its gap; what the gaps do not use stays in the treasury.
   - The committed cost is the one the day's demand plan already computes for every block, at
     smoothed prices.
   - The budget is still the fiscal policy's (the player's or the AI's); the law decides who
     receives it.
   - Without the law, today's rule applies. The reserve floor and the order before the posts
     (Q48) are unchanged.
3. The law's administrative load and the interest groups' stances are authored, PROVISIONAL, like
   every M8 law's (S14 derives stances).
4. 1900 defaults. A country has poor relief on 1 January 1900 where a national or general poor
   law was in force, from the statutes, with sources. Candidates to verify: England and Wales
   1834, Scotland 1845, Ireland 1838; the German Empire's settlement law of 1870; Denmark 1891;
   Sweden 1871. Lindert (1994, 2004) gives what relief cost. Where none is found there is no law,
   marked provisional. The source table goes into the generators.
5. The AI: one rule in `planCountryActions`. In its relieve-hardship goal, a country with no
   relief law and none in transition proposes poor relief through the same validator, with the
   reason in its summary. The validator's rejection of AI law proposals is lifted for the welfare
   slot only, so `politics.test.ts` keeps its assertion for every other law.
6. The phone: the slot's label in the Politics screen's table; the law listed and proposed
   through the existing interface; `pnpm app:export` for web, iOS and Android; a playtest script
   at 844 × 390 that proposes it (pattern `scripts/p7/playtest-labour.mjs`); and a list of what
   to test on a device.
7. Left for S5 and S6 (handbook §8), recorded here and not built: an indicator
   `country.poor-relief` (RUSD a year, a flow, explained by province and profession, with the
   persons relieved), and the existing law-enacted event.

### 31.5 Tests first

**F6a** (`packages/tests/src/economy/informal-work.test.ts`, new):

1. Cause isolation: on a fixture farm owned by a peasant block, adding eligible workers to the
   block raises the farm's output, and the second addition adds less than the first. The land and
   the hired workers are unchanged.
2. Day 0: a farm with work-sharers on day 0 produces exactly its calibrated output. The 1900
   world's day-0 farm output equals the calibration (`land-resources.test.ts:207`, extended as
   Q125 asks).
3. Exempt: a farm owned by a capitalist block changes nothing, nor do the sharers of a block that
   owns no farm.
4. F5's floor in the fixture province rises with the output and falls per worker as sharers join.
5. People, goods and money are conserved over a month. Determinism: two runs give equal hashes.
   No new state, so the existing save round trip covers it.

**F6c** (`packages/tests/src/government/poor-relief.test.ts`, new):

1. With poor relief in force, a block below its basket receives its share of the budget by its
   gap, at most its gap, and a block above it receives nothing. The treasury's cash falls by
   exactly what the blocks receive; what the gaps leave stays in it.
2. Without the law the payment per head is unchanged (`fiscal.test.ts` passes unchanged).
3. The player and the AI propose the law through the same validator. The AI proposes it in
   relieve-hardship, not while restoring solvency; an AI proposal of any other law is still
   rejected.
4. The 1900 defaults load and validate. A save round trip with the new slot; a save without it is
   rejected.
5. The playtest at 844 × 390.

F6b's tests are in its own note.

**Older tests.**

- `land-resources.test.ts:207` ("world creation keeps the calibrated 1900 output") asserts
  technique × land factor = the scenario technique for every farm. F6a's day-0 normalisation adds
  the family-labour factor on family farms with sharers on day 0, so it would fail. Q125 asks
  whether to extend its identity.
- Every fixture that defines a regime's default laws or a country's laws needs the new slot's key
  (0), with no assertion changed (as F4's fixture, §30.8).
- Any other older test that fails because a rule rightly changes what it relied on is reported
  before it is touched.

**After each sub-stage:**

- the touched suites and typecheck;
- both seeds for 24 months, in a scratch worktree, against F4 final with Q115: hunger by
  profession, below the basket, unemployment, income by source, the floor, peasants' labour force,
  food prices, and for F6c relief paid and persons relieved;
- the worker bundle and the records.

The full suite runs once, after F6c.

### 31.6 Cost

- **F6a:** the sharers of the owner blocks of about 3,600 family farms, once a day, from the day's
  block totals and the employment index: a few ms. Measured with `perfPhases 2 12` and `0 32`,
  alternated with the parent.
- **F6c:** one pass over a country's blocks in the fiscal phase while the law is in force,
  reading the committed cost the demand plan already computed: a few ms, measured the same way.
- **F6b:** measured in its note, with a prototype. Its 3,016 more buildings would add about 15 %
  to the buildings the production phase visits.

### 31.7 State, save, data and protocol

- **F6a:** no new state and no data change.
- **F6c:**
  - `LAW_SLOTS` gains `welfare`, and the law definition gains one field (the means test).
  - `politics.json`, `historical/p7/politics_1900.json` and the 1900 country laws gain the slot
    and the law.
  - The save changes, because each country's laws hold the slot. The snapshot's shape does not.
- **Versions** (Q124). Either keep schema 38, simulation 0.35.0, data v18 and protocol 26, as F2,
  F3 and F5 did inside a stage's bump, with F4-build saves rejected by validation (the missing
  slot), not migrated; or bump each once more.
- Every hash pin changes (Q6).

### 31.8 Questions

**Q117. Scope and order.**

- (a) **F6a (the family works its own land), then F6b (casual trade and carrying, with its own
  plan note), then F6c (poor relief), each its own task.**
- (b) F6b first, since the margins are the largest measured cause of town hunger.
- (c) F6a and F6c only, leaving out the town rule.

**Recommended: (a).** F6a is small and ready. F6b needs a seller the market does not have and
the most design. F6c comes last, as Q26 asked, once F6a and F6b are measured. (b) is right if
town hunger should be answered first.

**Q118. F6a's rule.**

- (a) **The sharers count with the P5 elasticity, day 0 normalised** (§31.4 F6a).
- (b) The same with a lower elasticity for labour beyond the jobs: a surplus with a smaller
  marginal product, PROVISIONAL, with a source to search.
- (c) No normalisation: 1900 output on peasant farms would rise 36 % on day 0.

**Recommended: (a).** It is the P5 land model the brief names, and it keeps the sourced 1900
output; (c) would break the calibration.

**Q119. F6b's goods.**

- (a) **Commerce and transport services**, the retail-margin services short in 32 and 53 markets.
- (b) Personal services (plan §2 F7), at the lower bound in 53 markets.
- (c) All three.

**Recommended: (a).**

**Q120. F6c's rule.**

- (a) **The law means-tests the existing welfare budget** (§31.4 F6c).
- (b) An entitlement to the gap, or to a stated share of it, paid before the posts whatever the
  budget.

**Recommended: (a).** The gap is 29 times all revenue. (b) would take every treasury's revenue
and cut the posts first, and with them the administration that collects the tax.

**Q121. The 1900 defaults.**

- (a) **Poor relief where a national or general poor law was in force on 1 January 1900, from the
  statutes with sources; none elsewhere, marked provisional.**
- (b) No country has the law in 1900.

**Recommended: (a)**, the brief's "sourced where a source exists". I would bring you the source
table before the data change.

**Q122. The AI.**

- (a) **Lift the rejection of AI law proposals for the welfare slot only, with one rule in the
  relieve-hardship goal.**
- (b) Lift it for every law (`politics.test.ts` would change).

**Recommended: (a).** The planner proposes no other law, and S8 and S14 replace it.

**Q123. The buffer-stock question (Q60).**

- (a) **No rule in F6, and Q60 closed.** The cash is not the hungry's, and E17 and E18 showed
  that spending more of it does not lower unemployment.
- (b) An instrument of a buffer-stock rule.

**Recommended: (a).**

**Q124. Versions.**

- (a) **No bump in F6**: schema 38, simulation 0.35.0, data v18 and protocol 26, with F4-build
  saves rejected by validation (as Q43 did for F2).
- (b) Schema 39, simulation 0.36.0 and data v19 at F6c.

**Recommended: (a).** Nothing has been released since F4, and the pins move once at the close
either way (Q6).

**Q125. The calibration test F6a would break** (`land-resources.test.ts:207`).

- (a) **Extend its identity to technique × land factor × family-labour factor = the scenario
  technique**, with the same tolerance (1e-12), in a separate test commit before F6a's change.
- (b) Keep the test as it is, and store each family farm's day-0 hands as new saved state
  instead of folding them into the technique (a schema change).

**Recommended: (a).** It is the same day-0 guarantee with the new factor, as Q76 did for
`world-1900.test.ts`, and it needs no new state.

**Progress (2026-11-21, for the next session):** F6's plan note is written; Q117 to Q125 were
answered as recommended the same day (§0). Next: F6a.

### 31.9 Result: F6a built, and the family farms stop hiring (2026-11-22)

F6a is built as approved. The commits:

- `c84b486`: the helpers, `labourEligibility.ts` and `familyLabour.ts`, with no change to results.
- `4936774`: the Q125 test commit. It fails alone and passes with the next commit.
- `e155d05`: the rule, with its tests in `informal-work.test.ts`; three new tests, two of them
  failing without the rule.
- `710c57b`: the worker bundle.

Typecheck, lint and `land-resources` with `informal-work` pass (22 of 22). Day 0 keeps the
calibrated output: the family farms make 1,155.8 M kg of grain a day on days 0 to 3
(`out/f6a-day0.mjs`).

Both seeds ran 730 days with no failed day (hashes `226e292e7935a260`, `1ae69d3a5c161088`; the two
runs in parallel overloaded the machine, so long runs now run one at a time). **The world is worse
on seed 1, so I stop here** (standing rule):

| | Q115 seed 1 | F6a seed 1 | Q115 seed 2 | F6a seed 2 |
|---|---:|---:|---:|---:|
| Unemployment, 12 / 24 months | 6.4 % / 7.7 % | 7.2 % / 7.4 % | 6.6 % / 7.0 % | 7.0 % / 8.1 % |
| Lower stratum hungry, day 365 / 730 | 19.0 % / 32.8 % | 38.3 % / 38.7 % | – | – |
| Population on 1 January 1902 (M) | 1,569.5 | 1,557.6 | 1,565.8 | 1,565.6 |
| Sales, month 3 / 24 (bn a month) | 28.38 / 5.67 | 22.50 / 5.64 | 28.34 / 4.67 | 26.50 / 5.18 |

**The cause is the staffing ceiling, not the family's hands** (`out/f6a-farms365.mjs`,
`out/f6a-ceil.mjs`, day 365, seed 1):

- The family farms' sharers are about the same in both runs (σ 0.73 against 0.76).
- Their staffing falls to 0.756 against 0.871, and their grain output to 715 against 821 M kg a
  day (−13 %). The hungry's markets hold no grain (median 0.0 days of the ration, against 4.9).
- 1,632 family farms have a staffing ceiling below 1 (Q115: 264), and their hired workers fall
  from 31.4 M to 28.9 M.

The day-0 normalisation divides each family farm's technique by its family factor, about 1.4.
The ceiling's profitability rule (`buildingProfitability`) reads that lower technique with the
marginal product of `c^(α−1)` and no family labour. So the farms look about 30 % less profitable
and shed hired laborers. Staffing is the lowest ratio over a farm's professions, so every hired
laborer lost cuts the whole farm's output, family included.

What a consistent rule implies is itself a design choice. With family labour, a hired laborer's
marginal product really is lower, α (c + σ)^(α−1), so a family farm with idle hands should hire
fewer laborers. But it should then lose only their marginal product, not a share of the family's
own output. Seed 2's year-2 fall is softer than Q115's (sales at month 18 9.41 against 5.74 bn a
month), though its unemployment at 24 months is higher.

#### 31.9.1 Question

**Q126. F6a's hiring.**

- (a) **One rule for the family farm, as an instrument, E25, on seed 1 alone, no code committed.**
  - The farm's labour is the sum of its workers of every profession and its sharers, ÷ its jobs,
    instead of the lowest ratio over professions.
  - The profitability rule reads the same function: a hired worker's marginal product is
    α (c + σ)^(α−1) × technique × land.
  - Then the decision, and seed 2 after it.
- (b) Keep hiring as before F6a: the profitability rule values a family farm's hired labour
  without the family factor, so hiring is unchanged on day 0; the minimum over professions stays.
- (c) Revert F6a and go on to F6b.

**Recommended: (a).** It is the P5 function applied once, everywhere: family hands and hired
hands are substitutes on the same land. (b) is smaller, but keeps two production functions for
one farm. (c) gives up the return to the land that F5 left to F6. Each needs about 40 minutes a
run, one at a time.

**Progress (2026-11-22, for the next session):** F6a built and run; Q126 waits for the designer.
Scratch outputs: `packages/bench/out/f6a`, `f6a-s2` (with checkpoints), `f6a-compare*.txt`,
`f6a-measure.txt`, `f6a-grain.mjs`, `f6a-day0.mjs`, `f6a-farms365.mjs`, `f6a-ceil.mjs`.

### 31.10 E25: one rule for the family farm (2026-11-22, no code committed)

Q126 (a), "Run instrument E25". E25 ran from a scratch worktree at `a698610`, on seed 1 alone,
with a patch that was never committed:

- `production.ts`: a family farm's labour is all its workers ÷ its jobs, plus its sharers;
- `agriculture.ts`: day 0 is normalised by `((s_sum + σ₀) ÷ s_min)^α`, which keeps the family
  farms' grain at the calibrated 1,155.8 M kg a day on days 0 to 3;
- `labourMarket.ts`: the ceiling's profitability rule values a hired worker at
  α (c + σ)^(α−1) × technique × land.

The run went 730 days with no failed day (hash `883680a67a4aa6c8`). **It is worse than F6a**:

| Seed 1 | Q115 | F6a | E25 |
|---|---:|---:|---:|
| Unemployment, 12 / 24 months | 6.4 % / 7.7 % | 7.2 % / 7.4 % | 7.9 % / 10.0 % |
| Laborers unemployed, 24 months | 13.8 % | 13.4 % | 20.2 % |
| Lower stratum hungry, day 365 / 730 | 19.0 % / 32.8 % | 38.3 % / 38.7 % | 39.7 % / 47.2 % |
| Below the basket, 24 months | 82.0 % | 81.0 % | 86.7 % |
| Textile output, year 2 (kg a day) | 1,587,238 | 1,643,267 | 1,090,314 |
| Product per head, year 2 | 162 | 154 | 119 |
| Population on 1 January 1902 (M) | 1,569.5 | 1,557.6 | 1,556.2 |

With the family's hands valued at their marginal product, a family farm needs fewer hired
laborers:

- On day 365, 2,219 family farms have a ceiling below 1 and a job-weighted ceiling of 0.78
  (F6a 0.93, Q115 0.99). Their hired workers fall to 23.7 M, then 19.4 M on day 730 (Q115: 31.4 M
  on day 365).
- The farms' grain holds up better than under F6a (753 M kg a day on day 365, against 715).
- But the laborers they dismiss have nowhere to go: laborers' unemployment reaches 20.2 %, and
  wages paid fall to 2.70 bn a month (Q115 3.86).

**Reading.** In this model the P5 function gives a family's sharers a marginal product of 0.6 of
the average, far from Lewis's near-zero surplus. Counting them either:

- contradicts the hiring rule, so family farms shed hired labour through a lowered technique
  (F6a); or
- displaces hired labour through the true marginal product (E25).

Both make the lower stratum hungrier within two years. The family already shares the farm's
income without producing more (work-sharing). Counting its production adds nothing that F6 needs
in 24 months, and plan §31.2 had measured the direct effect as −3.4 % on day 730.

#### 31.10.1 Question

**Q127. F6a.**

- (a) **Revert F6a**, its four code commits (`c84b486`, `4936774`, `e155d05`, `710c57b`), keeping
  these records; the return to the land stays as F5 left it; then F6b's plan note.
- (b) Q126 (b) as an instrument first: F6a with hiring valued as before it (the ceiling reads
  the technique with the day-0 family factor, so day 0 hires as before).
- (c) Q118 (b) as an instrument: a lower elasticity for the sharers' labour beyond the jobs.

**Recommended: (a).** Both runs say that in 24 months the farm's output from the family's hands
costs more hired jobs than it adds, and the hunger plan §31.2 measured is among the working poor
and in town retail margins, which F6b addresses. (b) can at best reproduce Q115 with 3 % less
peasant output. (c) needs a sourced elasticity that the brief does not give. Each instrument is
about 40 minutes, run alone.

**Progress (2026-11-22, for the next session):** E25 done; Q127 waits for the designer. Scratch
outputs: `packages/bench/out/e25` (with checkpoints), `e25.log`, `e25-compare.txt`,
`e25-measure.txt`.

**F6a reverted (Q127 (a), 2026-11-22).** One revert commit undoes `710c57b`, `e155d05`,
`4936774` and `c84b486`. The simulation, the tests and the worker bundle are then identical to
`87757c9` (F4 final with Q115), whose full suite is recorded in §30.11. Typecheck, lint,
`pnpm check:worker` and `land-resources.test.ts` (19 of 19) pass. Next: F6b's plan note.

---

## 32. F6b plan note: casual trade and carrying in towns (2026-11-22, before any change)

The task is Q117 (a) and Q119 (a): a lower-stratum town worker without a job sells commerce or
transport services, the two services that make up a town household's retail margin (plan §31.2,
item 2). This note settles what §31.4 left to it: the seller, the productivity, how the casual
workers divide between the two services, and what the labour figures count.

The measurements are on the day-730 world of F4 final with Q115 (`out/q115`, seed 20261023), the
code on the branch again since the F6a revert. A scratch script in the git-ignored
`packages/bench/out/`, `f6b-unmet.mjs` (→ `f6b-unmet.txt`), runs one full-detail day from that
checkpoint. No code has changed.

### 32.1 What the code does today

- **The market** (`market.ts`, `runMarketDay`) clears in passes:
  - Pass A, the opening stock, to households and then to producers;
  - Pass A2, the day's non-storable output, to producers;
  - Pass B, the day's output, to households, tier by tier.

  Within a pass each lot sells its pro-rata share (D-133). The lots are keyed by owner building
  (`LotTable.owners`), and settlement pays each seller building's operating cash.
- **Commerce and transport services are non-storable**: what is not sold on the day it is made is
  lost.
- **The margin is a separate demand.** A town household's margin is its own demand for each of
  the two goods, in the same tier as the goods it carries. When the margin goes unmet, the food
  is still bought, and the money for the margin stays in the household's cash; the next day's
  plan offers it again.
- **A block's own building pays it no wage.** A block that works in a building it owns is paid
  no wage there (settlement, R2). The building's profit reaches the block at the month's end:
  half of positive retained profit (`profit.ts`), capped by the building's cash.
- **Employment.** A worker counts as employed when assigned (the employment lists), or when
  self-employed in a province where the block owns a building (R2). Unemployment sets mobility's
  room and the expected income of a move.
- **Cost.** The phases that grow with buildings and lots took, in F4's month window: market
  clearing 301 ms, settlement 133, supply response 34, production demand 25. The ordinary day is
  1,103.7 ms (F4, `2 12`), above S1's ceiling of 1,042.6 ms.

### 32.2 What the measurements show

One full-detail day from the day-730 world (`f6b-unmet.txt`):

| Service | Households' funded demand, units a day | Unmet | Unmet, RUSD a day | Markets with unmet demand | Idle lower-stratum town workers there | If they sold it all: income per worker, RUSD a year, p25 / p50 / p75 | … units a worker a day, p25 / p50 / p75 |
|---|---:|---:|---:|---:|---:|---|---|
| Commerce | 86.8 M | 39.2 M (45.1 %) | 73.5 M | 62 | 6.2 M | 618 / 678 / 5,431 | 6.8 / 4.4 / 15.4 |
| Transport services | 61.2 M | 38.7 M (63.2 %) | 133.8 M | 63 | 7.6 M | 882 / 6,339 / 6,981 | 3.6 / 4.3 / 4.8 |
| Personal services | 60.2 M | 35.9 M (59.7 %) | 9.0 M | 54 | 6.2 M | 97 / 529 / 630 | 1.0 / 5.8 / 6.9 |

- **Each day households offer 207 M RUSD for selling and carrying that nobody supplies.** The
  money stays in their cash. Household consumption at month 24 is 6.21 bn RUSD a month, about
  204 M a day.
- **Casual work selling only into that demand would pay well, for little output.** A few units a
  worker a day would earn several times a poor laborer's pay; lower-stratum wages at month 24 are
  41.7 bn a year over 143.6 M employed, about 290 RUSD a worker. The formal makers produce 59.4
  (commerce) and 45.0 (transport) units a worker a day.
- **Personal services are unmet too, but cheaply**, at the price floor: 9.0 M RUSD a day. Q119
  left them out.

### 32.3 The seller: three candidates

| | (A) One casual building per market and service, selling in a third pass | (B) One building per town block, pro rata with the formal makers | (C) Households as sellers in the market |
|---|---|---|---|
| Entities | 126 buildings (63 markets × 2) | 3,016 buildings | none; a new lot owner kind |
| Takes sales from formal makers | no: it sells only what Passes A and B left unmet | yes, pro rata, also where the market is in glut | yes, pro rata |
| Pay reaches the household | the same day, in full | half the profit, a month late (`profit.ts`) unless changed | the same day |
| Code touched | `market.ts` (one pass), settlement (the day's receipts to the workers' blocks), data | data, world creation, the payout rule | `inventory.ts` lots, `market.ts`, settlement, flows, validation, the save |
| Day cost | a pass over the two goods' unmet household demand: a few ms | about 15 % more lots in the building-scaled phases: tens of ms on a day already above S1's ceiling | the market core for every good |

### 32.4 The rule proposed (candidate A)

1. **Who.** A block of a lower-stratum wage profession (laborers, attendants) supplies its idle
   town workers: `(eligible workers − workers assigned anywhere) × urban share`. They are
   measured each day from the employment lists and the day's block totals, and nothing is stored.
2. **Each market has two casual buildings**, casual trade (commerce) and casual carrying
   (transport services), created at world creation from two data definitions:
   - services sector; no input, upkeep, land or jobs;
   - never expanded or built by the player or the AI;
   - left out of the snapshot (as expansions are, Q111).
3. **Output.** Each building's output is `q` units per casual worker supplying it.
   - `q` = a tenth of the formal makers' output per worker: 5.9 units of commerce and 4.5 of
     transport services a day, PROVISIONAL.
   - That is close to the 4.4 and 4.3 units a worker a day that would meet the median market's
     unmet demand.
   - A source is to be searched before the change: informal against formal labour productivity,
     and town evidence near 1900 on street sellers' and carriers' earnings.
4. **The split.** A market's casual workers divide between the two services in proportion to what
   a day's work sells for, `p_g × q_g`, at the day's opening prices. No state is needed.
5. **Clearing: Pass C**, after Pass B.
   - Households' funded demand for the two services left unmet by Passes A and B is filled from
     the casual output, tier by tier (1, 3, 6), pro rata among the demands (D-133), at the
     market price.
   - The casual output never sells in Passes A and B, and what Pass C leaves is lost.
   - The price update counts the casual output in the sellable supply, so the shortage's price
     falls as the casual supply meets it.
6. **Pay.** Each casual building's receipts for the day go, the same day, to its workers' blocks
   in proportion to the casual workers each supplied, with the exact remainder to the last (as
   the welfare allocation does).
   - They are paid into the household's cash as casual income (a household income account,
     `casual-income`), not as a wage, so no income tax is due.
   - The building's operating cash closes each day at zero.
   - Smoothed income, and with it the means tests and moves, sees the casual income.
7. **Diminishing returns** come from Pass C: once the casual supply exceeds the unmet demand,
   income per casual worker falls as more crowd in.
8. **The labour figures.** Casual workers are still counted as unemployed: they look for wage
   work, and mobility's room and expected incomes are unchanged. They are reported as "in casual
   work" in the labour figures and the flow of funds.

### 32.5 State, save, data and protocol

- **Data:** two building definitions, with their provisional `q`, in the 1900 building
  definitions and their generator.
- **State:** 126 more buildings, created at world creation, and one account subtype
  (`casual-income`) with an account per eligible block. A save without them is rejected by
  validation.
- **Versions** (Q124 (a)): schema 38, simulation 0.35.0, data v18 and protocol 26 are kept.
- **The snapshot leaves out the casual buildings**, so the protocol is unchanged. For S5:
  - an indicator `country.casual-work`: persons in casual work and their income, RUSD a year,
    explained by profession and market;
  - no Gazette event.

### 32.6 Tests first (`packages/tests/src/economy/casual-work.test.ts`, new)

1. Cause isolation, on a fixture market with idle town workers:
   - with formal supply short of the households' funded commerce, the casual output sells
     exactly the unmet part;
   - with formal supply covering it, the casual output sells nothing;
   - the formal makers' sales are the same with and without casual work.
2. Pay: the day's receipts reach the contributing blocks in full, in proportion to their casual
   workers, with no income tax. Designated cash is unchanged, and the casual buildings close the
   day at zero.
3. Diminishing returns: past the unmet demand, doubling the casual workers halves the income per
   worker.
4. The split follows `p × q`; a block with no town share supplies nothing.
5. Casual workers are still counted as unemployed, and are reported as in casual work.
6. People, goods and money are conserved over a month. Determinism: two runs, equal hash. A save
   round trip; a save without the casual buildings is rejected.

**Older tests.** World creation adds 126 buildings, so a test that counts the 1900 world's
buildings changes; I would report each before touching it, under the standing rule.

**After the change:** the touched suites, the worker bundle, seed 1 for 24 months and then seed 2,
one at a time, against F4 final with Q115. Reported: the unmet margins, the prices of commerce
and transport services, the town hunger, casual work and its income, unemployment, the formal
makers' sales. Then the timing (`perfPhases 2 12` and `0 32`, three runs each, alone) and the
records.

### 32.7 Questions

**Q128. The seller.**

- (a) **One casual building per market and service, selling only into the demand left unmet, in
  a third pass** (candidate A).
- (b) One building per town block, pro rata with the formal makers (B).
- (c) Households as sellers in the market (C).

**Recommended: (a).** It puts the casual income where the shortage is, takes nothing from the
formal makers, pays the household the same day, and costs a few ms. (b) would crowd out formal
traders where the market is in glut, pay half the profit a month late, and add tens of ms to a
day already above the ceiling. (c) rewrites the market core for two goods.

**Q129. Productivity.**

- (a) **A tenth of the formal makers' output per worker (5.9 and 4.5 units a day), PROVISIONAL**,
  with a source searched before the change and brought to you if it differs.
- (b) Another value you name.

**Recommended: (a).** It is about what would meet the median market's unmet demand. A higher `q`
only leaves more casual output unsold.

**Q130. The labour figures.**

- (a) **Casual workers stay unemployed for the labour market, reported as in casual work.**
- (b) They count as employed, which shrinks mobility's room and raises the expected income of
  moving to a town.

**Recommended: (a).** A casual worker still queues for a wage job (Harris–Todaro). Under (b) the
casual work itself would draw more people into towns.

**Q131. Who.**

- (a) **The lower stratum's wage professions (laborers, attendants).**
- (b) Also the idle middle stratum: clerks, teachers and bureaucrats, 15 M on day 730, most of
  them unpaid posts (F3).

**Recommended: (a)**, the brief's "a person without a wage job does low-productivity work". (b)
would let the institutions' idle staff sell commerce, which is a choice about the posts, not
about casual work.

**Progress (2026-11-22, for the next session):** F6b's plan note is written; Q128 to Q131 were
answered as recommended the same day (§0). Next: the source for `q`, then the tests and the change.

### 32.8 Result: F6b built, and the money goes to savers (2026-11-22)

**The source for `q` (Q129).** La Porta and Shleifer (2014, NBER Working Paper 20205, p. 4):
averaged over the World Bank surveys, informal firms add 20 % of the value per employee of formal
firms, and the surveys leave out street sellers, whose productivity is lower still. A tenth fits
it, so `CASUAL_PRODUCTIVITY_SHARE` = 0.1 was kept, with the source in its comment.

**Commits.** `3892349` (the rule, its tests, the bench report) and `db9a3a0` (the worker bundle).

**Departure from §32.4.** There are no casual buildings. Each day the day pipeline computes each
market's casual supply (`casualWork.ts`), Pass C sells it, and settlement pays the takings from
the buyers to the casual workers' households (`casual-trade`: the buyers' consumption, the
sellers' `casual-income`), as households pay domestic servants. The behaviour is §32.4's, with no
data definitions, buildings, profit, investment or snapshot to exclude. Every block of the
politics worlds holds a `casual-income` account, allocated last at world creation.

**Tests.** `casual-work.test.ts` has 5 tests. Typecheck and lint pass. Of the touched suites
(economy, money, serialization, architecture, government, trade, worker), 904 of 907 pass. The
three failures are the Q6 pins of `naming-audits` (the 1900-world hash) and `economy-roundtrip`
(the M3a digest), and the bundle drift, which the bundle commit fixes. Days 1 to 3 of the 1900
world: 3.0 M casual workers in 59 markets earn about 4.5 M RUSD a day.

**Seed 1, 24 months** (scratch worktree at `db9a3a0`, alone; hash `e27c94dbf53f020d`; no failed
day). **The world is worse, so I stop** (standing rule):

| Seed 1 | Q115 | F6b |
|---|---:|---:|
| Unemployment, 12 / 24 months | 6.4 % / 7.7 % | 6.6 % / 8.1 % |
| Buildings' sales, month 3 / 12 / 24 (bn a month) | 28.38 / 11.36 / 5.67 | 21.19 / 8.05 / 2.20 |
| Wages paid, month 24 (bn a month) | 3.86 | 2.16 |
| Casual income, month 24 (bn a month) | – | 3.96 (lower-stratum wages: 2.10) |
| Cash lower / middle / upper, month 24 (bn) | 51.0 / 21.7 / 32.8 | 74.9 / 13.8 / 18.5 |
| Textile output, year 2 (kg a day) | 1,587,238 | 851,944 |
| Hungry, day 730: lower / middle stratum | 32.8 % / 63.7 % | 36.5 % / 74.5 % |
| … laborers in blocks with at most 10 % idle | 59.4 % (33 RUSD a head) | 88.1 % (26 RUSD a head) |
| Commerce / transport services at the upper bound, day 730 (markets) | 32 / 53 | 37 / 37 |
| Population on 1 January 1902 (M) | 1,569.5 | 1,556.4 |

**Reading** (`out/f6b-measure.txt`; `f6-commerce.mjs` on day 730):

- The idle town workers are mostly in the high-wage provinces, where blocks carry their idle
  members (plan §31.2, item 1). Casual work pays them far more than a wage: 3.96 bn a month for
  7.9 M casual workers, at prices near the ceiling.
- Those blocks save it. Lower-stratum cash rises by 24 bn, and the fed hold 95.8 RUSD a head.
- The buyers are every town household that pays a margin, the poor and the middle stratum
  included. Their cash falls (middle stratum 21.7 → 13.8 bn), so they fund less of everything
  else: the formal makers' sales fall by 61 % and their wages with them.
- The margins do not get cheaper. Commerce sits at the upper bound in more markets than before;
  transport services in fewer, but the laborers' margins rise to 60.4 % of their basket.
- Casual work as designed moves spending from those who spend to those who save. It answers
  where hunger was not (§31.2): the hungry are the working poor of the low-wage provinces, who
  have no idle members to send out and no cash to pay the margin.

Seed 2 and the timing were not run.

#### 32.8.1 Question

**Q132. F6b.**

- (a) **Revert F6b**, its two commits, keeping these records; then a short note on F6c and on
  what F6 leaves for the ten-year run.
- (b) Keep F6b and run seed 2 first, about 40 minutes alone, to see whether the fall is the
  seed's.
- (c) An instrument: F6b with the casual takings at the margin's base price instead of the
  market price. That caps the casual income, but it is a second price for one good.

**Recommended: (a).** Seed 1 is unambiguous on every column but peasants' and attendants'
hunger. The mechanism, money moved from spenders to savers at ceiling prices, does not depend on
the seed, and (c) answers a price-bound fault (C14) with a second price.

**Progress (2026-11-22, for the next session):** F6b built and run on seed 1; Q132 waits for the
designer. Scratch outputs: `packages/bench/out/f6b` (with checkpoints), `f6b.log`,
`f6b-compare.txt`, `f6b-measure.txt`, `f6b-suites.log`, `f6b-smoke.mjs`, `f6b-unmet.mjs`.

**F6b reverted (Q132 (a), 2026-11-23).** One revert commit undoes `db9a3a0` and `3892349`. The
simulation, the tests, the bench and the worker bundle are then identical to `87757c9` (F4 final
with Q115). Typecheck, lint and `pnpm check:worker` pass.

---

## 33. F6c note: relief, and what F6 leaves (2026-11-23, no code changed)

F6a and F6b are reverted. Both instruments of the brief's Lewis fallback made the world worse on
seed 1 within two years. Both failed for the same reason: in this economy, income added where
there are idle hands reaches the wrong households.

- **F6a and E25.** Family farms either shed hired laborers through a lowered technique (F6a), or
  replaced them with family labour at its true marginal product (E25). The laborers lost their
  jobs, and hunger and population got worse (§31.9, §31.10).
- **F6b.** The idle town workers are mostly in the high-wage provinces. Their casual takings,
  paid by every town household at prices near the ceiling, were saved. The buyers' spending fell,
  and so did the formal makers' sales and wages (§32.8).

The hunger plan §31.2 measured is still where it was: among the working poor of the low-wage
provinces, who cannot buy the basket and hold no cash, and in towns, where the retail margin is
most of the basket's cost.

### 33.1 What F6c would do

Relief as approved (Q120 (a)) means-tests the existing welfare budget: the budget goes to the
blocks below their basket, in proportion to their gap. Unlike F6a and F6b, this money reaches
the hungry, and they spend it, since they hold 0.2 RUSD a head. But the amount is small:

- welfare paid on day 730 is 0.80 bn RUSD a year;
- the gap is 74.4 bn a year;
- all tax revenue is 2.53 bn a year.

The AI's welfare target is a quarter of revenue, so means-tested relief would cover about 1 % of
the gap. The binding constraint is revenue: income tax on wages is the treasuries' only income
(C10, Q50).

Building F6c means a tenth law slot and its data in the 1900 files, a sourced table of the poor
laws in force on 1 January 1900 (Q121), lifting the AI's law rejection for the slot (Q122), the
Politics screen's label, an export for the three platforms, and a playtest. S14 replaces
`politics.ts` and `politics.json`, and the law catalogue with them; "welfare and relief" is one
of its areas (program §7.10).

### 33.2 What F6 leaves for the ten-year run

These are recorded, not answered:

- the working poor's wages in the low-wage provinces;
- the retail margins at the price ceiling (C14);
- the middle stratum's hunger (C17);
- the AI's hardship test (C18);
- the treasuries' tax base (C10).

The brief's method has the ten-year and 25-year runs next (step 6). They would measure all of
this on the F4-final code, with the input chains (C1 to C3) after F6, as Q96 ordered.

### 33.3 Question

**Q133. F6c.**

- (a) **Close F6 without the law and go on.** Record H2's finding, defer the relief law to S14's
  law catalogue, and move to the input chains (C1 to C3, Q96) and then the ten-year run.
- (b) Build F6c as approved: the source table of 1900 poor laws first (Q121), then the law, the AI
  rule and the phone.

**Recommended: (a).** Relief can redirect only about 1 % of the gap with today's revenue. The law
would live in the M8 politics code that S14 deletes. And the acceptance needs it only "if added".
(b) gives the player and the AI a real choice now. Its cost is the data research and the phone
work, and its effect on the 24-month figures would be small.

**Progress (2026-11-23):** F6a and F6b reverted; the code is F4 final with Q115 (`87757c9`).
Q133 (a): F6 closed without the relief law (§34). Scratch outputs: `packages/bench/out/f6-measure.mjs`
and `f6-measure.txt`, `f6-commerce.mjs` and `f6-commerce.txt`, `f6-farms.mjs` and `f6-farms.txt`,
`f6-defs.mjs`, `f6b-unmet.mjs` and `f6b-unmet.txt`.

---

## 34. The input chains, measured again, and the buildings with no cash (2026-11-23, no code changed)

Q133 (a) closes F6 without the relief law, and relief is left to S14's law catalogue. Q96 put the
input chains (C1 to C3) after F6, "measured again then". This note is that measurement. It finds
the chains small and something larger behind the probe's figure.

The measurements are on F4 final with Q115 (`out/q115`, seed 20261023): one full-detail day on
the fresh world (day 0) and on the day-365 and day-730 checkpoints. They use a scratch script in
the git-ignored `packages/bench/out/`, `c-inputs.mjs` (→ `c-inputs-0.txt`, `c-inputs-365.txt`,
`c-inputs-730.txt`). No code has changed.

### 34.1 The probe's inputs layer is mostly buildings with no cash

The production probe (§21, Q86) puts output lost to "inputs: supply" at 21.9 points of nameplate
on day 730 (`out/q115-production.txt`). It names a building's binding input from its demand
rows, and it counts a missing row as short of supply. But a row is missing when the building
funded nothing: `buildProductionDemands` scales every row by the building's cash ratio and drops
rows with nothing funded. Split by what the binding row shows:

| | Day 0 | Day 365 | Day 730 |
|---|---:|---:|---:|
| The probe's "inputs: supply", points of nameplate | 2.2 | 24.0 | 21.9 |
| Buildings that funded nothing (no row) | 0.0 | 21.4 | 21.4 |
| … buildings | 0 | 5,903 | 6,269 |
| Rows short of supply: the input chains | 2.2 | 2.6 | 0.5 |
| … lost output, M RUSD a day at 1900 prices | 67.7 | 79.0 | 16.5 |

Every building that funded nothing started the day with operating cash of exactly 0.00 RUSD
(p10 to max). §21's 23 points on F7c were measured with the same rule and are probably the same
thing. They were not measured again: F7c's checkpoints are schema 37, which today's code
rejects.

### 34.2 The input chains themselves

The supply shortfall of the rows short is split by its first cause, taken in this order:

- C1: households took the opening stock ahead of the producers in Pass A;
- C2: a neighbour on a route still held domestic stock after the day, and the price covered the
  landed cost and the 5 % margin;
- C3: the world's funded demand exceeds its opening stock plus output;
- other.

| Share of the shortfall | Day 0 | Day 365 | Day 730 |
|---|---:|---:|---:|
| C1, households ahead | 0 % | 12.9 % | 31.8 % |
| C2, a neighbour's stock with a margin | 71.4 % | 40.5 % | 3.0 % |
| C3, the world short | 15.1 % | 7.5 % | 16.6 % |
| Other | 13.6 % | 39.1 % | 48.5 % |
| Shortfall, M RUSD a day at 1900 prices | 29.0 | 28.9 | 11.0 |

- **Day 0.** Construction materials bind 99.6 % of the lost output. C2 is the transit lag: the
  next day's shipments arrive later.
- **Day 730.** Grain for food processing is the C1 case F7b found. In Russia's market, the
  largest case, households take all of the 11.2 M of opening stock ahead of the processors. Food
  processing's rows short cost 4.1 M RUSD a day of output, 0.1 points. The rest of the 16.5 M is
  services (10.7) and manufacturing (1.7).
- **Upkeep (C3).** Machinery and fertiliser are short on day 0 (12.8 and 1.0 M RUSD a day of
  shortfall), but upkeep binds no output: it acts through condition. The probe's condition layer
  is 0.0 points on day 730.

Building C1 to C3 would recover at most 0.5 points of nameplate on day 730 and 2.6 on day 365.

### 34.3 The buildings with no cash (C19)

- **Who.** On day 730, 6,269 of the 19,339 producing buildings, all private. Among them are
  residential builders (1,020), transport companies (953), trading houses (900), cement and
  brick works (620) and shops (432). 5,065 of them already had no cash on day 365. All buildings
  with an operating account on day 365: 11,246 of 19,612 at zero.
- **They keep their staff.** 69.6 M workers on day 730 (53.9 M on day 365). The staffing ceiling
  (`buildingProfitability`, F7f) values output and inputs at smoothed prices against the wage,
  and never reads the building's cash.
- **They pay nothing.**
  - The day's wage obligation of these buildings is 180.5 M RUSD; they pay 3.4 M.
  - Their revenue is 3.6 M, from old stock: 689 of them hold 684.0 M at 1900 prices.
  - All producers together owe 362.2 M and leave 278.0 M unpaid (77 %). On day 365 it is 231.9 of
    383.1 M (61 %), and on day 0 nothing is unpaid.

  | Workers in producing buildings, by share of the day's wage paid, M | Day 0 | Day 365 | Day 730 |
  |---|---:|---:|---:|
  | Under 1 % | 0.0 | 65.7 | 94.7 |
  | 1 to 50 % | 0.0 | 32.0 | 85.3 |
  | 50 to 99 % | 0.0 | 38.6 | 28.4 |
  | In full | 262.1 | 115.7 | 44.8 |

  Lower-stratum workers paid nothing: 79.2 M of 219.7 M on day 730.
- **They count as employed.** Unemployment at 24 months is 7.7 % (Q115). Mobility and the
  expected incomes count these workers as employed too.
- **Hunger.** Persons of the lower stratum's wage professions, on day 730: 531.9 M are in blocks
  where more than half the building workers were paid nothing, and 50.8 % of them are below a
  food sufficiency of 0.9. In the blocks with fewer unpaid, the figure is 38.6 % (165.5 M). A
  block covers a profession in a province, so the split is coarse.
- **How the cash goes** (the flow of funds, `out/q115/funds.jsonl`):
  - Private buildings' operating cash falls from 31.5 bn RUSD on day 0 to 24.4 at the end of
    month 1, 8.1 at day 364 and 3.95 at day 729. Their sales fall from 28.4 to 11.4 and then 5.7
    bn a month.
  - In month 1 the month-end transfers out of the buildings take 9.7 bn, the payout of half
    their positive retained profit (`profit.ts`) and the business tax. The buildings' operating
    surplus that month is 2.5 bn: profitable buildings pay out while loss-makers run down.
  - Nothing pays a loss back. The only owner capital injection is the funding of trade freight
    (D-079).
  - The cash goes to households. The upper stratum's rises from 1.5 to 32.8 bn and the lower
    stratum's from 36.4 to 51.0 bn, while the middle's falls from 32.3 to 21.7.

This is the brief's H6 (lower sales lower the staffing ceilings, which lower incomes and sales)
with a step the ceilings skip: sales fall, and a building's cash goes before its staff does.

### 34.4 What a rule could be (not yet a plan)

Three candidates, each measurable as an instrument before any choice (as E23 was):

- **(A) A building lets go the staff it cannot pay.** The monthly staffing ceiling is also
  bounded by the wages the building paid in the month. The workers released become unemployed,
  where mobility sees them. This is S10's "sustained losses → lower staffing (the ceilings
  exist)", put in S1's ceilings.
- **(B) The owner refinances.** A building that is profitable at today's prices but has no cash
  receives an owner capital injection from the owner's household cash above its reserve (F4's
  test, Q107). This brings the owners' 32.8 bn back into wages: H1's channel.
- **(C) The payout keeps working capital.** A building pays out only the cash above some days of
  its costs. This changes M5a's policy (`DEFAULT_PRIVATE_PAYOUT_RATE`).

(A) will raise the measured unemployment, since it shows the 94.7 M workers who are now paid
nothing. (B) and (C) touch S10's financing and dividends, as F4 touched its investment; that is
a question of stage scope for the designer.

### 34.5 Question

**Q134. What follows the input chains' measurement.**

- (a) **A sub-stage F8, the buildings with no cash, next:** a plan note that measures (A), (B)
  and (C) as scratch instruments on seed 1 (24 months, one run at a time) before proposing a
  rule. C1 to C3 are recorded as measured and small and carried to the ten-year run.
- (b) The input chains as Q96 ordered (C1's purchase order, C2's trade, C3's generator), with C19
  carried to S10.
- (c) Neither now: the ten-year run, with C19 and C1 to C3 recorded.

**Recommended: (a).** The buildings with no cash cost 21.4 points of nameplate and three-quarters
of the wage bill; the input chains cost at most 0.5 to 2.6 points. And the acceptance's
unemployment band cannot be read while 94.7 M workers paid nothing count as employed. (b) would
change three mechanisms for a small effect. (c) would run ten years on a known defect.

**Progress (2026-11-23, for the next session):** Q133 (a) recorded; the input chains measured
again, and C19 found. Q134 (a): F8 next, in a new session. No code has changed. Scratch outputs:
`packages/bench/out/c-inputs.mjs`, `c-inputs-0.txt`, `c-inputs-365.txt`, `c-inputs-730.txt`.

---

## 35. F8 plan note: the buildings with no cash (2026-11-23, before any change)

Q134 (a): three candidate rules measured as scratch instruments before a rule is proposed. Each
was a patch in its own scratch worktree at `1f3c3cb` (the code of F4 final with Q115, `87757c9`),
never committed; the worktrees are removed and the patches kept in the git-ignored
`packages/bench/out/` (`f8a.diff`, `f8b.diff`, `f8c.diff`). Each ran
`longRun.js --years 2 --checkpoints --funds`, seed 20261023, one run at a time, against `out/q115`.
The probes on the day-365 and day-730 checkpoints are `out/c-inputs.mjs` (§34) and two scratch
scripts, `out/f8-cash.mjs` (operating cash before the day) and `out/f8-hunger.mjs` (food
sufficiency by stratum); the monthly table is `out/f8-compare.mjs` (→ `out/f8-compare.txt`).

**(A) shows mass unemployment: 17.6 % at 24 months, laborers 37.6 %, and population 23.6 M below
F4 final.** That is the standing stop condition, so this note proposes and stops. (B) improves
every column; (C) changes almost nothing.

### 35.1 What the code does today

- **The staffing ceiling** (`updateStaffingCeilings`, labour month, day 1 of each month):
  `c' = clamp(c + 0.5 (R − 1), 0, 1)`, where R is value added at smoothed prices ÷ the wage bill
  at the wages paid. It never reads the building's cash.
- **Purchases** (`buildProductionDemands`, D-125): each row is scaled by
  min(1, opening operating cash ÷ the day's desired input cost). A building with no cash buys
  nothing and so makes nothing that needs an input.
- **Wages** (`settleMarketDays`): a building pays min(cash after sales, obligation), pro rata to
  its workers. The rest is not owed later: there is no liability. The workers stay assigned and
  count as employed, for the labour market, mobility and the figures.
- **The payout** (`profit.ts`, M5a): at each month-end, 50 % of *positive retained profit*,
  capped by operating cash. A building's cash is its opening capital plus its retained profit
  (less freight, which is small), so **a payout never takes the opening capital.** It takes
  profit that a later loss could have used. A building with negative retained profit pays
  nothing out.
- **Owner money into a building:** only trade freight (D-079, `owner-capital-injection`, the
  four-line equity form with its structure check).

### 35.2 The three instruments

| | Rule (scratch) | Where |
|---|---|---|
| (A) | At the labour month, a building that left wages unpaid in the month just ended (paid < obligation, summed from the daily settlement) has its ceiling bounded by min(c, staffing ratio) × paid ÷ obligation. Workers above the bound are released by the employment refresh of the same phase. The month's record is not saved (instrument only). A reloaded world, which has no record, keeps its ceilings on the probe's day. | `labourMarket.ts`, `settlement.ts` |
| (B) | At each month-end, after the profit allocation and before the investment orders: a private building with R ≥ 1 (the ceiling's own test) whose cash is below 30 days of its cost at today's staffing receives from its owner min(the gap, the owner's household cash − its reserve − the unpaid cost of its live expansions), F4's test (Q107). The owner's candidates are taken by R, highest first. The payment is an `owner-capital-injection` in the equity form. It is added back to the owner's measured income, as F4's expansion payments are. | new `refinance.ts`, `day.ts` |
| (C) | The payout is min(50 % of positive retained profit, cash − 30 days of the closed month's input, wage and upkeep expense a day). | `profit.ts` |

The 30 days of (B) and (C) are `CASH_RESERVE_DAYS`, the households' reserve, used as a provisional
working-capital target.

### 35.3 Results

No run failed a day, and every month of every run conserves money (largest monthly change of the
total 0.0006 RUSD in 111.58 bn). The yearly figures are `years.json`; the monthly ones are the flow
of funds.

| At 12 / 24 months | F4 final (`q115`) | (A) `f8a` | (B) `f8b` | (C) `f8c` |
|---|---|---|---|---|
| Unemployment | 6.4 % / 7.7 % | **14.3 % / 17.6 %** | 6.3 % / **5.2 %** | 6.5 % / 7.5 % |
| Laborers unemployed | 10.9 % / 13.8 % | 29.9 % / 37.6 % | 11.7 % / 7.5 % | 10.9 % / 13.2 % |
| Wages paid to households, bn a month | 5.43 / 3.86 | 4.78 / 3.51 | 8.28 / 6.72 | 5.35 / 3.63 |
| Buildings' sales, bn a month | 11.36 / 5.67 | 11.43 / 6.50 | 13.95 / 11.31 | 12.23 / 5.54 |
| Household consumption, bn a month | 10.30 / 6.21 | 10.45 / 6.36 | 11.07 / 9.26 | 11.00 / 5.30 |
| Cash, households lower / middle / upper, bn (24 months) | 51.0 / 21.7 / 32.8 | 51.8 / 26.5 / 26.2 | 56.2 / 26.5 / **3.4** | 49.1 / 23.0 / 32.3 |
| Private buildings' operating cash, bn | 8.10 / 3.95 | 6.74 / 5.03 | 24.70 / 23.26 | 8.44 / 5.18 |
| Revenue, bn a year | 3.25 / 2.53 | 2.89 / 2.63 | 5.08 / 5.07 | 3.18 / 2.32 |
| Lower stratum below subsistence | 74.9 % / 82.0 % | 76.0 % / 83.3 % | 59.6 % / 67.5 % | 75.9 % / 81.3 % |
| Population, M | 1,584.1 / 1,569.5 | 1,580.9 / **1,545.9** | 1,583.7 / 1,569.5 | 1,583.6 / 1,560.5 |
| Product per head, 1900 RUSD a year | 321 / 162 | 291 / 132 | 374 / 281 | 316 / 166 |
| Textiles, kg a day | 5.00 M / 1.59 M | 4.96 M / 1.55 M | 6.02 M / 3.73 M | 5.23 M / 1.98 M |

**On the checkpoints** (one full-detail day each, `c-inputs.mjs`; day 365 / day 730):

| | F4 final | (A) | (B) | (C) |
|---|---|---|---|---|
| Producers' unpaid wages, M RUSD of the day's obligation | 231.9 of 383.1 / 278.0 of 362.2 | 104.5 of 221.6 / 91.5 of 170.6 | 74.7 of 334.5 / 139.8 of 348.1 | 246.3 of 381.6 / 267.8 of 348.1 |
| Workers paid nothing on the day (under 1 %), M | 65.7 / 94.7 | 46.6 / 51.1 | **10.9 / 49.3** | 85.5 / 91.2 |
| … of the lower stratum, M | 56.7 / 79.2 | 41.2 / 44.6 | 8.6 / 44.0 | 76.3 / 77.5 |
| Workers paid in full, M | 115.7 / 44.8 | 106.3 / 70.2 | 191.7 / 113.5 | 77.3 / 51.8 |
| Buildings that funded nothing (zero cash); their workers, M | 5,903; 53.9 / 6,269; 69.6 | 3,255; 38.8 / 3,745; 44.6 | 2,486; 13.5 / 3,122; 30.9 | 5,412; 55.3 / 6,092; 66.3 |
| … output lost, points of nameplate | 21.4 / 21.4 | 11.5 / 13.1 | 7.6 / 15.1 | 20.3 / 19.0 |
| Private producing buildings at zero cash before the day (`f8-cash.mjs`) | 10,990 / 14,595 | 10,414 / 12,408 | 5,221 / 6,694 | 10,165 / 13,326 |

The last row counts every private producing building at zero, including family farms whose
staff are self-employed and are not paid a wage, so it is larger than the row above it.

**Hunger** (`f8-hunger.mjs`: persons whose block's food sufficiency is below 0.9, by stratum;
day 365 / day 730):

| | F4 final | (A) | (B) | (C) |
|---|---|---|---|---|
| Lower (about 1,240 M) | 19.0 % / 32.8 % | 23.8 % / **55.9 %** | 14.0 % / 30.5 % | 27.6 % / 33.7 % |
| Middle (about 320 M) | 62.7 % / 63.7 % | 65.1 % / 64.7 % | 58.2 % / 63.7 % | 65.3 % / 64.5 % |
| Upper (16 M) | 39.7 % / 36.8 % | 31.3 % / 40.6 % | 60.8 % / **73.4 %** | 41.3 % / 39.9 % |

### 35.4 What each instrument shows

- **(A) makes the hidden unemployment visible and the world worse.**
  - The bound fires on 194 buildings at the first labour month and on 5,000 to 7,800 a month
    from month 7, releasing up to 47 M jobs a month.
  - It also oscillates. A building whose staff were released owes nothing the next month, so the
    bound does not apply. The profitability rule then raises its ceiling again; the building
    rehires, cannot pay, and is bounded again. The released jobs alternate between about 45 and
    23 M a month, and unemployment between 14 and 22 %. That is why 51.1 M workers are still paid
    nothing on day 730.
  - The released workers find no other wage. Sales and consumption are no higher than F4
    final's. Hunger in the lower stratum rises from 32.8 % to 55.9 %, and population falls 23.6 M
    more.
  - (A) alone answers "who is really unemployed" (about 18 % on this seed), not "how do these
    buildings work again".
- **(B) puts the owners' savings back into wages.**
  - Owners pay 46.8 bn RUSD into their buildings in 24 months (34.5 bn in year 1, 12.3 bn in
    year 2; 5.6 bn at the first month-end).
  - The upper stratum's cash stays near its reserve: 3.4 bn at 24 months against F4 final's
    32.8 bn. Private buildings keep 23.3 bn against 3.95 bn.
  - The money reaches households as wages: 6.72 against 3.86 bn a month at 24 months. Sales
    double, and consumption is 49 % higher.
  - Workers paid nothing on day 730: 49.3 M against 94.7 M. On day 365: 10.9 M against 65.7 M.
  - It lowers both unemployment at 24 months (5.2 % against 7.7 %) and the lower stratum
    below subsistence (67.5 % against 82.0 %).
  - **What it does not reach.** At month 24 it has 8,717 candidates and refinances 1,794,
    because the owners have reached their reserve. Buildings with R < 1 are never refinanced;
    they lose staff through the ceiling as before. The 49.3 M workers still paid nothing on
    day 730 are in these buildings.
  - **One finding to verify.** The upper stratum's food sufficiency falls: 73.4 % of its 16 M
    persons are below 0.9 on day 730, against 36.8 %. The owners pay down to the reserve that
    F4's test leaves them. Why their food falls with cash at that reserve is not yet explained:
    the reserve may be too small for the basket at the owners' own prices, or it may be the
    timing of the month-end against the daily demand plan.
- **(C) does almost nothing,** as the code predicts (§35.1).
  - It withheld 5.05 bn of 138.1 bn of payouts in 24 months (0.1 to 0.4 bn a month, from 580 to
    1,650 buildings).
  - The buildings that run out of cash are loss-makers, which pay nothing out, so keeping
    working capital in the profitable ones does not reach them.
  - The figures are within the seed's spread of F4 final, except population (1,560.5 against
    1,569.5 M), which this single run cannot attribute.

### 35.5 The rule proposed: B, the owner refinances (subject to Q135)

1. **When.** At each month-end, after the profit allocation and before the investment orders
   (`runInvestmentMonth`). An owner keeps its running buildings before it builds new levels.
2. **Who.** A private, operational building with hired jobs is a candidate when both hold:
   - R ≥ 1, the staffing ceiling's own test at the month-end's smoothed prices and wages paid. A
     building keeps its staff exactly when its owner would fund them, so the ceiling and the
     funding agree.
   - Its operating cash is below its working-capital target, T = `WORKING_CAPITAL_DAYS` × its
     cost a day at today's staffing. The cost a day is the wages of its capacity TU at the paid
     wage, plus the recipe and optional inputs of that capacity and the maintenance of its levels,
     at posted prices. The constant is 30 days, PROVISIONAL, equal to `CASH_RESERVE_DAYS`.
3. **How much.** Each owner block, in block-id order, takes its candidates by R (highest first,
   ties by the lower building id). Each candidate receives min(T − cash, what is left of the
   owner's household cash − its reserve − the unpaid cost of its live expansions). This is F4's
   reserve measure (`createReserveMeasure`, Q107). A top-up may be partial. Owners do not depend
   on one another.
4. **Accounting.** The existing `owner-capital-injection`, in its four-line equity form (building
   operating cash debit, building owner equity credit; owner household cash credit, owner equity
   debit). There is no new transaction kind and no liability. Designated cash is unchanged.
5. **Income.** The injection is saving spent, not a fall in income. It is added back to the
   owner's measured income, as an expansion payment is (F4, `investedByBlock`).
6. **What it is not.** It is not a loan, and it does not save a building with R < 1: that one
   still loses staff through the ceiling. A building is never refinanced by anyone but its own
   owner block. S10 replaces the decision with its firms' cash, credit and bankruptcy; the
   mechanics stay (the injection, the reserve test, the month-end slot). This follows how §30.3
   split F4 with S10.
7. **The player and the AI.** No new lever; the rule is the same for every country's owners. For
   S5 (recorded, not built): an indicator `country.owner-refinancing` (RUSD a month, flow,
   explained by sector). The bench's flow of funds adds the refinancing by holder class, with the
   candidates and refinanced counts.

### 35.6 Tests first (`packages/tests/src/economy/refinance.test.ts`, new)

1. **Cause isolation, the candidate.** On a small fixture: a building with R ≥ 1 whose cash is
   below T, and whose owner holds cash above its reserve, receives exactly T − cash. Each of these
   receives nothing: R < 1; cash ≥ T; an owner at its reserve; a state building.
2. **The owner's limit.** An owner whose surplus is below the need pays its surplus (a partial
   top-up). The unpaid cost of a live expansion is reserved first. Two buildings of one owner are
   served by R.
3. **The money.** The owner's cash falls and the building's rises by the same amount. The equity
   legs match. Designated cash is unchanged. The structure check accepts the posting. The owner's
   smoothed income is the same as without the injection.
4. **The effect.** On a fixture where a building has no cash and pays no wages, after the
   month-end it buys its inputs and pays its workers the next day; the same fixture with an
   owner at its reserve does not.
5. **Order.** Refinancing runs before the investment orders: an owner whose surplus covers the
   refinancing but not also a level orders no level that month.
6. **Determinism and save.** Two runs, equal hash. A save taken after a refinancing month-end
   round-trips to an equal hash. No new state is saved.
7. **Older tests.** `profit-distribution`, `investment`, `construction` and the accounts suites
   must pass unchanged. Any older test that fails because of F8 is reported before it is touched.

Then the touched suites, both seeds for 24 months against F4 final, the probes on days 365 and
730, the timing, the records and the full suite (with the Q6 pins expected to fail).

### 35.7 State, save, data and protocol

- **No new saved state.** The rule reads accounts, ceilings, wages, capacity and the
  expansions. Schema 38 is unchanged.
- **Versions.** Simulation 0.35.0 stays, since S1 bumps it once (Q112). Data v18 is unchanged
  (the constant is in `packages/sim/src/economy/constants.ts`). Protocol 26 is unchanged: no
  snapshot field.
- **Saves.** Saves of the F4 build still validate and continue under the new rule. That is
  allowed because the schema has not changed; no migration is involved.

### 35.8 Cost

- **Expected.** Once a month: one pass over the buildings, computing R as the ceiling pass does
  and the capacity of each candidate, and one reserve measure per candidates' owner (at most about
  5,900). That should be a few ms to a few tens of ms at the month-end. No daily work.
- **Not measured.** The long runs' wall seconds (B 1,029 s, F4 final 1,186 s) are not a timing.
  The build will time `perfPhases 0 32` (it holds the 31 January month-end) alternated with F4
  final, and the month-end step alone on the day-730 checkpoint.

### 35.9 Items added to §17

- **C20.** Under (B), 49.3 M workers are still paid nothing on day 730. They are in buildings
  with R < 1, or whose owners are at their reserve. They count as employed.
- **C21.** Under (B), the upper stratum's food sufficiency falls: 73.4 % below 0.9 on day 730,
  against 36.8 %.

### 35.10 Questions

**Q135. The scope (S10's financing and dividends).** (B) is an owner financing its firm, and
(C) is the dividend policy. S10 owns both: its firms finance from retained earnings (and from
S11's credit), "a firm with no cash and no credit is bankrupt", and dividends are M5a's profit
distribution.

- (a) **(B) in S1, as the first slice of S10's financing**, written as F4 was: the decision in
  its own module, which S10 replaces with its firms' cash, credit and bankruptcy; the mechanics
  (the injection, the reserve test, the month-end slot) kept. (C) is not built: it does not reach
  the buildings with no cash, and S10 owns the dividend policy.
- (b) Nothing in S1: C19 is carried to S10 with these measurements, and S1 goes to the ten-year
  run on F4 final.
- (c) (B) and (C) in S1.

**Recommended: (a).** (B) lowers both unemployment and hunger at 24 months against F4 final,
and it is H1's channel, the brief's "saved money becomes someone's spending", working
through the owners. (b) would run ten years with three-quarters of the wage bill unpaid on day
730. (C) has no effect worth its scope.

**Q136. The staff a building cannot pay (A).**

- (a) **Build (B) alone now. Then measure (A) again as an instrument on the (B) build**, with
  the oscillation removed: a building that left wages unpaid may not raise its ceiling until it
  pays a month in full. Seed 1, 24 months, one run. That decides whether F8 also releases the
  staff that no owner will fund. C20 is recorded meanwhile.
- (b) Build (B) and (A), with the oscillation removed, together now.
- (c) Build (B) alone and carry (A) to S10's contraction ("sustained losses → lower staffing →
  mothballing → closure").

**Recommended: (a).** Alone, (A) produced mass unemployment, the stop condition. With (B) in
place, only the buildings that no owner will fund would release staff, so its size is different
and must be measured before it is built. (b) builds an unmeasured combination. (c) leaves the
acceptance's unemployment band unreadable (C20).

**Q137. The working-capital target.** (a) **30 days** (`WORKING_CAPITAL_DAYS`, PROVISIONAL, equal
to the households' `CASH_RESERVE_DAYS`), as measured; (b) another figure, which needs another
instrument. **Recommended: (a).** It is the only figure measured, and no source fixes a 1900
working-capital norm for the model's buildings; S10 and S11 replace it with the firms' own cash
policy.

**Q138. C21, the owners' food.** (a) **Verify it inside F8's build** with the household demand
plan of the upper blocks on the (B) day-730 world, before the long runs, and report; (b) record
it and look again in the ten-year run. **Recommended: (a).** A rule that makes the owners hungry
needs an explanation before it is kept.

**Progress (2026-11-23):** the three instruments were measured and the worktrees removed; no code
was committed. The outputs are in the git-ignored `packages/bench/out/`:
- the runs `f8a/`, `f8b/` and `f8c/`, with their logs;
- the probes `f8{a,b,c}-c-inputs-{365,730}.txt`, `f8{a,b,c}-cash.txt` and `q115-cash.txt`;
- `f8-hunger.txt` and `f8-compare.txt`;
- the patches `f8{a,b,c}.diff`.

Waiting for the answers to Q135 to Q138.

### 35.11 Build: rule B and its tests; Q138's finding (2026-11-23)

**Built** (commits `d9a34bd`, `d62252d`). The rule is in `economy/refinance.ts`, with
`WORKING_CAPITAL_DAYS` in `constants.ts`, and runs at the month-end in `day.ts`. The tests are
`refinance.test.ts` (10). The bench's flow of funds records each month-end's refinancing. The
worker bundle is rebuilt.

- **Departure from §35.5, item 2.** The cost a day counts the wages of the *assigned* hired
  workers at the paid wage. The instrument (B) counted the wages of the capacity throughput,
  and capacity carries technique, productivity, land and weather, which scale what workers make
  and not what they are paid. The two agree only where those factors are 1. A test isolates it:
  tripling the technique leaves the target unchanged. So (B)'s figures in §35.3 are an
  instrument with a different target. The long runs will measure the rule as built.
- **Departure from §35.6, test 5** (refinancing before the investment orders). It is not
  written: through a tick the month's own results reset a fixture building's profit run, so the
  test cannot place both a candidate and an order on one month-end. The order is fixed in
  `day.ts`, and the determinism test runs through it.
- **Checks.** Typecheck and lint pass. Fifteen touched suites (228 tests) pass, except the Q6
  digest pin in `economy-roundtrip` (C7). `check:worker` passes.

**Q138: why the owners eat less** (`out/f8-owners.mjs` → `out/f8-owners.txt`). The probe reads the
upper blocks on the checkpoints; each checkpoint is the morning after a month-end, so after the
payout and the refinancing.

| Upper-stratum owners of buildings | F4 final, day 365 / 730 | (B), day 365 / 730 |
|---|---|---|
| Persons, M | 13.6 / 13.5 | 13.4 / 13.0 |
| Cash, bn RUSD | 24.5 / 32.7 | 4.0 / 3.3 |
| Reserve (30 days of committed cost), bn | 0.35 / 0.43 | 0.25 / 0.17 |
| Planned spending a day, M RUSD (of it committed) | 121.3 (11.6) / 75.3 (14.3) | 99.0 (8.2) / 58.6 (5.8) |
| Cash ÷ planned spending, median days | 198 / 369 | 10.6 / **3.0** |
| Persons with under 5 days of it | 16.6 % / 34.9 % | 30.2 % / 54.8 % |
| Food sufficiency below 0.9 | 29.9 % / 29.4 % | 54.2 % / **70.0 %** |

- **The mechanism.**
  - The reserve of F4's test (Q107) is 30 days of the *committed* basket.
  - An owner plans to spend that basket plus 60 % of its smoothed income above it (the upper
    stratum's propensity). Its income is the monthly payout, so the plan is about ten times
    the committed cost.
  - The rule leaves the owner at the reserve right after that month's payout. The reserve buys
    about three days of the plan. The rest of the month, the owner's purchases are cut to the
    cash it has, and its food with them, until the next payout.
  - Nothing in the demand plan holds back spending to protect the reserve. The reserve only
    limits the drawdown of wealth.
- F4's orders use the same test, but only a few hundred owners order in a month, and an order is
  paid over a year.
- The upper stratum's non-owners (2.6 to 2.9 M) are hungry in both runs (75 to 91 %): they have
  no income. That is not F8's.

**Q139. The owners' reserve.**

- (a) **One owner's reserve for both rules: `CASH_RESERVE_DAYS` × the owner's planned spending
  a day** (its demand plan's consumption, at the month-end's smoothed prices), in place of
  × its committed cost. It applies to the refinancing and to F4's expansion orders
  (`createReserveMeasure`, Q107). An owner then keeps a month of what it actually spends, and
  it invests and refinances only above that.
- (b) The same, for the refinancing only; F4's orders keep Q107's reserve.
- (c) Keep Q107's reserve, and record C21 as a cost of the rule.

**Recommended: (a).** The finding is about the measure, not about (B): a month of committed cost
is not a month of an owner's spending, and both rules spend down to it. (a) changes F4's results
too (fewer orders, by owners with less cash above the larger reserve), which the long runs
measure. (b) leaves two different reserves for one household. (c) keeps a rule that cuts the
owners' food when its cause is known.

**Next, after Q139:** the rule changed as answered, with a test (an owner refinances only above a
month of its planned spending), then the two 24-month runs, the probes, the timing, and the
instrument (A′) of Q136 on the build.

### 35.12 Result: rule B as built, with Q139 (2026-11-23)

**The reserve** (commits `7f8ea30`, `17326db`). `createReserveMeasure` returns
`CASH_RESERVE_DAYS` × the demand plan's consumption, with no drawdown of wealth, in place of
× the committed cost. The refinancing and F4's orders both use it. One test was written first
(`refinance.test.ts`, 11 tests now); it fails on the old measure. The same 15 suites pass (229
tests), except the Q6 pin in `economy-roundtrip`. Typecheck, lint and `check:worker` pass.

**Runs.** `longRun.js --years 2 --funds` from the main checkout at `17326db`; seed 20261023 also
`--checkpoints` (`out/f8`), seed 20261024 `out/f8-s2`. Both ran 730 days with no failed day.
Final hashes are `5862236c742cfa06` and `cf7f537e95a287c8`. The largest monthly change of
designated cash was 0.0005 RUSD.

| At 12 / 24 months | F4 final, seed 1 | F8, seed 1 | F4 final, seed 2 | F8, seed 2 |
|---|---|---|---|---|
| Unemployment | 6.4 % / 7.7 % | 6.5 % / **6.4 %** | 6.6 % / 7.0 % | 6.1 % / **5.6 %** |
| Laborers unemployed, 24 months | 13.8 % | 11.3 % | 12.0 % | 10.0 % |
| Wages paid to households, bn a month | 5.43 / 3.86 | 8.19 / 6.41 | 6.07 / 3.66 | 8.90 / 7.79 |
| Buildings' sales, bn a month | 11.36 / 5.67 | 15.50 / 11.48 | 16.30 / 4.67 | 16.99 / 14.34 |
| Household consumption, bn a month | 10.30 / 6.21 | 12.79 / 10.04 | 14.37 / 4.82 | 13.60 / 11.91 |
| Cash lower / middle / upper, 24 months, bn | 51.0 / 21.7 / 32.8 | 59.7 / 25.0 / 11.6 | 52.4 / 27.1 / 26.0 | 55.2 / 28.4 / 9.1 |
| Private buildings' cash, 24 months, bn | 3.95 | 13.16 | 4.06 | 16.50 |
| Revenue, 24 months, bn a year | 2.53 | 4.87 | 2.47 | 7.81 |
| Lower stratum below subsistence | 74.9 % / 82.0 % | 60.6 % / **71.2 %** | 74.3 % / 81.8 % | 50.3 % / **70.7 %** |
| Population, M | 1,584.1 / 1,569.5 | 1,583.7 / 1,570.2 | 1,585.1 / 1,565.8 | 1,584.1 / 1,576.0 |
| Product per head, 1900 RUSD a year | 321 / 162 | 359 / 238 | 332 / 170 | 380 / 295 |
| Textiles, kg a day | 5.00 M / 1.59 M | 5.89 M / 3.15 M | 5.25 M / 1.73 M | 6.09 M / 4.15 M |
| Owners' refinancing over 24 months, bn | – | 32.5 | – | 39.8 |

- **F8 is better than F4 final in every column, on both seeds.** On seed 2, F4 final's fall in
  month 17 (sales 10.86 → 6.62 bn, §30.11) does not happen: sales stay at 14 to 17 bn a month.
- **Against the instrument (B)** (seed 1, §35.3), unemployment at 24 months is 6.4 % against
  5.2 %, and below subsistence 71.2 % against 67.5 %. The owners keep more (11.6 against
  3.4 bn) and refinance less (32.5 against 46.8 bn). The cause is Q139's larger reserve, and the
  target counted on the workers paid (§35.11).
- **On the seed-1 checkpoints** (`c-inputs.mjs`, `f8-cash.mjs`; day 365 / day 730):

  | | F4 final | F8 |
  |---|---|---|
  | Producers' unpaid wages, M RUSD of the day's obligation | 231.9 of 383.1 / 278.0 of 362.2 | 102.1 of 349.8 / 127.9 of 319.2 |
  | Workers paid nothing on the day, M | 65.7 / 94.7 | 18.6 / 55.7 |
  | … of the lower stratum, M | 56.7 / 79.2 | 15.6 / 49.4 |
  | Workers paid in full, M | 115.7 / 44.8 | 184.3 / 116.9 |
  | Buildings that funded nothing; their workers, M | 5,903; 53.9 / 6,269; 69.6 | 2,857; 18.8 / 3,313; 30.2 |
  | … output lost, points of nameplate | 21.4 / 21.4 | 9.3 / 10.8 |
  | Private producing buildings at zero cash before the day | 10,990 / 14,595 | 6,328 / 7,643 |

- **Hunger** (`f8-hunger.mjs`, food sufficiency below 0.9; day 365 / day 730):
  - lower stratum 14.6 % / 30.0 % (F4 final 19.0 % / 32.8 %);
  - middle stratum 62.5 % / 62.5 % (62.7 % / 63.7 %);
  - upper stratum 58.9 % / **60.3 %** (39.7 % / 36.8 %; the instrument 60.8 % / 73.4 %).
- **C21 is smaller, not gone** (`f8-owners.mjs` → `out/f8-build-owners.txt`).
  - The owners' cash after a month-end now covers a median of 22.7 days of their planned
    spending on day 730 (the instrument 3.0; F4 final 369). The share of owners with under 5
    days is 29.7 % (54.8 %; F4 final 34.9 %).
  - But 54.4 % of the owners are below a food sufficiency of 0.9, against 29.4 % in F4 final.
    Cash alone does not explain this: more owners are hungry than are short of cash.
  - The likely second cause is the markets. With wages paid, more households buy food, and the
    upper stratum's food in the high-wage provinces, where most owners live, is rationed with
    everyone else's. That is C17's question (the middle stratum hungrier than the lower). It is
    not measured here.
- **C20 is smaller, not gone.** On day 730, 55.7 M workers are paid nothing (F4 final 94.7 M).
  At month 24, 9,830 buildings qualify and 1,868 are refinanced; the others' owners are at
  their reserve.
- **Cost.** Windows 11 Pro, Ryzen 5 2600, 8 GB, Node 24.22.1, 4,096 MB heap.
  - `perfPhases.js 0 32`, three runs each, alternated with F4 final (`1f3c3cb`, in a scratch
    worktree, removed). Mean day: F4 final 1,216.1 / 1,165.8 / 1,171.1 ms (median 1,171.1);
    F8 1,182.7 / 1,184.2 / 1,173.8 ms (median 1,182.7). The difference is within the spread.
  - The refinance phase averages 3.62 to 4.19 ms over the 32 days, which is 116 to 134 ms on
    the one month-end it runs.
  - The step alone on the day-730 checkpoint (`out/f8-time.mjs`, three fresh copies) takes
    198.9 / 146.4 / 147.2 ms, for 8,276 candidates.
  - That is more than §35.8 expected ("a few to a few tens of ms"). It runs once a month, so
    about 5 ms a day on average. Most of it is probably the profitability and capacity of
    every private building, and the demand plan of each candidate's owner. This was not
    profiled. It is a month-wheel job for S2a (CONTRACTS §1.7).

### 35.13 Q136 (a): the instrument (A′) on the F8 build (2026-11-23, no code committed)

The patch is `out/f8ap.diff`, applied in a scratch worktree at `2616cef` (removed), with seed
20261023, 24 months and checkpoints (`out/f8ap`). It is (A) of §35.2, with two changes.

- **The oscillation removed (Q136).** A building bounded for unpaid wages may not raise its
  ceiling again until it pays a month in full.
- **(B)'s refinancing respected (my reading).** A building whose cash on the labour day covers
  `WORKING_CAPITAL_DAYS` of its wage bill is not bounded, and that also clears its mark. The
  labour day comes right after the month-end, so without this every building that had just been
  refinanced would lose its staff the next day.

**(A′) shows mass unemployment, the stop condition: 21.3 % at 24 months, laborers 51.6 %, and
population 34.9 M below F8's.** It ran 730 days with no failed day (final hash
`5dddbc7875fff262`).

| Seed 1, at 12 / 24 months | F4 final | F8 | (A′) on F8 |
|---|---|---|---|
| Unemployment | 6.4 % / 7.7 % | 6.5 % / 6.4 % | **13.4 % / 21.3 %** |
| Laborers unemployed | 10.9 % / 13.8 % | 12.0 % / 11.3 % | 28.5 % / 51.6 % |
| Employed, M | 434 / 429 | 434 / 435 | 402 / 366 |
| Wages paid to households, bn a month | 5.43 / 3.86 | 8.19 / 6.41 | 7.20 / 5.36 |
| … a year per employed person, RUSD | 150 / 108 | 226 / 177 | 215 / 176 |
| Buildings' sales, bn a month | 11.36 / 5.67 | 15.50 / 11.48 | 14.94 / 11.94 |
| Household consumption, bn a month | 10.30 / 6.21 | 12.79 / 10.04 | 12.18 / 10.43 |
| Lower stratum below subsistence | 74.9 % / 82.0 % | 60.6 % / 71.2 % | 60.0 % / 74.1 % |
| Lower stratum below a food sufficiency of 0.9, day 365 / 730 | 19.0 % / 32.8 % | 14.6 % / 30.0 % | 20.5 % / **61.1 %** |
| Population, M | 1,584.1 / 1,569.5 | 1,583.7 / 1,570.2 | 1,579.5 / **1,535.3** |
| Workers paid nothing on day 730, M | 94.7 | 55.7 | **2.5** |
| Producers' unpaid wages on day 730, M RUSD of the obligation | 278.0 of 362.2 | 127.9 of 319.2 | 3.2 of 143.6 |

- **It does what it was meant to do.** On day 730 almost every worker still employed is paid
  (2.5 M paid nothing), and the buildings that fund nothing cost 0.3 points of nameplate
  (F8 10.8).
  - From month 3 the bound fires on 1,500 to 3,600 buildings a month.
  - By month 24, 5,947 buildings are held from raising their ceiling, and 8,682 are marked.
- **It costs the jobs, not the output.** Sales and consumption are F8's within 5 %, so the
  released workers were making little. Wage income per employed person is F8's (176 against
  177 RUSD a year). The difference is 69 M fewer employed at month 24, and wages paid 1.05 bn a
  month lower, because the bound also releases workers who were partly paid. In F8 on day 730,
  38.0 M workers are paid 1 to 50 % of their wage and 46.5 M 50 to 99 %.
- **The released workers have nowhere to go.** There is no informal work (F6 was reverted), no
  relief (Q133), and nothing that hires them. Their blocks lose the part wages they had. In the
  lower stratum, the share below 0.9 doubles (30.0 % → 61.1 %), and population falls 34.9 M
  more than F8's in year 2.
- **What it says about the band.** On this seed, about a fifth of the labour force (21 %) has no
  paid work once unpaid jobs are released. F8's 6.4 % counts the unpaid as employed, and so did
  F4 final's 7.7 %.

**Q140. What F8 closes with.**

- (a) **Close F8 with (B) alone.** C20 is carried to S10's contraction ("sustained losses →
  lower staffing → mothballing → closure") with this measurement. The ten-year run reports,
  beside unemployment, the workers paid nothing and the wage share unpaid, so the
  acceptance's band can be read. F8's close follows: the full suite, the records, then the
  ten-year run (the brief's step 6).
- (b) **Build (A′) as well.** The labour market becomes truthful, and the stage stops for the
  mass unemployment it reveals. The next work would then be what employs or relieves the
  released workers, which F6 did not solve.
- (c) Neither now: one more instrument, (A′) with a slower release (for example a third of the
  unpaid share a month), to see whether the economy absorbs the workers when they are released
  gradually.

**Recommended: (a).** (A′) reveals the gap without closing it: no S1 mechanism yet employs the
released workers, and releasing them doubles the hunger. (B) is the part that works, on both
seeds. The honest figure is recorded and reported in the ten-year run instead of being built in.
(b) would make the 25-year acceptance unreachable until a later stage gives those workers work.
(c) is cheap (one run), but nothing suggests a slower release finds them jobs that do not exist.

### 35.14 Close (2026-11-23)

Q140 (a): F8 closes with rule (B) and Q139's reserve, and C20 is carried to S10's contraction
with §35.13's measurement.

**Full `pnpm test`** at `65a36a0`: 1,681 of 1,687 tests pass (118 of 124 suites) in 6,502 s
(108 min wall). The six failures are the Q6 hash pins (C7), as expected until the close:

- `perf-hash-equality` (the D-165/D-166 1900-world pins after 0 to 60 ticks; the 60 days ran,
  only the hashes differ);
- `naming-audits` (the M14 1900 world hash);
- `replay` (the empty-world century driver digest);
- `population/calibration` (the WPP 1950 structure digest);
- `tick-validation` (the D-125/D-126 hash after 22 ticks);
- `economy-roundtrip` (the M3a structural-world digest).

No other test fails. Typecheck, lint and `check:worker` passed at `17326db` (§35.12); only these
documents have changed since.

**The next step** is the ten-year run (the brief's step 6). Q140 (a) asks that its report give,
beside unemployment, the workers paid nothing and the wage share unpaid. `longRun.js` does not
report either today (§35.12 measured them with `out/f8-cash.mjs` on checkpoints), so the run
needs a small bench change first, recorded before it starts.

Scratch outputs: `packages/bench/out/f8a`, `f8b`, `f8c`, `f8`, `f8-s2`, `f8ap`, the patches
`f8a.diff`, `f8b.diff`, `f8c.diff`, `f8ap.diff`, the scripts `f8-compare.mjs`, `f8-cash.mjs`,
`f8-hunger.mjs`, `f8-owners.mjs`, `f8-time.mjs`, and `f8-full-test.log`.

---

## 36. The ten-year run after F8 (2026-11-23, the brief's step 6)

`longRun.js --years 10 --checkpoints --funds` at `4fb10ed` (F8 with the report of Q140 (a)), seed
20261023, country AI on, from the main checkout (`packages/bench/out/f8-10y`). It ran 3,652 days
with no failed day in 5,324 s (89 min). The 1902 checkpoint hash is `5862236c742cfa06`, F8's
two-year hash (§35.12), so the full-detail first day of each month changed nothing. Final hash
`244502c25d95fea8`.

### 36.1 The table of P7 §4.2

| 1 January | 1900 | 1901 | 1902 | 1905 | 1910 | P7, 1910 |
|---|---:|---:|---:|---:|---:|---:|
| Unemployment | 2.5 % | 6.5 % | 6.4 % | 6.4 % | 6.7 % | 25.2 % |
| Lower stratum below subsistence | 58.3 % | 60.6 % | 71.2 % | 80.8 % | 78.5 % | 99.0 % |
| Population, M | 1,584.1 | 1,583.7 | 1,570.2 | 1,542.7 | 1,571.2 | 1,452 |
| Peasants (labour force), M | 198.6 | 191.6 | 187.7 | 174.7 | 173.8 | 88.3 |
| Laborers: labour force (M), unemployed | 128.5, 3.5 % | 129.1, 12.0 % | 134.9, 11.3 % | 153.1, 11.6 % | 166.7, 12.9 % | 212.3, 33.0 % |
| Grain / produce price against 1900 | 1.00 / 1.00 | 0.77 / 0.66 | 0.64 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 | 0.69 / 0.63 |
| Cotton against the 1900 crop | – | 0.37 | 0.12 | 0.07 | 0.18 | 0.36 |
| Textiles, M kg a day (the year's mean) | – | 5.89 | 3.15 | 2.72 | 3.95 | – |
| Product per head, 1900 RUSD a year | – | 359 | 238 | 240 | 325 | – |

The whole table by year is `out/f8-10y/years.md`. World deaths exceed births in 1900 to 1904
(45.5 against 37.0 per 1,000 in 1901) and births exceed deaths from 1905 (45.5 against 41.5 in
1908, the last year recorded). Population is lowest in 1905 (1,542.7 M) and is 1,571.2 M in 1910.

### 36.2 The workers paid nothing (Q140 (a))

The first day of each month (`wages.jsonl`). Workers are counted in the building that employs
them, by the share of the day's wage obligation it paid; all of them count as employed.

| First day of | Workers in paying buildings, M | Paid nothing, M (lower stratum) | Paid in part, M | Paid in full, M | Wage share unpaid |
|---|---:|---:|---:|---:|---:|
| Jan 1900 | 262.1 | 0.0 (0.0) | 0.0 | 262.1 | 0.0 % |
| Jan 1901 | 250.2 | 18.5 (15.6) | 47.4 | 184.3 | 29.2 % |
| Jan 1902 | 257.0 | 55.7 (49.4) | 84.4 | 116.9 | 40.1 % |
| Jan 1903 | 265.4 | 60.0 (52.8) | 124.7 | 80.7 | 51.0 % |
| Jan 1905 | 266.6 | 66.9 (58.9) | 120.4 | 79.3 | 51.2 % |
| Jan 1906 | 270.7 | 73.8 (66.5) | 112.3 | 84.6 | 49.3 % |
| Jan 1908 | 269.2 | 60.4 (54.4) | 112.7 | 96.0 | 41.0 % |
| Dec 1909 | 268.3 | 43.7 (39.4) | 110.7 | 114.0 | 35.8 % |

- The figures of 1901 and 1902 are §35.12's on the checkpoints (102.1 of 349.8 M RUSD unpaid and
  127.9 of 319.2 M); paid nothing on 1 January 1901 rounds to 18.5 M here and 18.6 M there.
- The peak is 73.8 M paid nothing (January 1906) and a wage share unpaid of 55.8 % (August 1903). Both
  fall from 1906 to 1909.
- **The band read with them.** On 1 January 1910, 6.7 % of a labour force of 477.2 M is
  unemployed (32.0 M). Counting the 43.7 M paid nothing a month earlier as unemployed too would
  give 15.9 %.

### 36.3 Against the acceptance (§7; ten of the 25 years)

| Criterion | Ten-year result | Met? |
|---|---|---|
| No failed day | 3,652 days; checkpoints each year | so far |
| Under 15 % of the lower stratum below subsistence (from 1902) | 71.2 % to 81.5 % | **no** |
| Unemployment 2 % to 12 % (from 1902) | 4.8 % to 7.1 %, counting the unpaid as employed (§36.2) | as counted |
| Births above deaths where history grew | the world's deaths exceed births 1900 to 1904; the countries were not checked | not measured |
| Textile output rising | 5.89 M kg a day in 1901, 2.71 M in 1904, 3.95 M in 1910; the least-squares slope over 1901 to 1910 is negative (about −0.07 M kg a day a year); rising each year after 1904's low | **no** over ten years |
| No price at a bound for more than a year | the longest run is the whole run, 3,652 days; grain and produce at 0.63 of 1900 from 1902 (C14) | **no** |
| Product per head (reported) | 359 in 1901, 238 in 1902, 325 in 1910 (about 4.0 % a year from 1902; below 1901) | reported |

Against P7, every row is better: unemployment 6.7 % against 25.2 %, below subsistence 78.5 %
against 99.0 %, population 119 M higher in 1910, and the peasants keep 173.8 M against 88.3 M.
Three of the bands are not met, and on this evidence the 25-year run would not meet them: below
subsistence has held near 80 % since 1904, and the price floor has bound since 1902.

Scratch outputs: `packages/bench/out/f8-10y` (`longrun.log`, `years.md`, `years.json`,
`wages.jsonl`, `funds.jsonl`, `funds.md`, ten checkpoints), `f8-10y.stdout`.

### 36.4 Question

**Q141. Three bands are not met.** The criteria cannot be met by running longer. The brief's
step 6 asks for 25 years as well.

- (a) **Run the 25 years now** (about 3.7 hours, one run, nothing beside it), and report the
  same tables. Only the run can show 25 years with no failed day and where the trends go
  (population recovers from 1905, textiles and product from 1904). Then a plan note on the bands
  not met.
- (b) **Hold the 25-year run**, and write a plan note now on the largest gap: the lower stratum
  below subsistence near 80 % with food at its price floor (C14, C17, C20). The 25 years would
  be run after that fix.

**Recommended: (a).** It costs machine time only, completes the brief's step 6 for the code as
it is, and gives the plan note 25 years of evidence instead of ten.

---

## 37. The 25-year run: a failed day in 1917 (2026-11-24, no code changed)

Q141 (a): `longRun.js --years 25 --checkpoints --funds` at `e8c9289`, seed 20261023
(`packages/bench/out/f8-25y`). Up to 1910 it repeats §36 (checkpoint hashes equal). **It failed
on day 6,359 (30 May 1917)**, after 9,464 s, in the debt phase:

> `RangeError: insufficient funds; posting would make asset account 366734 negative:
> 2.5175649822408084 + -2.5175649822408093 < 0` (`payAccruedInterest`, `runDebtPhase`)

### 37.1 The cause (read on the saved world `failed-day6359.json`, `out/f8-fail-acct.mjs`)

- Account 366734 is country 1's `interest-receivable`, holding 2.5175649822408084. Country 1 holds
  three bonds; one (contract 3, issuer 66) has accrued 2.5175649822408093 of interest, and the other
  two none. The two figures differ by 8.9e-16 RUSD, one ulp.
- The account sums the accruals of all the holder's contracts, and the contract keeps its own sum,
  so the two can drift by rounding.
- `payAccruedInterest` pays min(accrued, the issuer's `interest-payable`, the issuer's treasury). The
  entry also credits the holder's receivable by the same amount, and that is not in the min. When
  the receivable is the smaller by an ulp, the posting fails.
- `defaultWriteoffEntry` already bounds by both sides ("never write off more than both sides
  hold"). The principal repayment (`repayPrincipal`, bounded by the treasury only) and the
  refinancing's repayment (`refinanceContract`) post against the holder's `bond-asset` and the
  issuer's `debt-liability` with the same exposure. *Corrected in §37.5: the refinancing is not
  exposed, and the player's early repayment (`repayGovernmentDebt`) is.*
- The defect is in the E2 debt code, not in F8. It is of the class of C15 (a mint overdrawing its
  reserve by an ulp). It first shows in year 18 of this seed.

### 37.2 The 17 years it ran

| 1 January | 1910 | 1911 | 1913 | 1915 | 1917 |
|---|---:|---:|---:|---:|---:|
| Unemployment | 6.7 % | 6.7 % | 6.5 % | 6.1 % | 6.0 % |
| Lower stratum below subsistence | 78.5 % | 78.2 % | 80.2 % | 81.2 % | 82.4 % |
| Population, M | 1,571.2 | 1,583.7 | 1,607.5 | 1,624.3 | 1,635.3 |
| Births / deaths per 1,000 in the year before | 48.0 / 40.5 | 48.8 / 40.9 | 49.5 / 42.1 | 48.1 / 43.7 | not recorded |
| Textiles, M kg a day | 3.95 | 4.28 | 4.17 | 4.17 | 3.98 |
| Product per head, 1900 RUSD a year | 325 | 333 | 341 | 326 | 303 |
| Longest run at a price bound, days | 3,652 | 4,017 | 4,748 | 5,478 | 6,209 |

- Workers paid nothing are 76.8 M on 1 January 1917 (69.5 M on 1 May), with 41.8 % of the wage
  obligation unpaid; paid in part 48.8 M, in full 145.1 M.
- Population grows from 1905 to 1917. Textiles and product per head peak in 1911 and 1913 and fall
  after.

### 37.3 Items added to §17

C22, debt payments bounded on one side only (§37.1; Q142).

### 37.4 Question

**Q142. The failed day.**

- (a) **Fix the debt postings, then run the 25 years again from 1900.** Interest payment,
  principal repayment and the refinancing's repayment are each bounded by every account they
  move (the issuer's payable or liability and treasury, the holder's receivable or bond), as the
  write-off already is. A residual of an ulp left on the contract is cleared by the existing
  `toleranceMoney` rule. One test first (`packages/tests/src/economy/`), on a hand-built world
  whose holder's receivable is an ulp below the contract's accrual; it fails on the current code.
  No state, save, data or protocol change. Results change only on a day such a residual appears,
  by an ulp. The new run takes about 3.7 hours.
- (b) Fix the interest payment only, the posting that failed, and rerun.
- (c) Leave the code, and record the 25-year run as failed in 1917 (the acceptance's "no failed
  day" not met).

**Recommended: (a).** The three postings share the defect, and the fix is the rule the write-off
already follows. (b) leaves two of them to fail later in the same way.

### 37.5 Q142 (a): the fix (2026-11-24)

`economy/debt.ts`: two helpers, `boundedInterestPayment` (the issuer's interest payable, the
holder's interest receivable, the issuer's treasury) and `boundedPrincipalRepayment` (the issuer's
debt liability, the holder's bond asset). The month-end and maturity coupon
(`payAccruedInterest`), the principal at maturity (`repayPrincipal`) and the player's early
repayment (`repayGovernmentDebt`) move no more than they return. A residual of under
`toleranceMoney` left on the contract is cleared by the existing rule.

Two corrections to §37.1, found by the tests:

- **The refinancing is not exposed.** Its batch posts the new issue before the old repayment, so
  the holder's bond asset and the issuer's liability rise by the principal before they fall, and
  never go negative. The test of it passes on the old code. `refinanceContract` is unchanged, and
  the test is kept as a check that it does not fail.
- **The player's early repayment is exposed** and is included. It is the third of the three
  postings Q142 (a) names.

**Tests first** (`money/public-debt.test.ts`, a describe "S1 C22", 4 tests). Each moves 1e-12
RUSD from the holder's account to its interest income (the books still balance) before the
payment falls due. On the old code, three fail with the run's error ("insufficient funds;
posting would make asset account … negative"); after the fix, all pass.

**Checks.** `src/money`, `economy/integration` and `determinism/tick-validation`: 323 of 324
tests pass. The failure is the Q6 pin in `tick-validation`, whose value is unchanged
(`36344248f965c5ae`, as in the full suite of §35.14). Typecheck, lint and `check:worker` pass,
after the worker bundle was rebuilt. No state, save, data or protocol change.

---

## 38. The 25-year run after the C22 fix (2026-11-24, the brief's step 6)

Q142 (a): `longRun.js --years 25 --checkpoints --funds` at `8ea6d86`, seed 20261023
(`packages/bench/out/f8-25y2`), one run with nothing beside it. **9,131 days with no failed day**
(`OK through day 9131; hash 4cfa6dd6fb1bb164`), in 13,504 s on the designer's 8 GB Windows
desktop (Node 24, `--max-old-space-size=4096`; the first day of each month in full detail). The
checkpoint hashes of 1901 to 1917 equal those of the failed run (§37), and 1901 to 1910 those of
§36: the bound of §37.5 changed nothing before the day it was written for.

### 38.1 The table of P7 §4.2

| 1 January | 1900 | 1905 | 1910 | 1913 | 1915 | 1918 | 1920 | 1922 | 1925 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Population, M | 1,584.1 | 1,542.7 | 1,571.2 | 1,607.5 | 1,624.3 | 1,639.9 | 1,645.4 | 1,642.9 | 1,628.4 |
| Births / deaths per 1,000 in the year before | – | 39.8 / 43.9 | 48.0 / 40.5 | 49.5 / 42.1 | 48.1 / 43.7 | 46.8 / 44.0 | 45.1 / 43.9 | 43.6 / 45.3 | not recorded |
| Unemployment | 2.5 % | 6.4 % | 6.7 % | 6.5 % | 6.1 % | 5.9 % | 5.4 % | 5.2 % | 4.7 % |
| Lower stratum below subsistence | 58.3 % | 80.8 % | 78.5 % | 80.2 % | 81.2 % | 81.8 % | 81.5 % | 81.2 % | 83.0 % |
| Agricultural share | 62.4 % | 60.1 % | 58.5 % | 58.1 % | 57.9 % | 58.1 % | 58.0 % | 58.0 % | 58.1 % |
| Urban share | 16.6 % | 21.5 % | 23.1 % | 23.2 % | 23.4 % | 23.7 % | 24.0 % | 24.2 % | 24.5 % |
| Laborers: labour force M, unemployment | 128.5, 3.5 % | 153.1, 11.6 % | 166.7, 12.9 % | 173.5, 12.1 % | 174.1, 11.3 % | 178.0, 11.2 % | 179.1, 10.9 % | 180.3, 10.4 % | 181.7, 9.7 % |
| Peasants: labour force, M | 198.6 | 174.7 | 173.8 | 177.2 | 176.4 | 180.2 | 178.9 | 177.8 | 177.7 |
| Grain / produce price ÷ 1900 | 1.00 / 1.00 | 0.63 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 | 0.63 / 0.63 |
| Textiles, M kg a day | – | 2.72 | 3.95 | 4.17 | 4.17 | 3.96 | 4.05 | 3.92 | 2.97 |
| Product per head, 1900 RUSD a year | – | 240 | 325 | 341 | 326 | 302 | 300 | 292 | 234 |
| Longest run at a price bound, days | 0 | 1,826 | 3,652 | 4,748 | 5,478 | 6,574 | 7,304 | 8,035 | 9,131 |

Every year is in `out/f8-25y2/years.md`.

- **Population** falls 1900 to 1905 (deaths above births in 1900 to 1904), grows 1906 to 1920 to
  1,645.8 M, and falls again from 1921 (deaths above births in 1921 to 1923, and 6.9 M fewer
  over 1924) to 1,628.4 M, 2.8 % above 1900. From 1913 the birth rate falls (49.5 → 42.7 per
  1,000) and the death rate rises (42.1 → 45.1).
- **Textiles and product per head** peak in 1911 (4.28 M kg a day) and 1913 (341), and fall to
  2.97 M and 234 in 1925, both below 1901 (5.89 M, 359).

### 38.2 The workers paid nothing (Q140 (a))

| December | 1900 | 1903 | 1906 | 1909 | 1912 | 1915 | 1918 | 1921 | 1924 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Workers in paying buildings, M | 247.8 | 257.3 | 270.2 | 268.3 | 270.8 | 270.5 | 270.7 | 270.7 | 270.5 |
| Paid nothing, M (lower stratum) | 16.5 (13.1) | 57.7 (50.5) | 67.8 (61.5) | 43.7 (39.4) | 43.2 (39.0) | 69.5 (64.6) | 69.8 (65.5) | 61.0 (57.6) | 68.8 (64.8) |
| Share of the wage obligation unpaid | 31.1 % | 53.3 % | 45.7 % | 35.8 % | 37.8 % | 41.0 % | 41.5 % | 45.5 % | 52.0 % |
| Wage obligation that day, M RUSD | 355.4 | 290.0 | 226.4 | 180.5 | 154.0 | 135.5 | 123.4 | 114.2 | 105.7 |

- The peak of workers paid nothing is 81.7 M (September 1922); the peak unpaid share is 55.8 %
  (August 1903), and December 1924 is near it.
- The day's wage obligation falls every year, from 603.3 M RUSD on 1 January 1900 to 105.7 M in
  December 1924, with as many workers. Wages fall in RUSD while food stays at its floor.

### 38.3 Against the acceptance (§7)

| Criterion | 25-year result | Met? |
|---|---|---|
| No failed day | 9,131 days | **yes** |
| Under 15 % of the lower stratum below subsistence (from 1902) | 71.2 % to 83.0 % | **no** |
| Unemployment 2 % to 12 % (from 1902) | 4.7 % to 7.1 %, counting the unpaid as employed (§36.2) | as counted |
| Births above deaths where history grew | the world's deaths exceed births 1900 to 1904 and 1921 to 1924; the countries were not checked | **no** for the world |
| Textile output rising | 5.89 M kg a day in 1901, peak 4.28 M in 1911, 2.97 M in 1925 | **no** |
| No price at a bound for more than a year | the whole run, 9,131 days; grain and produce at 0.63 of 1900 from 1902 (C14) | **no** |
| Product per head (reported) | 359 in 1901, 238 in 1902, peak 341 in 1913, 234 in 1925 | reported |

### 38.4 The bands not met (the note Q141 (a) asks for)

Four bands are not met. They share one measured chain, read from the checkpoints without ticking a
world (`docs/statecraft/reports/S01_DIAGNOSIS.md`, "Why the population falls in 1901–1904"):

1. **Hunger kills, though food is cheap.** Deaths rise with the shortfall of food sufficiency
   (P4: adult × (1 + 1.5 shortfall), child × (1 + 3 shortfall)). Food sufficiency falls from 1 in
   1900 to 0.69 in 1904 and is 0.78 in 1910, while grain is at its price floor.
2. **The shortfall follows cash per block, not cash in total.** Households fund their committed
   food from the cash they hold that day. In 1904, 380 M people (peasants apart) in blocks with
   under 0.1 RUSD a person eat 0.30 of their requirement, and 368 M above 10 RUSD eat 0.98, while
   the lower stratum's total cash grows (36 → 62 bn RUSD by 1902).
3. **The cash leaves those blocks because wages are not paid** (C20): 41 % to 53 % of the wage
   obligation unpaid in most years, and the wage bill falls by four-fifths in 25 years.
4. **The floor price (C14) holds for 25 years**, so the farms' revenue and the food price cannot
   adjust.

Not established: whether farmers (0.42 already in 1901, with cash) and capitalists (0.57 to 0.68,
with the most cash) lack cash or lack grain in their markets. A one-day full-detail tick from
`out/f8-10y/checkpoint-1904.json` would show each food row's desired, funded and fulfilled
quantity by profession, and separate the two. It was deferred until this run finished.

### 38.5 Question

**Q143. S1's bands after 25 years.**

- (a) **Measure first: the one-day full-detail tick from the 1904 checkpoint** (a scratch script,
  no code committed, one world loaded with nothing beside it), reported by profession and market.
  Then a plan for the largest gap, the lower stratum below subsistence, with the measured cause.
- (b) **Close S1 with the four bands carried as exceptions** to the stages that own them (C20 to
  S10, C14 and the hunger to their stages), on the designer's acceptance.
- (c) A plan for the hunger now, from the evidence of §38.4, without the measurement.

**Recommended: (a).** The tick costs minutes, and it decides whether the fix is in the wages and
cash (C20) or in the markets' supply; (c) would choose between them unmeasured.

### 38.6 Q143 (a): the measurement (2026-11-24, no code committed)

`packages/bench/scratch/q143-food-rows.mjs` (git-ignored) loads `out/f8-10y/checkpoint-1904.json`
(day 1,460, hash `aefce58b023b37a1`) and ticks 1 January 1904 in full detail (8.3 s; hash after
`8d56ba5601c703b0`), with nothing beside it. Food rows are counted in kcal (grain, livestock,
fish, food products); "unfunded" is the subsistence rows' desired less funded, "unsupplied" their
funded less fulfilled. Outputs: `out/q143-food-rows-1904.txt`, `.json`, `-wages.json`.

**The shortfall is cash, not supply.** Per person a day, the world's subsistence rows want 1,370
kcal from the market (650 more are kept from own farms); 645 are unfunded and 7 unsupplied.
Grain on offer is 9.05 bn units against 0.31 bn bought that day, about 29 days. Every profession
is the same: farmers 559 unfunded against 24 unsupplied, capitalists 301 against 15.

| Cash per person at the needs phase, RUSD | Persons, M | Eaten ÷ 1,950 kcal | Unfunded kcal | Unsupplied kcal |
|---|---:|---:|---:|---:|
| under 0.01 (mostly peasants, who keep 1,378 kcal) | 545.3 | 0.72 | 610 | 1 |
| 0.01 to 0.1 | 381.1 | 0.26 | 1,547 | 5 |
| 0.1 to 0.5 | 86.7 | 0.60 | 841 | 16 |
| 0.5 to 2 | 61.5 | 1.00 | 73 | 17 |
| 2 to 10 | 105.5 | 1.14 | 0 | 7 |
| 10 and over | 368.9 | 1.22 | 0 | 16 |

The hungry are concentrated where cash per person is near zero: China (367.8 M, eats 0.48, cash
0.16 RUSD a person), the British market (344 M, 0.59; its cash of 73.5 a person is held by few
blocks), Korea, Ethiopia, Siam, Brazil. Germany (1.62), France (1.21) and Japan (1.14) eat in
full. Farmers' and capitalists' low food sufficiency (§38.4) is their blocks without cash, not
missing grain: 52.7 % of farmers and 20.5 % of capitalists eat under 1,950 kcal that day.

**Paying the wages in full would not be enough.** For the blocks whose workers are in paying
buildings (1,507 M persons, 273 M workers), the day's wage obligation is split by workers and
set against the committed basket at smoothed prices (the P7 "below subsistence" call), per person
of the block:

| | Persons, M | Wage owed | Wage paid | Committed basket | Its food | Above the basket if paid in full / as paid | Wage covers the food if paid in full |
|---|---:|---:|---:|---:|---:|---:|---:|
| All wage blocks | 1,507.2 | 0.191 | 0.088 | 0.295 | 0.220 | 22.5 % / 11.8 % | 32.0 % |
| Laborers | 601.7 | 0.270 | 0.119 | 0.271 | 0.202 | 38.6 % / 17.1 % | 54.9 % |
| Attendants | 112.6 | 0.369 | 0.163 | 0.779 | 0.565 | 19.3 % / 9.3 % | 22.6 % |
| Farmers | 138.1 | 0.144 | 0.093 | 0.185 | 0.156 | 34.6 % / 25.8 % | 46.9 % |
| China | 361.6 | 0.097 | 0.023 | 0.235 | 0.168 | 1.8 % / 0.0 % | 5.2 % |
| British market | 335.1 | 0.207 | 0.050 | 0.211 | 0.158 | 17.2 % / 5.2 % | 31.0 % |
| Germany | 67.9 | 0.362 | 0.312 | 0.153 | 0.115 | 63.6 % / 63.3 % | 64.7 % |

RUSD a person a day; wage income only (other income is not counted, and the basket is the whole
committed basket, as in the "below subsistence" column). Read: the unpaid half of the wage (C20)
is one cause, and the other is the wage owed, which is below the food in most of the world. The
day's wage obligation fell from 603.3 M RUSD on 1 January 1900 to 253.4 M in December 1904 with
as many workers (§38.2), while food fell to 0.63 of its 1900 price: the wage owed fell further
than food.

**Not established:** why the wage owed falls. That is the next question for a plan on the lower
stratum below subsistence, and it may lie in the labour market's wage rule rather than in F8 or
C20.

---

## 39. The wage owed falls for 25 years: a plan (2026-11-24, no code changed)

Q143 (a)'s plan for the lower stratum below subsistence. §38.6 found that the hungry lack cash,
and that the wage owed, paid in full, would cover the food for 32 % of the wage blocks' persons.
This section finds why the wage owed falls, and proposes a fix to be measured before it is built.
The wage rule is in S1's scope (brief, "Where the mechanisms are": `updateLabourMarketMonth`,
`WAGE_RISE_PER_GAP`, `WAGE_FALL_PER_GAP`); no other stage is touched.

### 39.1 The rule as built (`economy/labourMarket.ts` `updateLabourMarketMonth`, D-154)

On the first day of each month, for each customs territory m and profession p:

  Δln W_mp = κ↑·max(0, v − u) − κ↓·max(0, u − v) + π·Δln P_m

with κ↑ = `WAGE_RISE_PER_GAP` 0.1, κ↓ = `WAGE_FALL_PER_GAP` 0.04, π = `WAGE_PRICE_PASS_THROUGH`
0.5, u the unemployed eligible ÷ the eligible labour force, v the unfilled offered slots ÷ the
offered slots, and P the territory's consumer price index. The effective wage of a province is
max(W_mp · d_rp, floors), the floor of the wage professions being the peasant alternative income
(what a worker earns on the land, smoothed over a year, S1 F5).

The rule is a rate of change with no level at which it rests. Whenever u exceeds v, the wage
falls every month, whatever its level. Its own documentation cites the wage curve (Blanchflower &
Oswald 1994) for κ↓, but that curve is a relation of levels, ln w = −0.1 ln u + …: a persistent
unemployment rate gives a persistent wage, not a falling one.

### 39.2 Measured (`out/f8-25y2` checkpoints, read without ticking)

Laborers, weighted by working-age laborers per province, RUSD a year:

| 1 January | 1901 | 1902 | 1903 | 1904 | 1905 | 1907 | 1910 | 1913 | 1916 | 1919 | 1922 | 1925 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Reference wage × differential | 1,141 | 970 | 855 | 819 | 662 | 543 | 424 | 351 | 301 | 267 | 246 | 231 |
| Land-income floor | 622 | 483 | 392 | 327 | 291 | 267 | 206 | 185 | 168 | 157 | 139 | 119 |
| Effective wage | 1,253 | 1,032 | 914 | 847 | 700 | 596 | 447 | 357 | 309 | 283 | 267 | 252 |
| Share of laborers on the floor | 5.3 % | 4.5 % | 4.7 % | 3.8 % | 4.3 % | 4.0 % | 4.2 % | 5.6 % | 10.8 % | 15.8 % | 15.9 % | 19.4 % |
| Territory price index | 1.65 | 1.33 | 1.17 | 1.35 | 1.07 | 1.00 | 0.95 | 0.95 | 0.91 | 0.90 | 0.92 | 0.91 |

- The laborers' effective wage falls by 80 % in 24 years, the same fall as the day's wage
  obligation (§38.2). Attendants fall from 995 to 186.
- Of the fall in the log of the reference wage (−1.60 from 1901 to 1925), the price
  pass-through explains −0.30 (0.5 × ln(0.91 ÷ 1.65)). The rest, −1.30 over 288 months, implies
  an average u − v of 0.113 at κ↓ 0.04, which is the laborers' unemployment (9.7 % to 14.8 %,
  §38.1) with almost no vacancies. Vacancies were not read directly; the figure is inferred.
- The floor does not stop the fall: it is the land's income, which falls with food at its price
  floor (622 to 119).
- A lower wage does not restore employment. The laborers' unemployment is 11.6 % in 1905 and
  9.7 % in 1925 while their wage falls by 64 %: hiring is held by the buildings' cash and staffing
  ceilings, not by the wage, and the lower wage takes demand away from the food and goods that
  pay for it (prices at their floor, §38.3).
- E6 (the diagnosis's experiment table; κ↓ = κ↑ = 0.1, on the pre-F build) lowered unemployment at 24 months (14.7 % →
  11.1 %) and left below subsistence unchanged (92.8 % → 92.5 %).

### 39.3 The fix proposed: a wage curve in levels (subject to Q144)

Each territory and profession keeps its day-0 reference wage W⁰_mp and unemployment rate u⁰_mp,
and each territory its day-0 price index P⁰_m (new state; the present state keeps only the
current and previous wage and the index at the last update). Each month the reference wage moves part of the way toward a target:

  ln W*_mp = ln W⁰_mp − ε · ln(max(u, u_min) ÷ max(u⁰, u_min)) + κ↑-term + π · ln(P_m ÷ P⁰_m)
  W_mp ← W_mp · exp(λ · (ln W*_mp − ln W_mp))

- ε = 0.1, the wage-curve elasticity the constant already cites (dimensionless, PROVISIONAL).
- λ, the monthly share of the gap closed, 1/month; 1/12 proposed, so a change in u reaches the
  wage over about a year (PROVISIONAL).
- u_min, the unemployment rate below which the curve is not extrapolated (a documented domain of
  the formula, not a clamp on a conserved quantity); 0.01 proposed (PROVISIONAL).
- The κ↑-term keeps the present rise for tight markets, κ↑ · max(0, v − u), now as a level premium
  relative to the target, so a shortage raises the wage and its end lets it return.
- π stays 0.5, now on the price level relative to 1900 rather than on the month's change.

At the laborers' present 12 % (u⁰ 3.5 % on 1 January 1900), the unemployment term is 0.88. The
price term, read from 1901 (the day-0 index was not read), is (0.91 ÷ 1.65)^0.5 = 0.74. The
target is then about 0.65 of the starting wage, and it stays there while u and P do. The rule
as built reached 0.20 of its 1901 level by 1925.

**Not established, and the reason to measure first:** a higher wage raises the obligation of
buildings that already leave half of it unpaid (C20), and the staffing ceilings respond to the
wage bill through R, so employment may fall. Whether the net effect lowers the share below
subsistence is not known.

### 39.4 Instrument before the build

A scratch build (never committed) of §39.3, seed 20261023, 24 months, with nothing beside it,
against F8 at 24 months (§35.12: unemployment 6.4 %, below subsistence 71.2 %, workers paid
nothing 55.7 M on day 730, population 1,570.2 M). Reported: the same columns, the laborers'
effective wage, the wage obligation and the share unpaid, food sufficiency, and the share of the
wage blocks whose wage owed covers the food (§38.6's measure on day 730). About 45 minutes.

### 39.5 State, save, data and protocol (if built)

W⁰ and u⁰ per territory and profession, and P⁰ per territory, are new authoritative state:
schema 38 → 39, old saves rejected (no migration). No data or protocol change. A DECISIONS.md entry
records the change of D-154's rule.

### 39.6 Tests first (if built; `packages/tests/src/economy/labour-market.test.ts`)

1. Persistent slack: a hand-built territory with u = 12 %, v = 0 and constant prices for 36
   months. On the current code the wage falls every month; on the new rule it converges to
   W⁰ · (0.12 ÷ u⁰)^−0.1 and stays within a documented tolerance.
2. Return: u rises to 12 % for a year and returns to u⁰; the wage returns toward W⁰.
3. Prices: a 37 % fall in the price index lowers the target by π · ln 0.63.
4. Determinism and save round-trip of the new state.

### 39.7 Cost

The update runs once a month over 63 territories × 16 professions, as now; u⁰ is measured once,
on day 0. No new per-day work.

### 39.8 Question

**Q144. The wage rule.**

- (a) **Measure §39.3 first** as the instrument of §39.4 (24 months, scratch, about 45 minutes),
  then decide whether to build it.
- (b) **Build §39.3 now** with the tests of §39.6, and measure it in the ten-year run.
- (c) **A natural rate in the present rule**: Δln W = κ↑·max(0, v − u + u*) − κ↓·max(0, u − v − u*),
  u* one constant. No new state, but the wage still falls without end wherever u stays above u*.
- (d) **Keep the rule**, and carry the falling wage with the bands not met (Q143 (b)).

**Recommended: (a).** It costs machine time only, and §39.3's risk (more unpaid wages, fewer
jobs) can only be seen in a run.

### 39.9 Q144 (a): the instrument at 24 months (2026-11-24, no code committed)

The patch is `out/q144.diff`, applied in a scratch worktree at `19f8144` (`../century-q144`):
§39.3 with ε 0.1, λ 1/12, u_min 0.01, in `updateLabourMarketMonth`. One deviation from §39.3:
W⁰, u⁰ and P⁰ are taken at the first monthly update (1 February 1900), not on day 0, and are
held outside the saved state (instrument only; a reloaded world takes them again). Seed
20261023, 730 days with no failed day (final hash `c61d25180e01822e`, `out/q144`), with nothing
beside it.

| At 12 / 24 months | F8 (`f8-25y2`) | §39.3 (`q144`) |
|---|---|---|
| Unemployment | 6.5 % / 6.4 % | 6.6 % / 7.0 % |
| Laborers' unemployment | 12.0 % / 11.3 % | 12.7 % / 12.4 % |
| Lower stratum below subsistence | 60.6 % / 71.2 % | 70.3 % / 74.2 % |
| Population, M | 1,583.7 / 1,570.2 | 1,584.2 / 1,568.7 |
| Textiles, M kg a day | 5.89 / 3.15 | 5.65 / 2.96 |
| Product per head, 1900 RUSD a year | 359 / 238 | – / 224 |
| Laborers' effective wage, RUSD a year (1 January) | 1,253 / 1,032 | 1,262 / 1,093 |
| Attendants' effective wage | 995 / 819 | 1,014 / 866 |
| Workers paid nothing, M (1 June / 1 December 1901) | 52.7 / 45.7 | 70.9 / 35.9 |
| Wage obligation over the 24 months, mean of the 1st of each month, M RUSD; share unpaid | 386.7; 28.8 % | 379.4; 31.4 % |

- **Every column is a little worse at 24 months, and the wage is only 6 % higher.** Over two
  years the two rules hardly differ. The rate rule as built takes 0.04 × u − v (about 0.11) a
  month, about 10 % over 24 months. The level rule closes 1 − (11/12)^24 = 88 % of the way to a
  target 0.88 × the price term below its start. The fall of the 1900 price index (π 0.5 in both)
  dominates both. The rules part only later: by 1910 the rule as built has cut the laborers'
  wage to 36 % of its 1901 level (§39.2), and the level rule would hold it near its target.
- The wage obligation is lower with the higher wage (379.4 against 386.7 M RUSD a day), and the
  share unpaid higher (31.4 % against 28.8 %): the staffing ceilings employ fewer at the higher
  wage bill, and buildings leave more of it unpaid. §39.3's risk shows in the first two years.
- Below subsistence is 3.0 points higher at 24 months (9.7 at 12). Whether this is the rule or
  the divergence of two runs of one seed is not known: no second seed was run.

**Not established:** the long-run effect, which is what §39.3 is for. A 24-month instrument cannot
show it.

### 39.10 Question

**Q145. The instrument does not decide at 24 months.**

- (a) **Run the instrument ten years** (about 1.5 hours, the same worktree and seed, nothing
  beside it), against §36's ten-year run, with the same tables and §38.6's food-row measure on
  1 January 1904 and 1910.
- (b) **A second seed at 24 months first** (20 minutes for each build), to tell the rule from the
  divergence of runs, then decide on (a).
- (c) **Drop §39.3**: keep the rule as built and carry the falling wage with the bands not met
  (Q143 (b)).

**Recommended: (a).** The rules part after the second year, so only a longer run can show
whether holding the wage lowers the share below subsistence or raises unemployment.

---

## 40. The first weeks: what remains broken, and a proposed order (2026-11-25, no code changed)

The designer asked what remains broken, given that the world loses population from 1900 in a
period of growth. Findings: `docs/statecraft/reports/S01_DIAGNOSIS.md`, "Why the world starves
from its first weeks" (a fresh world measured day by day, and one instrument).

### 40.1 The finding in short

The world opens in balance: births 39.8 and deaths 29.1 per 1,000 a year, food at 1.30 of the
requirement, households buying 93 % of their plan, producers' revenue above their costs. Within
days the market stops delivering: households lose a third of their purchases by 4 January 1900 and
two-thirds by 31 January, though cash funds nearly all of their plan. Three rules of the market and
of production cause it, and four others turn it into hunger and deaths:

1. producers buy inputs only from the opening stock and after households, and trade ships only a
   maker's surplus, so mills, shops, transport and food processors starve of cotton, paper, coal
   and grain while the world holds them (C1, C2, D-136);
2. the rationing tiers block a household's basic and comfort purchases when one item of a lower
   tier is short, including the retail margin on food, and services produced for it perish;
3. the price step counts the stock as the day's supply against demand fixed at smoothed prices,
   so prices run to their bounds (C14);
4. households spend from a year-smoothed income until their cash is gone, with no fallback;
5. buildings keep unpaid staff, mobility values jobs at the wage owed, and the wage rule has no
   resting level (C19, C20, §39);
6. the states open spending 1.7 times their revenue (Q50) and stop paying their staff;
7. the death rate charges every calorie below 1,950 kcal as an excess over the sourced 1900 rate.

The instrument that removes the household tier gating (item 2) for 1900 lowers the unpaid share
of the wage bill from 31 % to 12 % and unemployment from 6.5 % to 5.2 %, and keeps prices near
1900, but not the population (1,581.7 against 1,583.7 M): the same professions starve through
items 4 to 7.

### 40.2 What the fixes so far left

F1 to F8 each removed a consequence measured over months: the money sink, the price response, the
state's means, labour flows, the textile chain, the opening supply, the family farms, investment,
refinancing. None made the first weeks hold, and every long run inherits its first month.

### 40.3 Proposed: make the first 90 days hold before any long run

**A check** (a scratch script first, a test once it passes): a fresh world, days 0 to 90, seed
20261023 and a second seed, with thresholds for the designer to set. Proposed:

- household purchases at least 90 % of funded demand on every day;
- producers' revenue at least their costs, summed over each week;
- unpaid wages under 2 % of the wage bill;
- population-weighted food sufficiency at least 0.98;
- the death rate within 10 % of day 0's (29.1 per 1,000).

**The order of work.** Each item gets a plan note, a cause-isolating instrument on the 90-day
check, and the designer's approval before it is built; the long runs follow only once the check
passes.

1. **Inputs reach producers** (C1, C2, D-136): producers' input orders served before households'
   basic and comfort tiers, and trade that ships to unmet input orders as well as surplus.
2. **The rationing tiers on cash, not supply:** a higher tier is still funded only after the lower
   ones (the demand plan already does this), but a shortage of one item no longer blocks the
   rest. This changes a GDD mechanic.
3. **The price step on flow:** a stock up to the good's cover target is not the day's supply, so
   normal inventory stops reading as a glut.
4. **Household budgets on cash flow:** spending bounded by cash plus near-term income (the
   buffer-stock candidate of diagnosis §6), and a fallback for blocks without cash: a family farm
   keeps food up to the calorie requirement, not the old basket's grain; relief as plan Q12.
5. **Work that is not paid:** release or short time after a stated grace, only once 1 to 4 hold
   ((A′) alone gave mass unemployment, §35.13); mobility on wages paid.
6. **The opening fiscal balance** (Q50): 1900 revenue that matches the appropriations, or
   appropriations sized to the revenue.
7. **The hunger reference of mortality:** the food factor measured against each block's day-0
   intake, so 1900's own nutrition gives the sourced rates and only a change from it moves them.
   This changes D-142.

**Not established:** whether items 1 to 3 alone hold the 90 days; each is measured as it comes.
One seed so far.

### 40.4 Q145

Q145 (the level wage rule, ten years) acts on wages after the first weeks have broken. It stays
open; I recommend holding it until the 90-day check passes, then measuring it again.

### 40.5 Question

**Q146. The first weeks.**

- (a) **Adopt §40.3:** the 90-day check with thresholds you set, then the items in order; first,
  items 1 and 2 as two instruments on the 90-day check (inputs first; the tiers on cash), each
  alone and together.
- (b) **Item 2 alone first**, the measured trigger, then decide the rest.
- (c) **Keep the current path** (Q145 (a): the level wage rule over ten years).

**Recommended: (a).** The first month decides every long run, a 90-day check costs minutes, and
item 2 alone (the instrument of §40.1) does not keep the population.

### 40.6 Q146 (a): the 90-day check and items 1 and 2 (2026-11-25, no code committed)

`packages/bench/scratch/check90.mjs` (git-ignored): a fresh world, 90 days in full detail, the
thresholds of Q146 (a). The instruments are patches in a scratch worktree at `19f8144`
(`../century-q144`), never committed: item 1, producers' input orders (tiers 2 and 5) served
before households in Pass A (`M3_MARKET_TIERS` = [2, 5, 1, 3, 6], `out/inputs-first.diff`);
item 2, no household tier gating (`isEligible` true for households, `out/notier.diff`); both
(`out/both.diff`). One run at a time, nothing beside it. Outputs `out/check90-*.txt`.

| Day 89, seed 20261023 | Baseline | Item 1 | Item 2 | Items 1 + 2 |
|---|---:|---:|---:|---:|
| Purchases ÷ funded (lowest day) | 24.0 % (19.6 %) | 18.4 % (17.6 %) | 42.0 % (36.6 %) | 38.2 % (32.7 %) |
| Revenue ≥ costs each week | fails week 3 | pass | pass | pass |
| Unpaid share of the wage bill | 36.7 % | 38.6 % | 19.9 % | 20.7 % |
| Food sufficiency | 0.939 | 0.939 | 0.928 | 0.929 |
| Death rate per 1,000 (day 0: 29.1) | 35.2 | 35.2 | 36.0 | 35.9 |

| Day 89, seed 20261024 | Baseline | Items 1 + 2 |
|---|---:|---:|
| Purchases ÷ funded; without dwellings | 38.8 %; 60.9 % | 47.5 %; 76.9 % |
| Revenue ≥ costs each week | fails week 4 | pass |
| Unpaid share of the wage bill | 31.9 % | 19.3 % |
| Food sufficiency | 0.933 | 0.932 |
| Death rate per 1,000 | 35.5 | 35.7 |

Every run fails purchases (from day 1 or 2), unpaid wages (day 6 to 8), food (day 23 to 30) and
the death rate (day 26 to 31).

- **Item 2 carries the market's gain; item 1 adds nothing measurable** alone or with item 2.
  Producers' revenue covers their costs once households can buy at every tier.
- **Dwellings dominate what remains unsupplied.** Households fund dwellings from cash above their
  reserve (tier 6), the cash accumulates, and builders cannot supply them: 238 M RUSD a day
  unsupplied on day 29, 1,867 M on day 59 (items 1 + 2, seed 1). Then commerce (99 to 132 M),
  transport services, clothing. The check's purchases measure should leave dwellings out, or
  count a dwelling order once.
- **Unpaid wages fall by half but still reach 20 %,** in manufacturing, mining, services and food
  processing, while producers' total revenue is 1.7 times their costs: the cash is in some
  buildings and missing from others.
- **Food and deaths do not move.** The hunger of the first 90 days does not come from the
  market's delivery rules; it comes from the blocks whose income stops (items 4 to 7).

**Proposed next (within Q146 (a)):** item 4 (household budgets on cash flow, and the farm keeping
food up to the calorie requirement) and item 7 (the hunger reference of mortality) as instruments
on the 90-day check, before item 3; item 2 kept in every run from now on; the check's purchases
measure without dwellings.

### 40.7 Items 4 and 7 on the 90-day check (2026-11-25, no code committed)

Designer's answer: items 4 and 7 next, before item 3. Instruments in the scratch worktree, on top
of item 2 in every run (item 1 dropped, §40.6): `out/item2.diff`, `out/item4.diff`,
`out/item7.diff`. The check also reports purchases without dwellings (§40.6).

- **Item 4a, a food reserve:** a household funds its basic and comfort tiers only from cash above
  `CASH_RESERVE_DAYS` (30) days of its subsistence tier at today's prices.
- **Item 4b, the farm's calories:** a family farm keeps food up to the old basket's calories in
  the goods it grows (the basket's need × basket kcal ÷ the kcal of the grown goods' part), not
  the basket's quantity of each good.
- **Item 7, hunger from the 1900 intake:** each block's intake ratio on day 0 is recorded; the
  mortality and fertility food terms use 1 − max(0, reference − food sufficiency). Blocks made
  later keep the absolute rule.

| Day 89, seed 20261023 | Item 2 (§40.6) | 2 + 4 | 2 + 7 | 2 + 4 + 7 |
|---|---:|---:|---:|---:|
| Purchases ÷ funded; without dwellings | 42.0 %; – | 32.2 %; 56.1 % | 43.7 %; 77.3 % | 32.5 %; 56.1 % |
| Revenue ≥ costs each week | pass | pass | pass | pass |
| Unpaid share of the wage bill | 19.9 % | 24.2 % | 19.9 % | 23.9 % |
| Food sufficiency | 0.928 | 0.931 | 0.927 | 0.931 |
| Death rate per 1,000 (day 0: 29.1); first day beyond 10 % | 36.0; day 26 | 35.8; day 22 | 34.6; day 58 | 34.5; day 63 |
| Population, M | 1,587.1 | 1,587.1 | 1,587.7 | 1,587.8 |

Seed 20261024, items 2 + 7: purchases 42.8 % (68.9 % without dwellings), unpaid 20.4 %, food
0.923, death rate 34.8 (beyond 10 % from day 59), population 1,587.7 M; revenue passes; the rest
fails, as on seed 1.

- **Item 7 removes the part of the death rise that came from the calibration**: the rate stays
  within 10 % of day 0 for twice as long, and peaks 1.4 per 1,000 lower. The rest of the rise is
  real hunger, below each block's own 1900 intake.
- **Item 4 does not help.** The reserve rations spending without creating income: purchases
  without dwellings fall from 77 % to 56 % and unpaid wages rise; food does not move. The farm
  rule changes nothing visible in 90 days, as peasants still eat 0.97.
- **Who is hungry on day 89** (items 2 + 7, seed 1; share in blocks with under 0.1 RUSD a person):
  attendants 0.741 (0.26), shopkeepers 0.716 (0.21), academics 0.534 (0.36), aristocrats 0.674
  (0.58), capitalists 0.760 (0.02), farmers 0.891 (0.03); laborers 0.988, peasants 0.966 (0.47,
  fed by their farms), clerks, bureaucrats and teachers above 0.98. The hungry are the groups whose
  income stops: domestic servants, retailers, state research staff, landowners. The capitalists'
  hunger with cash is not yet explained.

**Proposed next:** measure the incomes of these groups (who pays attendants, shopkeepers,
academics and aristocrats, and when it stops) before choosing between items 5 and 6, keeping
items 2 and 7 in every run. Item 4 is set aside.

### 40.8 The hungry groups' incomes (2026-11-25, no code committed)

Designer's answer: measure the incomes first. `packages/bench/scratch/incomes90.mjs` (git-ignored)
on items 2 + 7 (scratch worktree), seed 20261023, 90 days in full detail: each profession's
household cash at every phase boundary (phase observer), the wages received and market purchases
of settlement, the food rows' unfunded and unsupplied kcal, and the cash, food and share of persons
in blocks with under 0.1 RUSD a person at each 30-day mark. Output `out/incomes90.txt`, `.json`.

| Profession | Cash day 0 → 30 → 60 → 90, bn | Income, M RUSD in days 0–29 / 30–59 / 60–89 | Purchases, same | Under 0.1 RUSD a person, day 30 / 90 | Food, day 90 |
|---|---|---|---|---|---:|
| Capitalists (11.7 M) | 1.36 → 0.02 → 5.78 → 14.60 | payout 0 / 13,452 / 15,754, less refinancing 0 / 4,655 / 3,229 | 1,126 / 2,697 / 3,308 | 0.97 / 0.02 | 0.760 |
| Shopkeepers (84 M) | 14.21 → 11.75 → 11.05 → 11.30 | payout 0 / 3,570 / 3,375, less refinancing 0 / 1,537 / 67 | 2,203 / 2,446 / 2,813 | 0.30 / 0.21 | 0.716 |
| Farmers (162 M) | 7.20 → 2.48 → 5.93 → 5.04 | payout 0 / 8,570 / 4,004 | 4,302 / 4,469 / 4,486 | 0.15 / 0.03 | 0.891 |
| Academics (18 M) | 1.08 → 0.79 → 0.82 → 0.64 | training and education 43 / 39 / 35; payout 0 / 380 / 173 | 300 / 346 / 354 | 0.27 / 0.36 | 0.534 |
| Aristocrats (5 M) | 0.16 → 0.10 → 0.13 → 0.11 | payout 0 / 101 / 39 | 58 / 54 / 50 | 0.45 / 0.58 | 0.674 |
| Attendants (131 M) | 5.43 → 5.83 → 5.86 → 3.99 | wages 2,489 / 2,336 / 2,279 | 1,944 / 2,151 / 4,019 | 0.01 / 0.26 | 0.741 |
| Laborers (544 M) | 25.44 → 28.50 → 28.95 → 23.63 | wages 13,038 / 11,423 / 10,673 | 9,215 / 10,278 / 15,368 | 0.00 / 0.01 | 0.988 |
| Peasants (564 M) | 5.50 → 3.38 → 2.97 → 1.53 | payout 0 / 2,653 / 870 | 2,122 / 2,952 / 2,345 | 0.00 / 0.47 | 0.966 |

Four causes, none of them the market's delivery:

1. **Owners are paid once a month and open with less cash than a month of spending.** Profit is
   paid at the month's close (`profit.ts`), so in January owners live on their opening cash.
   Capitalists open with 1.36 bn against 1.13 bn of purchases in 30 days, run dry, and 97 % are in
   blocks under 0.1 RUSD a person by day 30 (food 0.608, 1,690 kcal a person a day unfunded);
   shopkeepers 30 %; farmers spend 7.20 bn down to 2.48 bn. The demand plan spends at its income
   rate until the cash is gone, then buys nothing until the payout: within each month, hunger.
   Payouts also shrink as profits fall (farmers 8,570 → 4,004 M, peasants' farms 2,653 → 870 M),
   and the refinancing (F8) takes back up to a third of the owners' payouts.
2. **Academics have almost no income from day 0.** No wages from buildings; 35 to 43 M RUSD a
   month from training and education (and payouts of 173 to 380 M) against 300 to 354 M of
   purchases, for 6.4 M employed academics. Their employment does not pay a wage.
3. **Aristocrats open nearly without cash** (0.16 bn for 5.1 M persons, 0.03 RUSD a person) and
   receive 39 to 101 M a month; 45 % are under 0.1 RUSD a person by day 30.
4. **The well-off cannot buy the food they fund.** Unsupplied food per person a day in days 30–59:
   capitalists 2,736 kcal, farmers 930, clerks 757, bureaucrats 332: livestock, fish and food
   products are short (fish 196 M, livestock 135 M RUSD a day unsupplied on day 59, §40.7).

Not explained: attendants' purchases double in days 60–89 (4,019 against 2,151 M) while their wages
hold, and a quarter of them run out of cash; laborers' purchases rise likewise (15,368 against
10,278 M). Dwellings bought from cash above the reserve are the candidate (§40.6), not measured.

**Proposed next (within Q146 (a), each an instrument on the 90-day check with items 2 + 7):**

- **Item 4, redesigned: spending spread to the next income.** A block's daily spending is
  bounded by its cash ÷ the days to its next income plus its daily wage: owners paid at the
  month's close spread their cash over the month instead of running dry. This replaces §40.7's
  food reserve, which rationed spending without spreading it.
- **The opening incomes** (a new item, data and calibration): what academics are paid for, the
  aristocrats' opening cash and land income, and every owner's opening cash against a month of
  its spending. To be measured on day 0 against the sourced 1900 incomes before any change.
- **The supply of animal food** (livestock, fish, food products) against funded demand by market:
  measured on day 0 to day 30.

### 40.9 The opening incomes, and spending spread to the next income (2026-11-25, no code committed)

Designer's answer: the opening incomes first, then spread spending.

**The opening incomes** (`historical/p7/pops_1900.json` and §40.8's trace):

| Profession | Data income, RUSD a person a day | Savings in days of it | Persons in blocks with savings under 1 RUSD a person | Model income: days 0–29 / 30–59 / 60–89 |
|---|---:|---:|---:|---|
| Capitalists | 19.17 | 6 | 34 % | 0 / 38.49 / 45.07 |
| Aristocrats | 1.89 | 17 | 36 % | 0 / 0.66 / 0.26 |
| Farmers | 1.61 | 27 | 0 % | 0 / 1.76 / 0.83 |
| Shopkeepers | 1.31 | 129 | 30 % | 0 / 1.41 / 1.33 |
| Academics | 0.70 | 85 | 28 % | 0.08 / 0.77 / 0.38 |
| Laborers | 0.71 | 66 | 0 % | 0.80 / 0.70 / 0.66 |
| Attendants | 0.47 | 89 | 0 % | 0.63 / 0.59 / 0.58 |
| Clerks | 3.14 | 80 | – | 3.16 / 2.96 / 2.94 |

- **Owners are paid nothing in January.** Profit is paid at the month's close in arrears, and the
  first close is on day 30.
- **55.9 M persons open with no savings at all** (shopkeepers 25.0 M, clerks 6.9, bureaucrats 6.2,
  academics 5.1, capitalists 3.9, teachers 3.8, engineers 2.0, aristocrats 1.8, medics 1.1).
  Every such block lacks the `p2b-money-calibration` source, and every block with that source has
  savings. Cause: `scripts/p7/labour-build.mjs` creates a profession's block in a territory with no
  block of the profession it is drawn from, and then uses a default of literacy 0.5, wealth level
  20 and savings 0. A data defect (C23).
- **Owners' incomes then depart from the data.** Capitalists receive about twice their data income
  from February; aristocrats a third, then a seventh; farmers and academics about half by the third
  month, as their profits fall. Wage earners are paid about their data income.

**Spending spread to the next income** (item 4 redesigned; `out/spread.diff`, on items 2 + 7): a
block may spend in a day its last settled day's wages (building and domestic) plus the rest of its
cash ÷ the days left in the month, today included. The last day's wages are held outside the saved
state (instrument only).

| Day 89 | Items 2 + 7, seed 1 | + spread, seed 1 | + spread, seed 2 |
|---|---:|---:|---:|
| Purchases ÷ funded; without dwellings | 43.7 %; 77.3 % | 46.1 %; 69.3 % | 56.2 %; 75.7 % |
| Unpaid share of the wage bill | 19.9 % | 19.7 % | 20.1 % |
| Food sufficiency | 0.927 | 0.941 | 0.942 |
| Death rate; first day beyond 10 % | 34.6; day 58 | 34.0; day 63 | 34.0; day 64 |
| Food: capitalists / aristocrats / farmers / peasants | 0.760 / 0.674 / 0.891 / 0.966 | 0.941 / 0.853 / 0.949 / 0.991 | 0.938 / 0.848 / 0.952 / 0.991 |
| Food: attendants / shopkeepers / academics | 0.741 / 0.716 / 0.534 | 0.683 / 0.734 / 0.548 | 0.667 / 0.750 / 0.564 |

Revenue passes; purchases, unpaid wages, food and deaths still fail.

- **Spreading feeds the owners** who have cash: capitalists, aristocrats, farmers, peasants.
- **It cannot feed a block with no cash.** In January 34 % of capitalists and 30 % of shopkeepers
  still run dry: they opened with nothing (C23).
- **The rest of the hunger is unfunded food** (days 60–89, kcal a person a day: attendants 860,
  shopkeepers 624, academics 1,062; unsupplied 10 to 19): incomes below spending. Academics'
  payouts halve (380 → 165 M a month). Attendants are paid by households from the employer's cash,
  and 17 % are near cashless by day 90.

**Item added to §17:** C23, 55.9 M persons open without savings (the P7 generator's default).

**Proposed next:**

- **C23, the opening savings** (a data change, v18 → v19, to be approved): blocks without a
  calibrated source get their savings by P2b's rule (income × `household-cash-months` ÷ 12) and a
  wealth level from their income, as calibrated blocks do. First as an instrument (the pops data
  patched in the scratch worktree), on items 2 + 7 + spread.
- Then **item 5** (the 20 % of wages unpaid) and the **owner-operators' falling profits**
  (academics, shopkeepers), and the servants' pay.

### 40.10 Everyone's savings (2026-11-25, no code or data committed)

Designer's answer: "fix the savings of EVERYONE. The current savings are too low, and, as you found
out, sometimes non-existent."

**Today's rule.** `scripts/p2b/build-money-calibration.mjs` step 10: savings = the P2b income ×
`household-cash-months` ÷ 12, with `household-cash-months` = 2, a provisional coefficient ("No
cross-country 1900 household money holdings sourced"). P7 then recomputed every block's income
(`incomeRUSDPerCapitaDay`) and carried the P2b savings over, or gave 0 (C23). Measured on
`historical/p7/pops_1900.json`: savings 70.2 bn RUSD against 486 bn a year of the data's household
income, 1.73 months; by stratum lower 2.14, middle 1.97, upper 0.22 months.

**Instruments** (`packages/bench/scratch/savings-rule.mjs`, git-ignored; the pops file rewritten in
the scratch worktree only), each on items 2 + 7 + spread, seed 20261023, 90 days:

- (S2) every block holds 2 months of its P7 income: 81.0 bn;
- (S4) 4 months: 161.9 bn, which lowers 98.1 M persons' savings below today's;
- (S4max) the larger of today's savings and 4 months: 165.5 bn, nobody lower.

| Day 89 | Today's savings (§40.9) | S2 | S4 | S4max |
|---|---:|---:|---:|---:|
| Household savings on day 0, bn | 70.2 | 81.0 | 161.9 | 165.5 |
| Purchases without dwellings | 69.3 % | 78.3 % | 76.0 % | 76.8 % |
| Unpaid share of the wage bill | 19.7 % | 14.1 % | 10.5 % | 10.9 % |
| Food sufficiency; first day under 0.98 | 0.941; day 24 | 0.927; day 32 | 0.943; day 38 | 0.953; day 50 |
| Death rate; first day beyond 10 % | 34.0; day 63 | 34.6; day 50 | 34.5; day 57 | 34.3; day 61 |
| Food: capitalists / aristocrats / peasants | 0.941 / 0.853 / 0.991 | 0.996 / 0.402 / 0.991 | 0.997 / 0.403 / 0.994 | 0.997 / 0.891 / 0.994 |
| Food: attendants / shopkeepers / academics | 0.683 / 0.734 / 0.548 | 0.587 / 0.670 / 0.445 | 0.676 / 0.778 / 0.503 | 0.712 / 0.836 / 0.576 |

Revenue passes in every run; purchases, unpaid wages, food and the death rate still fail.

- **S2 is worse:** two months of the P7 income is less than today's savings for attendants (28
  against 41 RUSD a person), shopkeepers (80 against 168) and academics (42 against 59).
- **S4max is the best:** unpaid wages halve (likely through the owners' refinancing of their buildings, not traced), the
  owners and peasants are fed, aristocrats rise from 0.40 to 0.89, and food holds above 0.98 for 50
  days instead of 24.
- **Savings do not feed a group whose income stays below its spending.** Attendants (0.712, 15 %
  near cashless), shopkeepers (0.836) and academics (0.576) remain hungry; the death rate still
  rises 18 % by day 89.

**Proposed: S4max in the generators** (data v18 → v19, C23 closed):

1. `scripts/p7/labour-build.mjs`: a new block without a source block gets the territory mean, or
   (none) its savings and wealth level by the P2b rules from its P7 income, never the 0 default.
2. A final pass: savings = max(the carried savings, P7 income × 365 × `household-cash-months` ÷
   12), with `household-cash-months` = 4, PROVISIONAL, its note recording this measurement and
   that no 1900 household money holdings are sourced.
3. The data version, the data tests that pin savings, money totals or the data hash, and the Q6
   pins, re-recorded with your approval of each changed value.

The world's money rises from 111.6 to about 207 bn RUSD (households 70.2 → 165.5). Not measured:
the effect on prices and the long runs.

### 40.11 Data v19 built (2026-11-25)

**Where the rule went.** Both steps of §40.10 are one final pass of `scripts/p5b/build-goods-1900.mjs`,
which writes `historical/p7/pops_1900.json` after P7 has set every block's income: savings = max(the
carried savings, income × 365 × `P7_HOUSEHOLD_CASH_MONTHS` ÷ 12), with `P7_HOUSEHOLD_CASH_MONTHS` = 4,
PROVISIONAL; a block without the `p2b-money-calibration` source also gets its wealth level by the P2b
rule (10 + 20 ln(income × 365 ÷ the province's subsistence basket a year), within 0 to 99). Step 1
of §40.10 named `scripts/p7/labour-build.mjs`; the final pass covers the same blocks, so the P7
generator is unchanged. Changed rows: savings 15,695, wealth levels 7,008 (the 55.9 M persons of
C23); no row's savings fall. Households' savings 70.2 → 165.5 bn RUSD; 1.45 M persons in blocks
with near-zero income still hold under 1 RUSD a person. The new wealth means of these blocks are
below the calibrated blocks' (shopkeepers 11.3 against 62.0, academics 2.9 against 38.6, teachers
15.6 against 38.8), because their P7 incomes are.

**Version.** `m3-economy-v18` → `m3-economy-v19` in the data, the scenarios, the fixtures,
`DEFAULT_DATA_VERSION` and the generated worker scenario. The P2b and P5 build reports record the
checksums of `technology.json` and the scenario, which carry the version, and were regenerated:
only those checksums changed. The P5b `--check` is current.

**Full `pnpm test`** (5,229 s): 1,629 tests, 1,622 pass. Failures:

- the six Q6 hash pins (naming-audits, replay, calibration, tick-validation, economy-roundtrip,
  perf-hash-equality: days 0, 1, 31, 52, 53, 54 and 60, the run reaching day 60 without a failed
  day);
- the P2b and P5 `--check` (the version checksums above, regenerated);
- three suites that exhausted the 900 MB heap: `world-1900`, `perf-hash-equality`,
  `supply-response`.

No data test that pins savings or money totals changed value: run alone at 1.6 GB, `world-1900`
passes its 41 tests and `supply-response` its 21.

**The heap** (designer: trim the suites). Measured outside Jest, live heap after a forced
collection at each phase boundary of day 1: the day result's full-detail lists hold 738 MB at
the day's end with v18 and 860 MB with v19 (market clearing to settlement +455 MB, settlement
+156, unrest +86), released when the tick returns; in summary detail the day peaks near 100 MB.
The world itself stays under 90 MB of heap and about 215 MB of typed arrays to day 60. So:

- `perf-hash-equality` runs in summary detail. Its 60 days give the same seven hashes as in full
  detail (checked); `performance-invariants.test.ts` already pins that summary detail leaves the
  world as full detail does.
- The two full-detail ticks of `world-1900` (Q73 a, Q80 a) run in summary detail. The markets'
  inventory flows are the same in both details, and a market's funded wool is the sum of the
  day's production demand records of its buildings, which equals the full result's list by
  market (checked on days 0 and 1: 126 market-days, difference 0; 378 inventory flows identical).
- The seven-day 1900 run of `supply-response` runs in summary detail. The fields it checks
  (demography, spoilage, own consumption, utilisation) and the world's hash are the same in both
  details (checked on all seven days).

At the test script's 900 MB: `world-1900` 41 of 41 pass (240 MB at the end); `supply-response`
21 of 21 (300 MB); `perf-hash-equality` reaches day 60 and fails only on its Q6 hashes, the same
values as in full detail (345 MB). No assertion was removed or loosened.

**Full `pnpm test` after the trims** (at `d59e80c`, 105 min wall, alone): 1,686 of 1,692 tests pass
(118 of 124 suites). The six failures are the Q6 hash pins listed above; no suite exhausts the
heap, and the P2b and P5 `--check` pass.

**Not measured:** v19 on the 90-day check as built (§40.10's S4max figures were measured with the
pops patched in the scratch worktree, on items 2 + 7 + spread, which are not built).

### 40.12 Item 5 plan note: work that is not paid (2026-11-25, no code changed)

**What is known.** On the 90-day check with items 2 + 7 + spread and S4max savings (§40.10), the
unpaid share of the wage bill on day 89 is 10.9 %, against the threshold of 2 %; it first passes
2 % on day 6 to 8 (§40.6), before the first month-end. It is in manufacturing, mining, services
and food processing, while producers' total revenue is 1.7 times their costs (§40.6): the cash is
in some buildings and missing from others. Not yet measured on v19 as built (§40.11).

**The rules that make it** (read in the code, 2026-11-25):

- A building opens with `working-capital-days` (30, provisional, P2b) × its wage bill, inputs and
  upkeep a day, valued at the P2b and P5b wages and prices (`build-money-calibration.mjs` step
  12, `p5b/placement.mjs`). P7 later sets the wages and staffing; whether its 30 days are still
  30 days of the day-0 obligation is not measured.
- A building's input and maintenance orders are funded from its whole operating cash
  (`day.ts`, the production demand plan), settled before wages (`settlement.ts`, steps 2 and 3).
  The wages get what is left, pro rata; there is no reserve for the wage bill.
- The owner refinances only at the month-end (F8 (B), `refinance.ts`), and only a building with
  R ≥ 1. The first month-end is day 30, three weeks after the first unpaid day.
- A building whose wages go unpaid keeps its staff: the staffing ceiling reads prices, not cash,
  and mobility values a job at the wage owed (C19, C20). (A′), the release of the unpaid, gave
  21.3 % unemployment and doubled hunger on F8 (§35.13), because the released found no work.

**So the 10.9 % has two possible origins, and the cure differs:**

- (L) **liquidity:** buildings that would cover their costs over a month, but whose cash runs out
  first (opening cash short of the P7 obligation, inputs paid before wages, a month between
  refinancings). The cure is in the timing and the order of payment; nobody need lose a job.
- (S) **structural loss:** buildings whose revenue is below their costs at today's prices. No
  timing helps; their staff are paid by nobody, and item 5 proper (release or short time, and
  mobility on wages paid) applies, with the risk of §35.13.

**Step 1, a trace (scratch, no code changed).** `packages/bench/scratch/unpaid90.mjs` on items 2
+ 7 + spread over v19 (a fresh scratch worktree at `d59e80c` with `out/item2.diff`,
`out/item7.diff`, `out/spread.diff`), seed 20261023, 90 days in summary detail, one run alone. For
every building that leaves any wage unpaid, by definition and sector:

- opening cash ÷ the day-0 obligation (wages + inputs + maintenance), in days;
- revenue ÷ costs over days 0–6, 0–29 and 30–89;
- the day its wages first go unpaid, and the share of its obligation unpaid by day 29 and 89;
- R on that day, whether its owner had cash above the reserve on the next month-end, and whether
  it was refinanced;
- inputs bought on the days its wages went unpaid.

Each building is classed (L) or (S): (S) when revenue stays below costs over days 30–89. The
owner-operators' falling profits (academics, shopkeepers, §40.9) are in the same trace: their
buildings' revenue and costs by month.

**Step 2, candidates, chosen on the trace and each first an instrument on the 90-day check:**

- (5a) **wages before inputs:** a building's input and maintenance orders are funded from its cash
  above today's wage obligation. Workers are paid; a building short of cash produces less. For
  (L) from the order of payment.
- (5b) **the owner's refinancing when wages would go unpaid**, not only at the month-end: F8 (B)'s
  test and payment, run on the day a candidate's cash falls below a week of its obligation. For
  (L) from timing. After S2 it must be a scheduled job with a measured cost; in S1 it visits only
  the buildings short of cash.
- (5c) **opening working capital at the P7 obligation** (data, if the trace shows the opening
  cash short): `working-capital-days` applied to the P7 wages and staffing, a data version.
- (5d) **item 5 proper, for (S) only:** after a grace of a month unpaid, short time (the staffing
  ceiling bounded by the share paid, (A) of §35.2) and mobility on wages paid. Measured only once
  (L) is cured, so its size is the structural part alone; the stop condition of §35.13 applies.

**Not established:** the split between (L) and (S); whether the 30 days of opening cash match the
P7 obligation; whether 5a costs output the households need. Nothing is built before the trace.

**Q147. Item 5** (superseded by §40.13, where the trace was run on the designer's "Do what you
think is best").

- (a) **The trace first** (step 1, one 90-day run once the full suite has finished), then a plan
  of instruments from (5a) to (5d) chosen on its (L)/(S) split.
- (b) Instruments (5a) and (5b) at once on the 90-day check, without the trace.
- (c) (5d) as §40.3 wrote it: release or short time after a grace, now.

**Recommended: (a).** It costs one run. It decides whether the unpaid wages need a cure in the
payment order and timing, which costs no jobs, or a release, which §35.13 showed costs a fifth of
the labour force.

### 40.13 Item 5, step 1: the trace (2026-11-25, no code committed)

Designer: "Do what you think is best"; I took Q147 (a), the trace, which changes no code.
`packages/bench/scratch/unpaid90.mjs` and `unpaid90b.mjs` (git-ignored; the second adds output,
capacity and utilisation), run in the scratch worktree `../century-q144` moved to `d59e80c` (v19)
with `out/item2.diff`, `out/item7.diff` and `out/spread.diff`; seed 20261023, 90 days in full
detail, one run at a time, 3 min 40 s each. Outputs `out/unpaid90.txt`, `out/unpaid90b.txt`
(`.json`). The daily figures reproduce §40.10's S4max column (unpaid 10.9 % on day 89, food 0.953,
death rate 34.3), so v19 as built matches the instrument it came from.

**Where the unpaid wages are.** 1,647 of 18,821 buildings with a wage bill leave any wage unpaid
in 90 days; they leave 30.6 % of their own obligation unpaid, 3,074.5 M RUSD (5.8 % of the world's
obligation of 53,382 M over the 90 days). Owners: capitalists 1,430 buildings, 95 % of the unpaid.
The 17,174 never unpaid opened with a median 41.4 days of their day-0 cost in cash.

**Not liquidity.** Only 42 of the 1,647 (2 % of the unpaid) cover their costs over days 30–89 (L).
The other 1,605 (S) earned 0.45 of their costs in days 0–6, before any cash ran out; their median
opening cash, 32 days of the day-0 cost, carried them to a median first unpaid day of 64. Timing
and the order of payment cannot pay these wages: (5a) to (5c) of §40.12 are not worth an
instrument. They also buy almost nothing once unpaid (14.3 M RUSD of inputs on their unpaid days).

**Why they lose, days 30–89** (unpaid-weighted; output valued at the day's opening prices):

| Group | Unpaid, M RUSD | Output value ÷ costs | Sold ÷ output | Executed ÷ capacity (days 0–29) | Staffing ratio | Utilisation |
|---|---:|---:|---:|---:|---:|---:|
| All unpaid buildings | 3,074.5 | 0.41 | 0.91 | 0.70 (0.80) | 0.76 | 0.98 |
| Manufacturing | 1,192.4 | 0.29 | 1.10 | 0.25 (0.48) | 0.86 | 0.97 |
| — residential builders | 692.0 | 0.34 | 1.20 | 0.24 (0.37) | 0.87 | 0.98 |
| — machine works | 250.5 | 0.12 | 0.74 | 0.20 (1.00) | 0.84 | 1.00 |
| Mining | 792.5 | 0.41 | 0.84 | 0.96 (0.95) | 0.86 | 0.99 |
| — gold mines | 368.2 | 0.09 | 0.11 | 0.23 (0.15) | 0.82 | 1.00 |
| — coal mines | 150.1 | 0.42 | 0.85 | 1.00 (1.00) | 0.85 | 1.00 |
| Services (transport 214.7, trading houses 67.9) | 331.9 | 0.53 | 0.76 | 0.33 (0.35) | 0.67 | 1.00 |
| Textile mills | 317.9 | 0.46 | 1.02 | 0.46 (0.68) | 0.79 | 0.93 |
| Food processing | 235.6 | 0.41 | 1.04 | 0.47 (0.69) | 0.67 | 1.00 |
| Agriculture (commercial farms 115.5) | 200.4 | 0.73 | 0.73 | 1.00 (1.00) | 0.72 | 0.94 |
| Logging camps | 200.5 | 0.46 | 0.87 | 1.00 (1.00) | 0.87 | 1.00 |

Two families, and neither is a market that cannot sell (they sell 0.91 of what they make):

- **(I) Staffed, not producing:** manufacturing, construction, transport, workshops, textile and
  food mills execute 0.06 to 0.47 of capacity while staffed at 0.79 to 0.93 and with the supply
  rule's utilisation at 0.93 to 1.00, and less in days 30–89 than in days 0–29. The gap between
  staffing × utilisation and execution is most likely their inputs not arriving (inferred from
  these three ratios; the reserved and used inputs of the production result were not traced). It
  is under way before their cash runs out (manufacturing 0.48 of capacity in days 0–29, first unpaid
  day 65), so it is a cause, not a consequence, of the unpaid wages. Item 1's tier order (§40.6)
  did not change this; the supply of the inputs (C1, C2) is the next candidate.
- **(II) Producing, priced below cost:** mines, logging camps, commercial farms work at full
  capacity, sell most of it, and still make goods worth 0.42 to 0.46 of their costs; their revenue
  ÷ costs fell from 0.61 to 0.99 in days 0–6 to 0.35 to 0.53 by days 30–89. Either their prices
  fell or their costs rose; the prices were not traced. Item 3 (the price step on flow, C14) is
  the candidate. Gold mines (0.09) sell to the mint and are their own case.

**Two side findings.**

- **F8's refinancing funds the losers.** 922 of the 1,647 received 2,652 M RUSD from their owners
  at the month-ends, because R reads value added at smoothed prices and full capacity, not what the
  building makes or sells, so the loss of (S) is invisible to it. The owners' savings go into
  buildings that cannot produce, and their wages still go unpaid.
- **The owner-operators' buildings are profitable.** Academics' staffed buildings earn 327 / 291 /
  291 M RUSD a month against 122 / 126 / 132 M of costs, shopkeepers' 5,732 / 7,197 / 8,087 against
  4,341 / 5,661 / 4,193. Their falling payouts (§40.9) are not their buildings' losses; not traced
  further.

**What this says about item 5.** Releasing the unpaid ((5d), (A′)) would release the staff of
buildings that cannot get inputs or whose prices fell, so it would fix the symptom by the
unemployment §35.13 measured. Item 5 should follow the causes, not precede them.

**Q148. After the trace.**

- (a) **Item 3 and the inputs of family (I), traced before any change:** one 90-day run that
  records, for the buildings above, the reserved and used inputs against the recipe (I), and the
  opening prices of their outputs and inputs against day 0 (II); then a plan note for item 3 and
  for whichever input-supply cause the trace shows. Item 5 waits.
- (b) Item 3 as an instrument now (the price step on flow, §40.3), and measure (II) with it.
- (c) Item 5 (5d) now, as §40.3 ordered.

**Recommended: (a).** One run (4 minutes) separates input starvation from falling prices, and the
two need different cures; item 5 would only release workers from buildings that the cure of
(I) or (II) could make productive.

### 40.14 Q148 (a): the inputs and the prices of the losing buildings (2026-11-25, no code committed)

Designer: "I approve your recommendation". Two runs, each alone, in the scratch worktree of §40.13,
seed 20261023, 90 days in full detail (4 min each): `scratch/unpaid90c.mjs` (each unpaid
building's recipe inputs, desired, funded, reserved and used; the input that binds its throughput;
its output and input prices against day 0) and `scratch/unpaid90d.mjs` (for the binding goods and
the outputs of the below-cost group: per market, days 30–89, stock, buildings' and households'
funded and supplied, price ÷ day 0, exports, imports; route capacity use; the blocked-shipment
reasons, a sample of 64 a day). Outputs `out/unpaid90c.txt`, `out/unpaid90d.txt` (`.json`).

Read in the code: throughput is capacity × the supply rule's utilisation, cut to the scarcest
reserved recipe input (`production.ts`); so a building that runs below its utilisation lacks an
input.

**(I) Staffed, not producing: the inputs are funded and not supplied.** For every binding input
the buildings fund what they want (funded ÷ desired 0.96 to 1.00), and the market delivers less:

| Unpaid buildings | Binding input | Reserved ÷ funded, days 0–6 / 7–29 / 30+ | Executed ÷ capacity × utilisation, 30+ |
|---|---|---|---:|
| Residential builders | chemicals, construction materials, steel, timber | 0.91 / 0.68 / 0.54; 0.69 / 0.60 / 0.65; 0.80 / 0.81 / 0.81; 1.00 | 0.25 |
| Textile mills | cotton | 0.72 / 0.73 / 0.85 | 0.51 |
| Food processing | grain | 0.76 / 0.71 / 0.98 | 0.46 |
| Transport companies | coal | 0.75 / 0.52 / 0.17 | 0.06 |
| Trading houses | paper | 0.37 / 0.08 / 0.41 | 0.32 |
| Workshops | textiles | 0.48 / 0.00 / 0.10 | 0.06 |
| Cement and brick works | coal | 0.35 / 0.04 / 0.00 | 0.00 |

**(II) Producing, priced below cost: their output prices fell where they are.** At day-0 prices,
logging camps, coal mines and commercial farms would cover their costs over days 30–89 (output ÷
costs 1.17, 1.25, 1.44); their output prices fell to 0.47, 0.34 and 0.32 of day 0, against 0.80,
0.62 and 0.57 for the buildings of the same kind that stayed paid, while their input prices rose
2.4 to 4.8 times. Machine works that went unpaid sold at 0.27 of day 0, those that stayed paid at
2.68: the same good, other markets.

**The markets are not connected** (days 30–89, the goods above):

| Good | World stock, days of demand | Supplied ÷ funded | Short markets (supplied < 0.8): number; share of world demand; price ÷ day 0 | Glutted markets (stock > 10 days of local demand): number; share of world stock; price ÷ day 0 |
|---|---:|---:|---|---|
| Cotton | 24.4 | 0.79 | 51; 0.29; 7.29 | 8; 0.97; 2.02 |
| Steel | 7.8 | 0.88 | 44; 0.15; 6.75 | 14; 0.64; 1.34 |
| Machinery | 2.1 | 0.38 | 61; 0.69; 9.70 | 2; 0.57; 0.49 |
| Coal | 3.2 | 0.83 | 54; 0.33; 8.70 | 4; 0.12; 0.77 |
| Chemicals | 2.1 | 0.63 | 50; 0.73; 6.20 | 9; 0.33; 0.88 |
| Timber | 10.1 | 1.00 | 6; 0.01; 8.31 | 37; 0.42; 0.73 |
| Construction materials | 1.3 | 0.61 | 57; 0.57; 9.44 | none |
| Paper | 1.4 | 0.58 | 60; 0.99; 7.48 | 8; 0.15; 3.46 |
| Textiles | 1.3 | 0.84 | 44; 0.10; 9.88 | none |

- **The trade routes are full.** 72 % of route-days are at capacity (14,503 of 20,160; 168
  routes); all routes together carry 64.1 M RUSD a day at origin prices, 85 % of their capacity,
  about a tenth of the world's daily wage obligation. "Capacity" is the most frequent reason in
  the blocked sample for every good but grain and iron ore, where it is the margin (bulk freight);
  timber had no blocked shipment in the sample and ships almost nothing (0.00 of world demand).
  Glutted markets export 0.01 to 0.43 of their stock a day.
- **The rule.** A route's capacity is `route-capacity-share` (0.05, provisional, "until bilateral
  1900 trade (RICardo, Federico-Tena) is sourced") × the smaller market's covered value added a
  day (`p5b/build-goods-1900.mjs`, P2b rule 15). Goods cross one route only: a building exports
  from its own market, and imported lots are sold where they land (no re-export, E6a).
- **A second cap, not measured:** `MAX_TRADE_SHIPMENTS` (4,096 consignments in transit, the
  world's state-size bound) also refuses shipments as "capacity". 1,700 to 2,800 shipments are
  dispatched a day, so it may bind; the in-transit count was not recorded.
- **Some goods are short everywhere:** construction materials, paper and textiles have no glutted
  market and 1.3 to 1.4 days of stock in the world; trade cannot supply them, their makers can.
  Machinery is short in 61 markets while its two glutted markets hold 57 % of the stock.

**So the first weeks fail through trade.** (I) is input goods stranded in the markets that make
them; (II) is the makers' prices falling in those same markets while the short markets pay 6 to 10
times day 0. Item 3 (the price step on flow) would soften the falls where stock is normal cover,
but these gluts are real (above 10 days of local demand); it does not move a good between markets.
Not established: how much of the unpaid wages trade explains, and whether the shipment cap or the
route capacity binds first.

**Q149. Trade, measured before item 3.**

- (a) **Two instruments on the 90-day check** (items 2 + 7 + spread, v19), each alone, 4 to 8
  minutes: (T1) `route-capacity-share` 0.05 → 0.20 in the scratch data; (T∞) route capacity and
  the in-transit cap unbounded, the upper bound of what capacity can do. Each reports the check,
  the unpaid wages by family, and the price gaps above. Then a plan note: trade capacity (data, a
  sourced or a newly provisional share), re-export across two routes, or item 3, on these numbers.
- (b) Item 3 as an instrument now, as §40.3 ordered, and trade after it.
- (c) (T1) built as data v20 now, without the upper bound.

**Recommended: (a).** It costs two short runs. It says whether the first weeks' unpaid wages and
price gaps are trade's, before choosing a coefficient that has no 1900 source.

### 40.15 Q149 (a): the two trade instruments (2026-11-25, no code committed)

Designer: "Yes, run both". `packages/bench/scratch/q149.mjs` (git-ignored) in the scratch worktree
`../century-q144` (`d59e80c`, v19, with `out/item2.diff`, `out/item7.diff` and `out/spread.diff`):
the 90-day check of §40.3 plus the in-transit count, route use, the unpaid wages by building
definition and §40.14's market table, with every route's `baseCapacityRUSDPerDay` multiplied after
the world is built. Seed 20261023, 90 days in full detail, one run at a time, about 4 minutes each.
For (T∞) `MAX_TRADE_SHIPMENTS` was raised to 1,000,000 in the scratch worktree only, and restored
to 4,096 and rebuilt after the run. Outputs `out/q149-base.txt`, `out/q149-t1.txt`,
`out/q149-tinf.txt` (`.json`). The baseline (×1) reproduces §40.13 (3,074.5 M RUSD unpaid).

| | Base (×1) | T1 (×4, share 0.20) | T∞ (unbounded) |
|---|---:|---:|---:|
| Shipped, M RUSD a day (origin prices) | 53.3 | 132.3 | 432.2 |
| Route capacity used | 0.83 | 0.52 | 0.00 |
| Shipments in transit, most | 3,046 | 4,096 (the cap, most days from day 10) | 11,158 (day 0) |
| Unpaid wages, 90 days, M RUSD (share of obligation) | 3,074.5 (5.76 %) | 2,798.6 (5.25 %) | 3,911.0 (6.86 %) |
| Unpaid on day 89 | 10.9 % | 9.2 % | 13.3 % |
| Purchases ÷ funded without dwellings, lowest; day 89 | 60.0 %; 76.7 % | 60.6 %; 72.9 % | 50.7 %; 67.8 % |
| Food, lowest (first day under 0.98) | 0.952 (50) | 0.948 (45) | 0.943 (33) |
| Death rate, highest (first day out of 10 %) | 34.3 (61) | 34.5 (52) | 35.0 (38) |
| Revenue ≥ costs each week | pass | pass | pass |

Supplied ÷ funded, days 30–89 (base / T1 / T∞): machinery 0.38 / 0.36 / 0.16; paper 0.58 / 0.50 /
0.33; construction materials 0.61 / 0.72 / 0.48; chemicals 0.63 / 0.58 / 0.57; coal 0.83 / 0.76 /
0.42; textiles 0.84 / 0.79 / 0.63; cotton 0.79 / 0.77 / 0.71; steel 0.88 / 0.90 / 0.90.

**What it shows:**

- **Route capacity is not the main cause.** Four times the capacity cuts the unpaid wages by 9 %
  (276 M RUSD) and leaves food and deaths slightly worse. At ×4 the in-transit cap of 4,096 binds
  on most days, so (T1) measures the cap as much as the share; §40.14's open question is answered:
  at today's share the route capacity binds first (at most 3,046 in transit), and at four times it
  the shipment cap does.
- **Unbounded trade makes every failing criterion worse.** Eight times the base's trade raises the
  unpaid wages by 27 %, brings the food failure forward from day 50 to day 33 and the death-rate
  failure from day 61 to day 38. The short markets stay as many and as short (machinery 61, paper
  55, construction materials 58), while gluts spread to more markets (coal 4 → 27, textiles 0 → 25,
  cotton 8 → 25) at prices still 2 to 5 times day 0. This is consistent with herding: every origin
  ships on the same day's price gap, and none sees the others' shipments already in transit to the
  same destination, so arrivals overshoot. Not traced shipment by shipment.
- **The goods short everywhere stay short at any capacity**: machinery, paper, construction
  materials and chemicals. Their buyers are the (I) family of §40.13 (builders, trading houses,
  workshops, transport companies). That is a shortfall of world output, not of trade.
- **Some losses do not move at all**: gold mines leave 62.6 % of their wages unpaid with revenue
  0.09 of their costs in all three runs (about 365 M RUSD, an eighth of the unpaid); copper mines
  28 to 32 % with revenue 0.24 to 0.35.

**So:** the first weeks' failure is not trade capacity. Keep `route-capacity-share` at 0.05 (no
data v20). Two causes remain, both untested: (1) the world makes less machinery, paper,
construction materials and chemicals than its buildings and households fund at day-0 prices, and
some buildings (gold and copper mines) cannot cover their costs at day-0 prices at all; (2) the
trade rule herds once capacity stops hiding it, which matters only after (1).

**Q150. What next.**

- (a) **A day-0 supply audit, no long run.** For every good: world output at full staffing and
  full input supply, against world funded demand (buildings and households) at day-0 prices, then
  the same per market; for every building definition, revenue ÷ costs at day-0 prices and full
  output. One day's tick, minutes. It says whether the 1900 opening funds more of some goods than
  the world can make, and which definitions lose at their opening prices, a data and generator
  question (P5b), which no price or trade rule can fix. Then a plan note on what it finds.
- (b) A plan note on the trade rule: a shipment counts the arrivals already in transit to its
  destination (an E6a change, for the designer to approve); capacity stays at 0.05.
- (c) Item 3 (the price step) as an instrument, as §40.3 ordered.

**Recommended: (a).** It is cheap and it tests the cause that the three runs leave standing; (b)
and (c) act on prices and flows of goods the world does not make enough of.

### 40.16 Q150 (a): the day-0 supply audit (2026-11-25, no code committed)

Designer: "Yes, run the audit". `packages/bench/scratch/audit0.mjs` (git-ignored), one day in full
detail, seed 20261023, about 2 minutes, in the scratch worktree with items 2 + 7 + spread
(`out/audit0.txt`) and again on v19 as built, the three diffs removed and restored afterwards
(`out/audit0-clean.txt`). The two agree to within 1 % on every good but dwellings, so what follows
is v19's opening, not the instruments'.

Measured: per good, world output at day-0 capacity (each building's `capacityTU` at its opening
staffing, before utilisation or input cuts; on day 0 executed equals capacity in all but
shipyards, jewellery workshops and builders) against world demand (buildings' recipe and optional
inputs at that capacity plus maintenance per level, and households' funded demand), and the same
per market; per building definition, output value at full capacity against inputs, maintenance and
the day-0 wage obligation, at its market's day-0 opening prices. Mean staffing ratio 0.904
(unweighted, 19,307 producing buildings; why it is below 1 is not traced).

**Three gaps in the opening:**

1. **Households want more than the world makes, and with v19's savings they fund nearly all of
   it** (funded ÷ desired 0.99 or more for every good). World capacity ÷ demand: finance services
   0.67, household goods 0.67, transport services 0.75, pharmaceuticals 0.75, communication 0.78,
   personal services 0.83, sugar 0.86, food products 0.88, clothing 0.95. Non-tradeable services
   are short by 61 M RUSD a day in the markets that lack them, which no trade can carry. The
   check's "purchases ≥ 90 % of funded" cannot pass on such an opening unless prices rise until
   the same budgets buy what exists, or output rises; before v19 the shortfall was probably hidden by
   households who could not fund their needs (§40.10; not measured on v18).
2. **Intermediate goods balance worldwide but not where they are used.** World capacity ÷ demand:
   cotton 1.00, chemicals 1.00, iron ore 1.00, coal 0.99, steel 1.02, wool 1.01; yet the short
   markets would need to import 46 % of world cotton demand, 60 % of machinery, 74 % of silk, 39 %
   of bast fibre, 24 % of coal. Summed over the short markets at their own prices, 124 M RUSD a day
   of tradeable goods would have to arrive, about twice all route capacity (64.1 M), before margin,
   freight, transit time or the shipment cap. Some are short worldwide as well: construction
   materials 0.76, paper 0.80, machinery 0.88, rubber 0.90, fertiliser 0.46, ships 0.44, nitrates
   0.39, electrical equipment 0.30, fuel oil 0.21.
3. **Some definitions lose money at their opening prices at full capacity**: food processing 0.68
   (397 of 619 buildings lose; inputs alone are 0.86 of output value), textile mills 0.77 (402 of
   747), gold mines 0.53, the bauxite mine 0.35, copper mines 0.93; hydro stations are 1.19 in
   aggregate, but 160 of 178 lose, as do 94 of 321 post and telegraph offices and 68 of 324
   professional practices. The builders, logging camps, coal mines and commercial farms that
   §40.13 found losing open profitable (1.66, 1.47, 1.17, 1.60): their losses come later, from
   prices (§40.14 (II)).

**So** the first weeks fail on the opening, before any price, trade or payment rule acts: the
generator balances the world's totals for intermediates, not the markets, sizes consumer output
below the needs that v19's households can now fund, and prices some recipes below their inputs.
§40.15's trade runs fit this: more capacity cannot carry twice its size, and goods the world does
not make cannot be shipped. Not established: which of the three gaps costs most of the unpaid
wages, and why staffing opens at 0.904.

**Q151. What next.**

- (a) **A plan note on the opening's balance** (data v20, `scripts/p5b`), one proposal for each
  gap, each from sourced data or a newly documented provisional rule: (1) consumer output, needs
  or opening prices so that day 0's funded demand meets world capacity; (2) route capacity (the
  share at least doubled, to carry day 0's need) together with the herding fix of §40.15 (b), or
  the opening stock and placement of intermediate makers checked against their markets; (3) the
  recipes or opening prices of the definitions that lose at day 0. Then you choose before any data
  are built. It changes the data version, the fixtures and the pins (§1 rule: ask).
- (b) Item 3 (the price step) as an instrument first: prices that rise where funded demand exceeds
  supply close gap 1 and part of gap 3 without new data, and leave gap 2 to trade.
- (c) Measure first which gap costs most: three 90-day instruments, each closing one gap crudely
  in the scratch data (consumer capacity raised to day-0 demand; route capacity ×2 with the
  in-transit cap raised; the losing definitions' opening prices raised to cover costs).

**Recommended: (c).** Three 4-minute runs, one at a time, rank the gaps by their effect on the
check before any data or rule is proposed; (a) and (b) then target the gap that matters.

### 40.17 Q151 (c): the three gaps ranked (2026-11-25, no code committed)

Designer: "Yes, rank the gaps". `packages/bench/scratch/q151.mjs` (git-ignored; q149.mjs's report
after a setup step), the scratch worktree as in §40.15, seed 20261023, 90 days in full detail, one
run at a time, about 5 minutes each. For g1 and g3 a probe world measures day 0 as in §40.16 and
the run starts from a fresh world. Each closes one gap crudely, factors capped at 3:

- **g1 (gap 1, consumer output):** each building making a consumer good (world household demand
  above building demand) gets its technique multiplied so that its market's day-0 capacity meets
  that market's day-0 demand; 9,583 buildings, mean factor 1.48, 687 capped. This also raises
  their output per worker, so their profits, as well as supply.
- **g2 (gap 2, location):** route capacity ×2 with `MAX_TRADE_SHIPMENTS` raised to 1,000,000 in
  the scratch worktree only (restored to 4,096 and rebuilt after the run).
- **g3 (gap 3, losing makers):** in each market, the opening price and smoothed price of a good
  made by buildings that lose at day 0 are multiplied by their costs ÷ output value; 322
  market-goods, mean factor 1.93, 93 capped.

Outputs `out/q151-g1.txt`, `out/q151-g2.txt`, `out/q151-g3.txt` (`.json`); the base is §40.15's.

| | Base | g1 consumer output | g2 routes ×2 | g3 opening prices |
|---|---:|---:|---:|---:|
| Purchases ÷ funded on day 0 | 94.3 % | 98.5 % | 94.3 % | 97.2 % |
| Lowest without dwellings; day 89 | 60.0 %; 76.7 % | 62.4 %; 69.4 % | 57.7 %; 77.7 % | 59.6 %; 75.8 % |
| Unpaid wages, 90 days (share) | 5.76 % | 5.66 % | 5.61 % | 8.35 % |
| Unpaid on day 89 | 10.9 % | 9.5 % | 10.6 % | 15.9 % |
| Food, lowest (first day under 0.98) | 0.952 (50) | 0.960 (62) | 0.952 (48) | 0.949 (52) |
| Death rate, highest (first day out of 10 %) | 34.3 (61) | 33.8 (66) | 34.3 (59) | 34.5 (61) |
| Shipped, M RUSD a day; most in transit | 53.3; 3,046 | 52.2; 2,826 | 92.1; 4,310 | 53.3; 3,302 |

**What it shows:**

- **No gap, closed alone, moves the check.** g1 and g2 cut the 90 days' unpaid wages by 0.1 to
  0.15 points; g1 delays the food and death-rate failures by 12 and 5 days and is the only one
  that improves them. Every criterion that failed still fails, and within a day or two of when it
  did.
- **g3 makes it worse**: unpaid 8.35 %, food processing alone 1,266 M RUSD unpaid (225 M in the
  base) at revenue 0.70 of its costs. Dearer food products sell less from the same budgets; an
  opening price is not a setting the opening can fix, because the price rule moves it from day 1.
- **A slide common to every run.** Building revenue falls by a third in five days in the base
  (1,459, 1,321, 1,166, 1,082, 1,047, 991 M RUSD on days 0 to 5) and in g1 (1,529 to 1,075),
  while purchases ÷ funded falls from 94 to 68 % (98 to 76 % in g1); unpaid wages start on day 3,
  after it. Whatever gap is closed, the world loses a third of its sales in the first week, and
  the failures of §40.13 to §40.16 follow. These runs do not say whether funded demand rises,
  supply falls, or goods stop reaching buyers in those days.

**So** the opening's gaps are real (§40.16) but are not what fails the check; the first week's
fall in sales is. It is the next thing to trace, before any data or rule is changed.

**Q152. What next.**

- (a) **Trace days 0 to 7** (one run, about a minute, full detail): per good and per market, day
  by day, funded and desired demand (households and buildings), opening stock, output, sold,
  unsold, prices and smoothed prices; households' cash, income and spending; buildings' output
  and utilisation. It says which of demand, supply or delivery falls, and in which goods. Then a
  plan note on its cause.
- (b) Item 3 (the price step) as an instrument now.
- (c) The three gaps closed together, one run, to see whether they act only jointly.

**Recommended: (a).** It is the cheapest run yet and the slide comes first in every run; (b) and
(c) would act without knowing what falls.

### 40.18 Q152 (a): the first week traced (2026-11-25, no code committed)

Designer: "Yes, trace days 0–7". Three short scripts (git-ignored) in the scratch worktree as in
§40.15, seed 20261023, full detail, one at a time, about a minute each:
`packages/bench/scratch/trace7.mjs` (8 days, world totals a day and goods by fall, day 0 against
day 5; `out/trace7.txt`), `split7.mjs` (day 5's unmet funded demand split by whether the same
market held the stock; against closing stock, `out/split7.txt`, and opening stock,
`out/split7-opening.txt`) and `bind7.mjs` (day 5's executed throughput and binding recipe input by
definition; `out/bind7.txt`).

**Demand holds; supply falls** (M RUSD a day at each day's opening prices):

| Day | Households funded; filled | Buildings' inputs funded; reserved | Output | Producers' revenue | Executed ÷ capacity (utilisation) | Price index (smoothed) |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 1,171; 1,105 | 370; 358 | 1,551 | 1,459 | 0.997 (1.000) | 1.000 (1.000) |
| 1 | 1,151; 1,030 | 354; 309 | 1,339 | 1,321 | 0.930 (0.989) | 0.976 (0.999) |
| 2 | 1,138; 931 | 356; 257 | 1,186 | 1,166 | 0.887 (0.988) | 0.958 (0.997) |
| 3 | 1,133; 861 | 353; 243 | 1,149 | 1,082 | 0.856 (0.969) | 0.947 (0.995) |
| 5 | 1,143; 776 | 357; 235 | 1,062 | 991 | 0.845 (0.974) | 0.935 (0.991) |
| 7 | 1,168; 818 | 368; 238 | 1,109 | 1,040 | 0.850 (0.981) | 0.938 (0.988) |

Households' funded demand and cash barely move (cash 165.5 → 163.3 bn RUSD in seven days); wages
are paid in full to day 3. Output falls by a third while utilisation stays near 0.97: buildings
are cut by their inputs, not by their own choice (§40.13's family (I), from day 1). World stock
rises meanwhile (cotton ×3.3, wool ×3.4, machinery ×2.4, timber ×2.4 of day 0's closing stock).

**What stops them on day 5** (`bind7`; executed ÷ capacity × utilisation, then the binding input,
the share of target throughput it holds back, and that input's reserved ÷ funded):

- **Paper stops the service makers**: shops 0.37, trading houses 0.37, banks and offices 0.41,
  professional practices 0.32, each held back by paper (0.59 to 0.68 of target) with reserved ÷
  funded **0.00**: they get no paper at all. Commerce output falls to 0.37 of day 0 (about 160 M
  RUSD a day of output at day-0 capacity, a third of the world's fall in output) and finance
  services to 0.37; households then lack 72.6 M RUSD a day of commerce and 24.0 M of finance
  services, which cannot be shipped.
- **The textile chain**: textile mills 0.56 (cotton 0.43 of funded, wool 0.66), then workshops
  0.62 and peasant workshops 0.65 (textiles 0.43 and 0.61), furniture works 0.15 (textiles 0.15);
  clothing output falls to 0.62 and household goods to 0.15.
- **Others with nothing reserved**: builders get no steel or chemicals (0.00); pharmaceutical works,
  paper mills, gold mines no chemicals (0.00 to 0.03); dairy farms no grain (0.00), although grain
  is in surplus worldwide (§40.16, 1.21); fertiliser works no nitrates; the aluminium works no
  bauxite.

**Why paper goes to households first** (a hypothesis, refuted by §40.19: with the order changed, these buyers still get no paper). The market allocates by tier (D-133, `M3_MARKET_TIERS`
[1, 2, 3, 5, 6]): households' subsistence (1), critical producers (2, `productionTier`: a building
whose output is a critical good, or essential infrastructure), households' basic tier (3), every
other producer (5), the rest of households (6). Shops, trading houses, banks and practices make no
critical good, so they buy at 5, after households' basic tier. Households fund 8.9 k units of
paper a day, buildings 645 (§40.16), and the world can make 0.80 of the sum; households take what
there is. Paper is a trivial share of those buildings' costs, but a recipe input binds in full (the
scarcest input sets the throughput), so a missing sheet of paper stops a shop.

**Inside the market, too.** Against opening stock, 47.9 M RUSD of the buildings' 122 M unmet input
demand on day 5 (39 %) was in the buyer's own market when it opened: textiles 33.4 M, grain 14.4 M
(households' 20.7 M of 367 M). Part of that is the tier order above; why grain stays unsold beside
dairy farms that funded it is not traced (the sellers' stock-cover rule, F2, is a candidate).

**Not established:** the share of the 90 days' unpaid wages this explains; whether households'
paper demand is right for 1900 (needs data, P5b); why the dairy farms' grain stays unsold.

**Q153. What next.**

- (a) **Two instruments on the 90-day check, each alone** (4 to 5 minutes each): (O) the
  allocation order with every producer's recipe inputs at tier 2, ahead of households' basic tier
  (a D-133 change for you to decide if it works); (P) paper supply raised to day-0 demand (the
  paper mills' technique, as g1 did for consumer goods), the order unchanged. They say whether the
  order or the paper shortage is what costs the check. Then a plan note.
- (b) (O) built as a rule change now.
- (c) Trace the unsold grain beside the dairy farms first.

**Recommended: (a).** Two short runs decide between a rule (the order) and data (paper); both
follow from what the trace found.

### 40.19 Q153 (a): the order and paper instruments (2026-11-25, no code committed)

Designer: "I approve your recommendation". The scratch worktree as in §40.15, seed 20261023, 90
days in full detail, one run at a time, about 5 minutes each:

- **(O) the order:** `productionTier` (`day.ts`) and `productionInputTier` (`market.ts`) return 2
  for every building, so every producer's recipe inputs clear before households' basic tier;
  `scratch/q149.mjs` at route scale 1; removed and rebuilt after the runs. `out/q153-order.txt`,
  and `scratch/bind7.mjs` under (O), `out/bind7-order.txt`.
- **(P) paper:** `scratch/q151.mjs` mode `p`, g1's rule for paper alone: the technique of each
  paper mill raised so its market's day-0 paper capacity meets that market's day-0 demand; 99
  mills, mean factor 1.43, 10 capped at 3. `out/q153-paper.txt`.

| | Base | (O) order | (P) paper |
|---|---:|---:|---:|
| Unpaid wages, 90 days (share) | 5.76 % | 5.83 % | 5.73 % |
| Unpaid on day 89 | 10.9 % | 10.7 % | 11.1 % |
| Purchases ÷ funded without dwellings, lowest; day 89 | 60.0 %; 76.7 % | 61.2 %; 79.3 % | 61.4 %; 75.5 % |
| Food, lowest (first day under 0.98) | 0.952 (50) | 0.950 (50) | 0.950 (53) |
| Death rate, highest (first day out of 10 %) | 34.3 (61) | 34.4 (61) | 34.5 (62) |
| Paper supplied ÷ funded, days 30–89 | 0.58 | 0.59 | 0.58 |

**What it shows:**

- **(O) works where the inputs are in the market, and changes nothing else.** On day 5 furniture
  works rise from 0.15 to 0.70 of target, builders from 0.42 to 0.67, dairy farms from 0.78 to
  0.86; the check does not move.
- **§40.18's explanation of the paper is wrong.** Under (O) the shops, trading houses, banks and
  practices still get no paper on day 5 (reserved ÷ funded 0.00, executed 0.32 to 0.41), so
  households are not taking it: those markets have none once the opening stock is gone. Paper is
  short in 61 of 63 markets, and (P)'s extra output, made only where mills are, does not reach
  them (paper supplied 0.58 as in the base; 0.09 of world demand shipped). Paper is a location
  gap (§40.16, gap 2), not an order one; the paragraph in §40.18 is marked as refuted.
- **The service makers are not the unpaid wages.** Trading houses leave 2.9 to 3.2 % of their
  wages unpaid at revenue 1.86 to 2.00 of costs; their low output costs households commerce (the
  purchases criterion), not wages.
- **The unpaid wages sit in the same definitions in all eight runs** (base, T1, T∞, g1, g2, g3, O,
  P; M RUSD over 90 days): residential builders 628 to 892 (368 in g3), gold mines 360 to 479,
  textile mills 227 to 346, transport companies 164 to 313, food processing 212 to 255 (1,266 in
  g3), logging camps 155 to 444, coal mines 114 to 255, machine works 92 to 251. No lever tried
  moves them much.

**So** each lever tried alone (trade capacity, the opening's three gaps, the allocation order,
paper) leaves every failing criterion within a few days and a few tenths of a point of the base.
Either the failure needs several of them at once, or it is elsewhere: in the definitions that
lose in every run, or in the check's own threshold (purchases ≥ 90 % of funded, on an opening
whose funded demand exceeds world output, §40.16 gap 1).

**Q154. What next.**

- (a) **One combined run** (about 5 minutes): g1 + route capacity ×2 with the shipment cap raised
  + (O), g3 left out because it made the check worse. It says whether the levers act only
  together; if the check still fails with all of them, the cause is not among them.
- (b) **The stable losers, one at a time**, starting with the gold mines (revenue 0.09 of costs in
  every run, 12 % of the unpaid wages): trace their price and their buyer (the mints, D-149).
- (c) **The check itself, with you**: whether "purchases ≥ 90 % of funded" is the right test when
  the 1900 opening's households fund more than the world makes, or whether it should compare
  consumption with 1900 levels instead.

**Recommended: (a).** One run answers whether S1 is still a matter of these levers; (b) and (c)
follow from its answer.

### 40.20 Q154 (a): the levers together (2026-11-26, no code committed)

Designer: "Yes, combined run". `scratch/q151.mjs` mode `all`: g1's consumer-output rule (9,583
buildings, mean factor 1.48, 687 capped at 3), route capacity ×2, and in the scratch worktree
`MAX_TRADE_SHIPMENTS` raised to 1,000,000 and (O) (every recipe input at tier 2); g3 left out. Seed
20261023, 90 days in full detail, alone, about 6 minutes. The cap and (O) were removed and sim
rebuilt after the run; the worktree is back to v19 with items 2 + 7 + spread. `out/q154-all.txt`.

| | Base | All levers |
|---|---:|---:|
| Purchases ÷ funded on day 0; lowest without dwellings; day 89 | 94.3 %; 60.0 %; 76.7 % | 98.5 %; 61.9 %; 81.4 % |
| Unpaid wages, 90 days (share); first day over 2 % | 5.76 %; day 8 | 5.42 %; day 8 |
| Unpaid on day 10; day 89 | 2.5 %; 10.9 % | 2.5 %; 8.9 % |
| Food, lowest (first day under 0.98) | 0.952 (50) | 0.958 (62) |
| Death rate, highest (first day out of 10 %) | 34.3 (61) | 33.8 (66) |
| Shipped, M RUSD a day; most in transit | 53.3; 3,046 | 91.7; 3,942 |

**What it shows.** Together the levers do slightly better than any alone (unpaid 5.42 %, food and
deaths 12 and 5 days later) but every failing criterion still fails, the unpaid-wage criterion from
day 8, as in all nine runs (days 7 to 9), at about 2.5 % on day 10. The unpaid wages sit in the same
definitions (builders 641 M RUSD, gold mines 374, food processing 272, textile mills 258, machine
works 227). Purchases still fall to 72 % of funded by day 10.

**So the cause is not among these levers.** What every run shares, and none of the levers
touches: the first week's supply falls because inputs are missing from the buyer's market (74 of
the buildings' 122 M RUSD unmet on day 5, §40.18), once the one day of opening stock is gone; trade
can only move a building's own surplus one route, on today's price gap, blind to what is already
in transit (§40.15's herding); and a fixed set of definitions loses money whatever else changes.

**Q155. What next.**

- (a) **A plan note on trade dispatch** (an E6a change, for you to approve before any code): a
  shipment sees the arrivals already in transit to its destination and ships only towards the
  destination's unmet demand, so unbounded capacity no longer herds; with one instrument, that
  rule at unbounded capacity, the upper bound of what working trade can do for the check.
- (b) **The stable losers, one at a time**, starting with gold mines (revenue 0.09 to 0.11 of their
  costs in every run, 12 % of the unpaid wages): their price and buyer (the mints, D-149).
- (c) **The check itself, with you**: whether its thresholds suit a 1900 opening whose households
  fund more than the world makes, before more levers are tried.

**Recommended: (c).** Nine runs have changed the failing criteria by days and tenths of a point,
and two of the thresholds (purchases ≥ 90 % of funded, unpaid < 2 % from day 1) may not be
reachable on any 1900 opening without a trade model the GDD does not have yet; that is your
decision before (a) or (b).

### 40.21 Why the economy fails: the diagnosis (2026-11-26, no code committed)

Designer: "Think deeply about what's the reason the economy in our game is still not working
properly. Do all the tests you need. Don't be afraid of proposing changes to the GDD or anything
else. It doesn't make sense that the world is so fragile."

**Method.** Scripts in `packages/bench/scratch` (git-ignored), run in the scratch worktree
`../century-q144` (`d59e80c`, v19, with items 2 + 7 + spread), one run at a time, full detail,
seed 20261023 unless stated: `bymarket.mjs` (each market's outcome against its day-0 import
dependence), `wageshare.mjs` (wages ÷ value added by market), `market53.mjs`, `ausfloor.mjs` and
`altfloor.mjs` (the wage floor), `anatomy.mjs` (unpaid wages by market and definition, hunger by
market and profession), `hunger.mjs` (what the hungry fund and receive), `overflow.mjs` (what is
destroyed) and `q155.mjs`, the 90-day check of §40.3 with instruments switched on by name. The
instruments are scratch hooks in the worktree's sim (`globalThis.__q155`, every line marked
"Instrument q155", never committed) or changes to the world between days; with none switched on
the run reproduces §40.13 exactly (3,074.5 M RUSD unpaid), so the hooks are inert when off.
Outputs `out/bymarket.txt`, `wageshare.txt`, `altfloor.txt`, `anatomy.txt`, `hunger60.txt`,
`overflow30.txt` and `q155-*.txt` (`.json`).

**The answer.** The world is not fragile in general. It fails through a few specific defects, each
measured below, and each turns a local problem into a world failure: a wage floor that makes whole
markets insolvent on day 0; a household bundle that makes the poor stop buying food they can
afford when shops are short; a recipe rule under which one missing sheet of paper stops a shop; and
an opening that relies on imports the trade layer cannot deliver, with one day of stock. With
instruments that remove them (combination F below), the 90-day check passes on food, deaths,
unpaid wages and weekly revenue and fails only on purchases after day 41; the near-pass without
the stock and short time (C) holds on a second seed. None of the levers tried in §40.15 to §40.20
touched the first two.

**1. The first weeks' unpaid wages are one market's, and a floor rule makes them.**

- By market (`bymarket`): the markets that make most of their own inputs (8 markets, three
  quarters of the world's wage bill) leave nothing unpaid in the first 14 days. The Australian colonies (3.8 M
  people) carry 5.9 % of the world's wage obligation, 53 % of the 90 days' unpaid wages (1,637 of
  3,074 M RUSD) and 98 % of the first 14 days' (130.7 of 133.1 M); on day 0 they owe 46.2 M RUSD a
  day in wages against 27.6 M of revenue (4,439 RUSD a year a head).
- Wages ÷ value added on day 0 (`wageshare`): world 0.52; Australia 2.15 (revenue ÷ costs 0.53),
  Andorra 1.10, Canada 0.93, New Zealand 0.70, the British market 0.67; every other market 0.18
  to 0.55.
- **The cause is S1 F5's floor** (§13.3 rule 3, Q57 (b), `landIncome.ts`): every wage profession
  earns at least the average product of labour on its province's family farms, their value added
  ÷ (subsistence workers + hired). Where family farms are large and peasants few, the average is
  huge: Australian provinces 28,951 to 40,556 RUSD a year against a laborer reference wage of
  7,333 (×3.9 to ×5.5), British provinces up to ×2.8, Canadian ×2.4. It binds in 125 of 1,687
  provinces and adds 11.4 % to the world's wage bill (271.0 → 301.8 bn RUSD a year): Australia
  ×3.72, Canada ×1.72, the British market ×1.29 (+14.1 bn a year), New Zealand ×1.26, the
  Netherlands ×1.18. In an Australian province it pays laborers, clerks, academics, attendants,
  servicemen, officers, teachers, medics, engineers, bureaucrats and clergy alike 40,556 RUSD a
  year (`ausfloor`); scaling the territory's reference wages changes none of them (the `wagefix`
  instrument did nothing for that reason).
- Test `nofloor` (the floor off): unpaid 5.76 → 2.62 %, the criterion first fails on day 51
  instead of day 8; Australia 1,637 → 107 M RUSD.

**2. The hungry are servants and owner-operators, and the household bundle starves them.**

- Hunger on day 89 (`anatomy`; persons × the gap below 0.98, 64.4 M in all): attendants 49 %
  (China 34.4 M persons at food 0.57, Russia 12.5 M at 0.39, the British market 24.1 M at 0.77,
  Brazil, Korea, the Ottoman market), shopkeepers 15 %, academics 9 %, farmers 8 %.
- Servants: Chinese attendants receive 0.06 to 0.11 RUSD a head a day and want 0.90 of
  subsistence goods; they eat on day 0 on their opening savings (7.2 RUSD a head), which run down
  to 1.9 by day 89. Food fails around day 50 in every run without a margin fix; when their
  savings would last no longer is not measured.
- **The bundle** (`householdDemand.ts`): urban households buy commerce and transport margins
  with every good, inside the same tier and at one funding ratio. Commerce is short (its makers
  lack paper, finding 3), so its price rises to the band (16× day 0 in China, 3.9× in the British
  market) and takes the whole subsistence tier's cost with it: the ratio falls for the grain too,
  though grain is in stock at 0.80 of its day-0 price. On day 59 (`hunger`) British-market
  academics hold 82.6 RUSD a head and fund 30 % of their grain; Chinese attendants fund 17 % of
  theirs, and the commerce they fund is never delivered.
- Tests: `nomargin` (no margins bought): food lowest 0.952 → 0.977 (first fails on day 73, not
  50), deaths highest 34.3 → 32.4 (day 74, not 61); but it takes the shops' market away (trading
  houses 201 M RUSD unpaid at revenue 0.06 of costs in combination A). `marginslast` (each tier
  funds its goods first and the margins from what is left): food 0.976 (day 71), deaths 32.5
  (day 72), the shops' demand kept.
- Faster prices make hunger worse (`prices`, the price step 4× faster: food fails on day 36):
  the margin's price spikes sooner. Item 3 (the price step) is not the lever.

**3. A minor input halts production.** Throughput is the strict minimum over recipe inputs
(`production.ts:1151`): shops, trading houses, banks and practices stop at a third of capacity for
want of paper, a trivial share of their costs (§40.18, §40.19); builders for steel or chemicals.
Test `minor` (an input worth under 5 % of the recipe's output value never limits throughput):
unpaid 5.76 → 4.60 %, purchases lowest 60.0 → 70.9 % and day 89 76.7 → 88.2 %, overflow 79 → 47 M
RUSD a day; food unchanged.

**4. The opening assumes trade that the trade layer cannot carry.** Purchases follow import
dependence across markets (weighted correlation −0.66; households' dependence with food −0.56).
The generator gives an importing market stock for its (demand − output) × transit days, held by
"the merchant" (`placement.mjs`, Q78 a): it assumes those imports, 124 M RUSD a day on day 0
against 64 M of route capacity (§40.16), while the trade layer moves a building's own surplus one
route on today's price gap (§40.15). Test `teleport` (frictionless trade: each night every
storable, tradeable good's world stock is redistributed to the markets in proportion to the day's
funded demand, owners kept): purchases day 89 76.7 → 95.1 %, lowest 69.5 %, unpaid 4.43 %; food
unchanged (finding 2). Once findings 1 to 3 are removed, trade is worth more: unpaid 2.50 → 0.76 %
and purchases lowest 71.1 → 81.6 % (combinations D and C below).

**5. Other rules tested.**

- `short` (wages owed follow the day's executed ÷ staffed capacity): unpaid 5.76 → 1.45 %, but the
  unpaid wages become unearned ones (wages paid 50.3 → 40.9 bn RUSD in 90 days) and food is no
  better.
- `stock30` (every opening lot ×30, storage unlimited): purchases first fail on day 23 instead of
  day 1; nothing else moves. Buffers buy time, not a cure.
- Overflow destroys 79 M RUSD a day over the 90 days of the base (7,130 M): 3.6 M a day in the
  first week and 22 M by days 23 to 29, 62 % of it storable (timber, machinery, grain, coal).
  Producers aim at 60 days of cover and stop only at 120 (`stockCoverTargetDays` 60,
  `STOCK_COVER_STOP_MULTIPLE` 2) while a market stores about 5 days of a good
  (`storage-headroom-days` 5): goods are made, paid for and destroyed. (The `nooverflow` hook
  covers the market's close only; production waves overflow separately.)

**6. Together** (deaths limit 32.0, 10 % above day 0's 29.1):

| Run | Unpaid, 90 days (first day over 2 %) | Purchases ÷ funded, lowest (first fail); day 89 | Food, lowest (first fail) | Death rate, highest (first fail) |
|---|---:|---:|---:|---:|
| Base | 5.76 % (8) | 60.0 % (1); 76.7 % | 0.952 (50) | 34.3 (61) |
| Base, seed 20261024 | 6.61 % (7) | 61.8 % (1); 75.5 % | 0.954 (52) | 34.2 (62) |
| D: nofloor + minor + marginslast | 2.50 % (50) | 71.1 % (2); 89.2 % | 0.971 (67) | 32.9 (69) |
| C: D + teleport | 0.76 % (77) | 81.6 % (4); 94.3 % | 0.979 (86) | 32.2 (83) |
| C, seed 20261024 | 0.70 % (76) | 81.2 % (5); 95.0 % | 0.981 (passes) | 32.1 (87) |
| E: C + stock30 | 1.13 % (55) | 84.1 % (41); 85.8 % | 0.986 (passes) | 31.7 (passes) |
| F: E + short | 1.1 % at most (passes) | 84.2 % (42); 86.1 % | 0.985 (passes) | 31.7 (passes) |

Revenue covers costs each week in every run. In E and F the wage bill falls from 519 to about 400
M RUSD a day after the first month; in the base and C it returns to its day-0 level (not traced;
the 30-fold stock is the likely cause). The base on the second seed fails as the first does
(Australia 57 % of its unpaid wages).

**What remains after F:** purchases drift from 90 % to 85 % once the stock is drawn down, the
opening's consumer gap (§40.16 gap 1: households fund 5 to 33 % more of many goods and services
than the world makes); world shortfalls of construction materials (0.76 of demand), paper (0.80)
and machinery (0.88), which leave the builders the largest late unpaid wages; servants' pay; and
overflow.

**Proposed changes** (each a GDD or rule change for you to approve; none is built):

- **R1. The F5 floor (a defect).** The floor is meant to stop a wage worker earning less than he
  would on the land; the average product overstates that wherever land is plentiful and peasants
  few. Options: (a) the marginal product (the farm labour elasticity × the average), for laborers
  only, the profession that competes with farm work; (b) no floor where subsistence workers are a
  small share of the province's labour force; (c) the floor removed, leaving the move between farm
  and wage work to the monthly mobility. Measured: (c) takes unpaid from 5.76 to 2.62 %.
- **R2. Margins after the goods.** A household funds its goods first and the commerce and
  transport margins from what is left, so a shortage of retail services never stops it buying food
  it can afford (or: the margin becomes a markup paid to the seller, not a separate service bought
  in fixed proportion). Measured: food 0.976 instead of 0.952.
- **R3. Supplies are not materials.** Recipe inputs split into materials, which bind, and
  supplies (under a provisional 5 % of the output's value), whose shortage cuts output by at most
  their cost share. Measured (the upper bound, supplies never binding): purchases day 89 88 %
  instead of 77 %.
- **R4. Trade that carries the opening's imports.** E6a redesigned: merchants (the trading
  houses) buy surpluses, hold stock and ship to unmet demand; a shipment sees what is already in
  transit to its destination; goods may cross more than one route; route capacity at least the
  flows the opening assumes, until a 1900 bilateral source sets it. Measured upper bound
  (frictionless): unpaid 2.50 → 0.76 % on top of R1 to R3.
- **R5. A consistent opening, checked at build time** (data v20): opening stock from 1900
  inventory-to-sales ratios (weeks, not a day); storage consistent with the cover targets, and the
  cover rule bounded by storage room, so nothing is made to be destroyed; consumer capacity
  against the funded demand of the opening households (§40.16 gap 1); and a data-build gate that
  every market's wages are below its value added, every definition covers its costs at the opening
  prices, and a short run of the 90-day check passes.
- **R6. Servants' pay in board.** Domestic servants in 1900 were mostly paid in room and board;
  their food comes with the job, and their cash wage is what is left (the S1 servants' pay item).
- **R7. Short time (optional).** Wages owed follow the work done, as piece rates and short time
  did in 1900. Measured: unpaid 1.45 % alone, 0.46 % with the rest, at 19 % less income.
- **R8. The check by market.** The 90-day check also reports each market, so one market's defect
  is seen as one market's.
- **Item 3** (the price step) is withdrawn as a cure: faster prices made hunger worse.

**Q156. Which of R1 to R8, and in what order.**

- (a) **Recommended:** R1, R2 and R3 first, as one sub-stage with the 90-day check (and R8) as
  its acceptance: each is a small rule change, each is measured, and together (D) they move the
  unpaid criterion from day 8 to day 50 and food from day 50 to day 67. Then R5 and R6 as data
  v20, then R4 as its own stage (the largest), with R7 decided on the results.
- (b) R4 first, the trade redesign, since geography is the largest remaining gap once R1 to R3
  are done.
- (c) Another order or a subset, as you choose.

### 40.22 Does the market correct itself? A year with R1 to R3 (2026-11-26, no code committed)

Designer: "Will it make wages and prices flow realistically so the market fixes itself after a
while?"

**Method.** `packages/bench/scratch/year.mjs` (git-ignored), the scratch worktree as in §40.21,
instruments `nofloor`, `minor` and `marginslast` (combination D: R1 to R3 as instruments), seed
20261023, 365 days in full detail, alone, about 20 minutes. Each month: purchases ÷ funded
(without dwellings), unpaid ÷ obligation, food, the death rate (30-day mean), population; the
share of the price rule's funded value (at opening prices) in market-goods whose price ends the
day at the band's cap (4 × the 1900 base) or floor (0.25 × base); the value-weighted mean
|imbalance| of the price rule; the share of funded value short or glutted by more than 20 %; the
population-weighted laborer reference wage and the wage employment (assigned workers), both ÷
day 0; expansions ordered and built. Output `out/year-D.txt` (`.json`).

| Day | Purchases | Unpaid (the month) | Food | Death rate | Funded value at the cap | Short > 20 % | Glut > 20 % | Laborer wage | Wage employment |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 29 | 75.7 % | 0.07 % | 0.991 | 30.7 | 0.2 % | 40.7 % | 20.7 % | 1.000 | 1.000 |
| 59 | 82.4 % | 1.94 % | 0.985 | 31.4 | 7.4 % | 37.5 % | 17.3 % | 1.191 | 0.986 |
| 89 | 88.9 % | 5.34 % | 0.971 | 32.4 | 22.5 % | 37.4 % | 19.0 % | 1.191 | 0.985 |
| 149 | 79.1 % | 3.37 % | 0.901 | 37.2 | 37.5 % | 58.7 % | 10.1 % | 1.186 | 0.977 |
| 179 | 81.5 % | 2.64 % | 0.883 | 39.2 | 44.5 % | 61.6 % | 7.3 % | 1.174 | 0.975 |
| 269 | 82.3 % | 8.61 % | 0.868 | 40.9 | 52.5 % | 62.9 % | 5.3 % | 1.286 | 0.978 |
| 359 | 85.8 % | 9.20 % | 0.864 | 41.2 | 58.2 % | 66.6 % | 5.1 % | 1.322 | 0.980 |

**It does not settle; it drifts into a shortage economy.**

- The share of spending in market-goods whose price is pinned at the cap rises from 0.2 % in the
  first month to 58 % in the twelfth (72 % in the last five days), and the share short by more
  than 20 % from 41 % to 67 %; the mean |imbalance| rises from 0.40 to 0.56. A price at the cap
  no longer rations, so the shortage stays and is rationed by quantity instead.
- Hunger follows: food 0.99 → 0.86, the death rate 30.7 → 41.2 a thousand, population falling
  from the seventh month.
- The laborer reference wage rises 32 % in the year while wage employment falls 2 %.
- Unpaid wages rise again from the eighth month, mostly in China (715 to 907 M RUSD a month).
- Capacity cannot answer within the year: an expansion needs 12 profitable months, so the first
  2,108 were ordered on day 364 and none was built.

**Why, from the rules.**

1. Prices are clamped to [0.25, 4] × the 1900 base (`M3_PRICE_MIN_RATIO`, `M3_PRICE_MAX_RATIO`)
   and move at most 5 % a day. At the cap a price stops rising, so excess demand is never priced
   away.
2. Wages rise with vacancies and with half the change of the territory's price index, and fall
   only slowly with unemployment (`WAGE_RISE_PER_GAP` 0.10 and `WAGE_FALL_PER_GAP` 0.04 a month
   per unit gap). A building that cannot pay keeps its workers, so unpaid wages never reach the
   wage rule; the opening's unfilled jobs (staffing 0.904 on day 0, §40.16) are vacancies from the
   first month.
3. Capacity grows only by one-level expansions of existing buildings after 12 profitable months
   (`EXPANSION_PROFITABLE_MONTHS`); no building enters a market that lacks a maker.

**Not established:** what makes funded demand outgrow supply (the wage rise, savings drawn down,
money issued by the mints, profits paid out); which of the wage rule's terms drives the 32 %; and
whether the drift is the same without the instruments of items 2, 7 and spread spending.

**So R1 to R3 remove the defects but do not make the market correct itself.** With today's
adjustment rules, a year later most of the world's spending is on goods priced at the cap.
(§40.23 corrects this: the cap share above weights each good at the day's price and includes
dwellings. At day-0 prices it is 13.5 % by day 179, mostly rents, and the last sentence is
withdrawn.)

**Further proposals** (for approval, none built):

- **R9. Prices free to clear.** The level band removed, or widened by an order of magnitude, with
  the daily step kept; a scarce good's price then rises until demand meets supply.
- **R10. Wages that feel the employer's purse.** Unpaid wages count in the wage rule as slack, or
  an employer that cannot pay cuts hours first (R7); and vacancies the population cannot fill do
  not raise wages without limit.
- **R11. Capacity entry.** New buildings where a good stays short and profitable, sooner than
  12 months, including the definitions a market lacks (a slice of S10).
- **Measure first** what grows nominal demand.

**Q157. Self-correction.**

- (a) **Recommended:** test R9 and R10 as instruments on the year run with R1 to R3 (two runs of
  about 20 minutes, then together), and measure what grows the demand; then a plan note, before
  any of R1 to R11 is built.
- (b) Build R1 to R3 as planned and treat self-correction as a later sub-stage.
- (c) Something else.

### 40.23 Q157 (a): free prices and wage feedback, and what the year's drift is (2026-11-26, no code committed)

**Method.** The scratch worktree and `year.mjs` as in §40.22, seed 20261023, 365 days in full
detail, alone, one run at a time. R1 to R3 as instruments in every run (`nofloor`, `marginslast`,
`minor`). Four runs:

- **D2:** R1 to R3 alone, a repeat of §40.22's run.
- **R9:** the price band widened from [0.25, 4] to [0.01, 100] × the 1900 base, with the 5 %
  daily step kept (`freeprices`).
- **R10:** a market's rolling 30-day unpaid ÷ wage obligation added to the unemployment rate in
  the monthly wage rule (`wagefb`).
- **R9R10:** both together.

`year.mjs` also reports each month:

- household, building and treasury cash ÷ day 0;
- households' funded value a day, at the day's prices and at day-0 prices;
- wages paid a day;
- the laborer wage rule's three terms (vacancies, unemployment, prices), weighted by eligible
  workers.

Two diagnostic runs, also alone:

- **D3:** D again for a year, with output, producer use, sellable supply and closing stock at
  day-0 prices, and household desire, funding and purchases by tier.
- **probe180:** `packages/bench/scratch/probe90.mjs` (git-ignored), 180 days of D, per good and
  30-day window. It reports:
  - production, household funding and purchases, producer use and closing stock, at day-0
    prices;
  - each good's price ÷ base;
  - food in kcal a person a day;
  - tier-1 funded ÷ desired by profession;
  - the cap share weighted at day-0 prices;
  - the largest capped market-goods;
  - where the raw-material stocks lie.

Outputs: `out/year-D2.txt`, `year-R9.txt`, `year-R10.txt`, `year-R9R10.txt`, `year-D3.txt` and
`probe180-D.txt` (each with `.json`).

D2 reproduces §40.22's D to every digit reported, and D3 does the same. The instrumented run is
deterministic.

| Run, day 359 | Purchases | Unpaid (the month) | Food | Death rate | Laborer wage (peak) | Wage employment (lowest) | Household cash, day 364 | Building cash, day 364 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| D2 | 85.8 % | 9.20 % | 0.864 | 41.2 | ×1.322 | ×0.980 (0.975) | ×0.989 | ×1.233 |
| R9 | 72.4 % | 20.52 % | 0.759 | 48.0 | ×1.797 (1.958) | ×0.913 (0.808) | ×0.690 | ×2.804 |
| R10 | 86.4 % | 7.87 % | 0.860 | 41.6 | ×1.267 | ×0.980 (0.975) | ×0.985 | ×1.252 |
| R9R10 | 68.4 % | 20.92 % | 0.768 | 47.4 | ×1.617 (1.849) | ×0.924 (0.810) | ×0.690 | ×2.803 |

**Neither instrument makes the market correct itself, and freeing prices makes it worse.**

- **R9 starts a wage–price spiral.**
  - The wage rule's price term (half the change of the territory's price index,
    `WAGE_PRICE_PASS_THROUGH` 0.5) adds 12 to 15 % to the laborer wage a month in months four to
    six, where D2 has −5 to +7 %. Both runs add about 16 % in the second month. The wage peaks at ×1.96 on day 299.
  - Wage employment falls to ×0.81 on day 149. This is mass unemployment, in an instrument run
    only. Under the standing rule I stop here and report it.
  - Unpaid wages reach 20 %, food 0.76 and deaths 48 a thousand.
  - Money moves from households to sellers. On day 364, after the year's last monthly payout,
    household cash is ×0.69 and building cash ×2.80. Sellers keep half of each month's profit
    (`DEFAULT_PRIVATE_PAYOUT_RATE` 0.5) and cannot invest it within the year (§40.22, rule 3).
- **R10 barely moves anything.**
  - The unemployment term deepens from −0.14 to about −0.6 % a month.
  - The wage ends at ×1.27 instead of ×1.32, and unpaid at 7.9 % instead of 9.2 %.
  - Food and deaths are unchanged.

**What drifts, measured (D2 and D3).**

1. **Demand does not grow.**
   - Households' funded value at day-0 prices falls from 1,145 M RUSD a day in the first month
     to 986 M in the twelfth (−14 %).
   - At the day's prices it moves from 1,213 M to 1,148 M, and wages paid a day from 519 M to
     504 M.
   - Money is roughly where it was. On days 89 and 364, each the last day of a month just after
     the monthly profit payout, household cash is ×0.98 and ×0.99 of day 0, and building cash
     ×1.17 and ×1.23. The other rows are sampled mid-month, before the payout.
   - The treasuries fall to ×0.37 in the year, and why is not established. §40.22's "what makes
     funded demand outgrow supply" was the wrong question.
2. **Supply falls, and the wrong goods pile up** (probe180, day-0 prices, dwellings apart):
   - Output falls from 1,255 to 1,138 M RUSD a day between the first and the sixth month (−9 %),
     while closing stock rises from 2,277 to 3,574 M.
   - Raw fibres and gold pile up at the price floor (0.25 × base) in their producing markets:
     - wool from 373 to 1,286 M;
     - cotton from 275 to 773 M, 97 % of it in the USA;
     - gold from 114 to 498 M.
   - Textiles meanwhile stay at the cap in Australia on every day from day 30 to day 119. Later
     windows list only the twelve largest capped market-goods, and dwellings crowd it out.
   - Steel output falls from 10.7 to 2.7 to 3.6 M a day (−70 %).
   - Grain output falls from 183 to 153 M a day (−17 %), and the food produced from 2,656 to
     2,192 kcal a person a day.
   - Not established: why steel and grain fall (inputs, labour, the harvest calendar).
3. **§40.22's cap share was a nominal measure, and it was mostly rents.**
   - `year.mjs` weights each market-good by its funded quantity at the day's price, and it
     includes dwellings. A good at the cap therefore counts six to sixteen times as much as one at
     the floor.
   - Weighted at day-0 prices, the share at the cap is 0.1, 1.8, 3.4, 5.3, 9.9 and 13.5 % in
     the six windows to day 179. The nominal measure gives 0.2, 7.4, 22.5, 23.5, 37.5 and
     44.5 %.
   - From day 119 the largest capped market-goods are dwellings in the USA, Germany, France,
     Austria, Canada and Australia. On day 179 the USA's dwellings are funded at 97 M a day
     against 14 M sellable.
   - Next come construction materials, machinery, commerce and transport in China, silk in the
     USA and textiles in Australia.
   - World dwelling output falls from 154 M on day 0 to 48 M in the first month and recovers to
     97 M by the sixth. Residential builders use timber, steel, chemicals and construction
     materials.
   - The share at day-0 prices was not measured past day 179. §40.22's "a year later most of the
     world's spending is on goods priced at the cap" is withdrawn. By volume it was an eighth by
     month six, and mostly housing.
4. **Hunger is income, not food.**
   - The world produces 2,192 to 2,656 kcal a person a day against the 1,950 required
     (`FOOD_REQUIREMENT_KCAL_PER_PERSON_PER_DAY`).
   - Food trades at or below its base (each good's funded-weighted world price ÷ base):
     - grain at the floor for most of the half-year;
     - food products at 0.55 to 0.90;
     - livestock at 0.39 to 0.54.
   - Tier-1 desire stays at 203 to 206 M RUSD a day while its funding falls 21 %.
   - Tier-1 funded ÷ desired on day 179, by profession:
     - peasants 0.345 (from 1.000);
     - attendants 0.714;
     - academics 0.728;
     - shopkeepers 0.766;
     - farmers 0.902;
     - laborers 0.986.
   - Not established: why the peasants' funding collapses after day 89. Their income is the
     farm's sales; grain is at the floor in most markets but at the cap in China on 16 days of the
     window to day 179.
5. **Wages.**
   - The laborer wage's rise in D2 comes from two terms:
     - the price term in the second month (+16.8 %, a laborer-weighted price-index rise of about
       40 % in the first month);
     - a steady vacancy term of 0.85 % a month (about 10 % a year), from jobs the opening cannot
       fill.
   - The unemployment term is −0.1 % a month.
   - The wage bill hardly moves (wages paid −3 %) while the population-weighted reference wage
     rises 32 %. Where the rise falls is not established; the gap suggests territories with few
     laborers on wages.

**So the answer to "will the market fix itself" is no, and the reason is not stiff prices.**
Prices already move the right way: to the floor where goods are in surplus (fibres, gold, grain)
and to the cap where they are short (rents, steel-made goods, Australian textiles). Nothing acts on
those signals:

- A producer at the floor keeps producing, since it stops only when its stock reaches twice its
  60-day cover target (`STOCK_COVER_STOP_MULTIPLE` 2), and keeps paying wages for goods nobody buys.
- A good at the floor in one market does not move to the market where it is at the cap, as with
  cotton in the USA and textiles in Australia.
- Capacity answers only after 12 profitable months, and never in a market without a maker.
- People who sell into a glutted market lose income with nothing to replace it, and the hungry
  are mostly those households, not the places short of food.

Freeing prices (R9) only makes the transfers larger, and the wage rule's price pass-through turns
them into a spiral.

**Proposals, revised** (for approval, none built):

- **R9 withdrawn.** The band stays.
- **R10 narrowed.** The price pass-through follows the price index's 3-month change, not each
  month's, so a one-off price jump is not passed on in full. Unfillable vacancies stop raising
  the wage once the territory has no eligible unemployed. The unpaid-as-slack part is dropped,
  since it measured too small to matter.
- **R12 (new). Output follows sales.** A producer whose good sits at the floor with more than
  N days of its own sales in stock cuts throughput and releases workers, who return to the
  labour pool. It pays for the work done (R7). This replaces the 120-day stop.
- **R13 (new). Surplus finds the shortage.** Trade carries a good from a market at the floor to a
  connected market at the cap. This is the acceptance test of R4's merchants: no good stays at
  the floor in one market and at the cap in a market one route away for more than 30 days.
- **R11 kept, with exit.** Capacity enters where a good stays short and profitable, and leaves
  where it stays at the floor.
- **To measure next:** the steel collapse, the fall in food output, the peasants' income and
  the treasuries' drain.

**Q158. Quantity responses.**

- (a) **Recommended:** test R12 and R13 as instruments on the year run with R1 to R3. R13 is
  §40.20's `teleport` (trade without distance) with arrivals sent to the markets short of the
  good. Run each alone, then together (three runs of about 20 minutes). Trace the four unexplained
  items in the same runs. Then write a plan note, before any of R1 to R13 is built.
- (b) Build R1 to R3 now for the 90-day defects, and design self-correction (R4, R10 to R13) as a
  later sub-stage.
- (c) Something else.

### 40.24 Why wages follow prices (2026-11-26, no code committed)

Designer: "Shouldn't the wages fall? Why do they follow prices? If the economy sucks, wages should
stay low, am I right?"

**Why they follow prices.** The P7 wage rule (P7 plan Q6 (a), approved 2026-11-08;
`labourMarket.ts`, constants in `economy/constants.ts`) runs monthly for each customs territory
and profession:

    Δln W = 0.10·max(0, v − u) − 0.04·max(0, u − v) + 0.5·Δln P

- v is the vacancy rate and u the unemployment rate.
- P is the territory's consumer price index.
- π = 0.5 (`WAGE_PRICE_PASS_THROUGH`, provisional, no source given) passes half of each month's
  price change into the wage, whether or not the employer can pay. It was the P7 plan's reading
  of the GDD's "inflation/price conditions" (archived GDD §7.7).

**What the runs show.** From `out/year-*.json`:

- consumer prices are households' funded value at the day's prices ÷ at day-0 prices, with rents
  excluded;
- wages owed are wages paid ÷ (1 − the unpaid share);
- the reference wage is the population-weighted laborer wage of §40.22.

| Run | Day | Consumer prices | Wages owed | Wages paid | Real pay received | Reference wage |
|---|---:|---:|---:|---:|---:|---:|
| D2 | 179 | ×1.26 | ×0.97 | ×0.94 | ×0.75 | ×1.17 |
| D2 | 359 | ×1.10 | ×1.07 | ×0.97 | ×0.88 | ×1.32 |
| R9 | 179 | ×1.72 | ×1.14 | ×1.01 | ×0.59 | ×1.70 |
| R9 | 359 | ×1.30 | ×1.26 | ×1.00 | ×0.77 | ×1.80 |

- Pay received does not follow prices. With R1 to R3, workers' real pay falls by an eighth in the
  year and by a quarter at the worst (day 179). It falls further once rents are counted, since
  they rose to the cap in the USA, Germany and France (§40.23).
- What follows prices is the wage on paper: the reference wage and what employers owe. The gap is
  unpaid wages.
- So the world gets the worst of both. Employers' costs rise on paper while workers get poorer,
  and neither adjusts.

**Why wages do not fall.** The falling term acts only where unemployment exceeds vacancies, and
neither rate sees the trouble.

- Workers are not released.
  - A building that cannot pay keeps its workers (§40.22, rule 2).
  - The one rule that lowers a building's staffing (`STAFFING_CEILING_RATE`, 0.5 a month per
    unit of R − 1) judges value added per unit of output at smoothed prices against the wage
    bill. It does not ask whether the output sold or the wages were paid.
  - Wage employment falls only 2 % in the year, so unemployment does not rise.
- Vacancies count jobs nobody can pay for.
  - The opening's unfilled jobs (staffing 0.904 on day 0, §40.16) are vacancies, including
    those at employers that cannot pay.
  - The rule therefore reads a tight labour market and adds about 0.85 % a month.

**The designer is right, with one qualification.**

- **The price term does not belong in this model.**
  - Automatic cost-of-living indexation was rare before the First World War.
  - The price index here has no monetary inflation to follow: prices are in RUSD, a fixed unit,
    and inflation is deferred (GDD, "Monetary depth beyond v1").
  - A rise of the index is therefore scarcity. Indexing wages to scarcity raises employers' costs
    when they can least pay.
- **The qualification: wages should not fall everywhere.**
  - Wages are most of households' income, so a general fall would cut demand and deepen the glut.
  - They should fall where the employer's goods do not sell (fibres, gold) and rise where goods
    are short and the employer is profitable (textiles in Australia), so that workers move.
  - Historical precedent: the sliding scales of British coal and iron in the late nineteenth
    century tied wages to the selling price of coal and iron. Wages followed what the worker
    made, not what the worker bought.

**R10 revised (R10′, for approval, none built).**

1. **No cost-of-living term** (π = 0).
2. **Only vacancies someone can pay for count.** An unfilled job counts in v only at an employer
   that paid its wages in full the previous month.
3. **Unpaid work ends.** An employer that cannot pay cuts hours first (R7), then releases workers.
   A worker unpaid for a month leaves and counts as unemployed until hired elsewhere. Unemployment
   then shows the slack, and the falling term acts.
4. **Later, as a larger change:** pay set by the employer, a sliding scale on its selling price,
   with workers moving toward the better-paid jobs.

**Q158 (a), amended.** Test R10′ (points 1 to 3), R12 and R13 as instruments on the year run with
R1 to R3. Run each alone, then all three together (four runs of about 20 minutes), and trace the
four unexplained items of §40.23 in the same runs. Then write a plan note, before any of R1 to R13
is built. Options (b) and (c) are unchanged.

### 40.25 Q158 (a) amended: R10′, R12 and R13 as instruments, and the four traces (2026-11-26, no code committed)

**Method.** The scratch worktree as in §40.22, seed 20261023, 365 days in full detail, alone, one
run at a time. R1 to R3 are on in every run (`nofloor`, `marginslast`, `minor`).
`packages/bench/scratch/year2.mjs` (git-ignored) is `year.mjs` with the instruments below and
monthly traces of the four items. Five runs:

- **D4:** R1 to R3 alone. It reproduces D2's figures to every digit reported, so the new hooks
  change nothing when off.
- **R10′:** points 1 to 3 of §40.24, with R7 (wages owed follow the work done), since point 3
  cuts hours first:
  - no cost-of-living term (`nopass`);
  - vacancies count only at employers with no unpaid wages in the last 30 days (`payvac`);
  - each month a building's staffing ceiling falls by its 30-day unpaid share (`release`).
- **R12:** with R7. An output at the floor with more than 30 days of its market's sales in stock
  adds nothing to the building's utilisation, and the month's ceiling falls to the month's mean
  executed ÷ capacity (`follow`).
- **R13:** §40.20's `teleport`. Each night every producer's stock of a movable good is shared
  among all markets in proportion to the day's funded demand, with no distance or cost, and the
  owners keep it.
- **All:** R10′, R12 and R13 together.

Three probes, also alone (git-ignored scripts):

- **probe_tr** (150 days of D): the treasuries' monthly accounts by revenue and expense, and
  steel and grain capacity split into level, condition, technique and the rest;
- **probe_glut** (35 days of R12): which buildings R12 binds and what happens to their ceilings;
- **probe_steel and probe_grain** (150 days of D each): capacity by country, with staffing and
  the strike factor, and each building's scarcest profession.

Outputs: `out/year-D4.txt`, `year-R10p.txt`, `year-R12.txt`, `year-R13.txt`,
`year-R10pR12R13.txt` (each with `.json`), and `probe_tr-D.txt`, `probe_glut-R12.txt`,
`probe_steel-D.txt` and `probe_grain-D.txt`.

**Results.** On day 359, except where noted:

- Wages paid and real pay are relative to D4's first month.
- Real pay is wages paid ÷ the consumer price index of §40.24.
- Treasuries are on day 364.

| Run | Purchases | Unpaid (the month) | Food | Death rate | Laborer wage | Wages paid a day | Real pay received | Wage employment (lowest) | Treasuries |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D4 | 85.8 % | 9.20 % | 0.864 | 41.2 | ×1.322 | 504 M (×0.97) | ×0.88 | ×0.980 (0.975) | ×0.372 |
| R10′ | 83.8 % | 0.78 % | 0.773 | 46.8 | ×1.049 | 389 M (×0.75) | ×0.68 | ×0.977 (0.975) | ×0.356 |
| R12 | 86.4 % | 2.47 % | 0.854 | 41.9 | ×1.297 | 438 M (×0.84) | ×0.77 | ×0.980 (0.974) | ×0.359 |
| R13 | 93.6 % | 5.04 % | 0.906 | 38.6 | ×1.335 | 524 M (×1.01) | ×0.79 | ×0.969 (0.963) | ×0.380 |
| All | 91.6 % | 0.42 % | 0.767 | 47.4 | ×1.044 | 395 M (×0.76) | ×0.63 | ×0.970 (0.949) | ×0.356 |

No run shows mass unemployment or a failed day. The lowest wage employment is ×0.949, in the
combined run on day 239.

**No instrument makes the market correct itself.** In every run:

- output at day-0 prices falls during the year (D4 from 1,303 to 1,203 M RUSD a day; the others
  end between 1,215 and 1,288 M);
- households' funding at day-0 prices falls 14 to 21 %;
- tier-1 funded ÷ desired falls from 0.996 to between 0.72 and 0.80.

**R13 is the only instrument that helps, and it does not stop the drift.**

- In the first month output is 1,450 M a day against 1,303, and purchases reach 86 % against 76 %.
- On day 359 food is 0.906 against 0.864, and deaths are 38.6 a thousand against 41.2.
- Food still falls all year, as in D4.

**R10′ and R12 cut unpaid wages but deepen hunger, because they cut incomes and nothing
re-employs the workers.**

- **R7 alone takes a sixth of the wage bill.**
  - In the first month wages paid are 432 and 425 M a day under R10′ and R12, against 519 M in D4,
    whose unpaid share that month is 0.07 %.
  - So in D, about a sixth of wages pays for capacity standing idle (inputs short, or the supply
    rule holding output down). That pay is a large part of households' income, and income tax
    falls with it (27.3 against 32.3 M a day).
- **Without the price term the wage stays at ×1.05** while consumer prices are ×1.11, so real pay
  received falls to ×0.68 (D4 ×0.88).
- **Releasing workers at employers that cannot pay strips the family farms.**
  - Under R10′ grain makers' capacity falls to ×0.756 (D4 ×0.816).
  - The food households keep from their own farms falls from 653 to 530 kcal a person a day, and
    peasants' food from 0.926 to 0.747.
  - In the combined run they are 436 kcal and 0.638.
- **Payable vacancies hardly change the wage rule.** The vacancy term is 0.67 to 1.04 % a month
  under R10′, against 0.83 to 1.04 % in D4, so most of the unfilled jobs are at employers that
  pay.
- **R12's release did not act, owing to a defect in the instrument.**
  - The output half acted. In January 1,263 buildings were bound at a mean month utilisation of
    0.03 to 0.95: residential builders (504, at 0.18), plantations, fibre farms, oil refineries,
    ranches, silk farms and others. Their workers are mostly hired laborers (24 M).
  - No ceiling was cut in any month, even at bound buildings that have a ceiling. I have not found
    why. R12 therefore measured output stopping with pay for work done, not the release.
  - Released workers with no other job would earn nothing, so I do not expect the release to raise
    incomes. That is an expectation, not a measurement.

**The four traces.**

1. **The treasuries' drain is the opening budget** (probe_tr):
   - Treasury cash is 8,704 M on day 0.
   - The only revenue is income tax. Every country has the same rate (7.8 %), no business-profit
     tax and no customs revenue.
   - In the first month income tax is 32.3 M a day against 41.6 M of spending (administration
     28.9, education 11.9, training 0.8). The treasuries lose 9.3 M a day from day 0.
   - From the second month administration is 39 to 41 M a day, and welfare rises from 0 to 6.6 by the end of the year (D4).
     The loss is 16 to 23 M a day to day 149, and the treasuries end the year at ×0.372 of day 0.
   - Administration rises 43 % in the second month, and 31 % in R10′, so the wage rule's price
     term is not the main cause. What raises it is not established.
   - No debt is issued.
2. **Steel collapses because the American and German mills stop, not because of strikes or
   wear** (probe_steel):
   - Condition stays 1.000 and technique is fixed.
   - The United States has 39 % of steel capacity and Germany 25 %. The USA's capacity ÷
     reference falls from 1.00 on day 29 to 0.95, 0.66, 0.35 and 0.07 by day 149; Germany's to
     0.48; Austria's to 0.74. The United Kingdom stays at 0.98 to 0.99.
   - The mills first stop working: the USA's executed ÷ capacity is 0.01 in the window to day 89
     and 0.00 in the window to day 119. Their staff then go, the staffing ceiling cutting the
     clerks and engineers each month (the scarcest professions, at 0.59 and 0.66 of the jobs by day
     149).
   - No steel-making country is in a strike stage. Strikes reach China, Siam, Ethiopia, Haiti and
     others from about day 120.
   - Why the American mills stop is not established. The world's steel makers are funded for all
     their inputs and get 79 to 86 % of them, and the supply rule does not hold them back (rule u
     1.000).
   - From day 239 capacity recovers to ×0.80 to 0.85 of day 0 (D4), while unpaid wages at the mills
     are 34 to 58 % a month from day 269.
3. **Food output falls mostly because China's farms strike** (probe_grain):
   - Grain makers run at full capacity all year (executed ÷ capacity 1.000), so the fall is in
     capacity. Condition and technique do not change.
   - China has 20 % of grain makers' reference capacity. It enters unrest around day 45 and a
     strike stage around day 105. By the window to day 149 its whole grain capacity carries the
     strike factor 0.50 (`STRIKE_OUTPUT_FACTOR`, at unrest ≥ 0.6), and its capacity ÷ reference
     falls from 1.20 to 0.64.
   - Among the six largest grain countries (72 % of the reference), that accounts for about four
     fifths of the fall to day 149.
   - The rest is hired hands leaving the farms. Laborers are the scarcest profession on 1,236 of
     the grain makers. Their staffing ceiling falls to 0.87 by day 149, and staffing falls from
     0.97 to 0.88 in France and from 0.98 to 0.85 in the USA.
   - Hunger and the strike may feed each other: China's unpaid wages are the world's largest from
     day 239 (715 to 907 M a month). What raises China's unrest was not traced.
4. **The peasants' income:**
   - Peasants draw no wages. As far as I can see, their only cash income is their farms' monthly
     profit payout, and grain is at the floor.
   - Most of their food is kept from their own farms, which is why it stays at 0.93 in D4.
   - What they buy (45 to 127 M a day) comes from savings, which run out in every run. Their cash
     falls to:
     - ×0.136 of day 0 in D4;
     - ×0.082 in R10′;
     - ×0.096 in R12;
     - ×0.037 in R13;
     - ×0.033 in the combined run.
   - This is the collapse of their tier-1 funding in §40.23 (0.345 on day 179).
   - Why their cash runs out fastest under R13 is not established.

**What this says.**

- Each quantity response tried acts where goods do not sell: output stops, hours are cut, workers
  are released. Each cuts incomes there.
- Nothing creates jobs or output where goods are short. Capacity comes only from the yearly
  expansion decision: no project is authorised during the year, and 2,108 to 2,424 are authorised
  on day 364.
- R13 helps because it moves goods without cutting anyone's income.
- So the missing response is the one that moves labour and capital toward the shortages (R11,
  capacity entering where a good stays short and profitable), not more ways to stop production.
- R7, R10′ point 3 and R12 should not be built until something re-employs the people they
  release.
- Three defects are independent of all this:
  - the opening budget (one income-tax rate and nothing else against the full spending);
  - the American and German steel stop;
  - China's strike.

**Q159. What next.**

- (a) **Recommended:** run two years of D4 and of R13, one at a time (about 40 minutes each), to
  see whether the day-364 expansions correct the shortages in the second year. They are the
  model's only existing response that moves capital to the goods in short supply. The run also
  traces:
  - which goods the expansions make, and whether those are the short ones;
  - the jobs they create;
  - why the American steel mills stop (input by input, in the US market);
  - what raises China's unrest.

  Then a plan note on R11 (its cadence and its exit), before anything is built.
- (b) Build R13 (merchants carrying surplus to shortage, the acceptance test of R4) now, as the
  first self-correcting piece, and design R11 after it.
- (c) Something else.

### 40.26 Q159 (a): two years, and why the peasants run out of savings (2026-11-26, no code committed)

**Designer, with the approval of Q159 (a):** "see why it is that peasants run out of savings
completely. They should be fed by what they produce and the excess should be sold, making them a
profit. Also, no all people waste the same money. The upper classes spend a lot, while as people
get poorer they should spend less and less until they only spend on what is essential."

Later, on own consumption: "that should apply to anyone that produces what they own", then
refined: "it doesn't seem right that a capitalist wouldn't buy stuff, even if they own factories
that produce it. Also, I bet a rich farmer (even a rich peasant) would want some variety in their
food and would buy fish, meat, wine, etc." The design is for later ("we'll take a proper look at
that later").

**Method.** The scratch worktree, seed 20261023, R1 to R3 in every run, one run at a time.

- `packages/bench/scratch/year3.mjs` (git-ignored) is `year2.mjs` with the traces of
  `q159trace.mjs`, reported every 30 days:
  - households by stratum and by profession: cash income (the change in cash plus purchases, so
    the monthly profit payout lands in it), wages, food kept from their own farms at the day's
    prices, and purchases by tier and by category;
  - peasant-owned buildings' sales, inputs, hired wages, upkeep and profit;
  - expansions by main output good, with that good's short share;
  - the American steel makers' inputs one by one, their cash and their unpaid wages;
  - the terms of China's unrest target.
- Two runs of 730 days: **D** (R1 to R3 alone) and **R13** (with `teleport`). Year one of each
  reproduces D4 and R13 of §40.25 to every digit reported.
- `probe_peas` (git-ignored), 90 days of D: peasants by country.

Outputs: `out/year2y-D.txt`, `year2y-R13.txt` (each with `.json`) and `probe_peas-D.txt`.

**Results.**

| Run, day | Purchases | Unpaid (the month) | Food | Death rate | Laborer wage | Wage employment | Treasuries |
|---|---:|---:|---:|---:|---:|---:|---:|
| D, 359 | 85.8 % | 9.20 % | 0.864 | 41.2 | ×1.322 | ×0.980 | ×0.378 |
| D, 479 | 85.6 % | 6.12 % | 0.925 | 35.1 | ×1.320 | ×0.993 | ×0.279 |
| D, 729 | 85.2 % | 6.67 % | 0.864 | 39.9 | ×1.415 | ×0.948 | ×0.507 |
| R13, 359 | 93.6 % | 5.04 % | 0.906 | 38.6 | ×1.335 | ×0.969 | ×0.385 |
| R13, 729 | 93.3 % | 8.20 % | 0.885 | 39.4 | ×1.331 | ×0.995 | ×0.482 |

No run shows mass unemployment or a failed day. The lowest wage employment is ×0.948, in D on
day 719.

**The second year does not correct the first.**

- Food recovers to 0.925 by day 479 in D, then falls back to 0.86. The countries in a strike stage
  or worse fall from 34 to 22, then rise to 42 of 67 by day 729. Why the early recovery happens
  was not traced; the year's new harvest weather is one candidate.
- The treasuries rise at the close of the second year, from ×0.29 to ×0.51. That was not traced.

**The year-end expansions come too late, and many go to goods that are not short.**

- 2,108 expansions are authorised on day 364 in D (2,186 in R13), and 39 to 153 more each 30 days
  of year two (44 to 218 in R13).
- None completes before day 719. 213 have completed by day 729 in D, and 300 in R13.
- The largest by cost in D on day 719, each with that good's short share that month:
  - short: dwellings 321 (100 %), construction materials 199 (83 %), machinery 109 (88 %);
  - not short: transport services 460 (27 %), finance services 160 (17 %), commerce 139 (14 %),
    personal services 219 (0 %), communication 120 (0 %).
- So capacity follows the year's profits, not the shortages, and it arrives a year after the
  decision. R11's case is confirmed: a monthly response to sustained shortages, with an exit.

**The American steel mills stop for want of cash.**

- In D the mills' mean operating cash is 131 M in the window to day 29, 48 M to day 59, and 0
  to day 89 and to day 119.
- Over the same windows unpaid wages are 0, 12, 97 and 95 %, and executed ÷ capacity 0.91, 0.85,
  0.007 and 0.000.
- They are funded and supplied for what they plan (reserved ÷ desired 0.99 or more in the window
  to day 89), while coal (50 M) and iron ore (4 M) lie in the US market. So once their cash is
  gone they plan almost no output.
- What ties the plan to cash was not traced, nor what drains the cash. In the second window
  construction materials are at the cap (4 × base) and the laborer wage has risen 19 %.
- They stop again from day 240 and work at 0 to 17 % of capacity until day 389.
- So a firm with inputs at hand and buyers for its steel can stop for a lack of day-to-day cash
  alone. That is a working-credit question, recorded for R4/R11.

**China's unrest starts with "unmet subsistence" from the first month.**

- China's population-weighted unrest target terms are:
  - militancy (0.5 ×), from 0.10 in the first window to 0.44 by day 149, 0.74 by day 359 and 0.90
    by day 729;
  - unmet subsistence (0.3 ×), the share of people in blocks with 7 or more days of subsistence
    not fully met: 0.72 in the first window, 1.00 in the second, and 0.85 to 1.00 after;
  - unemployment (0.15 ×), 0.43 to 0.50, which counts eligible workers without an assignment;
  - overload (0.3 ×), 0.42 to 0.99;
  - institutions (−0.2 ×), 0.24 to 0.62.
- Unrest is 0.36, 0.64 by day 59, 0.95 by day 359 and 0.99 by day 729.
- "Fully met" requires every row of the subsistence tier to be filled in full (`day.ts`,
  `updateNeedsCounters` and the tier loop before it). The rows are each food good and its retail
  commerce and transport.
  - One short good, or one short retail service, counts as unmet, whatever the calories eaten.
  - Unmet subsistence adds militancy, militancy adds unrest, and at 0.6 a strike halves the
    province's output (§40.25).
- Countries in a strike stage or worse (window means): none to day 89, 2 in the window to day
  119, 34 by day 359 and 42 of 67 by day 729.

**Why the peasants run out of savings** (probe_peas, a person a day):

1. **Every peasant keeps 1,720 to 1,791 kcal, whatever the farm makes.**
   - Their farms make 3,850 kcal a person in China, 7,300 in the UK and 18,200 in Germany.
   - The amount kept is capped by the older needs table (`populationDefinitions.needs`): grain
     0.527 a person (1,792 kcal) plus small amounts of meat, fish and processed food.
   - What they must buy comes from the demand system's committed basket: grain 0.709 per adult
     equivalent plus meat, fish and processed food, about 2,650 kcal per adult equivalent.
   - The kept grain offsets the grain line only. So every peasant buys the rest of the grain line,
     plus meat, fish and processed food that a grain farm does not make.
   - Food is 42 to 74 % of their purchases, and clothing 21 to 55 %.
2. **The surplus is sold, but the farms' costs take it.**
   - Sales are 0.18 to 0.21. Hired hands take 0.054 to 0.072 (30 to 36 % of sales).
   - Upkeep rises from 0.021 to 0.048 to 0.116 (×5.5), because the maintenance goods trade at
     shortage prices. China's inputs rise from 0.012 to 0.12.
   - Profit falls from 0.096 in the first window to 0.052 and then −0.037.
   - Half of a positive month's profit is paid out (`DEFAULT_PRIVATE_PAYOUT_RATE`). A loss is
     carried forward.
3. **The food they keep counts as spendable income.**
   - Measured income includes the kept food at the day's prices (`demandDay.ts`). The demand system
     then spends μ (0.94 for the lower stratum) of the income above the committed cost.
   - In D's first year, since day 0, peasants' cash income is 0.074, kept food 0.138 and purchases
     0.131. 42 % of the purchases (0.055) are tier-6 "comfort" rows, which include extra food.
4. **Below the basket, the whole basket is bought from savings until they are gone.** Peasants'
   cash a person falls:
   - for all peasants, from 20.5 on day 29 to 11.9 on day 89, when 73 % have under 30 days of their
     purchases in cash;
   - in China from 9.45 to 0.15 (100 % under 30 days);
   - in Russia 96 % under 30 days, the Netherlands 98 % and the UK 68 %.
   - In D peasants' cash is ×0.157 of day 0 by day 359 and ×0.143 by day 729.

So the designer's reading is right on each point:

- they are not fed by what they produce;
- the surplus is sold but its profit goes to hired hands and upkeep;
- and they spend as if the food they eat were cash.

**Spending by class** (D, since day 0, RUSD a person a day):

| Class | Cash income | Spent | Of which tier-6 comfort | Food share of purchases (window to day 359) | Cash, day 359 (day 729) |
|---|---:|---:|---:|---:|---:|
| Capitalists | 46.8 | 41.8 | 14.1 | 4 % | ×1.77 (×2.92) |
| Upper stratum | 32.9 | 29.6 | 10.1 | 4 % | ×1.71 (×2.83) |
| Middle stratum | 1.00 | 1.29 | 0.81 | 27 % | ×0.50 (×0.57) |
| Farmers | 0.71 | 1.06 | 0.79 | 41 % | ×0.36 (×0.34) |
| Lower stratum | 0.38 | 0.43 | 0.22 | 35 % | ×0.71 (×0.60) |
| Laborers | 0.68 | 0.71 | 0.40 | 34 % | ×0.87 (×0.72) |
| Peasants | 0.074 | 0.131 | 0.055 | 47 % | ×0.157 (×0.143) |

- Spending rises steeply with class, and the food share falls with it (Engel's law holds). Most of
  the upper stratum's spending is dwellings: 35 of 52 a day in the window to day 359.
- But every class below the upper spends more than its cash income, and the poorer the class, the
  larger the overspend: peasants spend 1.8 times their cash income.
- The upper stratum saves, and its cash nearly triples in two years. Money moves up, through the
  profit payouts.
- The rule does not make the poor spend less as they get poorer:
  - Above the committed cost they spend μ (0.94) of their income, kept food included.
  - Below it they buy the whole committed basket (food, clothing, fuel) from cash until it is gone,
    and then nothing.
  - Spending does not shrink toward essentials. It holds at the basket and then stops at a cliff.

**Proposals** (for approval, none built; R14 is the designer's to shape later):

- **R14. Own produce covers the essentials** (the designer's rule).
  - A household that works its own farm or holding covers its committed basket from its own
    output first, food by calories, from the same basket the demand system uses. It sells the
    rest.
  - Kept goods count toward needs, not toward spendable income.
  - Variety beyond the essentials is still bought, and more of it as the household gets richer.
  - Owners of factories buy at market like anyone else.
- **R15. Spending follows means.**
  - A household's cash spending is bounded by its cash income and a slow drawdown of savings, not
    by a basket valued at its in-kind income.
  - As means fall it cuts comfort first, then basics, and keeps food (by calories) last, so
    spending shrinks toward essentials instead of holding at the basket until the cash is gone.
- **R16. Subsistence judged by calories.**
  - A household's subsistence is met when its food reaches the requirement in calories (1,950 kcal
    a person), not when every row of the tier is filled.
  - Retail services do not count toward it.
  - This keeps the unrest rule's "unmet subsistence" for real hunger.
- **R11 confirmed.** Capacity answers sustained shortages within months, with an exit. The year-end
  expansions measured here are too slow and partly misdirected.
- **Recorded, not proposed yet:**
  - working credit for firms with inputs and buyers but no cash (the American steel stop);
  - the opening budget (§40.25);
  - the treasuries' rise at the close of year two.

**Q160. What next.**

- (a) **Recommended:** test R15 and R16 as instruments on the year run with R1 to R3, each alone
  and then together (three runs of about 20 minutes, one at a time). Trace the peasants' cash, food
  and deaths, spending by class, China's unrest and the spread of strikes. Then write a plan note,
  before anything is built. R14 waits for the designer's later look, as asked.
- (b) Build an R11 instrument first (monthly capacity where a good stays short and profitable) and
  test it on the year run.
- (c) Something else.

### 40.27 Q160 (a): R15 and R16 as instruments (2026-11-26, no code committed)

**Method.** The scratch worktree (v19 with items 2, 7 and the spending spread, as in §40.18
onward), `year3.mjs` with the traces of §40.26, plus each block's food sufficiency by class and
the world's share of people with 7 or more days of subsistence unmet. Seed 20261023, 365 days in
full detail, R1 to R3 in every run, one run at a time. With both instruments off, the first month
reproduces D to every digit reported.

- **R15** (`means`):
  - a block's measured income leaves out the food it keeps (`demandDay.ts`);
  - its basic and comfort rows, their retail margins and its dwellings are funded only from what
    the demand system's income (smoothed income plus the drawdown above the reserve) leaves after
    the rows already funded that day (`householdDemand.ts`);
  - food is still funded from cash.
- **R16** (`kcal`): a block's subsistence is met when that day's calories from every tier,
  including kept food, reach 1,950 kcal a person (`day.ts`), instead of every row of the tier
  being filled in full.
  - A first version counted only the subsistence tier's calories. In the first month it raised
    the world's share of people with 7+ days unmet from 43 to 49 %, because the comfort tier also
    buys food.
  - The version run counts every tier: 43.8 %.
- **R15R16:** both together.

Outputs: `out/year-R15.txt`, `year-R16.txt` and `year-R15R16.txt` (each with `.json`), against D
of §40.26 (`year2y-D`).

| Run | Food, day 179 | Deaths, day 179 | Purchases | Unpaid (the month) | Food | Death rate | Laborer wage | Wages paid a day | Wage employment (lowest) | Household cash | China's unrest | Countries in strike or worse | People with 7+ days unmet |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D | 0.883 | 39.2 | 85.8 % | 9.20 % | 0.864 | 41.2 | ×1.322 | 504 M | ×0.975 | ×0.796 | 0.95 | 33.7 | not measured |
| R15 | 0.937 | 34.5 | 85.5 % | 11.34 % | 0.881 | 40.2 | ×1.194 | 413 M | ×0.929 | ×0.970 | 0.95 | 35.5 | 54 % |
| R16 | 0.947 | 35.0 | 77.5 % | 6.09 % | 0.881 | 38.7 | ×1.318 | 514 M | ×0.975 | ×0.809 | 0.66 | 30.6 | 72 % |
| R15R16 | 0.958 | 34.0 | 80.0 % | 13.35 % | 0.876 | 40.0 | ×1.202 | 417 M | ×0.958 | ×0.972 | 0.83 | 28.1 | 66 % |

Columns from "Purchases" onward are on day 359. Household cash is mid-month, before the payout.
The last column is by rows of the tier in R15 and by calories in R16 and R15R16.

No run shows mass unemployment or a failed day. R15's wage employment falls every month from
day 209 to ×0.929 on days 359 and 364, the lowest of any run in §40.25 to §40.27.

**R15 protects the poor's savings and the first half-year, and by the year's end it costs as much
as it saves.**

- Savings last. On day 359 (D in brackets), peasants' cash is ×0.524 (×0.157), the lower
  stratum's ×0.983 (×0.714) and the middle stratum's ×0.777 (×0.499).
- On day 179 food is 0.937 against 0.883, and deaths are 34.5 a thousand against 39.2.
- But it also bounds the rich, who spend out of wealth.
  - In D the upper stratum's purchases are 29.6 RUSD a person a day, most of them dwellings bought
    from savings above the reserve. Under R15 they are 7.6.
  - Profits fall with that spending: the upper stratum's cash income is 9.5 against 32.9.
  - Wages paid fall 18 % (413 against 504 M a day), wage employment falls to ×0.929, and unpaid
    wages rise to 11 to 14 %.
- By day 359 food is 0.881 against 0.864, and deaths are 40.2 against 41.2.
- So the principle holds for the poor: spend from income, protect food, cut the rest. Bounding the
  rich's spending out of wealth starves the economy of demand. The designer's own reading is that
  the upper classes spend a lot.
- Peasants still buy tier-6 rows (0.053 a person a day). These come from peasant blocks whose
  cash income is above their basket, such as Germany's (§40.26).

**R16 delays China's unrest. The hunger behind it is real, and it grows.**

- By calories, the share of the world's people with 7+ days below 1,950 kcal is 33 % in the
  window to day 89, 50 % to day 179 and 72 % to day 359.
- China's share unmet is 0.16 to day 89 (D 0.99), its unrest 0.40 and 0.44 on days 89 and 179
  (D 0.62 and 0.71). Countries in a strike stage or worse number 14.7 on day 179 (D 17.1) and 30.6
  on day 359 (D 33.7).
- From midyear China's people fall below 1,950 kcal too (0.90 unmet on day 359), and its unrest
  reaches 0.66 to 0.72.
- So the good-by-good rule overstated hunger at the start, as §40.26 said. But most of the unmet
  share by the end is a real shortfall of calories.
- Purchases ÷ funded fall to 77.5 % on day 359 and 73 % on day 364 (D 85.8 %). Why is not
  established.
- Peasants' cash falls faster than in D (×0.086 against ×0.157). That was not traced.

**R15R16** behaves as R15 in money and as R16 in unrest, and adds nothing beyond them:
- unpaid wages reach 17 % on day 364;
- output at day-0 prices falls to 1,065 M a day (D 1,203).

**What this says.**

- The two instruments act on how hunger is spent and how it is judged. Neither adds food where
  people are short of it.
- The shortfall is real and largely the peasants', who are 36 % of the world's people. Their farms
  make 2 to 10 times the food the family needs, but they keep 1,720 to 1,791 kcal (§40.26) and
  cannot afford the rest. R14 is the measure aimed at that.
- R15 needs a boundary. It should bound spending from savings for a household below its basket,
  and leave spending from wealth above the reserve (dwellings, the rich's comfort) as it is.
- R16 is the right test for "unmet subsistence" in the unrest rule. It is small, and it does not
  change food or money.

**Q161. What next.**

- (a) **Recommended:** test R14 as an instrument on the year run, with R16, and with R15 bounded
  to households below their basket.
  - R14 as tested: a family farm's household keeps food up to 1,950 kcal a person from its own
    output (in place of the old needs table's 1,792), set against its whole committed food basket
    by calories. Kept food is not spendable income.
  - Three runs, one at a time: R14 alone, R14 with R16, and all three.
  - Then a plan note before anything is built. The designer's later design of R14 (who keeps
    what, and variety bought beyond it) is not pre-empted. The instrument only measures how much
    of the hunger the peasants' own food would remove.
- (b) Build R16 now (subsistence by calories in the unrest rule), and test R14 after.
- (c) Something else.

### 40.28 Q161 (a): R14 as an instrument (2026-11-26, no code committed)

**Method.** As in §40.27: `year3.mjs`, seed 20261023, 365 days in full detail, R1 to R3 in every
run, one run at a time. With the instruments off, the first month reproduces D to every digit
reported.

- **R14** (`ownfood`):
  - **What a family keeps** (`agriculture.ts`). A family farm's household keeps the same share of
    every food good its farms make, enough for 1,950 kcal a person, or all of it if the farms make
    less. Before, it kept good by good up to the old needs table (grain 0.527 a person, 1,792 kcal).
  - **What it buys** (`householdDemand.ts`). Its committed food basket is scaled by
    1 − kept kcal ÷ committed food kcal. Food bought beyond the committed basket (variety) is
    still bought.
  - **Income** (`demandDay.ts`). Kept food is not spendable income.
- **R14R16:** R14 with R16 (subsistence met by calories, §40.27).
- **All:** R14, R16 and R15 bounded to households whose demand-system income is at or below their
  committed cost (`meanspoor`). Richer households spend from wealth as before.

Outputs: `out/year-R14.txt`, `year-R14R16.txt` and `year-R14R16R15p.txt` (each with `.json`),
against D (`year2y-D`) and R16 (§40.27).

| Run | Food, day 179 | Deaths, day 179 | Purchases | Unpaid (the month) | Food | Death rate | Laborer wage | Wage employment (lowest) | Output, day-0 prices | Countries in strike or worse | China's unrest |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D | 0.883 | 39.2 | 85.8 % | 9.20 % | 0.864 | 41.2 | ×1.322 | ×0.975 | 1,203 M | 33.7 | 0.95 |
| R16 | 0.947 | 35.0 | 77.5 % | 6.09 % | 0.881 | 38.7 | ×1.318 | ×0.975 | 1,157 M | 30.6 | 0.66 |
| R14 | 0.899 | 38.1 | 74.7 % | 12.53 % | 0.839 | 43.2 | ×1.479 | ×0.948 | 1,057 M | 52.0 | 0.84 |
| R14R16 | 0.951 | 34.8 | 71.5 % | 9.69 % | 0.923 | 37.4 | ×1.404 | ×0.951 | 1,120 M | 41.4 | 0.64 |
| All | 0.954 | 34.6 | 69.1 % | 15.74 % | 0.842 | 43.1 | ×1.419 | ×0.951 | 1,079 M | 42.0 | 0.82 |

Columns from "Purchases" onward are on day 359.

No run shows mass unemployment or a failed day.

**R14 feeds the peasants, and the people who buy their food go hungrier.**

- On day 359, food by class:

  | Run | Peasants | Laborers | Farmers | Lower stratum | Middle stratum | Upper stratum |
  |---|---:|---:|---:|---:|---:|---:|
  | R16 | 0.917 | 0.901 | 0.859 | 0.900 | 0.816 | 0.778 |
  | R14 | 0.981 | 0.817 | 0.717 | 0.876 | 0.707 | 0.708 |

- Peasants' cash is ×0.43 of day 0, against ×0.09 in R16. Their food purchases fall to nearly
  nothing (0.002 a person a day in the first month, against 0.036).
- The grain they now keep is grain the market used to get. Kept food is worth 4,539 M in the
  window to day 179, against 1,055 M in R16. Purchases ÷ funded fall to 69 to 77 % from the second
  month.
- Under the good-by-good test of subsistence, the buyers' hunger spreads unrest. 52 countries are
  in a strike stage or worse by day 359 (D 34), and output at day-0 prices falls to 1,057 M a day
  (D 1,203).

**R14 with R16 is the best year so far.**

- Food is 0.923 on day 359 and deaths 37.4 a thousand (D 0.864 and 41.2), and the population is
  the largest of any run (1,594.8 M).
- Food by class on day 359: peasants 0.983, laborers 0.942, lower stratum 0.948, farmers 0.856,
  middle stratum 0.834, upper stratum 0.810.
- Strikes stay at 2 countries to day 179 (D 17), then spread to 41 by day 359.
- It still fails:
  - purchases ÷ funded 71.5 %;
  - unpaid wages 9.7 %;
  - output at day-0 prices 1,120 M a day;
  - food falling every month (0.96 on day 119, 0.91 on day 364).

**R15, bounded to the poor, undoes it in the last quarter.**

- To day 269 "All" runs as R14R16 (food 0.94 to 0.97).
- Then food falls to 0.89, 0.85 and 0.84. Unpaid wages reach 15.7 % and deaths 43.1.
- Why it turns in the last quarter was not traced.

**What this says.**

- With the peasants fed from their own farms, there is not enough food left on the market for
  everyone else at the prices they can pay.
- §40.23 measured the world's food output falling from 2,656 to 2,192 kcal a person a day in six
  months. Producers use about half of the grain marketed, for food products and feed (94 of 183 M
  a day in the first month, probe180).
- The world's food balance (made, kept, used by producers, lost, sold, by market) has not been
  measured against need. Nor is it known whether the 1900 data or the rules leave the non-farm
  population short.
- R16 is worth having in any case. It keeps the unrest rule for real hunger and holds strikes off
  for half a year.
- R14 is right for the peasants, but alone it moves the hunger to the buyers.

**Q162. What next.**

- (a) **Recommended:** a food-balance audit, 180 days of R14R16 and of D, one run at a time (about
  15 minutes each). By market and month, in kcal a person a day, against the 1,950 requirement:
  - food made, kept, used by producers (by product), lost, stocked and sold to households;
  - households' calories by class;
  - what limits the farms (land, labour, strikes, weather).

  Then a plan note on where the calories go and whether the 1900 supply or the rules leave the
  buyers short, before anything is built.
- (b) Build R16 now, and run the audit after.
- (c) Something else.

### 40.29 Q162 (a): the food-balance audit (2026-11-26, no code committed)

**Method.** As in §40.28: the scratch worktree, seed 20261023, full detail, one run at a time.

- `packages/bench/scratch/year4.mjs` (git-ignored) is `year3.mjs` with `foodtrace.mjs`, which reports
  every 30 days for the world and each market.
  - Units: kcal a person a day, against the 1,950 requirement.
  - **The balance:**
    - food made (marketed and kept), and kept by owner households;
    - arrivals and dispatches between markets;
    - used by producers, by their main output;
    - losses (storage overflow, market and transit spoilage);
    - the change in stock, and sold to households.
  - **Households:** the calories they desire, fund and get from the market, by tier, plus what they
    keep. Then calories eaten by class.
  - **The farms** (land-using buildings that make food), weighted by potential calories:
    - potential, meaning full staffing, day-0 land and mean weather;
    - staffing^0.6, land ÷ day 0, weather, strike factor;
    - the rest (condition, productivity, qualification, hours);
    - executed ÷ capacity.
- Calories come from `foodEnergy`: grain 3,400, livestock 2,300, fish 1,000 and food products 2,500
  kcal a unit. Dairy and produce count none.
- The market identity closes to within 6 kcal a person a day (residual 0.0 to 5.6). Dispatches leave
  after the day's closing stock is recorded, and the trace corrects for that.
- Two runs of 180 days: **D** (R1 to R3) and **R14R16** (§40.28). Their monthly purchases, food and
  deaths match §40.26 and §40.28 to every digit compared.
- `probe_farm0.mjs` (git-ignored), day 0 only: farm staffing by profession, and dairy and produce
  made, by market.

Outputs: `out/food-D.txt`, `food-R14R16.txt` (each with `.json`).

**The world, kcal a person a day.** Each cell is D / R14R16.

| Window to day | 29 | 179 |
|---|---:|---:|
| Made | 3,323 / 3,321 | 2,848 / 3,082 |
| of which kept | 667 / 799 | 656 / 802 |
| Used by producers (food products 89 to 93 %, dairy the rest) | 853 / 851 | 736 / 699 |
| Lost (storage overflow) | 17 / 23 | 2 / 114 |
| Change in stock | +9 / +14 | −56 / +35 |
| Arrivals from other markets (dispatches equal) | 272 / 276 | 171 / 103 |
| Households' market calories: desired | 1,973 / 1,838 | 1,903 / 1,651 |
| funded | 1,970 / 1,835 | 1,743 / 1,577 |
| got | 1,776 / 1,632 | 1,504 / 1,429 |
| Eaten (got + kept) | 2,442 / 2,431 | 2,160 / 2,231 |
| People in markets whose mean eaten is under 1,950 | 40 % / 40 % | 41 % / 48 % |
| Farms: potential | 3,149 / 3,149 | 3,140 / 3,138 |
| staffing^0.6 | 0.937 / 0.937 | 0.893 / 0.884 |
| strike factor | 1.000 / 1.000 | 0.901 / 1.000 |

Weather is 0.996, land 1.000, the rest 0.998 to 1.000, and executed ÷ capacity 0.996 or more,
throughout both runs.

**1. The world makes enough food, but it does not reach everyone.**

- Mean eaten is 2,160 to 2,442 kcal in every window, above the 1,950 requirement.
- But 40 to 48 % of the world's people live in markets whose mean is under 1,950. Within a market,
  the classes differ further (5).

**2. The poor farming markets are short from the first month, in both runs, because of what they
make.**

- 39 % of the world's people live in markets whose farms, at full potential, make under 2,400 kcal a
  person a day.

  | Market | People | Farm potential | Eaten, month 1 |
  |---|---:|---:|---:|
  | China | 401 M | 2,192 | 1,917 |
  | Russia | 139 M | 2,304 | 1,929 |
  | Brazil | 18 M | 2,099 | 1,888 |
  | Korea | 17 M | 2,277 | 1,913 |
  | Ethiopia | 11 M | 2,238 | 1,891 |
  | Thailand | 7 M | 2,170 | 1,864 |
  | Nepal | 5 M | 2,186 | 1,922 |

- They make 1,930 to 2,060 in the first month, and their people eat under 1,950, before any
  failure of money or trade.
- **What cuts the margin on day 0:**
  - **Staffing.** A farm's staffing is the minimum over its professions. China's farms have all
    their peasants but 81 % of the hired laborers they need, so their staffing is 0.815
    (`probe_farm0`). The Ottoman market's is 0.788, Russia's 0.874 and Korea's 0.921.
  - **Trade.** Little food comes in from other markets. China's arrivals are 0 to 33 kcal a person
    a day in the first three windows. In D they rise to about 350 once the strike has halved its
    farms.
- Dairy and produce carry no calories, but in these markets they are small. China makes 0.003 units
  of dairy and 0.010 of produce a person a day, against 0.59 and 0.67 in the US.
- So even if every market worked, the 1900 supply would leave these markets at the requirement or
  a little above. Whether the data are right is a calibration question for the designer, not an
  economic failure: their farm output, the hired labor their farms need, and the 1,950
  requirement. Nothing was changed.

**3. China: in D the hunger comes from the strike; in R14R16, from money.**

- **D.**
  - The strike factor on China's farms is 0.78 in the window to day 119 and 0.50 after.
  - Food made falls from 1,984 to 1,019, and eaten from 1,872 to 1,366.
- **R14R16.**
  - No strike. Staffing rises to 1.00 by day 149, and food made to 2,278.
  - But eaten stays at 1,877. Households keep 1,024 and desire 949 from the market, 1,973 in all,
    just above the requirement. They fund 898 and get 853.
  - Meanwhile the market's stock rises 146 a person a day.
- So food piles up in China while buyers can pay for only part of it.

**4. Elsewhere, four rules waste food or hold it back.** Day 179 unless stated, D / R14R16:

- **a. Farm labor leaves in western Europe**, in both runs, from about day 60.
  - Staffing^0.6 by day 179:
    - Italy 0.58 / 0.56;
    - Spain 0.53 / 0.49;
    - Sweden 0.71 / 0.47;
    - Austria 0.82 / 0.52.
  - Output nearly halves: Spain's from 3,878 to 2,225 / 1,932, and Spain eats 2,046 / 1,886.
  - Where the workers go was not traced.
- **b. Funded food is not delivered where food is plentiful.** Funded minus got, kcal a person a
  day:
  - United States 741 / 1,011 (1,150 / 1,167 on day 59), though it makes 7,100;
  - Canada 427 / 724 (1,253 in R14R16 on day 149);
  - Austria up to 735 / 823;
  - Germany 454 / 564 on day 149;
  - Japan 515 in D.

  Which goods were short was not traced. One candidate is processors stopping: the US makers' use
  of food falls from 4,460 to 3,285.
- **c. Grain overflows storage when processors stop.**
  - In R14R16, Japan's use of food by producers falls from 936 to 13 kcal a person a day. 1,081
    overflow by day 179. Peru loses 680, Mexico 514 and the United Kingdom 291.
  - In D Japan loses nothing, and its people eat 2,399 against 1,937 in R14R16.
  - Why R14 stops Japan's processors was not traced.
  - The US loses 530 to 731 in the windows to days 59 and 89, in both runs.
- **d. Little food moves between markets after the first month.** Arrivals fall from 272 / 276 to
  17 / 22 in the second window, and are 17 to 171 later.

**5. By class, the hungriest are shopkeepers and aristocrats, and the rich eat three to four times
the requirement.**

| Class, day 179 | Eaten, D / R14R16 | Food sufficiency, D / R14R16 | Eaten, month 1 |
|---|---:|---:|---:|
| Peasants | 1,911 / 2,000 | 0.938 / 0.996 | 2,058 / 2,081 |
| Laborers | 2,222 / 2,281 | 0.908 / 0.971 | 2,443 / 2,405 |
| Farmers | 2,860 / 2,813 | 0.862 / 0.922 | 3,251 / 3,226 |
| Shopkeepers | 1,588 / 1,735 | 0.687 / 0.756 | 2,575 / 2,549 |
| Aristocrats | 1,561 / 1,909 | 0.516 / 0.701 | 2,367 / 2,342 |
| Upper stratum | 6,359 / 6,346 | 0.809 / 0.895 | 6,181 / 6,323 |
| Capitalists | 8,411 / 8,249 | 0.934 / 0.978 | 7,851 / 8,067 |

- Shopkeepers lose a third of their calories in six months, and aristocrats a fifth (R14R16) to a
  third (D). Why was not traced.
- The rich buy food in the comfort tier as quantities. 6,000 to 8,400 kcal is counted as eaten.
  - The 17 M people of the upper stratum eat about 3 % of the world's calories, so the effect on the
    balance is small.
  - But it is not the variety the designer described (fish, meat, wine): quality bought at a higher
    price, not four times the food.
- A class's mean can be above 1,950 while its sufficiency is below 1, because the blocks inside it
  differ (sufficiency is capped at 1 a block).
- Under R14 the world's kept food rises from 667 to 799, and households' market desire falls by
  about 135. That is what R14 was meant to do.

**What this says.**

- **The 1900 supply.** In the poor farming markets, home to 39 % of the world's people, it leaves
  almost no margin even with perfect markets. That is a data question for the designer:
  - their farm output;
  - hired laborers as a binding minimum on family farms;
  - the 1,950 requirement;
  - calories for dairy and produce.
- **The rules.** Elsewhere, and later everywhere, food is lost or held back by:
  - farm labor leaving (western Europe);
  - funded food not delivered (US, Canada, Austria, Germany);
  - grain overflowing when processors stop (Japan, Peru, Mexico);
  - strikes (China, in D);
  - money (China, in R14R16);
  - little trade between markets.
- R14 and R16 address neither the margin nor these failures. Their gains in §40.28 come from feeding
  the peasants and keeping strikes off.

**Q163. What next.**

- (a) **Recommended:** trace the three largest rule failures, with short probes of R14R16, one at a
  time (90 to 180 days, about 10 to 15 minutes each):
  1. why farm workers leave in Italy, Spain, Sweden and Austria: which profession, where to, and at
     what wage;
  2. which food goods are funded but not delivered in the US, Canada, Austria and Germany, and why;
  3. why Japan's processors stop, and why its grain overflows.

  Then a plan note, before anything is built. The poor markets' data question stays recorded, for
  (b) after.
- (b) First check the poor farming markets' 1900 food data against sources, and propose corrections
  for approval:
  - farm output a person;
  - hired labor on family farms;
  - the 1,950 kcal requirement;
  - calories for dairy and produce.
- (c) Something else.

## 41. Setting the world straight: the circuits that do not close (2026-11-27)

Designer, after §40.29: "I trust your recommendations. Please, analize anything you need to finally
set the world straight. You have full permission to change the gdd, search new data or test
anything you need. We need the world to work, to be realistic enough, to grow in peace time, to fix
itself after a while when things go wrong. Really think this one through, maybe our previous
approaches have been wrong, do not fear changing the design."

### 41.1 Why the previous approach stalled

Since §10, S1 has treated each failure as a local defect and tested one lever at a time (F1 to F8,
R1 to R16). Each lever was right where it acted, and each moved the world by days or tenths of a
point. The reason is that the core rules were written stage by stage, each sound alone, and
several contradict one another. Tuning one side of a contradiction cannot fix it. The world is not
missing a mechanism here and there: some of its circuits do not close.

### 41.2 What the code says (new measurements)

Scratch probes in the scratch worktree (`packages/bench/scratch`, git-ignored), seed 20261023:
`probe_stock0`, `probe_px0`, `probe_build0`, `probe_cash0`, `probe_maint0`.

1. **The price rule reads the producers' target stock as a glut.**
   - The rule (`updateMarketPrices`, D-136) is imbalance = (D − S) ÷ max(D, S), with D the day's
     funded demand and S the opening stock plus the day's output less producers' inputs. It rests
     only when the stock beyond one day of input carry is zero.
   - The producers' rule (F2) aims at `stockCoverTargetDays`, 60 days of offtake for every storable
     good but fish, dairy and produce (3), and stops at twice that.
   - So any stock the producers are told to hold lowers its price 5 % a day until the floor. This is
     grain at its floor for 25 years (§38), and the fibres and gold of §40.23.
   - §40.3 named this fix as item 3 ("a stock up to the good's cover target is not the day's
     supply"). It was never tested as written: §40.21 tested a four-times faster price step under
     that name and withdrew it.
2. **Storage holds about 5 days** (`storage-headroom-days` 5, P2b sources) against the 60-day
   target, so goods are made to be destroyed (§40.21).
3. **The opening holds about one day of stock** of every storable good (`opening-stock-days` 1), and
   on day 0 output ÷ offtake is below 1 for most goods: grain 0.77, household goods 0.76, food
   products 0.88, pharmaceuticals 0.82, silk 0.77, rubber 0.76, jewellery 0.73.
4. **The price band is drawn around the world base price, but opening prices are national price
   levels.** Every good in a market opens at one ratio to base:
   - China, Russia, Brazil, Korea, Ethiopia, Siam and Nepal 0.25;
   - the British market 0.31, the Netherlands 0.32, Japan 0.36;
   - France 0.47, Germany 0.63, the United States 0.92.

   With the band at [0.25, 4] × base, 472 of 3,843 market-goods open at the floor: their prices can
   rise but never fall.
5. **Residential builders employ 37.2 M workers, 13.5 % of all assigned workers, with capacity for 26
   times the dwellings households buy** (384 against 14.7 M RUSD a day at base prices). In 1900 most
   construction was investment: factories, railways, ports, public works. Here nothing buys it.
   They are the largest source of unpaid wages in every run (§40.19).
6. **Construction pays the world base wage.**
   - `constructionDailyWage` falls back to the profession's 1900 reference wage, because the
     province wage table is empty under the labour market. For laborers that is 6,860 RUSD a year.
   - The median province's laborer wage is 0.053 of that (minimum 0.020, maximum 5.9).
   - A level's labour costs the same RUSD everywhere (the generator: one year of the United States
     wage bill a level). In a poor province, building costs about 19 times what its own labour
     would charge, so investment there cannot pay.
7. **Expansions need 12 profitable months, staffing 0.98, utilisation 0.95 and 365 build days**:
   capacity cannot answer a shortage within a year (§40.26).
8. **Money leaves circulation in two places and does not come back.**
   - On day 0: households 165.5 bn RUSD (lower stratum 68.1, middle 68.9, upper 28.5, which is 1,698
     a person), buildings 31.5 bn, treasuries 8.7 bn.
   - Buildings keep half of each positive month's profit. Payouts follow accounting profit, so a
     building covering past losses pays nothing while its cash grows.
   - The upper strata's cash grows about 25 bn a year (§40.26).
9. **Maintenance is one labour-based template for every building.**
   - The generator sets upkeep at 3 % a year of the labour cost at US 1900 wages, in construction
     materials, machinery and commerce, transport and finance services, whatever the building is
     made of. A subsistence farm, whose construction materials are 20 units of grain, owes 103 k
     RUSD a year a level in machinery and finance services.
   - On day 0 maintenance alone asks for 125 % of the world's machinery capacity, 94 % of its
     construction materials (recipe use adds 48 %), 246 % of its ships and 364 % of its electrical
     equipment. The largest maintainers are subsistence farms (30.5 M RUSD a day), residential
     builders (28.1) and logging camps (11.3).
   - So capital goods are short from day 0, investment waits for them, and the peasants' upkeep
     grows five-fold at shortage prices (§40.26).
10. **Households plan on a 365-day income average and never cut below their reserve.** The plan's
    income is the smoothed income plus λ/D·max(0, M − R). When a block's income falls it keeps
    spending for months, then reaches zero cash and the cliff: the whole committed basket from cash,
    then nothing. Four to six months of v19's savings is the hunger onset of every run.

### 41.3 The circuits

1. **The goods buffer** (findings 1 to 3): price, supply, storage and the opening disagree on how
   much stock a market holds.
2. **The price reference** (finding 4).
3. **Savings to investment** (findings 5 to 8): saved money and idle builders are the same missing
   flow, and the channel back is slow, owner-bound and priced at US wages.
4. **Capital goods** (finding 9): maintenance asks for more machinery than the world makes.
5. **Household budgets** (finding 10).
6. **Wages and the ability to pay** (§40.24): the cost-of-living term, and a rate rule with no level
   to rest at (§39).
7. **Food**: own produce (R14), subsistence by calories (R16), servants' pay (R6).

### 41.4 Instrument runs (scratch worktree, seed 20261023, R1 to R3 + R14 + R16 in all)

| Run, day 359 | Purchases | Unpaid | Food | Deaths | Population | Laborer wage | Wage employment |
|---|---:|---:|---:|---:|---:|---:|---:|
| R14R16 (§40.28) | 71.5 % | 9.69 % | 0.923 | 37.4 | 1,594.8 M | ×1.404 | ×0.951 |
| B: inventory rule, local band, no cost-of-living term, investment circuit | 88.6 % | 1.68 % | 0.940 | 36.5 | 1,595.4 M | ×1.052 | ×0.994 |
| C: B + payout of cash above working capital, buffer-stock spending, means for the poor, wage curve in levels, physical maintenance | 90.6 % | 1.69 % | 0.938 | 36.3 | 1,596.3 M | ×1.014 | ×0.988 |

- Run A (180 days: inventory rule, local band, no cost-of-living term) took purchases to 91 to 94 %
  and the glut share to 2 to 4 %, and stopped the wage spiral.
- C leaves the world fed on average (2,508 kcal a person a day eaten by day 179, food cheap at
  ×0.28 of base), so the remaining hunger is income: 165 M people below 0.9 on day 364, mostly
  attendants (80 M, domestic servants on 0.068 RUSD a person a day: their board, which
  `DOMESTIC_WAGE_RATIO` says comes in kind, was never paid), then laborers, shopkeepers and farmers.
- Outputs: `packages/bench/out/q163-A`, `q163-B`, `q163-C` (`.txt`, `.json`); scripts
  `packages/bench/scratch/year4.mjs`, `foodtrace.mjs`, `prodtrace.mjs`, `probe_*.mjs` (git-ignored).

### 41.5 The build in progress (working tree, NOT committed; 2026-11-27)

Built into the code and data (sim builds, typecheck passes):

- D1 inventory target in the price rule (`priceRuleReference`, `updateMarketPrices`); data v20:
  `opening-stock-days` 60, `storage-headroom-days` 180.
- D2 the band around each market's 1900 price (monetary metals keep the base).
- D3a payout of cash above WORKING_CAPITAL_DAYS of costs; D3b expansions after 2 profitable
  months, staffing 0.9, utilisation 0.8, 180 build days, none where the main output is held above
  its cover target; D3d construction at local wages (`constructionLabourCostRatio`).
- D4 the wage curve in levels with saved anchors, no cost-of-living term (schema 39).
- M1 physical maintenance in the generator (`CAPITAL_DEPRECIATION_PER_YEAR`; family farms and
  workshops self-maintained); data regenerated (P2b, P5b, P6, P7 current), version v20.
- H1 buffer-stock cut below the reserve; H2 spending within means for the poor; R1 (no F5 floor),
  R2 (margins after goods), R3 (supplies do not limit throughput), R6 (servants' board paid with
  the cash wage), R14 (own food by calories, not income), R16 (subsistence by calories), item 2
  (no tier gating); construction's idle-worker scan skips blocks without idle workers.

Not done: item 7 (mortality against the 1900 intake) and the spending spread (each needs a new
block field); D3c (builders sell spare capacity); the full test suite; the D-169 report test
(`labour-market.test.ts`) still finds no movers; no long run of the build yet. R2 may need to go
now that R3 removes the commerce shortage (it starves the shops). Next: fix the tests, run the full
suite, then 10 and 25 years of the build against the S1 acceptance.

### 41.6 The build measured, one year at a time (2026-11-27)

`packages/bench/scratch/year4.mjs` on the build itself (no instrument modes), seed 20261023, 365
days in full detail, one run at a time; each build adds to the one before. Outputs
`packages/bench/out/build<n>-year.txt` and `.json`.

| Day 359 | Build 1 | Build 3 | Build 4 | Build 5 | Build 6 |
|---|---:|---:|---:|---:|---:|
| Purchases ÷ funded | 85.8 % | 82.8 % | 85.5 % | 80.5 % | 79.8 % |
| Unpaid (the month) | 3.05 % | 2.93 % | 2.37 % | 4.28 % | 3.51 % |
| Food | 0.917 | 0.923 | 0.929 | 0.943 | 0.952 |
| Death rate (‰ a year) | 37.8 | 37.5 | 37.2 | 36.2 | 35.6 |
| Population | 1,595.3 M | 1,596.0 M | 1,596.1 M | 1,597.7 M | 1,598.2 M |
| Hungry (food < 0.9, day 364) | | 207 M | 191.4 M | 165.0 M | 101.1 M |

- **Build 1:** the build as §41.5 left it.
- **Build 2** (stopped at day 179, no better than build 1 there): R2 reverted (a tier's goods and
  margins funded at one ratio), income smoothing 90 days, trade ships only stock above the
  origin's cover target. China had been exporting 395 kcal a person a day, a fifth of its food,
  while its households funded 727 of the 937 they wanted. Kept in build 3.
- **Build 3:** item 7 (mortality and fertility against each block's 1900 intake, a new block field)
  and the spending spread without new state: a day's spending at most the smoothed income a day
  plus the cash ÷ the days left in the month.
- **Build 4:** strikes withdraw hired labour only (U1); subsistence met at 90 % of the calorie
  requirement for the needs counters (U2); route capacity 10 % of the smaller market's value added a
  day, was 5 % (data v20).
- **Build 5:**
  - H3, the owner's reserve: an expansion's payer pays its batch from its cash above its own reserve
    (`economy/ownerReserve.ts`), so building does not starve the owner's household. 96 % of hungry
    building capitalists and 90 % of hungry building shopkeepers had no cash in build 4.
  - P1, markets as price zones (D-119 amended): a dependency of at least 0.1 M people is its own
    market under its sovereign's customs administration, joined to the home territory's coast by an
    imperial sea line: 51 dependency markets, 114 in all (was 63). British India (294 M; a laborer
    on 177 RUSD a year against the UK's 5,194) had paid the British market's prices, and the UK sat
    at 0.31 × base. The mints keep a country's home market.
  - The opening price multiplier may lie in 0.1..4 (floor was 0.25). It had lifted 24 poor markets
    above their calibrated levels (Brazil +15 %, India +8 %, China +6 %); no market is clamped now.
  - Parked labels: ten provinces have map labels outside the province (Ceylon, West Africa, East
    Africa and New Zealand came out 500 km apart); P2 places them at their bounding-box centre.
  - New opening price levels: UK 0.917, India 0.25, Netherlands 0.739, Dutch East Indies 0.264,
    France 0.680, United States 1.0.
- **Build 6:** O1, the opening's jobless (§41.8).

What build 5 shows against build 4 (step 1 of the session's brief):

- **Food and hunger improve:** food 0.944 against 0.930 on day 364, deaths 36.3 against 37.2,
  population +1.6 M, the hungry 165.0 M against 191.4 M. The colonial hunger in the former British,
  French, Dutch, Belgian, American and Portuguese markets is mostly gone; what remains is China
  (37.6 M), Russia (31.1 M) and British India (26.0 M).
- **Unpaid wages rise** (4.28 % against 2.37 % on day 359) and purchases fall (80.5 against 85.5 %).
  The probe `scratch/unpaidprobe.mjs` (150 days, by market and definition) finds them:
  - in the United Kingdom, now its own price zone: coal mines 69 % of their wage bill unpaid by day
    149, trading houses 55 %, steel works 85 %, machine works 83 % by day 119. UK and India together
    went from about 1.5 M RUSD a day unpaid to 7.8 M;
  - in British India's logging camps (44 to 63 %) and Italy's residential builders (55 %);
  - and in the capital-goods chain everywhere, which build 4 had as well: US steel works execute
    nothing from day 45 to the year end (75 to 96 % unpaid), iron and copper mines about 100 %.
    Machinery falls to its floor in the first two months (0.25 × the US 1900 price by day 59): the
    chain is placed for the investment of 1900, which nothing buys until expansions start on day
    59. When machinery is short again (2.9 × its 1900 price by day 150) the steel works have no cash
    to buy inputs and cannot restart. **This is the next circuit to close (§41.10).**
- **The "at cap" share of the year report was a stale measure.** It counted prices at 4 × the world
  base, while the band (D2) is 4 × each market's own 1900 price. Measured against the local band
  the share is 55 to 62 % of funded value from day 119, and almost all of it is dwellings (their
  funded value is new homes bought from cash above the reserve; dwellings sit at their cap in every
  large market). Without dwellings it is a few per cent. `year4.mjs` now measures the local band
  and leaves dwellings out.

### 41.7 The opening's jobless, measured again (2026-11-27)

`scratch/farmvac.mjs` measures day 1 by territory: vacancies by profession on farms and elsewhere,
jobless eligible workers, servants. **The handoff's finding 3 did not count the households'
servants** (`world.labourMarket.householdEmployment`) or the institution posts, so it took the
servants for jobless:

| Day 1, M workers | China | Russia | India | USA | UK | Germany | France |
|---|---:|---:|---:|---:|---:|---:|---:|
| Jobless attendants | 1.45 | 0.16 | 0.00 | 0.08 | 0.32 | 0.02 | 0.07 |
| Jobless laborers | 0.01 | 0.12 | 0.00 | 0.85 | 1.50 | 0.11 | 0.25 |
| Servants | 4.73 | 1.36 | 1.23 | 1.19 | 1.08 | 0.62 | 0.49 |
| Vacant laborer jobs (farms + other) | 5.64 | 1.26 | 0.88 | 0 | 0 | 0 | 0.09 |

So China's attendants are mostly servants, not jobless, and China lacks laborers: 5.6 M laborer
jobs stand vacant beside 1.45 M jobless attendants and 35.5 M peasant work-sharers beyond every
farm job. The attendants' hunger is their pay (0.377 RUSD a day for 4.2 persons in China) against
the town price of food (§41.9), not unemployment.

### 41.8 O1: the opening's jobless (build 6, data v20 regenerated)

- **Generator** (`scripts/p7/labour-build.mjs` `matchOpeningLabour`, after R3's re-split, on its
  day-1 employment with servants; S16 of `docs/P7_OCCUPATIONS_1900.md` §10.3 extended). Inside each
  province, in the day-1 rule's worker equivalents:
  - (a) the vacant laborer and attendant jobs are filled by relabelling persons, first from the
    other profession's jobless beyond u* = 4 %, then from the peasants beyond every peasant job of
    the province (the work-sharers of full family farms, the farm's surplus labour);
  - (b) the attendants and laborers still jobless beyond u* join the province's peasant households
    where the family farms can feed them: room = family food ÷ 1,950 kcal − peasants, the family
    food being the peasant-owned food buildings' kcal a day at capacity × the family's share of
    their jobs.
  - Persons are conserved and province totals kept; profession totals change. Trace:
    `calibration_1900.json` `p7.placementSteps.openingLabour`; source `s1-opening-labour`.
- **Moves (persons):** peasants → laborers 60.9 M (China 25.1 M, India 8.2 M, Russia 3.8 M, Dutch
  East Indies 2.7 M, Austria-Hungary 2.4 M), attendants → laborers 7.4 M (China 4.4 M), laborers →
  peasants 4.0 M and attendants → peasants 2.1 M (the United Kingdom 3.7 M of them: English
  provinces now have 8 to 15 % family-farm households, East Anglia 14 %).
- **Day 1 after O1:** laborer vacancies China 5.64 → 0 M, Russia 1.26 → 0.42 M, India 0.88 → 0 M;
  UK jobless laborers 1.50 → 0.67 M.
- **Simulation** (`economy/landIncome.ts` `measureFamilyFoodRoom`, `economy/mobility.ts`): the
  family farms take in whom their food can feed. A subsistence profession's room for arrivals is
  its vacancies plus max(0, family food ÷ 1,950 kcal − its persons) in worker equivalents, in place
  of the frictional pool, which counts work-sharers as employed and so admitted 4 % of the labour
  force a month whatever the farms could feed. Monthly, at the labour phase; worlds without food
  energy keep the old room. Tests: `economy/labour-flows.test.ts` "S1 §41 O1".
- Build 6's year run measured the simulation rule as first written (the food room added to the
  frictional pool); the replacement above came after, with its test, and is what the ten-year run
  measures.

What build 6 shows against build 5 (`out/build6-year.txt`):

- **The hungry fall by 64 M** to 101.1 M on day 364 (attendants 83.3 → 44.5 M, laborers 39.3 →
  26.9 M, shopkeepers 18.6 → 14.3 M). **China's hunger is gone** (37.6 → 1.4 M): its farms, staffed
  now, make 6 % more food (2,112 against 1,989 kcal a person a day on day 149). Russia (32.8 M) and
  British India (25.7 M) remain, and both are wages against prices, not unemployment (§41.7).
- Food 0.952 against 0.944, deaths 35.6 against 36.3, population 1,598.4 M against 1,597.8 M;
  unpaid 3.51 against 4.28 % on day 359; purchases 79.8 against 80.5 %.
- **Wage employment falls 9.5 % in the year** (×0.905 against ×0.977), from month 6. China's food
  prices fall from 0.19 to 0.11 × base: output rose, the poor's cash did not, and farms' value
  added at the lower prices no longer pays their new hands, so the staffing ceilings shed them
  (China's unemployment term 0.40 → 0.51; unpaid wages appear in China, 93 M RUSD in the month to
  day 209). They go back to the family farms: peasants grow 10.4 M in the year against 5.0 M in
  build 5. Over the year O1 moves people both ways; whether unemployment settles inside the S1
  band is for the long run (§41.11).
- The food price cycle of the rich markets is unchanged (§41.12, O4).

### 41.9 Finding 5, the town price of food: decided

- **The cause.** A town household's retail price is the good's price plus its urban share × the
  margin's commerce and transport units at their market prices (`retailPrice`). The margin units are
  sourced, from US retail food prices of 1901 against base prices (grain 0.31 commerce + 0.207
  transport units a kg against 0.406 RUSD: 127 %). Every good of a market, services included, opens
  at one national price level, so the margin costs 127 % in Shanghai as in New York. The committed
  basket (0.709 kg of grain, 0.04 kg each of food products, fish and meat an adult equivalent) costs
  2.23 times as much in town as on the farm at any price level.
- **What the margin should cost.** Distribution is labour (porters, carters, shop hands) priced at
  local wages. In China a laborer earns 0.053 of the United States' wage while goods cost 0.25 of
  theirs, so a service unit priced at the goods' level costs four to five times its local labour.
  This is the Balassa–Samuelson effect: in poor economies non-tradable services are cheap against
  tradable goods.
- **Decision:** the services' prices follow local wages, not the margins. The margin quantities stay
  as sourced, since cutting them would hide the cost and take away the demand the shops and trading
  houses were placed for. To build, as its own step (O3) after the O1 long runs:
  - the opening price of the non-tradable services (commerce, transport services, personal
    services, finance services, communication) in each market = base × PL_S, with
    PL_S = λ × w + (1 − λ) × PL, w the market's laborer wage ÷ the United States', λ the services'
    labour share;
  - tradable goods open at PL_T, so that the expenditure-weighted average stays the calibrated
    national level PL;
  - first as an instrument on the year run, then in P2b, with the D2 band following the new
    opening prices.
- **Estimate for China** (λ = 0.6, services 30 % of spending): PL_S 0.13, PL_T 0.30. The grain
  margin falls from 127 to about 56 %, and the town price of grain from 0.231 to 0.190 RUSD a kg
  (−18 %); the farm price rises 20 %, which the peasants sell at.

### 41.10 The full suite and every test change (2026-11-27)

`pnpm typecheck` passes in every package; `pnpm lint` passes (369 files). `pnpm test` from the
root, alone on the machine (`packages/bench/out/tests-s41.txt`): **18 of 125 suites failed, 100 of
1,707 tests, 6,491 s**. By cause:

**Hash pins, left failing (Q6: one re-recording commit after the last fix of S1).** Old → new:
- `determinism/perf-hash-equality`, the 1900 world after 0, 1, 31, 52, 53, 54 and 60 ticks:
  d5ff5c1cdfd51d46 → cd3ca68e15e5f958, 7676d6b3d3e07a81 → 1467488911b4bb73, fb88c761e024a893 →
  c90055d5c82a9d6b, c0ceeff9ab3bbe9f → e9712930c252db8e, 7774a146939ab1b0 → c925ca44ff9ca6ea,
  4b7a291c25890d8a → 4d222bca54b47738, 7c53910371a46b7d → 1c96678911c51073;
- `architecture/naming-audits`, the 1900 world hash: d5ff5c1cdfd51d46 → cd3ca68e15e5f958;
- `determinism/replay`, the empty-world century driver: e2b92d2e2b425748 → 2cdd362ab3a0a4a0;
- `population/calibration`, WPP 1950 to 2000: ef0172ebc10f2ead → 41f4b382427af46c;
- `determinism/tick-validation`, 22 ticks: 178318150b72f867 → cf05eefeff170ac0;
- `serialization/economy-roundtrip`, the M3a structural world: c41c8f55205c57c7 → 0d1aeb18702e8596.

Reasons: schema 39 (D4's wage anchors), item 7's block field, data v20 and the rules of D-174.

**Fixed in code.**
- The app still declared save schema 38 (`app/src/storage/saveStorage.ts`
  `SUPPORTED_SAVE_SCHEMA_VERSION`), so it would have refused to store or offer the schema-39
  saves of this build on every platform: now 39. Fixes `ui-shell/save-storage-adapter`,
  `save-library` and `app-wiring`.
- `architecture/generated-drift`: the worker bundle was older than the last simulation change;
  rebuilt (`pnpm -F @century/app build:worker`).

**Restated to a rule D-174 changed** (each assertion kept where the rule kept it):
- `economy/labour-flows`: three new tests, "S1 §41 O1" (the food room's measure, a farm not worked
  by its owner, and the move with and without food energy).
- `data/world-1900`: 63 → 114 markets and market metadata, and 51 of kind `dependency` (the
  session's brief).
- `data/province-world`: "every country has its own tariff authority" now checks every market of
  a country's provinces is under its customs administration (a country may span several);
  "dependent territories trade under their sovereign's customs administration" checks the
  dependency market's administrator, not membership of the sovereign's one market.
- `money/money-calibration`: the day-0 wage is the table's (R1: the land floor is measured, not
  applied); the floor is still required to be above the table somewhere and not mostly.
- `money/profit-distribution`: a private building pays out more than half its profit when its
  cash above WORKING_CAPITAL_DAYS of its costs is larger (D3a); the retained-profit identity and
  accounts unchanged.
- `data/upkeep-split-1900` (79 tests): F1's 3 % of construction cost as goods and services is
  replaced by M1: no money upkeep, the family definitions self-maintained, every other definition
  maintaining exactly its capital construction materials at their depreciation rates.
- `government/country-ai` "zero invalid AI actions": with food by calories (R14, R16) no fixture
  block reaches the AI's hardship threshold and the AI proposed nothing, so the test checked
  nothing; the first country is given a welfare budget its revenue cannot carry, so the AI acts.
- `money/metal-standard` (a setup fault): the test adds 500 kg of gold for the US market's first
  building, which under v20's opening stocks already owns a gold lot; the lots merge.

**Carried from builds 1 to 5** (written in the earlier session, in the same working tree, listed
for the record):
- schema 38 → 39 and data v19 → v20 in `architecture/naming-audits`,
  `money/local-currency-display`, the `fixtures/data/m2_*`, `m3_small_economy` and `fixtures/m5.ts`;
- `economy/demand-system`: H1 (below the reserve the plan's income is cut by the gap ÷
  HOUSEHOLD_BUFFER_REBUILD_DAYS), the wealth test extended;
- `economy/investment`: D3b (two profitable months, utilisation 0.8) restated in the no-order
  test, and a new test of H3 (an expansion pays only from its owner's cash above its reserve);
- `economy/labour-market`: R1 (the land floor no longer raises wages) and D4 (the wage curve in
  levels: the acceptance test now checks the step toward the curve from its anchor, and a new test
  that a persistent unemployment rate gives a persistent wage);
- `economy/labour-institutions` and `economy/multi-country-world`: with D4 and R1 the M5
  fixture's people no longer move in the first month, so the movement the tests check is made
  explicit (more jobs, wage work paying three times its opening wage);
- `economy/market-clearing`: item 2, a household whose lower tier is short still buys its higher
  tiers;
- `economy/economic-day`: an H2 buyer made well-off; `economy/price-rule.test.ts` (new): D1 and D2.

**Reruns after the fixes** (the changed suites alone): `money/metal-standard` and
`money/money-calibration` 28 of 28; `money/profit-distribution` 16 of 16; `government/country-ai`
13 of 13; `data/upkeep-split-1900` 81 of 81; `architecture/generated-drift` and `ui-shell/*` 138
of 138; `economy/labour-flows` 16 of 16. `data/province-world` passed in the full run, and so did
`data/world-1900`'s market counts. The full suite was not run again.

**Left failing; the designer's question (Q163, below).**
- `economy/land-resources` "P5 bad harvest in a low-access market (acceptance)" (6,139 deaths,
  expected above 6,140) and `population/demography-causes` "P4 famine raises mortality only
  through food shortfall" (1,798, expected above 2,697). Item 7 records each block's 1900 intake on
  its first food update, so a shock already present on day 0 becomes its own reference and raises
  no deaths. In the 1900 world that hides the 1900 harvest's shocks and any opening shortage.
- `data/world-1900`: cotton 0.688 of the USDA 1900 crop (band 0.85 to 1.15; 0.925 at v19), the
  wool clip at full staffing 1.8 % off (tolerance 0.5 %), the Russian and Italian cotton mills'
  share 2.5 % off (tolerance 2 %), and the protocol-22 snapshot 759,524 characters (bound
  700,000; 114 markets). The same values without O1 (generator run with O1 switched off): they
  come from the earlier §41 builds.

**Q163.** (a) Item 7's reference from the block's 1900 means: its opening income ÷ its committed
basket at opening prices, capped at 1, which a supply shock does not move; the two tests then
pass as written. (b) Keep item 7 and restate the two tests with the reference set to fed. (c)
Something else. **Recommended: (a).** For the world-1900 bands and the snapshot bound:
(a) measure them again after O2 to O4 and restate them then with the measured values;
(b) restate them now. **Recommended: (a).**

**Q163 answered (2026-11-28, "I approve your recommendation"): (a) and (a).** Built: the block's
1900 intake is recorded on its first food update from `kcalFunded`, the calories its means fund
that day (food kept from its own farms and purchases funded from its cash at the day's opening
prices) ÷ the requirement, at most 1 and never below what it ate
(`population/demographicLevels.ts` `updateBlockFoodSufficiency`; the economy day and the
population-only needs phase both pass it, `needsColumns.ts` carries it). It is the plan's
"income ÷ committed basket at opening prices" in the form the day already computes: the
household's planned purchases at opening prices from its cash. The funded rows of the 1900 world
on day 0 are close to what is filled (the market filled 96 % of funded food, §41.6), so the
opening changes little; a shock present on day 0 now counts. `economy/land-resources` (the P5
bad-harvest acceptance) and `population/demography-causes` pass as written (37 of 37); a new suite,
`population/food-reference` (4 tests), covers the rule. The world-1900 bands and the snapshot
bound stay as they are, to be measured again after O2 to O4. The 1900-world pins after day 0 may
change again and are left for the close (Q6); the fixture pins were checked unchanged.

### 41.11 The long run of the build, stopped in its seventh year (2026-11-27)

`packages/bench` `node --max-old-space-size=4096 dist/longRun.js --years 25 --out out/s41-25y
--checkpoints`, seed 20261023, country AI on, alone on the machine, about 10 minutes a simulated
year. One deterministic run was to give both the ten-year and the twenty-five-year results. The
designer stopped it early in 1907 ("it's clear it will still fail"). No day failed; checkpoints
1901 to 1907 were saved (their round trip was not checked). The long-run tool now counts a price
at a bound against its market's own band (D2).

| 1 January | Population | Births / deaths ‰ | Unemployment | Lower stratum below subsistence | Laborers' unemployment | Grain / produce price | Textiles (M kg a day) | Product per head (1900 RUSD) | Longest run at a bound (days) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1900 | 1,584.1 M | | 2.6 % | 37.8 % | 3.4 % | 1.00 / 1.00 | | | 0 |
| 1901 | 1,598.3 M | 42.7 / 33.7 | 7.4 % | 77.4 % | 13.7 % | 1.35 / 1.56 | 7.08 | 370.6 | 338 |
| 1902 | 1,613.9 M | 44.4 / 34.7 | 8.6 % | 79.8 % | 15.4 % | 0.65 / 1.05 | 6.48 | 366.7 | 703 |
| 1903 | 1,631.5 M | 45.4 / 34.5 | 9.8 % | 82.5 % | 18.9 % | 0.58 / 0.80 | 7.07 | 352.0 | 1,068 |
| 1904 | 1,650.0 M | 46.2 / 34.9 | 10.3 % | 83.6 % | 20.4 % | 0.44 / 0.71 | 6.81 | 327.2 | 1,433 |
| 1905 | 1,668.0 M | 46.8 / 35.9 | 14.1 % | 84.1 % | 29.4 % | 0.46 / 0.67 | 6.55 | 302.6 | 1,799 |
| 1906 | 1,689.3 M | 47.3 / 34.5 | 13.3 % | 82.0 % | 25.8 % | 0.48 / 0.63 | 6.56 | 293.7 | 2,164 |
| 1907 | 1,709.8 M | | 13.5 % | 84.2 % | 25.9 % | 0.55 / 0.72 | 6.38 | 300.7 | 2,529 |

Against the S1 acceptance (§7), to 1907:
- **Lower stratum below subsistence (under 15 %): fails.** 37.8 % at the opening, 77 % within a
  year and 82 to 84 % from 1903 (the F8 runs had 81 to 82 %). The opening's gain does not last.
- **Unemployment (2 to 12 %): fails from 1905** (14.1 %; 13.5 % in 1907), laborers 26 %.
- **Textile output rising: fails** (7.08 M kg a day in 1901, 6.38 in 1907).
- **No price at a bound for more than a year: fails.** A market × good pair has sat at its local
  bound since the first month (2,529 days by 1907).
- **Product per head falls 19 %** in six years (370.6 → 300.7 RUSD at 1900 prices), against
  Maddison's growth of 1.3 % a year.
- **Births above deaths: holds**, but population grows 1.1 to 1.3 % a year, faster than history
  (about 0.6 to 0.8 %), on falling incomes.
- **No failed day: holds** to 1907.

The world grows in people and shrinks in work and product, with unemployment, unpaid wages (21 M
workers in paying buildings paid nothing on 1 February 1906) and cheap food together. These are the
circuits of §41.12 still open: the capital-goods chain that cannot restart (O2), wages against the
town price of food (O3) and the inventory rule's price cycle (O4). O1 fixed the opening; it does
not stop the drift. **S1 is not accepted.**

### 41.12 What comes next (recommended order)

1. **O2, the capital-goods restart.** The steel, machine and mine chain is placed for the
   investment of 1900, which nothing buys in the first two months, so machinery reaches its floor
   by day 59 and the chain stops. When machinery is short again its producers have no cash for
   inputs: US steel executes nothing from day 45 to the year end with 66 to 96 % of its wages
   unpaid. Refinancing (F8) reaches only buildings profitable at smoothed prices whose owner has
   cash above reserve; a lagging smoothed price keeps R below 1 while the good is short. Two parts
   to measure: (a) the opening's investment demand, so the chain is not placed for orders nobody
   gives (expansions from day 0, or the opening's order book); (b) refinancing that reads the
   good's scarcity (price against its 1900 level, stock against its target), so a building whose
   product is short can restart.
   **Plan: §42** (2026-11-28). It corrects this item: the chain was placed for the A6 maintenance
   basis, not for 1900's investment (§42.1).
2. **O3, service prices at local wages** (§41.9), as an instrument first.
3. **O4, the price cycle of the inventory rule.** Food prices in the rich markets swing by a
   factor of five to ten within the first year of build 5 (monthly food price ÷ base: the UK 0.56
   → 3.28 → 1.12, the United States 0.36 → 2.72 → 1.72, France 0.28 → 2.06 → 0.72; China and India
   stay within 0.16 to 0.22). Harvest weather is drawn once a year and output is daily, so the
   cycle is not seasonal: D1 reads the whole gap between the stock and its 60-day target as
   today's demand, so a stock half below target raises the price by the 5 % daily cap for weeks
   while households are fully served (the UK on day 239: households funded 2,801 kcal a person a
   day and got 2,796, the stock rising by 1,426, food at 3.28 × base). Above target, the cover rule
   cuts output and the price falls, and the cycle repeats. To measure: the stock-flow form, in
   which the gap is closed over a horizon H,
   imbalance = (D + (T·ŝ − stock) ÷ H − output) ÷ max(·).
4. **Food leaves hungry markets.** Trade ships stock above the origin's cover target, and the
   stock builds where the poor cannot fund their food: China exports food while its poor go
   hungry (§41.8). It is Sen's entitlement failure and historically real, but here it follows from
   the poor's cash, which O3 and the wage rules address.

## 42. O2 plan note: the capital-goods restart (2026-11-28, before any change)

Assigned: O2, §41.12 item 1. This is the plan handbook §5 asks for. **No code is changed until it
is approved.** The figures below are new measurements of `db82ea6` (seed 20261023), taken
without changing code.

**Where they were measured.** In a cloud session, not on the designer's machine:
- the machine: Linux, 4 cores, 15 GB, Node 22.23.5;
- the checkout: a fresh clone of `db82ea6` on the session branch
  `claude/statecraft-s1-capital-goods-o6b8ve`, which is the same commit as
  `statecraft/s1-stable-economy` and `main`.

The git-ignored tools were not in the clone: `packages/bench/scratch/notes/HANDOFF.md`,
`year4.mjs`, `unpaidprobe.mjs` and `out/build6-year.txt`. The designer's `century` folder is not
offered to cloud sessions. I wrote probes again, git-ignored in `packages/bench/scratch/`:

- `cgprobe.mjs <days> <out> [every]`: a one-year run in full detail. Each day it records:
  - the capital goods: made, used as maintenance and as recipe input, taken by construction,
    stock, and, in five markets, price ÷ the market's 1900 price and stock ÷ cover target;
  - the chain's buildings by definition: capacity, executed, wages owed and unpaid, cash,
    workers;
  - at each month-end: refinancing, expansion orders, and the chain's R and staffing ceilings;
  - five general figures: the producers' unpaid share, household purchases ÷ funded (by value),
    population, deaths, and the hungry (food sufficiency below 0.9).
- `cgsum.mjs`: the table of §42.2.
- `glut0.mjs`: on day 0, made ÷ used for every good.
- `mach0.mjs` and `levels.mjs`: the placement's machinery demand against the world's.
- `open0.mjs`: the investment rule's orders on the opening world, computed without a tick.

The general figures are my reconstruction, not `year4.mjs`'s definitions. They compare with each
other, not with `build6-year.txt`. Their outputs are in the git-ignored `packages/bench/out/`.
This container is reclaimed when the session ends, so the figures written here are the record.

### 42.1 What differs from the brief

1. **The chain was not placed for 1900's investment. It was placed for a maintenance demand that
   M1 removed.**
   - P5b sets a good's world output at its modelled demand (D-146 A5; `scripts/p5b/placement.mjs`,
     method step 2). Machinery is placed at steel's territory shares (`SHARE_PROXY`). Steel, iron
     ore, copper and the coal they use follow their users' recipes.
   - That demand is solved on the D-146 A6 basis: half of each definition's money upkeep bought as
     a fixed mix of maintenance goods. M1 (§41.5) rewrote the written definitions to physical
     depreciation, but did not re-solve the placement. `build-goods-1900.mjs`
     (`f1UpkeepDefinition`) says so: "Placement above sizes the 1900 world on the D-146 A6 basis,
     so this changes the definitions only".
   - Measured:
     - the placement's machinery demand is 22,895 units a day (`calibration_1900.json`
       `placement.openingStock`);
     - P5b's buildings and levels are exactly the world's (`levels.mjs`), and under M1 they owe
       8,853 a day, so the difference is the maintenance basis alone;
     - the world makes 27,322 a day on day 0. Why the placed output is above the placement's own
       demand (27,549 against 22,895 in its report) was not traced.
   - Nothing else buys machinery on day 0. Machinery is not a recipe input (192 a day of optional
     use). It is bought only as maintenance and as construction materials.
2. **Day 0, made ÷ used** (`glut0.mjs`; used = recipe inputs + households + construction):

   | Good | Made a day | Used a day | Made ÷ used | Opening stock, days of use | Unsold a day, base prices |
   |---|---:|---:|---:|---:|---:|
   | Dwellings | 12,863 | 359 | 35.8 | 2,210 | 452 M RUSD |
   | Machinery | 27,322 | 9,045 | 3.02 | 152 | 32.0 M RUSD |
   | Construction materials | 685,473 | 376,010 | 1.82 | 104 | 22.2 M RUSD |
   | Wool | 2.51 M | 1.81 M | 1.39 | 61 | 16.1 M RUSD |
   | Gold | 436 | 137 | 3.19 | 196 | 3.1 M RUSD |
   | Ships | 2,089 | 0 | no buyer | – | 1.3 M RUSD |
   | Electrical equipment | 16 | 0 | no buyer | – | 0.1 M RUSD |
   | Steel, iron ore, copper ore | 32,954; 31,290; 678 | 32,982; 31,180; 688 | 1.00 | 61 | about 0 |

   Steel and the ores balance only while the machine works run at capacity. They do so on day 0
   alone.
3. **The opening stock is 60 days of the A6 demand.**
   - The world holds 1.39 M units of machinery, 152 days of its use.
   - 1.04 M of it is merchants' import stock in markets that make none, sized at 60 days of the A6
     import: China 358 k (203 days of its own 1,767 a day), British India 245 k (163 days).
   - Those markets import nothing for half a year, so the makers lose their export market too.
4. **Machinery reaches its floor on day 28, not 59. The cause is the cover rule.**
   - The US stock opens at 1.76 × its target: 60 days of offtake, and offtake is maintenance
     alone.
   - F2's cover term therefore runs the US machine works at 0.24 of capacity on day 1 and 0.05 by
     day 14.
   - The steel works follow when their steel stops being used: US steel at 2.2 × its target on
     day 21, and the US steel works at 0.
   - The first expansions come at the end of February (day 58): 6,074 orders in one day, 13.4 bn
     RUSD.
5. **The owners pay idle staff from their savings.**
   - Wages are owed whatever is made (Q37 B), and the ceiling keeps staff while R ≥ 1. A building
     stopped by the cover rule therefore pays its staff from its cash, and its owner then
     refinances it (F8).
   - At the first two month-ends the owners refinanced 9,054 buildings with 3.34 bn RUSD, then
     10,447 with 2.46 bn. In the chain that was 1,267 buildings (0.57 bn), then 414 (0.21 bn).
   - Over the year they put 47.8 bn RUSD into refinancing at the twelve month-ends, 8,600 to
     13,000 buildings each time, against 32.5 bn of expansion orders. 3.5 bn of the refinancing
     went to the chain.
6. **After the first expansions, machinery and construction materials are short, and steel is
   not.** (Corrected 2026-11-28; see §42.11 item 1. The first version of this item said the large
   makers were glutted all year, which was the probe's error.)
   - US machinery is at its floor (0.25 × its 1900 price) from day 28. It becomes short from about
     day 85, when the expansions draw it: its stock is 0.43 × its target on day 119, and its price
     reaches 3.79 × its 1900 level on day 152 (the brief's 2.9 × by day 150 holds). The UK's
     reaches 2.29 and Germany's 1.38 by day 242.
   - US construction materials are at their cap (4 × their 1900 price) from day 126 to the year
     end, with no stock.
   - US steel stays above its target until day 242 (1.8 to 18 ×): the January stock was never
     used, so the steel works' R stays below 0.45 from day 89 and they have no staff from day 180.
   - So part (a) is the first two months, and part (b) is the rest of the year, where a
     building's product is short. By the year end 187 of the 265 steel works have R ≥ 1 (mean
     5.4), yet the world's steel works leave 51 % of their wages unpaid.

### 42.2 The baseline: `db82ea6`, one year

`cgprobe.mjs 365`, seed 20261023, alone on the machine, 1,443 s. Day 0 is 1 January 1900. The
figures are those after each day; the days shown are month-ends. The price and stock rows are from
the corrected run, `yearProbe.js` (§42.11 item 1); every other figure is the same in both runs.

| Day | 0 | 30 | 58 | 89 | 150 | 242 | 364 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Machinery made, k a day | 27.3 | 15.0 | 0.3 | 4.0 | 8.0 | 7.8 | 3.6 |
| … bought as maintenance, k a day | 8.9 | 8.7 | 8.7 | 7.4 | 7.3 | 7.8 | 6.6 |
| … taken by construction, k a day | 0 | 0 | 0 | 9.7 | 3.8 | 2.4 | 2.0 |
| … world stock, M | 1.39 | 1.27 | 1.16 | 0.66 | 0.26 | 0.64 | 0.32 |
| US machinery price ÷ 1900 | 0.95 | 0.25 | 0.25 | 0.27 | 3.75 | 0.25 | 0.33 |
| US machinery stock ÷ target | 1.76 | 2.39 | 2.97 | 0.79 | 0.79 | 0.97 | 0.82 |
| US steel stock ÷ target | 1.0 | 3.0 | 6.7 | 15.3 | 8.4 | 0.9 | 2.2 |
| UK / German machinery price ÷ 1900 | 0.95 / 0.95 | 0.26 / 0.31 | 0.25 / 0.28 | 0.25 / 0.26 | 0.31 / 0.37 | 2.29 / 1.38 | 0.25 / 0.25 |
| US construction materials price ÷ 1900 | 0.95 | 0.25 | 0.25 | 0.68 | 4.00 | 4.00 | 4.00 |
| World machine works, executed ÷ capacity | 1.00 | 0.55 | 0.01 | 0.21 | 0.88 | 0.33 | 0.26 |
| … wages unpaid that day | 0 | 0 | 0.79 | 0.84 | 0.04 | 0.20 | 0.51 |
| World steel works, executed ÷ capacity | 1.00 | 0.38 | 0.25 | 0.11 | 0.30 | 0.81 | 0.44 |
| … wages unpaid that day | 0 | 0 | 0 | 0.90 | 0.60 | 0.29 | 0.51 |
| … workers, k | 638 | 638 | 637 | 526 | 188 | 107 | 217 |
| World iron mines, executed ÷ capacity | 1.00 | 0.34 | 0.68 | 0.23 | 0.17 | 0.25 | 1.00 |
| … wages unpaid that day | 0 | 0.26 | 0 | 0.71 | 0.97 | 0.78 | 0.43 |
| World copper mines, executed ÷ capacity | 1.00 | 0.22 | 0.77 | 0 | 0.04 | 0.09 | 0.15 |
| … wages unpaid that day | 0 | 0.28 | 0.01 | 0.93 | 0.99 | 0.95 | 0.89 |
| … workers, k | 140 | 140 | 140 | 132 | 95 | 40 | 37 |
| World cement and brick works, executed ÷ capacity | 1.00 | 0.20 | 0.36 | 0.49 | 0.50 | 0.39 | 0.52 |
| US steel works: with no cash; workers, k | 0 of 44; 170 | 0; 170 | 0; 170 | 44; 136 | 38; 36 | 0; 0 | 0; 0 |
| Chain workers (machine, steel, iron, copper), k | 2,115 | 2,115 | 2,041 | 1,669 | 848 | 1,298 | 1,066 |
| Producers' wages unpaid, last 30 days | 0 % | 0.52 % | 2.44 % | 5.29 % | 2.94 % | 2.18 % | 4.39 % |
| Food (population-weighted) | 1.000 | 0.998 | 0.995 | 0.986 | 0.971 | 0.959 | 0.953 |
| Hungry (food below 0.9), M | 0 | 2.9 | 14.2 | 31.7 | 81.9 | 66.4 | 102.6 |
| Population, M | 1,584.2 | 1,585.6 | 1,586.9 | 1,588.3 | 1,590.8 | 1,594.2 | 1,598.4 |
| Deaths, ‰ a year (that day) | 29.1 | 30.6 | 31.0 | 31.8 | 33.3 | 34.8 | 35.7 |

| Month-end (day) | 30 | 58 | 89 | 119 | 150 | 180 | 211 | 242 | 272 | 303 | 333 | 364 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Buildings refinanced, k | 9.0 | 10.3 | 12.9 | 12.6 | 11.7 | 11.2 | 10.8 | 10.3 | 9.8 | 9.3 | 8.6 | 8.6 |
| … paid, bn RUSD | 3.34 | 2.46 | 3.63 | 3.09 | 4.00 | 5.71 | 4.03 | 4.02 | 5.25 | 6.18 | 3.03 | 3.07 |
| Expansions ordered | 0 | 6,074 | 876 | 945 | 727 | 798 | 488 | 239 | 484 | 370 | 238 | 306 |
| … cost, bn RUSD | 0 | 13.39 | 1.45 | 2.48 | 2.41 | 2.35 | 1.45 | 0.66 | 3.74 | 2.47 | 1.02 | 1.10 |
| Steel works with R ≥ 1, of 265 | 265 | 59 | 59 | 59 | 66 | 80 | 146 | 146 | 146 | 156 | 187 | 187 |
| … mean staffing ceiling | 1.00 | 1.00 | 0.85 | 0.62 | 0.38 | 0.25 | 0.27 | 0.35 | 0.55 | 0.55 | 0.59 | 0.63 |

What it shows:
- **The wave of day 58 empties the machinery stock, and the chain cannot answer.** The
  construction draw is about 10 k a day in March. The world stock falls from 1.16 M to 0.26 M by
  day 150 while the machine works make 4 to 8 k a day, and the US price goes from its floor to
  3.75 × its 1900 level. Construction materials are short from April to the year end. The draw
  then falls to 2 to 4 k a day as the projects wait for their scarcest material.
- **The chain loses its staff.**
  - The world's steel works lose 83 % of their workers by day 242 (638 k → 107 k), the copper
    mines 74 % (140 k → 37 k).
  - The chain as a whole loses 60 % by day 150 (2.12 M → 0.85 M) and ends the year at 1.07 M.
- **The general figures are build 6's.** The table of §41.6 has build 6 on day 359: food 0.952,
  population 1,598.2 M, deaths 35.6 ‰, and 101.1 M hungry on day 364. `db82ea6` on day 359: food
  0.952, population 1,598.2 M, deaths 35.7 ‰, and 102.6 M hungry on day 364. So Q163 changed
  little, as §41.10 expected.
  - The unpaid share is 4.12 % over the 30 days to day 359; build 6's month figure was 3.51 %.
    Its definition may differ.
- **One figure is dropped.** My "household purchases ÷ funded" counted dwellings, which §41.6 says
  `year4.mjs` leaves out. It falls to 13 % from the dwellings' funded value and says nothing about
  food, so it is not in the table.

### 42.3 Why unpaid workers stay employed for months

What the code does (`settlement.ts`, `labourMarket.ts`, `employment.ts`, `mobility.ts`):

- A building pays min(cash after sales, wages owed). The rest is not owed later. The workers stay
  assigned and count as employed in the labour market, in mobility and in the figures (§35.1).
- No rule reads payment:
  - the staffing ceiling reads R, value added at smoothed prices ÷ the wage bill;
  - the employment refresh keeps existing assignments;
  - mobility reads posted wages.

What the baseline shows (§42.2):

- **The ceiling releases them slowly.** It moves 0.5 × (R − 1) a month, so a building at R ≈ 0.6
  keeps 80 % of its staff after a month and 40 % after three.
  - The copper mines (mean R 0.6 to 0.9 from day 119) go from a ceiling of 0.95 to 0.15 over nine
    months. Their wages are 89 to 99 % unpaid from day 89 to the year end.
  - The iron mines go from 0.93 to 0.16 over five months, 71 to 97 % unpaid.
  - The US steel works go from 170 k workers to none between days 58 and 180, 65 to 99 % unpaid
    while they have staff.
- **Refinancing does not reach them**, because their R is below 1. Once released, staff come back
  only when R is above 1, and a lagging or floor price delays that.
- **Some unpaid buildings have R ≥ 1.** By the year end 187 steel works have R ≥ 1, and the
  world's steel works still leave half their wages unpaid, so refinancing does not reach these
  either. The corrected probe records why (§42.11 item 2): from day 150 the largest group is the
  cement and brick works, whose owners' cash is committed to their live expansions.

Releasing unpaid staff has been measured before. F8's instruments (A) and (A′) (§35.2, §35.13)
gave 14 to 21 % unemployment at 12 to 24 months, laborers up to 52 %, and population 35 M lower.
Q140 (a) carried C20 to S10's contraction. **O2 does not propose it again.** O2 acts on the cause
instead, buildings that cannot pay: parts (a) and (b) below. The instruments record, for every
chain building with unpaid wages, why its owner did not refinance it.

### 42.4 The instruments (scratch; never committed)

Each is one year of `cgprobe.mjs` (about 30 minutes here), run one at a time and compared with
§42.2. A run that leaves the world clearly worse than the baseline stops the series, and I report.

**I1, expansions from day 0 (part a).**
- **Rule.** The opening counts as `EXPANSION_PROFITABLE_MONTHS` profitable months for every
  private building whose opening books show a profit.
  - The run's net is that many months of its day-0 net at posted prices: value added at capacity,
    less wages at the paid wage and maintenance. The instrument leaves out business tax.
  - The investment rule (`orderExpansions`) then runs once on the opening world, unchanged. Its
    other tests all apply: ceiling, staffing, physical room, the 5 % return, and the owner's cash
    above its reserve.
- **Static estimate** (`open0.mjs`, no tick). 18,864 of the 21,052 private buildings open with a
  positive month. The rule orders 11,237 expansions from 16,842 candidates, 25.4 bn RUSD.
  - Over 180 days the orders draw 17.0 k machinery a day, against a day-0 surplus of 18.3 k.
    Machinery's made ÷ used goes from 3.02 to about 1.05.
  - They draw 624 k construction materials a day, twice the surplus of 309 k. Construction
    materials' made ÷ used goes from 1.82 to about 0.69, so they become the short good, and the
    projects slow to their scarcest material (Q115).
  - A first version double-counted the technique (capacity already carries it) and gave 6,747
    orders; it is corrected.
  - Labour (a rough estimate). An expansion buys its materials at 1/180 of its need a day,
    whatever its crew, so the draw above holds. Its crew comes from idle workers, first in its
    province. By its labour cost a level employs about 2,000 workers for 180 days (a steel works:
    7.3 M RUSD ÷ 6,860 RUSD a laborer-year ÷ 0.49 year). 11,237 levels would want about 24 M
    workers, more than the day-1 jobless (2.6 % of the labour force), so labour sets the pace of
    the build. The run measures it.
- **Form.** Bench-only: the probe sets the runs and calls the rule before the first tick.

**I2, the opening stock at the world's own demand (part a, on I1).**
- **Rule.** Each market's lots of each storable good are scaled to 60 days of the market's own use
  on day 0 under M1: recipe inputs, maintenance and households, without the opening orders.
  - This is close to what P5b's opening-stock step would give on the M1 basis. P5b also sizes the
    merchants' import stock by transit days, which the instrument does not.
  - The split between producers and merchants is kept.
  - The use is measured on a copy of the world ticked one day.
- **Why.** The importers hold 160 to 200 days of machinery, so they import nothing for half a
  year.
- **Form.** Bench-only.

**I3, refinancing that reads scarcity (part b, on I1 and I2).**
- **Rule.** A building whose main output its market holds below the cover target (stock < T × ŝ)
  is tested at max(posted, smoothed) output prices. A price that has risen then counts this month,
  not after the 30 days of smoothing. Every other building keeps today's test.
- **Form.** A patch to `refinance.ts` in a scratch worktree, removed afterwards.
- **What the probe adds.** For each chain building left unpaid, why it was not refinanced:
  - R below 1;
  - its main output glutted;
  - its owner below its reserve;
  - its owner's cash committed to live expansions (the refinance code reserves that first).

**I4, no refinancing of a glut (part b, on I3).**
- **Rule.** A building whose main output its market holds above the cover target is not
  refinanced. This is the investment rule's own glut test (`mainOutputGlutted`): an owner does not
  fund output the market already holds.
- **Trade-off.** It keeps the owners' cash for orders and restarts. It leaves more stopped
  buildings unpaid, since C20 does not release their staff.
- **Form.** A patch, as I3.

**What O2 should show** (proposed; Q164 to Q166 can change it):
- In the first quarter, world machine works and steel works execute at least half their capacity.
  The baseline at the month-ends of days 30, 58 and 89: 0.55, 0.01, 0.21 and 0.38, 0.25, 0.11.
- From day 90, no chain definition leaves more than 20 % of its wages unpaid over a month. The
  baseline on day 89: machine works 84 %, steel works 90 %, iron mines 71 %, copper mines 93 %.
- When machinery is short (stock below target, price above its 1900 level), its makers run again
  within two month-ends.
- The general figures are no worse than the baseline: the unpaid share, the hungry and deaths.

### 42.5 What I expect to build after the instruments

Each item is subject to its instrument and to the questions. I will report the instruments'
table and a recommendation before building.

- **B1, the opening's orders (if I1 holds).**
  - On a world's first day, when no month has closed, the investment rule runs at the end of the
    day in the month-end slot, with runs taken from the opening books.
  - Files: `investment.ts` (`openingProfitRuns`), `day.ts`.
  - The orders are ordinary expansion projects, so there is no new state, and a start in another
    year gets its own opening orders.
- **B2, the opening stock on the M1 basis (if I2 holds).**
  - P5b's opening-stock step reads the definitions' M1 maintenance instead of the A6 placement's.
  - Data change: `m3-economy-v20` → `v21`.
- **B3, refinancing by the good's state (if I3, and I4 if it holds).**
  - Files: `refinance.ts`; the test reads the market's stock table once per market, as the
    investment rule does.
- **B4, re-solving the placement.** Only if Q164 chooses it.

**Not in O2:**
- the residential builders and dwellings: §41.2 finding 5 and D3c;
- ships and electrical equipment, which no recipe or construction uses (Q167);
- wool and gold;
- releasing unpaid staff (C20, S10);
- O3 and O4.

### 42.6 Tests first

- **B1**, in `economy/investment.test.ts`, new tests "S1 §42 O2":
  - on a world's first day, a private building whose opening books show a profit, staffed to its
    ceiling, with an owner who holds its reserve plus the level's cost, has one expansion ordered
    at the end of the day;
  - a building whose books show a loss, or whose owner has too little cash, has none;
  - the orders take no money when placed: money totals are unchanged by the step (conservation);
  - two identical worlds give identical orders (project ids, buildings, materials), and a save
    after day 0 round-trips with an equal hash;
  - the opening orders come once: day 1 orders nothing more from the opening runs.
- **B3**, in `economy/refinance.test.ts`:
  - a cause-isolating fixture: two identical machine works with no cash, machinery's posted price
    just doubled and its smoothed price still low. The works is refinanced when its market holds
    less than the cover target, and not when it holds more;
  - a building whose main output is glutted is not refinanced, even at R ≥ 1 (if I4 holds);
  - the existing tests pass as written: R ≥ 1, the owner's reserve, the injection's conservation.
- **A chain fixture**, `economy/capital-goods-restart.test.ts`, new: a market with a machine works
  and a steel works, neither with cash, and machinery short. Within two month-ends the machine
  works buys steel again and the steel works runs.
- Every change to a test is recorded here. Pins, bands and tolerances: none of these changes one.
  The hash pins change again and stay for Q6. The world-1900 bands are re-measured after O2 to
  O4 (Q163).

### 42.7 State, save, data and protocol

- **B1 and B3:** no new state and no protocol change. World schema 39 is kept. Results change.
- **B2:** data version v21, regenerated with P2 → P2b → P5 → P5b run directly. Then each
  `--check`, `scenario:build`, `build:libs`, the app's `build:worker` and the bench build.
- **`SIM_VERSION`:** bumped once at S1's close if S1 has not bumped it already (handbook §5).

### 42.8 Cost

- **B1:** one extra run of the investment rule, on a world's first day only. `open0.mjs` ran it on
  the full world in under a second of wall time; I will time it in the run.
- **B3:** one stock table per market and one lookup per candidate, at the month-end. I will time it
  as the refinance phase at a month-end (`perfPhases 0 32`) against today.
- **No daily loop is added** (handbook §4, AGENTS.md §8).

### 42.9 Steps

1. The designer's answers, recorded in §42.10.
2. I1, then I2, I3 and I4, one year each, one at a time. Results go here, and I stop if a run
   leaves the world clearly worse than the baseline.
3. A short note with the table and what to build. **Stop for the designer.**
4. B1: tests, code, typecheck and the touched suites. Commit.
5. B2, if chosen: generators and checks. Commit.
6. B3: tests, code, typecheck and the touched suites. Commit.
7. One year of the build; then the full suite in the background, typecheck, lint,
   `check:worker`, `check:sim-deps` and the audits. Results go here. Commit.
8. Records: the results here, a decision entry (D-175), the decisions index, and §41.12.

Each step leaves typecheck and the touched suites green.

### 42.10 Questions

**Q164. The placement basis (part a).** The chain is placed for the A6 maintenance basis, which
no longer exists (§42.1 item 1).
- (a) **Keep P5b's placement for now.** Give the chain its buyers (I1, B1) and correct the opening
  stock (I2, B2). Decide on re-placing from what the instruments leave.
- (b) Re-solve P5b's placement on M1 maintenance now.
  - The machine works shrink to about a third, and steel and the ores with them.
  - World steel would fall from 12.0 M t a year to about 5 M t. The historical figure is roughly
    28 M t; I recall it and have not sourced it.
- (c) Re-solve on M1 maintenance plus a net-investment term: a capital growth rate × each
  market's capital stock. The chain is then placed for replacement plus growth. The rate needs a
  source, or is provisional.

**Recommended: (a).**
- The investment the opening actually orders comes from the simulation's own rule, so it is
  measured first (I1).
- (b) leaves no capacity for that investment: the rule orders 17.0 k machinery a day on day 0,
  about the surplus that re-solving would remove. It would also take 1900 steel further from
  history.
- (c) is the right shape if I1 leaves a lasting surplus. It needs a data source and a
  regeneration, so it comes back as a question with I1's figures.

**Q165. The form of part (a).**
- (a) **The investment rule on a world's first day, with the opening books as its profitable
  months** (I1, B1). No new state; the same rule and the same money as every later month.
- (b) An opening order book sized to the A6 surplus. No source supports it, and its money is not
  tested against anyone's cash.
- (c) Waive the profit-run test at the first month-end only. Orders come on day 30, after a month
  of glut.

**Recommended: (a).** It is the brief's "expansions from day 0" through the rule that already
runs. In the static estimate it absorbs machinery's whole surplus. It asks for twice the surplus of
construction materials, which the run will show as a price and a slower build.

**Q166. What "short" means for refinancing (part b).**
- (a) **The market holds less of the building's main output than its cover target.** R is then
  taken at max(posted, smoothed) output prices (I3).
- (b) The brief's wording: the posted price is at least the market's 1900 price, and the stock is
  below target. R is then taken at posted prices.
- (c) R at max(posted, smoothed) prices always.

**Recommended: (a).** The stock is the physical shortage, and it does not move with a one-day
price. (b) would leave a good short at 0.8 of its 1900 price unfunded: a poor market, or a
falling trend. (c) also funds buildings whose output is plentiful after a one-day price rise.
I4, the glut test, is measured in any case and comes back as a recommendation with its figures.

**Q167. The scope of O2.**
- (a) **Machinery, steel, iron and copper ore, copper, the coal they use, and construction
  materials.** The other day-0 surpluses are recorded and left to their own items:
  - dwellings, to D3c (§41.2 finding 5);
  - ships and electrical equipment, to Q164's re-placing (no recipe or construction uses them,
    so I1 gives them no buyer);
  - wool and gold.
- (b) Also ships and electrical equipment now. Their makers are paid for nothing from day 0, and
  the fix is a data choice (what a transport company is built of).

**Recommended: (a).** It keeps O2 to one circuit. Ships and electrical equipment are small: 1.4 M
RUSD a day against machinery's 32 M.

**Q168. The tools.** The scratch tools of the earlier sessions are not in the repository, so the
baseline here cannot be compared with `build6-year.txt`.
- (a) **Promote `cgprobe.mjs` and `cgsum.mjs`** into `packages/bench/src` as a tracked year tool,
  bench-only and read-only, as `longRun.ts` was promoted. The O2 figures can then be repeated on
  the designer's machine.
- (b) Keep them as scratch.

**Recommended: (a).** It is small, and it makes every later O-step measurable in any checkout.

**Q169. The branch and the push.**
- This session can push only to `claude/statecraft-s1-capital-goods-o6b8ve`. It is at the same
  commit as `statecraft/s1-stable-economy`.
- This plan is committed there and not pushed. The container is reclaimed when the session ends,
  and unpushed commits are lost with it.
- (a) **Push the plan commit to the session branch now.** At the end of O2, open a draft pull
  request into `statecraft/s1-stable-economy`.
- (b) Do not push. The plan text is also in the reply.

**Recommended: (a).** Nothing is merged without the designer.

**Q164 to Q169 answered (2026-11-28, "I approve your reccomendations"): (a) to each.** Keep P5b's
placement for now (Q164); part (a) through the investment rule on a world's first day (Q165);
"short" is the stock below its cover target (Q166); O2 covers machinery, steel, the ores, copper,
their coal and construction materials (Q167); the year probe is promoted into `packages/bench/src`
(Q168); the plan is pushed to the session branch, and a draft pull request into
`statecraft/s1-stable-economy` comes at the end of O2 (Q169). Next: step 2, the instruments.

### 42.11 Step 2: the instruments (2026-11-28, no simulation code committed)

**1. An error in my probe, corrected.**
- **The cause.** `cgprobe.mjs` read the markets through objects it captured on day 0. The
  construction phase stages the markets and publishes new objects whenever projects are live, so
  from day 59 (the first expansions) the probe read each market's posted prices and stock lots as
  they were on day 58. The smoothed prices and offtake arrays are shared by the new objects, so R,
  the targets and every flow were read correctly.
- **What was wrong in §42.1 and §42.2.** The posted prices and stock covers after day 58, and the
  claim drawn from them that the large makers were glutted all year. Both are corrected above
  from a new run.
- **The fix.** The tracked probe (`packages/bench/src/yearProbe.ts`, Q168, commits `850f500` and
  `0b0a58d`) looks the markets up after every day. It was checked against the scratch baseline:
  every number of days 0 to 30 is equal (20,925), and from day 59 only the posted prices, stocks
  and covers differ.
- **New run.** The corrected baseline is `out/base2` (1,972 s, sharing the machine with I1).
  Every figure the error did not touch is identical to §42.2's.

**2. Why the unpaid chain buildings were not refinanced** (corrected baseline; buildings and their
workers, at the month-ends):

| Month-end (day) | 89 | 150 | 242 | 364 |
|---|---|---|---|---|
| Product short, R below 1 at smoothed prices (I3's case) | cement 267 (1,534 k); machine works 145 (313 k) | machine works 56 (23 k); coal 5 (110 k) | – | machine works 41 (59 k) |
| R ≥ 1, owner's cash committed to its expansions (I5's case) | – | cement 92 (103 k) | cement 325 (601 k) | cement 262 (533 k) |
| R ≥ 1, owner below its reserve | – | – | cement 19 (84 k) | cement 93 (286 k) |
| Product glutted, R below 1 (I4's case) | steel 186 (408 k); cement 105 (705 k) | coal 9 (266 k); steel 124 (77 k) | – | machine works 47 (317 k) |

- **The restart fails in two phases.**
  - From about day 89 to day 150, products are short but R at smoothed prices is still below 1
    (I3).
  - From day 150 the cement and brick works have R ≥ 1 (1,005 to 1,013 of 1,013, mean R 5.8 to
    10.6) with construction materials at their cap. They still go unpaid, because F8 reserves
    the owner's cash for the unpaid cost of its live expansions first (Q107), and those
    expansions wait for construction materials. The owners' money set aside for building
    keeps the builders' suppliers from buying coal.
- **I5 added.** None of I1 to I4 tests that second phase, so I added it as an instrument; it was
  not in the approved list. I5 is I3, with refinancing taking the owner's cash above its reserve
  before its live expansions' unpaid cost. The expansions then pay from what is left and may wait
  for funds. It is measurement only, and the designer may set it aside.

**3. I1, expansions from day 0** (`out/i1`, 2,029 s; on the corrected probe):

| | Baseline, day 30 | I1, day 30 | Baseline, day 89 | I1, day 89 | Baseline, day 364 | I1, day 364 |
|---|---:|---:|---:|---:|---:|---:|
| Machinery made, k a day | 15.0 | 20.9 | 4.0 | 8.4 | 3.6 | 2.5 |
| … taken by construction, k a day | 0 | 15.5 | 9.7 | 8.5 | 2.0 | 1.5 |
| Construction materials made ÷ used | 1.85 | 0.59 | 0.40 | 0.62 | 1.50 | 1.37 |
| US construction materials price ÷ 1900 | 0.25 | 1.89 | 0.68 | 4.00 | 4.00 | 4.00 |
| World machine works, executed; unpaid | 0.55; 0 | 0.77; 0 | 0.21; 0.84 | 0.36; 0.62 | 0.26; 0.51 | 0.14; 0.35 |
| World steel works, executed; unpaid | 0.38; 0 | 0.68; 0 | 0.11; 0.90 | 0.09; 0.75 | 0.44; 0.51 | 0.69; 0.05 |
| World cement works, executed | 0.20 | 0.60 | 0.49 | 0.62 | 0.52 | 0.43 |
| Chain workers, k | 2,115 | 2,115 | 1,669 | 1,938 | 1,066 | 1,173 |
| Producers' wages unpaid, 30 days | 0.52 % | 0.50 % | 5.29 % | 5.20 % | 4.39 % | 3.77 % |
| Hungry, M | 2.9 | 1.4 | 31.7 | 22.7 | 102.6 | 109.9 |

- On day 0 the rule ordered 11,237 expansions (25.4 bn RUSD) in 0.2 s, as `open0.mjs` estimated.
- **The first month works.** The chain runs at 0.6 to 0.8 of capacity, unpaid wages do not rise,
  and the hungry halve.
- **Then construction materials bind.** The orders ask for twice their surplus, the US price
  reaches its cap by day 89, and the projects slow to their scarcest material (Q115). The
  machinery draw falls from 15.5 k a day to 1.5 k, and the machine works drop back from day 58.
- **The year ends mixed.** Unpaid wages are lower and the chain keeps 10 % more workers, but 7 M
  more people are hungry; deaths and population are the same. It is not clearly worse, so the
  series continues.
- **Fewer later orders.** Expansion orders at the month-ends fall (154 to 449 against 238 to 945),
  since the buildings with live expansions do not order again; 1,107 come on day 211 when the
  first wave completes.

**4. I2 to I5** (each on I1; I3 to I5 also on I2; run in parallel, 2,600 to 2,640 s each; I3 to
I5 in the scratch worktree with the patched `refinance.ts`). On day 0, I2 scaled the opening
machinery from 1.37 M to 0.54 M units and construction materials from 39.2 M to 22.6 M. The
opening orders are I1's in every run (11,237, 25.4 bn RUSD).

| | Baseline | I1 | I2 | I3 | I4 | I5 |
|---|---:|---:|---:|---:|---:|---:|
| Hungry on day 89 / 242 / 364, M | 31.7 / 66.4 / 102.6 | 22.7 / 64.2 / 109.9 | 24.0 / 68.6 / 141.9 | 24.0 / 68.1 / 142.0 | 24.0 / 68.4 / 139.8 | 23.9 / 71.2 / 140.4 |
| Hungry, mean of the year, M | 62.7 | **58.6** | 70.4 | 70.2 | 70.5 | 71.1 |
| Deaths on day 364, ‰ a year | 35.7 | 35.7 | 35.9 | 35.9 | 35.9 | 35.8 |
| Producers' wages unpaid, 30 days to day 89 / 242 / 364 | 5.29 / 2.18 / 4.39 % | 5.20 / 2.76 / 3.77 % | 7.59 / 1.66 / 3.24 % | 7.44 / 1.55 / 2.94 % | 10.32 / 3.45 / 4.67 % | **2.99 / 0.67 / 1.12 %** |
| World machine works, executed; unpaid, day 242 | 0.33; 0.20 | 0.54; 0.31 | 0.75; 0.08 | 0.81; 0.08 | 0.47; 0.42 | 0.90; 0.01 |
| World machine works, executed; unpaid, day 364 | 0.26; 0.51 | 0.14; 0.35 | 0.41; 0.06 | 0.15; 0.02 | 0.18; 0.56 | 0.25; 0.00 |
| World steel works, executed; unpaid, day 364 | 0.44; 0.51 | 0.69; 0.05 | 0.86; 0.12 | 0.72; 0.12 | 0.74; 0.08 | 0.34; 0.65 |
| World cement works, executed, day 89 / 242 / 364 | 0.49 / 0.39 / 0.52 | 0.62 / 0.39 / 0.43 | 0.48 / 0.42 / 0.39 | 0.48 / 0.40 / 0.54 | 0.48 / 0.40 / 0.55 | 0.48 / 0.39 / 0.43 |
| Buildings refinanced a month-end, k | 8.6 to 12.9 | 8.1 to 13.1 | 7.6 to 11.8 | 7.9 to 11.9 | 6.6 to 9.5 | 12.4 to 16.2 |
| … paid a month-end, bn RUSD | 2.5 to 6.2 | 2.2 to 6.9 | 2.6 to 6.9 | 2.7 to 5.5 | 1.3 to 4.1 | 4.3 to 8.7 |

- **I2 leaves the world clearly worse, so the series stops here, as §42.4 says.**
  - With I2, about 32 M more people are hungry than under I1 from day 270 to the year end. The
    step comes between days 240 and 270, and food falls from 0.957 to 0.950 against I1's
    0.953.
  - I3 to I5 ran on I2 at the same time, so their effect on hunger cannot be read apart from
    I2's. Their hunger is I2's within 2 M.
  - Why cutting the opening stock of machinery and construction materials raises hunger half a
    year later was not traced.
- **I3, the scarcity test, adds little.** Against I2: unpaid 1.55 % against 1.66 % on day 242,
  2.94 % against 3.24 % on day 364. The buildings it was meant for (product short, R below 1 at
  smoothed prices, §42.11 item 2) are few after day 150.
- **I4, the glut test, is worse for wages.** Owners refinance 25 to 35 % fewer buildings, and
  unpaid wages rise to 10.3 % on day 89 and 4.7 % on day 364.
- **I5 pays the most wages.**
  - Refinancing before the owner's live expansions takes 12,400 to 16,200 buildings a month-end,
    and the owners pay 4.3 to 8.7 bn RUSD a month.
  - Unpaid wages fall to a quarter of I2's by the year end (1.12 %), and the machine works are
    fully paid from day 242.
  - The expansions are not slower: orders and construction draws are I2's.
  - The steel works are 65 % unpaid on day 364 against I2's 12 %, which I did not trace.
- **What none of them moves: construction materials.**
  - In every run they are at the US cap (4 × their 1900 price) from day 89 or earlier to the year
    end, and the cement works execute 0.39 to 0.55 of their capacity.
  - The cement works are not held back by the price or cover rules: their utilisation is 1.0 from
    day 150. They are held back by inputs: on day 236 of the baseline a third of them (331 of
    1,013) have no cash, and coal is not delivered (their recipe coal funded 729 k a day, used
    543 k).
  - World coal output falls from 1.10 M a day on day 30 to 0.70 M on day 236.
  - This is the next part of the circuit, inside Q167's scope (construction materials and the
    coal they use).

**5. Recommendation.**
- **B1, expansions from day 0, is worth building.** It is the only instrument with fewer hungry
  over the year (mean 58.6 M against 62.7 M) and in the first quarter (22.7 M against 31.7 M on
  day 89). It keeps the chain running in the first two months, with unpaid wages unchanged. The
  year end is mixed (7 M more hungry than the baseline on day 364).
- **B2, the opening stock on the M1 basis, is dropped**, unless the designer wants its effect on
  hunger traced first.
- **B3 is not decided.** I5 is the strongest candidate for wages, but its measurement carries
  I2. I recommend two more runs, without I2, before choosing: I1 + I3 and I1 + I5. That is about
  45 minutes with both in parallel.
- **Construction materials need their own measurement before O2 can meet its own test** (§42.4,
  "what O2 should show"). The question is why the cement works lack cash and coal, and why coal
  output falls. In none of the runs are the chain's unpaid wages below 20 % from day 90.

**Q170. What next.**
- (a) **Build B1 now** (tests first, as §42.6). Drop B2. Run I1 + I3 and I1 + I5, then a coal and
  cement probe, and come back with B3 and the construction-materials finding.
- (b) Build B1 and B3 as I5 now. The construction-materials measurement comes after.
- (c) Stop O2 here and take the construction materials as their own O-step.

**Recommended: (a).** B1 is measured on its own, and the rest is not yet.

**Q171. I5 changes an answered rule.** F8's Q107 reserves an owner's cash for its live expansions
before it refinances a building. I5 reverses that order: an owner keeps its running buildings
before it finishes building new levels.
- (a) **Measure it on I1 (Q170 (a)) and decide with those figures.**
- (b) Keep Q107's order and drop I5.

**Recommended: (a).** Its effect on wages is the largest measured in O2, and the reversal is a
design choice for the designer.

The scratch worktree (`/home/user/fon-o2-scratch`, the patched `refinance.ts`) is kept for Q170's
runs. The outputs are in the git-ignored `packages/bench/out/`: `base2`, `i1` to `i5`, and
`o2-compare.md`.

**Q170 and Q171 answered (2026-11-28, "I approve your recommendations"): (a) and (a).** B1 is
built (tests first); B2 is dropped; I1 + I3 and I1 + I5 run without I2, then the cement and coal
probe.

### 42.12 B1 built: the opening's orders (2026-11-28)

- **Rule** (`economy/investment.ts`, `openingProfitRuns` and `runOpeningInvestment`; `day.ts`).
  - At the end of a world's first day (`World.startDayIndex`), where the profit policy is
    enabled, the investment rule runs once.
  - Each private building's opening books stand in for its `EXPANSION_PROFITABLE_MONTHS`
    profitable months. The opening month is 365 ÷ 12 × its day at opening prices: value added at
    capacity throughput, less its hired workers' paid wage and its maintenance, less the owner
    country's business profit tax.
  - The opening runs are not kept, so from the first month-end each building builds its own.
  - The orders are ordinary expansion projects: no new state, no save or protocol change. The
    day's result carries `openingInvestment`.
- **Difference from the instrument.** I1 ran the rule before the first tick and left out business
  tax. B1 runs it at the end of day 0, in the month-end slot, and deducts the tax.
- **Tests, new**, in `economy/investment.test.ts` under "S1 §42 O2: the opening's orders (B1)"
  (5):
  - the opening runs for a building at a profit, none at a loss;
  - the first day's order, with no money taken and no runs kept;
  - no order for a building at a loss or an owner without cash above its reserve;
  - the step does nothing on any later day;
  - determinism and the save round trip.
  - The fixture's workshop is made profitable or loss-making through its input's price. Its output
    is a household good, so pricing the output moved the owner's reserve.
- **Tests restated** (the same file). The opening's orders of day 0 add expansions to worlds that
  tick from day 0.
  - "the owner pays exactly the wages and materials …": the day's totals are compared with what
    every live expansion paid, not only the workshop's. The same identity now holds for all of
    them.
  - "an expansion hires in its own province first …" (Q109): the opening's orders are set aside
    before the test's single project is added.
  - "a world with a live expansion and profit runs round-trips …": the workshop's expansion is
    among the expansions, and both runs have the same number, in place of exactly one.
- **Checks so far:** `pnpm -F @century/sim typecheck` passes; `pnpm lint` passes;
  `economy/investment` 29 of 29.
- **`economy/` and `money/` in full** (48 suites, one worker, 1,394 s): 678 of 679 tests pass.
  - The failure is `money/money-calibration` "is current": `scripts/p2b/build-money-calibration.mjs
    --check` reports `calibration_1900.json` and `build_report.json` stale.
  - It fails the same way on a clean checkout of `db82ea6`, so it is not B1's.
  - Regenerated in a throwaway worktree, the outputs differ only in the last digit of eleven
    floating-point values (0.8746148860764368 against …369). This container runs Node 22.23.5, the
    designer's machine Node 24, and the check compares bytes.
  - Left as it is: the committed data is the designer's machine's. To run on the designer's
    machine.

### 42.13 The runs without I2, and the coal and cement probe (2026-11-28)

**1. I1 + I3 and I1 + I5** (scratch worktree, 2,900 s each, in parallel):

| | Baseline | I1 | I1 + I3 | I1 + I5 |
|---|---:|---:|---:|---:|
| Hungry, mean of the year, M | 62.7 | 58.6 | 58.8 | 59.5 |
| Hungry on day 89 / 242 / 364, M | 31.7 / 66.4 / 102.6 | 22.7 / 64.2 / 109.9 | 22.8 / 64.9 / 109.5 | 22.9 / 67.2 / 111.1 |
| Producers' wages unpaid, whole year | 2.84 % | 2.91 % | 2.86 % | **1.76 %** |
| … 30 days to day 89 / 242 / 364 | 5.29 / 2.18 / 4.39 % | 5.20 / 2.76 / 3.77 % | 5.19 / 2.78 / 3.39 % | 3.29 / 1.48 / 1.50 % |
| World machine works, executed; unpaid, day 242 | 0.33; 0.20 | 0.54; 0.31 | 0.48; 0.41 | 0.92; 0.00 |
| World steel works, executed; unpaid, day 89 | 0.11; 0.90 | 0.09; 0.75 | 0.09; 0.76 | 0.17; 0.59 |
| Deaths on day 364, ‰ a year | 35.7 | 35.7 | 35.7 | 35.6 |

- **I3 changes nothing measurable.** It is not built.
- **I5 cuts the year's unpaid wages by 40 %** (1.76 % against 2.91 %), to 1.5 % in the last 30 days.
  - The machine works are fully paid from day 242.
  - The hungry are I1's within 1 M on average (59.5 against 58.6), still below the baseline.
  - Deaths are the same.

**2. Coal and the cement works** (`scratch/coalprobe.mjs` on the B1 build, `out/coal-b1`, 2,605 s):

| Day | 0 | 90 | 151 | 181 | 243 | 334 |
|---|---:|---:|---:|---:|---:|---:|
| Coal made, k a day | 1,299 | 1,131 | 839 | 743 | 774 | 1,025 |
| World coal stock, M | 78.4 | 81.3 | 79.7 | 65.7 | 55.7 | 64.9 |
| Coal mines held by the cover rule, of 57 | 0 | 43 | 24 | 17 | 36 | 37 |
| Coal mines' mean staffing; ceiling | 0.98; 1.00 | 0.96; 0.98 | 0.80; 0.82 | 0.72; 0.74 | 0.81; 0.83 | 0.97; 1.00 |
| Cement works' coal, funded → used, k a day | 159 → 159 | 98 → 74 | 137 → 63 | 152 → 82 | 144 → 61 | 142 → 62 |
| Transport companies' coal, funded → used, k a day | 541 → 541 | 546 → 479 | 538 → 430 | 542 → 441 | 526 → 414 | 520 → 426 |
| Cement works with no cash, of 1,013 | 0 | 64 | 75 | 143 | 266 | 339 |
| Cement works' wages unpaid | 0 | 0.05 | 0.02 | 0.04 | 0.09 | 0.11 |

- **The coal is there, in the wrong markets.**
  - The world holds 52 to 85 M units of coal all year, 60 to 90 days of its use.
  - Yet from day 90 the cement works get 40 to 55 % of the coal they fund, and the transport
    companies about 80 %.
  - At the same time 17 to 43 of the 57 coal mines are held back by the cover rule, because their
    own markets hold coal above target. Their staffing falls to 0.72 by day 181, and world output
    from 1.30 M to 0.74 M a day.
- **So construction materials are short because coal does not reach the cement works' markets.**
  Most cement works are not short of cash: they leave only 9 to 12 % of their wages unpaid. Trade
  ships only stock above the origin's cover target, within route capacity (10 % of the smaller
  market's value added a day, data v20). Which of these holds the coal back was not measured.

**Q172. B3.**
- (a) **Build I5 as B3**: at the month-end an owner refinances its running buildings from its
  cash above its reserve before its live expansions' unpaid cost. The expansions then pay from
  what is left. This reverses F8's Q107 order (Q171).
- (b) Keep Q107's order; no B3.

**Recommended: (a).** It cuts unpaid wages by 40 % for the same hunger, with no new state.

**Q173. Coal.**
- (a) **One more probe before any rule:** coal by market (stock against target, price, what is
  funded and what arrives) and coal trade on each route (shipped, capacity, the origin's stock
  above target), on the B1 build.
- (b) Leave coal and construction materials to their own O-step after O2.

**Recommended: (a).** It is the circuit that still holds the chain back, and it is inside O2's
scope (Q167).

**Q172 and Q173 answered (2026-11-28, "I approve your recommendations"): (a) and (a).** B3 is
I5; the coal probe by market and route runs on the B1 build (`scratch/coalmarkets.mjs`).

### 42.14 B3 built: the owner's running buildings before its expansions (2026-11-28)

- **Rule** (`economy/refinance.ts`). At the month-end an owner refinances its candidates from
  its household cash above its reserve, without first reserving the unpaid cost of its live
  expansions (F8's Q107 order, reversed). The expansions pay from what is left above the reserve
  (H3) and wait for funds when nothing is. The candidate test is unchanged: I3 is not built.
  No new state.
- **Tests**, in `economy/refinance.test.ts`.
  - **Restated:** "the unpaid cost of a live expansion is reserved first" becomes "S1 §42 B3: a
    live expansion's unpaid cost is not reserved before the owner's running buildings". The same
    fixture; the building now receives its whole need (was half). The owner is then at its
    reserve, and the expansion spends nothing that day.
  - **Dropped from §42.6:** the chain fixture `capital-goods-restart.test.ts` was written for
    I3's scarcity test, which is not built.
  - `economy/refinance`: 11 of 11; `pnpm -F @century/sim typecheck` passes.

### 42.15 Coal by market and route (Q173 (a); B1 build, `scratch/coalmarkets.mjs`, 1,893 s)

30-day windows, k units a day; prices ÷ the market's 1900 price.

| Window to day | 89 | 179 | 269 |
|---|---|---|---|
| Cement works short of coal (funded → used) | Brazil 2.4 → 0; Dutch East Indies 2.3 → 0.6; Italy 3.4 → 1.8; Egypt 1.2 → 0; Korea 0.9 → 0.1 | China 41.9 → 0; Dutch East Indies 4.0 → 0; Italy 3.2 → 0; Brazil 2.4 → 0; Mexico 1.4 → 0 | China 42.1 → 0; British India 21.7 → 4.2; Dutch East Indies 3.3 → 0; Brazil 2.3 → 0; Bechuanaland 1.9 → 0 |
| … their coal made, imported, stock, price | none made (Italy none), none imported, no stock, price at its cap (4.00) | the same; China imports nothing | the same; Italy imports 11.5 |
| Coal mines held by the cover rule (mine-days held ÷ mine-days) | US 480/480 (price 0.42); Germany 180/180 (0.60); UK 160/240 (0.53); Belgium 60/60 (0.25) | UK 240/240 (0.25); Russia 240/240 (3.79); France 48/60 (0.26) | US 480/480 (1.24); Germany 138/180 (0.77); Russia 128/240 (2.52); Australia 90/90 (1.16) |
| Coal trade blocked, route-days by reason | capacity 58, funding 4, margin 3 | stock 147 | stock 30, capacity 19, margin 5 |

- **The coal sits where it is made, and the markets without mines get none.**
  - In China, British India, the Dutch East Indies, Italy, Brazil, Egypt and Korea, coal is at its
    price cap with no stock for most of the year.
  - In the United States, the United Kingdom, Germany and Belgium the mines are held back by the
    cover rule, at 0.25 to 0.77 of the 1900 price.
- **Why: trade moves goods one hop, along direct routes only** (`trade.ts`, each route between
  two markets; 329 routes, data v20).
  - China's routes go to Afghanistan, Bhutan, British India, French Indochina, Hong Kong, Korea,
    Nepal, Tibet, Taiwan, Macao and Russia. None of them has coal above its target.
  - Italy's routes go to France, Andorra, Austria, Switzerland, Eritrea, Italian Somaliland,
    Malta and Tunisia: none to the United Kingdom, which sold Italy its coal in 1900. Brazil's go
    to its South American neighbours, the Guianas and the British West Indies.
  - A market re-exports only stock above its own cover target, so coal cannot pass through a
    short neighbour. No coal shipment into China was even blocked: the dispatcher never had any to
    send.
- **So the cement works of these markets were placed on imports the trade network cannot
  deliver.** P5b's placement assumed them: the opening stock gives an importer (demand − output)
  × the transit days to the nearest surplus market, by any path. The restart of construction
  materials depends on this, not on refinancing.
- **This is the trade system** (E6a, the route data of P2 and P5b, D-174 item 3), not one of
  O2's rules. It is recorded here and asked as Q174.

**Q174. Coal and long-distance trade.**
- (a) **Record it, and make it the next O-step after O2's close** (O2 closes with B1 and B3). The
  measurement is above. The candidate fixes are data and rules of the trade system: sea routes
  between the coal exporters and their 1900 customers, or trade over more than one hop. Each
  needs its own plan.
- (b) Take it inside O2 now, as a plan note with instruments, before O2 closes.

**Recommended: (a).** O2's own rules are measured and built. This one changes how every good
crosses the world, and needs its own plan and data review.

### 42.16 O2 measured and checked (2026-11-28)

**One year of the build** (B1 + B3, `yearProbe.js`, `out/b13`, 2,037 s), seed 20261023:

| | `db82ea6` (`out/base2`) | I1 + I5 (instrument) | Build |
|---|---:|---:|---:|
| Hungry, mean of the year, M | 62.7 | 59.5 | **59.2** |
| Producers' wages unpaid, whole year | 2.84 % | 1.76 % | **1.75 %** |
| … 30 days to day 89 / 242 / 364 | 5.29 / 2.18 / 4.39 % | 3.29 / 1.48 / 1.50 % | 3.67 / 1.24 / 1.57 % |
| Hungry on day 89 / 242 / 364, M | 31.7 / 66.4 / 102.6 | 22.9 / 67.2 / 111.1 | 23.7 / 66.7 / 109.7 |
| World steel works, executed; unpaid, day 242 | 0.81; 0.29 | 0.96; 0.02 | 0.94; 0.01 |
| World machine works, executed; unpaid, day 242 | 0.33; 0.20 | 0.92; 0.00 | 0.47; 0.47 |
| Deaths on day 364, ‰ a year; population, M | 35.7; 1,598.4 | 35.6; 1,598.4 | 35.6; 1,598.4 |

- The build gives the instrument's year. The chain's figures differ on single days, because B1
  orders at the end of day 0 and deducts business tax, where I1 ordered before the first tick.
- **Against "what O2 should show"** (§42.4):
  - "At least half of capacity in the first quarter" is met at day 30 (machine works 0.70, steel
    works 0.61 of capacity; the baseline 0.55 and 0.38), not after. At day 58 the machine works
    run at 0.18 and the steel works at 0.58; at day 89 at 0.36 and 0.11.
  - "No chain definition above 20 % unpaid from day 90" is **not met**. At day 364 the steel
    works are 36 % unpaid, the copper mines 96 %.
  - "Machinery's makers run again within two month-ends of a shortage" is not met everywhere.
  - "The general figures no worse": met over the year (hungry 59.2 against 62.7 M; unpaid 1.75
    against 2.84 %; deaths equal). The year-end day is worse (109.7 against 102.6 M hungry).
  - What remains is construction materials, held back by coal that trade cannot carry (§42.15,
    Q174).

**Cost** (handbook §6; `perfPhases 0 32`, three runs each, alone, Node 22.23.5, 4,096 MB heap, a
4-core Linux container):

| | `db82ea6` | Build |
|---|---|---|
| Mean day, first month (runs) | 1,684 / 1,543 / 1,501 ms, median **1,543** | 1,976 / 1,724 / 1,701 ms, median **1,724** (+11.7 %) |
| Worst day (day 31) | 6,066 / 4,972 / 5,171 ms, median 5,171 | 6,210 / 5,542 / 5,223 ms, median 5,542 (+7.2 %) |
| Construction phase, mean ms a day | 0.06 | 181 |
| Investment phase, mean | 5.8 | 15.1 |
| Refinance phase, mean | 6.9 | 6.8 |

- The first month is 11.7 % slower, against the S1 budget of 10 %. Almost all of it is the
  construction phase running the 11,237 opening expansions from day 0. The baseline pays the
  same phase from day 59, when its 6,074 orders go live, so the yearly figure should be smaller;
  I did not measure a year's cost.
- The opening step itself runs once (0.2 to 0.5 s on day 0). B3 does not change the refinance
  phase's cost.
- No daily loop was added. The construction phase's cost per live project is unchanged (§41.5
  notes its idle-worker scan).

**Checks.**
- Passed: `pnpm typecheck` (exit 0); `pnpm lint` (371 files); `pnpm run check:sim-deps`
  (0 cycles); `pnpm audit:branding`; `pnpm audit:monetary`; `node scripts/docs/decisions-index.mjs
  --check` (175 decisions).
- `pnpm -F @century/app build:worker`, then `pnpm run check:worker`: "worker bundle is current".
- `pnpm map:atlas:check`: not needed (no token or map change). `pnpm app:export`: not run (no app
  change).
- **The full `pnpm test`** (alone, 3,825 s): 1,705 of 1,716 tests pass (118 of 126 suites). Every
  failure is expected:
  - the six hash pins left for Q6: `determinism/perf-hash-equality` (its 60 days run, only the
    hashes differ), `architecture/naming-audits`, `determinism/replay`,
    `population/calibration`, `determinism/tick-validation` and
    `serialization/economy-roundtrip`;
  - `data/world-1900`'s cotton and wool, the Russian and Italian mills and the protocol-22
    snapshot bound, to be measured again after O2 to O4 (Q163);
  - `money/money-calibration`'s P2b `--check`, which fails the same way on `db82ea6` in this
    container (§42.12).
- The scratch worktree `/home/user/fon-o2-scratch` (the I3 to I5 patch of `refinance.ts`) is
  removed; nothing of it was committed. The probes and outputs stay in the git-ignored
  `packages/bench/scratch/` and `packages/bench/out/` of this container.

**O2 closes with B1 and B3** (D-175). The S1 acceptance is not claimed. Next by §41.12: O3 (service
prices at local wages) and O4 (the inventory rule's price cycle). The coal and trade finding waits
for Q174.

**Q174 answered (2026-11-28, "I approve your recommendation"): (a).** Coal and long-distance
trade become their own O-step, **O5**, the next one after O2. It starts with its own plan note; O3
and O4 follow, in §41.12's order.

## 43. O5 plan note: coal and long-distance trade (2026-11-28, before any change)

Assigned: O5, coal and long-distance trade (§42.15, Q174 (a)). This is the plan handbook §5 asks
for. **No code is changed until it is approved.**

**Where it was measured.** On the designer's machine: Windows 11 Pro, Node 24.22.1. The branch
`claude/statecraft-s1-coal-trade-o5`, from the O2 head `1880f55` (draft PR #1, not merged). The
figures of §43.2 are read from the committed data (data v20) by two git-ignored scripts that
build no world and run no tick: `scratch/o5static.mjs` and `scratch/o5routes.mjs`. Their outputs
are beside them (`*.out.md`). §43.3 is a one-year run of `yearProbe.js`.

### 43.1 What the code does, checked against §42.15 and the brief

1. **Dispatch** (`economy/trade.ts`, `dispatchTrade`). For each route in id order, both
   directions, each good:
   - what can leave is the lots of operational buildings located in the origin market, less
     the origin's cover target (T × smoothed offtake);
   - it leaves when the destination's posted price is above 1.05 × (origin price + freight +
     duty) (`TRADE_MIN_MARGIN_RATE`), within the route's capacity, the in-transit cap and the
     shipper's cash;
   - each lot is its own consignment, and it arrives after ceil(distance units) days.
2. **Correction to §42.15: a market never re-exports.** §42.15 says a market re-exports only
   stock above its cover target. In the code an imported lot stays owned by the foreign shipper,
   and only lots of buildings located in the origin may leave (`trade.ts` lines 515 to 518:
   "re-export/entrepôt trade is not modeled in E6a"). The cover deduction applies to the domestic
   producers' lots, and the target counts the market's whole offtake, including what imports
   serve. So nothing passes through a market, short or not.
3. **Correction to the brief: P5b did not size imports "by any path".** `scripts/p5b/placement.mjs`
   (`closest`, lines 1164 to 1171) looks at **direct neighbours only**: a neighbour with a surplus
   of the good; else any neighbour that makes it; else 60 days. China's coal import stock was
   sized from British India, itself short by 53 k t a day; Italy's from Austria, short by 8 k.
   No step of P5b checks that a supplier can reach an importer. The placement assumes the import,
   and the trade network was never asked to deliver it.
4. **Freight and transit.** Every good's `transportCostPerUnit` is 0.5 % of its world base price
   per distance unit (1,000 km): coal 0.090 RUSD a tonne per 1,000 km against a base price of
   18.01. Freight is bought as transport services at the origin's posted price. Transit is one
   day per 1,000 km.
5. **Two limits a longer trade would meet.** Route capacity is 10 % of the smaller market's value
   added a day (P5b `route-capacity-share`), times the infrastructure factor. In-transit
   consignments are capped at 4,096 (`MAX_TRADE_SHIPMENTS`); at the cap a shipment is blocked as
   "capacity". Longer transits hold more consignments at once.

### 43.2 What the data shows (no tick)

**1. Imports with no supplier next door, by good** (P5b's placement balance, output − demand by
market; RUSD at world base prices; `o5static.out.md`):

| Good | Import need, M RUSD a day | … with a surplus neighbour | … only over two or more hops | Share over 2+ hops |
|---|---:|---:|---:|---:|
| Machinery | 30.50 | 14.41 | 16.09 | 53 % |
| Coal | 8.27 | 3.24 | 5.03 | 61 % |
| Coffee, tea, cocoa | 12.62 | 8.43 | 4.18 | 33 % |
| Kerosene | 6.84 | 2.68 | 4.16 | 61 % |
| Cotton | 11.61 | 8.48 | 3.12 | 27 % |
| Silk | 3.33 | 1.04 | 2.29 | 69 % |
| Rubber | 2.20 | 0.71 | 1.49 | 68 % |
| Steel | 2.51 | 1.18 | 1.33 | 53 % |
| Jewellery | 2.26 | 0.96 | 1.30 | 57 % |
| Tin; nitrates | 1.11; 0.82 | 0.15; 0 | 0.96; 0.82 | 87 %; 100 % |
| All 41 storable goods | 127.49 | 83.31 | 44.18 | 35 % |

- Food is mostly served next door: grain 10 %, sugar 3 %, food products 1 % over 2+ hops.
- Machinery is the largest stranded import: China needs 10.46 M RUSD a day of it, and its nearest
  surplus is Germany, two hops away. So the O2 chain's export market depends on O5 too.

**2. Coal.**
- The placement has four exporters: the United Kingdom (253.2 k t a day of surplus), Germany
  (109.8 k), the United States (76.1 k) and Belgium (20.2 k), 459 k in all. 110 markets import the
  same 459 k. 180 k of it is in markets with a route to an exporter.
- 52 importers with a sea coast have no route to an exporter. They need 256.7 k t a day. The
  largest: China 86.3 k, Italy 38.0 k, Japan 23.7 k, Spain 15.0 k, the Dutch East Indies 11.7 k,
  Argentina 9.1 k, Sweden 8.0 k, Brazil 6.8 k.
- 16 landlocked importers have none either (22.3 k t a day; Switzerland 10.3 k, Ethiopia 3.1 k, the
  Sokoto Caliphate 2.5 k). Only trade over more than one hop can reach them.

**3. The route graph's distances are border to border, not producer to consumer.** P2
(`build-province-scenario.mjs`, lines 504 to 620) measures a route between the closest provinces of
the two markets: neighbouring labels for a land border, the closest "coastal" labels for a sea
link. A market is one price zone with no distance inside it. So:
- **Paths cross whole markets for free.** Germany → Russia → China is 1.0 unit (two land routes of
  0.5), two days. Germany → Austria → Italy is 1.0. Portugal touches China through Macao (0.5).
- **Small dependencies make short sea links between distant home markets.** Germany–United States
  is a sea route of 0.5 units with 13.5 M RUSD a day of capacity (the Northern Marianas, in
  Germany's market, beside Guam, in the United States'); Germany–Tonga 0.5; the United
  Kingdom–Persia 0.5. Measured by P2's rule, a new United Kingdom–Argentina route would be 629 km
  (the Falklands to Tierra del Fuego) and Germany–China 2,656 km (Palau to Fujian).
- **"Coast" is any border with no neighbour in the map files** (`b = −1`, 389 border rows). It
  includes landlocked provinces: Basel-Stadt, Aosta, Alsace, Luxembourg, Western Mongolia,
  Xinjiang, Misiones. This already shapes some of today's 149 sea routes.
- Measured between home coasts only (the rule P2 already uses for the imperial lines, line 559),
  the candidate routes of J1 below are 1.0 to 15.6 times longer: Germany–China 4,648 km,
  the United Kingdom–China 5,914 km, the United Kingdom–Argentina 9,798 km. Sailing distances are
  longer again; the Suez route from Britain to Shanghai is roughly 19,000 km (my recollection,
  not sourced).

So trade over several hops on today's graph would carry German coal to China in two days for
0.09 RUSD a tonne. It would relieve the shortage measured in §42.15 for a wrong reason, and every
other good would cross continents the same way.

**4. The local band admits some exporters and not others.** An importer pays at most 4 × its own
1900 price (D2). At the exporter's 1900 price, with freight at J1's distances and no duty, the
importer's cap ÷ (1.05 × landed cost) is (`o5routes.out.md`):

| Importer (1900 price multiplier) | United States | United Kingdom | Germany | Belgium |
|---|---:|---:|---:|---:|
| China (0.235) | 0.87 | 0.94 | 1.24 | 1.06 |
| British India (0.232) | 0.86 | 0.93 (today's route) | 1.23 | 1.05 |
| Brazil (0.218) | 0.82 | 0.87 | 1.13 | 0.98 |
| Korea (0.253); Dutch East Indies (0.264) | 0.94; 0.99 | 1.01; 1.08 | 1.32; 1.43 | 1.13; 1.16 |
| Italy (0.539); Japan (0.368); Egypt (0.311) | 2.00; 1.37; 1.14 | 2.23; 1.46; 1.28 | 2.93; 1.90; 1.67 | 2.52; 1.63; 1.43 |

- Below 1, coal cannot be sold there while the exporter's price is at its 1900 level. China,
  British India and Brazil can take German coal (Germany's 1900 price is 12.57, the UK's 16.52),
  and British or American coal only while those prices are below their 1900 level, as they are
  now under the cover rule.
- The cause is the poor markets' opening price level: every good opens at 0.22 to 0.26 of the
  world price there, tradables included. D-174 item 7 (O3) is to raise tradables' opening
  prices. O5's measurement in these markets therefore depends on O3, and I report it apart.

**5. The placement's coal trade is the model's own, not 1900's** (my recollection, not sourced;
for orientation only):
- the placement's China needs 31.5 M t a year of imported coal (cement and brick works 42 k t a
  day of it, §42.15); China's coal imports around 1900 were, I believe, a few million tonnes at
  most, mostly from Japan;
- the placement has Japan importing 23.7 k t a day; Japan exported coal in 1900 to Shanghai, Hong
  Kong and Singapore;
- the placement's UK surplus is 92 M t a year; the UK's 1900 exports with bunkers were, I believe,
  near 60 M t.

So routes taken from 1900's coal trade would not match the flows the placement needs: China's
1900 supplier, Japan, is short in the model. Routes for the placement's own flows are consistent
with the model and are not history. Q177 asks which.

### 43.3 The baseline: the O2 head, one year

`node --max-old-space-size=6144 dist/yearProbe.js --days 365 --out out/o5-base`, seed 20261023,
alone on the machine, 998 s. Summed by `scratch/o5sum.mjs`. The O2 build's year of §42.16
(`out/b13`, the cloud container, Node 22.23.5) is beside it:

| | O2 build, cloud (§42.16) | O2 head, this machine |
|---|---:|---:|
| Hungry, mean of the year, M | 59.2 | 59.5 |
| Hungry on day 89 / 242 / 364, M | 23.7 / 66.7 / 109.7 | 23.7 / 66.4 / 110.8 |
| Producers' wages unpaid, whole year | 1.75 % | 1.74 % |
| … 30 days to day 89 / 242 / 364 | 3.67 / 1.24 / 1.57 % | 3.67 / 1.22 / 1.49 % |
| World machine works, executed; unpaid, day 242 | 0.47; 0.47 | 0.45; 0.47 |
| World steel works, executed; unpaid, day 242 | 0.94; 0.01 | 0.92; 0.02 |
| Deaths on day 364, ‰ a year; population, M | 35.6; 1,598.4 | 35.6; 1,598.4 |

- The two agree to day 89 and then drift by up to 1 M hungry. Where they part was not traced.
  The same commit gave last-digit differences in P2b's output under Node 22 and Node 24
  (§42.12), which may be the cause. This run is O5's baseline.

The coal and construction circuit (day 30 / 89 / 150 / 242 / 364):

| | 30 | 89 | 150 | 242 | 364 |
|---|---:|---:|---:|---:|---:|
| Coal made, k t a day | 1,147 | 1,161 | 980 | 814 | 986 |
| World coal stock, M t | 77.7 | 81.0 | 79.2 | 55.7 | 69.0 |
| Coal mines held by the cover rule, of 57 | 32 | 43 | 21 | 39 | 48 |
| Coal price ÷ 1900: United States / United Kingdom / Germany | 0.73 / 0.60 / 0.90 | 0.42 / 0.53 / 0.60 | 0.38 / 0.25 / 0.38 | 2.27 / 0.66 / 0.74 | 0.41 / 0.84 / 0.55 |
| US construction materials price ÷ 1900 | 0.80 | 4.00 | 4.00 | 4.00 | 4.00 |
| Construction materials, world made ÷ used | 3.01 | 1.17 | 2.09 | 2.06 | 1.90 |
| World cement works, executed ÷ capacity | 0.52 | 0.59 | 0.47 | 0.38 | 0.40 |
| World machine works, executed; unpaid | 0.70; 0.00 | 0.36; 0.68 | 0.53; 0.40 | 0.45; 0.47 | 0.15; 0.02 |
| World steel works, executed; unpaid | 0.61; 0.00 | 0.11; 0.76 | 0.18; 0.71 | 0.92; 0.02 | 0.55; 0.29 |

- Construction materials are at their cap in the United States from day 89 while the world makes
  twice what it uses: the shortage is local, as coal's is.
- By the year end 48 of the 57 coal mines are held by the cover rule.
- The coal by market and route of §42.15 is not in `yearProbe.js`; it waits for the probe
  (Q181).

### 43.4 The instruments (scratch; never committed)

Each is one year of `yearProbe.js` with the coal-by-market and route probe of §42.15, run one at
a time on this machine and compared with §43.3. A run that leaves the world clearly worse stops
the series, and I report.

**J1, sea routes from the coal exporters to their customers (candidate (a), a data change).**
- **Rule.** Before the first day, the hook adds a sea route between each of the four exporters
  and each of the 52 importers with a sea coast and no route to one: 208 routes, 329 → 537.
  - Distance: between home coasts, as P2's imperial lines (§43.2 item 3); an importer with no
    home territory (a dependency market) uses its own coasts.
  - The 16 landlocked markets that P2's flag calls coastal are left out, listed by hand in the
    probe (Switzerland, the Transvaal, Ethiopia, the Sokoto Caliphate, Serbia, Bolivia,
    Afghanistan, Nepal, Bukhara, Paraguay, Khiva, Wadai, Tibet, the Orange Free State, Darfur,
    Andorra).
  - Capacity: P5b's rule, 10 % of the smaller market's value added a day.
  - The routes are world data like any other: trade uses them for every good.
- **Goods besides coal** (`o5routes.out.md`; need with no surplus neighbour today that gains one
  on these routes, M RUSD a day): machinery 15.24 of 16.09, coal 4.62 of 5.03, coffee, tea and
  cocoa 2.26 of 4.18, cotton 2.18 of 3.12, silk 1.60 of 2.29, steel 1.25 of 1.33, kerosene 1.23 of
  4.16, jewellery 1.18, bast fibre 0.82, tin 0.77, rubber 0.73, nitrates 0.42, sugar 0.32, grain
  0.30. Every good may also move both ways on them where prices allow, food included.
- **Form.** Bench-only: the probe's hook appends the routes (ids in order, lower market id first).

**J2, trade over more than one hop (candidate (b), a rule change in `trade.ts`).**
- **Rule.** After today's one-hop pass, a second pass ships what is still above the origin's
  cover target to markets with no direct route, along the shortest path of the route graph:
  - landed cost = origin price + freight over the whole path + the destination's duty (goods in
    transit pay no duty on the way);
  - every leg's capacity is used, shared with the one-hop pass;
  - transit = the sum of the legs' days; the consignment records only its origin, destination
    and arrival, as today, so there is no new state;
  - order: by good id, origin id, then destinations by margin, highest first, ties by id.
- **Distance through a market.** Because of §43.2 item 3, each market a path passes through adds
  the great-circle distance between the provinces where the two legs meet it (the province pairs
  P2's rule measured each route between, recomputed by the probe from the map). Without it, the
  path is border to border.
- **Goods besides coal.** Every tradeable good: the 44.18 M RUSD a day of need over two or more
  hops in §43.2 item 1, food included.
- **Form.** A patch to `trade.ts` in a scratch worktree, removed afterwards.

**J3, both** (J1 + J2).

**What each run records**, besides §43.3's table:
- coal by market: funded, used, made, imported, stock against target, price ÷ 1900, in the
  importers of §43.2 item 2 and the four exporters;
- the coal mines held by the cover rule, and the exporters' coal price;
- construction materials: price ÷ 1900 and the cement works' executed share, world and in China,
  British India, Italy and the United States;
- machinery and steel imports into China and Japan;
- food: exports from China and British India and their hungry (§41.12 item 4: trade already takes
  food out of hungry markets, and J2 would reach further);
- trade: consignments in transit against the cap of 4,096, blocked route-days by reason, the
  trade dispatch phase's time a day.

**What O5 should show** (proposed; Q175 to Q180 can change it):
- In the importers of §43.2 item 2, the cement works get at least 80 % of the coal they fund from
  the third month (§42.15: 0 to 25 %).
- Construction materials fall below their cap in the United States by mid-year, and the world's
  cement works execute at least 0.8 of capacity (now 0.4 to 0.5).
- The four exporters' coal mines are held by the cover rule on fewer than a quarter of their
  mine-days (§42.15: most of them).
- The general figures no worse than §43.3: the hungry over the year, producers' unpaid wages,
  deaths; and no rise in China's or British India's hungry.
- The trade dispatch phase within the S1 day budget, and in-transit consignments below the cap.

### 43.5 What I expect to build after the instruments

Each is subject to its instrument and the questions. I will report the instruments' table and a
recommendation before building.

- **B-a, sea routes (if J1 holds).** A sea-route rule in P2's generator
  (`scripts/p2/build-province-scenario.mjs`), with home-coast distances for the new routes. Data
  `m3-economy-v20` → `v21`, regenerated with P2 → P2b → P5 → P5b run directly, then each `--check`,
  `scenario:build`, `build:libs`, the app's `build:worker` and the bench build. Which pairs get a
  route is Q177.
- **B-b, paths (if J2 holds).** The path pass in `trade.ts`. The distance through a market needs
  each route's meeting provinces: two new fields on each route in the data, and on `TradeRoute`,
  which is saved state, so world schema 39 → 40. Or a table of crossing distances computed from
  the data at load. Q179.
- **Not in O5:**
  - the poor markets' opening price level (O3, D-174 item 7);
  - sailing distances for today's routes, and the coast flag of §43.2 item 3 for today's routes
    (Q178);
  - freight by good (Q180);
  - the placement's coal trade against 1900's (§43.2 item 5): it is P5b's balance, for a later
    re-placing (Q164 (c)).

### 43.6 Tests first

- **B-a.** The generator's `--check`. Route counts are pinned in tests (for example
  `data/world-1900`); every expectation that changes is listed here, and I ask before changing
  one.
- **B-b**, in `economy/trade.test.ts`, new tests "S1 §43 O5":
  - a cause-isolating fixture: three markets in a line, A with surplus coal, C short of it, B
    with neither. One hop: nothing reaches C. With the path pass: C receives coal; the freight is
    that of both legs and the crossing of B; transit is the sum of the legs' days;
  - each leg's capacity is used: a full A–B leg stops the A–C shipment;
  - a market B holding coal below its target is still crossed (goods in transit are not B's
    stock);
  - conservation: goods in lots and in transit, and money, before and after;
  - determinism and a save round trip with consignments on a path in transit.
- Pins, bands and tolerances: none is changed without asking. The hash pins move again and stay
  for Q6.

### 43.7 State, save, data and protocol

- **J1 to J3:** none; they are instruments.
- **B-a:** data v21; no schema change (more rows of the same table).
- **B-b:** no new consignment state. The crossing distance either adds two fields to each route
  (schema 39 → 40, data v21) or is computed at load (no schema change). No protocol change.
- **`SIM_VERSION`:** bumped once at S1's close if S1 has not bumped it already (handbook §5).

### 43.8 Cost

- Today's dispatch visits 329 routes × 2 directions × 57 goods, 37.5 k tests a day.
- **J1:** 537 routes, 61.2 k tests (+63 %).
- **J2:** one shortest-path table (114 markets; the routes do not change within a day, so it can
  be built once per dispatch; its cost is measured), then for each good only the origins with stock above target and the
  destinations without a route: at most 57 × 114 × 113 = 734 k tests, most of them stopped at the
  first (no stock). Measured as the trade dispatch phase (`perfPhases 2 12`) and over the year.
- No loop over blocks, buildings or provinces is added (handbook §4, AGENTS.md §8).

### 43.9 Steps

1. The designer's answers, recorded in §43.10.
2. The baseline (§43.3).
3. J1, J2 and J3, one year each, one at a time. Results go here; I stop if a run leaves the world
   clearly worse.
4. A short note with the table and what to build. **Stop for the designer.**
5. B-a and/or B-b, as chosen: tests, code or generators, typecheck and the touched suites. Commit.
6. One year of the build; then the full suite alone, typecheck, lint, `check:worker`,
   `check:sim-deps` and the audits. Results go here. Commit.
7. Records: a decision entry (D-176), the decisions index, §41.12.

Each step leaves typecheck and the touched suites green.

### 43.10 Questions

**Q175. The instruments.**
- (a) **J1, J2 and J3 as §43.4, one at a time** (about 40 minutes each here).
- (b) Also J2 on today's distances, without the crossing, to show how much of its effect is the
  border-to-border distance.
- (c) J1 only; trade over several hops is left out of O5.

**Recommended: (a).** J2 without the crossing is known from §43.2 item 3 to move goods across
Russia for free, so its year would not tell us what to build.

**Q176. The distance of J1's routes.**
- (a) **Home coasts, great circle**, as P2's imperial lines.
- (b) Sailing distances from a source (Q178).
- (c) P2's rule as it is, the closest "coast" of each market.

**Recommended: (a) for the instrument.** (c) gives routes of 0.6 to 3 thousand km through small
dependencies and landlocked "coasts". (b) needs data; it is worth asking only if J1 holds.

**Q177. Which pairs get a route.**
- (a) **The placement's flows:** each coal exporter of P5b's balance to each importer with a sea
  coast and no route to one (J1's 208). Consistent with the model; not history.
- (b) 1900's trade: the routes along which coal (and other goods) actually moved, from sourced
  bilateral trade (Q178). Closer to history, but China's 1900 supplier, Japan, is short in the
  model (§43.2 item 5), so China would stay unserved until P5b is re-placed.
- (c) A general rule for every good: each coastal market linked to its nearest coastal market
  of each of the few largest 1900 shipping nations (the hubs). Wider than coal.

**Recommended: (a) to measure**, and to decide between (a) and (b) for B-a with J1's figures.

**Q178. Sources the route data would need** (only if B-a uses (b) of Q176 or Q177; nothing is
downloaded before your answer, and I do not know the licence terms of the last two):
- sailing distances: US National Geospatial-Intelligence Agency Pub. 151, *Distances Between
  Ports* (a US government work); its routes are modern, so 1900 needs the Suez Canal (1869) and the
  Kiel Canal (1895) and no Panama Canal (1914);
- the United Kingdom's coal exports by destination, 1900: the *Annual Statement of the Trade of the
  United Kingdom* for 1900 (HMSO), or the *Statistical Abstract for the United Kingdom*;
- Germany's: the *Statistisches Jahrbuch für das Deutsche Reich*, 1901; the United States':
  *Commerce and Navigation of the United States*, 1900; world coal by country: *The Mineral
  Industry*, vol. IX (1900);
- bilateral trade of every good, 1900: the RICardo and CEPII TRADHIST databases. I would ask about
  their licences before using either.
- **The coast flag:** the map files' `b = −1` borders mix coasts with borders to land outside the
  files. A true coast flag would come from the map's land and sea polygons (P1's data), not a new
  source. Fixing it changes today's sea routes and every good's trade: a separate step, not in O5
  unless you choose it.

**Q179. The crossing distance for B-b.**
- (a) **Two fields on each route**, the provinces it was measured between, written by P2 (schema
  39 → 40, data v21).
- (b) A crossing table computed at load from the map data. No schema change, but the simulation
  would read map geometry it does not read today.

**Recommended: (a)**, asked now only because J2 needs the same numbers; the choice waits for J2.

**Q180. Freight.** Every good pays 0.5 % of its world base price per 1,000 km, and ships cover
1,000 km a day. In 1900 ocean freight was a large part of coal's delivered price (my
recollection, not sourced).
- (a) **Keep it in O5 and record it.** O5 measures where goods can go, not what carrying costs.
- (b) Freight by good (bulk against value) inside O5. It needs a source and changes every good.

**Recommended: (a).** It is a calibration, after the network can carry the trade at all.

**Q181. The tools and the money check.**
- The scratch probes of §42.15 (`coalmarkets.mjs`, `coalprobe.mjs`, `o2inst.mjs`,
  `o2compare.mjs`) were not in `packages/bench/scratch/` when I wrote this. The instruments need
  them, or I write the coal probe again from §42.15's description.
- **P2b's check passes on this machine.** `node scripts/p2b/build-money-calibration.mjs --check`,
  run alone after the baseline, on the O2 head with Node 24.22.1: "P2b calibration is current",
  exit 0. So the failure of §42.12 and §42.16 is the cloud container's Node 22, as you thought,
  and not the commit. (I ran the script, not the jest suite that calls it.)
- Nothing is pushed: this plan is committed on `claude/statecraft-s1-coal-trade-o5` only, a local
  branch from PR #1's head.
- (a) **I use your probes once they are in `scratch/`, and push this branch** (a new branch on the
  remote; PR #1 is left as it is).
- (b) I write the coal probe again; the branch stays local until O5's instruments are done.

**Recommended: (a).** The probes of §42.15 make J1 to J3 comparable with O2's figures, and a pushed
branch keeps the plan off this machine alone.

**Q175 to Q181 answered (2026-11-28, "Approve as recommended"): (a) to each.** J1, J2 and J3 as
§43.4, one at a time (Q175); J1's routes measured between home coasts, great circle (Q176); the
placement's flows to measure, with the choice between (a) and (b) for B-a made on J1's figures
(Q177); no source is fetched (Q178); the crossing distance's form waits for J2 (Q179); freight is
kept as it is in O5 and recorded (Q180); the designer's probes are used once they are in
`scratch/`, and this branch is pushed, PR #1 left as it is (Q181). Next: step 3, the instruments.

### 43.11 Step 3: J1 measured, and the series stopped (2026-11-28, no simulation code committed)

**The tools.** The probes of §42.15 were still not in `scratch/`, so I wrote the coal probe again
from §42.15's description (Q181 (b) in effect):
- `packages/bench/src/yearProbe.ts` takes a second optional hook, `afterDay`, that reads the
  world and the day's result after each day. It is bench-only and must not change the world. Its
  rows are unchanged: the probed baseline below matches §43.3's run line for line (for example
  day 126: 73.9 M hungry, 2.47 % unpaid in both).
- `scratch/o5inst.mjs` (git-ignored) drives `runYearProbe` with `--mode base|j1|j2|j3`:
  - it adds J1's routes before the first day, or switches on J2's path pass;
  - it writes the coal probe in 30-day windows (`<out>.coal.md`, `<out>.coal.json`) for China,
    British India, Italy, Japan, Spain, the Dutch East Indies, Brazil, Egypt, Korea, Argentina and
    the four exporters.
- `scratch/o5va.mjs` recovers each market's covered value added from P5b's coverage by territory.
  It reproduces the capacity of all 329 routes at P5b's share of 0.1 (0.0999996 to 0.1000001), so
  J1's capacities follow P5b's rule exactly.
- J2's path pass is a patch to `trade.ts` in a scratch worktree (`../century-o5`, detached at this
  branch, never committed). The meeting places it recomputes from the map match P2's distance on
  all 329 routes. A three-day smoke test ships goods over paths (grain 37 k t a day, cotton, silver).
- The blocked-trade counts are the dispatcher's diagnostics, capped at 64 a day for all goods
  together (`MAX_TRADE_BLOCKED_DIAGNOSTICS`). They are a sample.

**Runs** (seed 20261023, this machine, one at a time): the probed baseline, `out/o5-pbase`,
1,060 s; J1, `out/o5-j1`, 974 s. Summed by `scratch/o5sum.mjs` (`out/o5-base` is §43.3's run,
identical to `o5-pbase`):

| | Baseline (§43.3) | J1 |
|---|---:|---:|
| Hungry, mean of the year, M | 59.5 | **98.0** |
| Hungry on day 89 / 242 / 364, M | 23.7 / 66.4 / 110.8 | **62.3 / 130.1 / 165.9** |
| Producers' wages unpaid, whole year | 1.74 % | 1.87 % |
| Deaths on day 364, ‰ a year; population, M | 35.6; 1,598.4 | 36.2; 1,596.6 |
| Coal made, k t a day, day 30 / 89 / 150 / 242 / 364 | 1,147 / 1,161 / 980 / 814 / 986 | 1,200 / 1,241 / 1,254 / 1,028 / 830 |
| World coal mines, executed ÷ capacity, same days | 0.88 / 0.89 / 0.84 / 0.91 / 0.75 | 0.92 / 0.95 / 0.98 / 0.96 / 0.93 |
| World cement works, executed ÷ capacity, same days | 0.52 / 0.59 / 0.47 / 0.38 / 0.40 | 0.79 / 0.48 / 0.90 / 0.90 / 0.69 |
| US construction materials price ÷ 1900, same days | 0.80 / 4.00 / 4.00 / 4.00 / 4.00 | 0.65 / 2.03 / 4.00 / 4.00 / 4.00 |
| Mean day, ms (median; 95th percentile) | 2,712 (2,470; 4,227) | 2,659 (2,419; 4,131) |

Against what O5 should show (§43.4):

| Test | Baseline | J1 | Met? |
|---|---:|---:|---|
| Importers' cement works: coal used ÷ funded, from day 90 (10 importers) | 0.13 | 0.53 | no (≥ 0.8) |
| US construction materials below their cap by mid-year | at the cap from day 89 | at the cap from day 150 | no |
| World cement works ≥ 0.8 of capacity | 0.39 to 0.64 a window | 0.88 to 0.95 in the windows to days 149 to 239; 0.42 to 0.62 after | for 4 months |
| Exporters' coal mine-days held by the cover rule | 0.67 | 0.75 | no (< 0.25) |
| Hungry, unpaid wages, deaths no worse; China's and British India's hungry no higher | — | hungry +65 %; China 0.4 → 31.0 M by day 89, 47 M at the year end | **no** |
| In-transit consignments below the cap of 4,096 | max 2,439 | **at 4,096** in the windows to days 119, 149 and 364 | no |
| Trade dispatch within the day budget | — | the mean day is unchanged | yes |

**What J1 shows.**
1. **The routes carry coal.** China imports 9.6 M t in the year (none in the baseline), Italy
   74 to 83 k t a day from the second quarter, Spain, Japan, Egypt and Argentina also import. The
   importers' cement works get 53 % of the coal they fund from day 90, against 13 %. The world's
   coal mines run at 0.93 to 0.98.
2. **They also take China's food out.** China's food exports are 674 M RUSD in the first 89 days,
   against 168 M in the baseline (8.5 M RUSD a day in the window to day 89, against 1.2 M).
   China's hungry rise from 0.4 M to 31.0 M by day 89 and stay at 33 to 48 M for the rest of the
   year. China accounts for 31 of the 39 M more hungry on day 89, and about 45 of the 55 M more at
   the year end. The Dutch East Indies (+4 M), Korea and Egypt (+1 to 2 M each) follow.
   - **Why:** China's prices open at 0.235 of the world's (§43.2 item 4). Every new route joins it
     to a market whose food is worth about four times as much. The cover rule keeps the origin's
     stock target, not what its households can buy: the margin test alone decides, and China's
     farms sell abroad. This is the effect §41.12 item 4 recorded on the old routes, at a larger
     scale.
3. **The in-transit cap binds.** Long routes hold consignments for up to 18 days, and every lot is
   its own consignment. The 4,096 in transit is reached in three windows, and shipments are then
   blocked as "capacity".
4. **The exporters' mines are held by the cover rule more, not less** (0.75 of mine-days against
   0.67). Coal leaves, offtake rises, and so does the cover target. With the cap binding I cannot
   separate the two causes from this run.
5. **Construction materials stay at their cap in the United States**, whose cement works already
   ran at 1.00 in the baseline. Its shortage is not coal.

**So J1 leaves the world clearly worse, and by §43.4 the series stops here.** J2 was started and
stopped after a few minutes; it has no result. Its patch and the worktree are kept for J2 and J3.

The cause is not the routes themselves. Any trade that reaches China or the other poor markets
(J2 reaches China through Russia and British India, too) meets the opening price level of D-174
item 7, which is O3's work. Until that is fixed, no O5 candidate can meet "no rise in China's
hungry".

**Q182. What next for O5.**
- (a) **Pause O5 after J1 and do O3 first**: the tradables' opening price level in the poor
  markets (D-174 item 7). Then run J1, J2 and J3 again on O3's build. The probes, the J2 patch and
  the worktree are kept for that.
- (b) Run J2 and J3 now anyway (about 17 minutes each), to see whether paths over today's routes
  drain China the same way, before choosing.
- (c) Measure the in-transit cap inside O5 first: J1 with consignments merged by (seller, route,
  good, day), or a higher cap. This is a constant and a rule question (handbook §5: I ask before
  any constant changes).

**Recommended: (a).** J1 answers what O5 needed to know first: the routes can carry the coal, and
the obstacle is the poor markets' price level, which O5 does not own. (b) would most likely show
the same drain through another door. (c) matters once trade can reach the poor markets without
emptying them, so it belongs in O5's build, after O3.

**Q182 answered (2026-11-28, "Let's try your recommendation"): (a).** O5 pauses after J1; O3 comes
first, and J1, J2 and J3 run again on O3's build. The probes, the J2 patch and the worktree
`../century-o5` are kept for that. Next: the O3 plan note (§44).

## 44. O3 plan note: service prices at local wages (2026-11-28, before any change)

Assigned: O3 (§41.12 item 2, D-174 item 7, §41.9), before O5 resumes (Q182 (a)). This is the plan
handbook §5 asks for. **No code is changed until it is approved.** Measured on the designer's
machine (Node 24.22.1) from the committed data (data v20) by `scratch/o3static.mjs` (git-ignored,
no world, no tick).

### 44.1 What O3 is, and what I will not build

- **The rule decided in §41.9.** In each market the five non-tradable services (commerce,
  transport services, personal services, finance services, communication) open at
  base × PL_S, PL_S = λ w + (1 − λ) PL. Every tradable good opens at base × PL_T, with PL_T set so
  that the spending-weighted level stays the calibrated PL: PL_T = (PL − s PL_S) ÷ (1 − s).
  - PL: the market's opening multiplier (P2b, `initialPriceMultiplier`);
  - w: the market's laborer wage ÷ the United States';
  - λ: the services' labour share; s: the services' share of spending.
  The D2 band follows the new opening prices. The sourced margin quantities stay.
- **Its purpose** (finding 5, §41.9): the town price of food. Distribution is local labour, so the
  margin on food should cost what porters and shop hands cost locally, not 127 % of the farm
  price everywhere.
- **Not in O3:** the food that leaves the poor markets (§44.2), freight (Q180), and the price level
  PL itself (P2b's fit, `r ^ b`).

### 44.2 What differs from my recommendation of Q182: O3 does not stop J1's food drain

I recommended O3 first because J1's drain comes from China's opening price level. Measured on the
data, O3 as decided raises China's tradables too little to change that:

- **w is lower than §41.9 used.** P2b's laborer wage in China is 0.027 of the United States'
  (λ × GDP per head, and GDP per head = r × US × PL, so w = r × PL = 0.121 × 0.235). §41.9 used
  0.053, which I believe is the world's day-0 wage after P7's wage curve. Where that figure came
  from was not recorded. Q185 asks which to use.
- **s is not in the committed data.** P5b's placement balance holds the storable goods only. For
  any s up to 0.5, China's PL_T is at most 0.36 (λ = 0.6: PL_S = 0.110; s = 0.3 gives PL_T = 0.288,
  s = 0.5 gives 0.360).
- **The margin test still passes by a wide margin.** Grain shipped from China to the United Kingdom
  over 10,000 km sells at destination price ÷ (1.05 × (origin price + freight)) = 3.07 today. At
  the two markets' PL_T it is about 2.7 for s = 0.3, and about 2.3 for s = 0.5. China's tradables would
  have to open at about 0.86, 3.7 times today's 0.235 and not the 1.2 to 1.5 times O3 gives, to
  bring the ratio near 1. The
  same holds for British India (3.10 today), the Dutch East Indies (2.79), Korea (2.88) and Russia
  (2.94).
- **So my premise in Q182 was wrong in this respect.** O3 is still worth building for its own
  purpose, but it will not unblock O5. The drain needs its own cause found (Q184).

Why food leaves, as far as the code and the data show (not yet measured as instruments):
1. **A market has no inside.** All of China sells at the route's end at no cost: a farm in Sichuan
   ships to London on the same terms as one in Jiangsu (§43.2 item 3). Freight is charged on the
   route only.
2. **Freight is 0.5 % of the good's base price per 1,000 km for every good** (Q180): 5 % for grain
   over 10,000 km.
3. **No export policy is in the data.** `exportRestricted` exists in the trade code, and no data
   file sets it. I believe the Qing treaty tariff (1858) prohibited the export of rice and grain
   from China, and that Korea banned grain exports at times (my recollection, not sourced).
4. **History is a reference.** British India and Russia did export grain around 1900, India during
   the famine of 1899 to 1900 too (my recollection). A rule that stopped every poor market's food
   leaving would be wrong. China's is the large case in J1.

### 44.3 The baseline

The O2 head's year of §43.3 (`out/o5-base`) and its probed copy (`out/o5-pbase`); the code has not
changed since. K1 below adds O3's own figures, so its probe also runs once on the baseline (one
year, about 17 minutes).

### 44.4 The instruments (scratch; never committed)

**K0, the inputs (no tick).** From a day-0 world, by market:
- s: the households' and producers' funded spending on the five services ÷ all their spending, at
  opening prices;
- w: the day-0 laborer wage ÷ the United States';
- λ: the labour share of each service definition's costs at its market's opening prices, from its
  recipe and wages.
Also the town and farm price of the committed basket in China, British India, Japan, Russia and
the United States.

**K1, O3 as decided** (one year). Before the first day, the hook sets each market's opening prices
by §44.1, with K0's s, w and λ: market prices, smoothed prices and the band's base prices
(`priceIndex.basePrices`). Nothing else is recomputed: wages, cash and the placement stay as
calibrated at the uniform level. The build would recompute them (§44.5), so K1 measures the price
change alone. Recorded besides §43.3's table:
- the town and farm price of the committed basket and of grain, and the hungry, split by town and
  country where the blocks allow it, in the markets of K0;
- the service buildings by market: executed ÷ capacity, wages unpaid, cash;
- household purchases ÷ funded, by value;
- food exports by market (the coal probe's figure).

**K2, K1 + J1** (one year). Measures whether O3 changes J1's food drain at all. I expect it to fall
by a few tenths at most (§44.2). If it does not, O5 waits on Q184.

**What O3 should show** (proposed):
- the town price of the committed basket falls in the poor markets (§41.9's estimate for China's
  grain: −18 %), and the farm price rises (+20 %);
- service buildings in the poor markets still pay their wages (their revenue falls with PL_S, and
  so does the labour they pay for);
- the hungry, producers' unpaid wages and deaths no worse than in §43.3.

### 44.5 What I expect to build after the instruments

- **P2b** writes two multipliers for each market, `serviceMultiplier` (PL_S) and
  `tradableMultiplier` (PL_T), with their inputs traced. `initialPriceMultiplier` stays as PL.
- **The loader** (`packages/data/src/historical.ts` line 2632) opens each good at the multiplier of
  its class, and the D2 band follows.
- **Every generator that prices goods at the uniform multiplier reads the same rule:** P5b's
  placement (`placement.mjs` line 220) and goods (`build-goods-1900.mjs` line 1191), P6's demand
  (`scripts/p6/demand.mjs` line 455) and P7's labour (`build-labour-1900.mjs` lines 291 and 390).
  One shared function in `scripts/`, so no two of them can price a good differently.
- Data `m3-economy-v20` → `v21`, regenerated with P2 → P2b → P5 → P5b run directly (and P6 and P7 if
  they are separate steps; I check before running). Then each `--check`, `scenario:build`,
  `build:libs`, the app's `build:worker` and the bench build.
- **No schema change:** a market already holds a price per good. No protocol change.

### 44.6 Tests first

- `packages/data`:
  - the loader opens services at PL_S and tradables at PL_T;
  - the spending-weighted level equals PL within the money tolerance;
  - the monetary metals keep the world price (D-149).
- Each generator's `--check`.
- Every pinned expectation the new prices move (P2b's calibration bands, `data/world-1900`, the hash
  pins) is listed here, and I ask before changing one.

### 44.7 Cost

K0 is one world build, no tick. K1 and K2 are one year each, one at a time. The build adds no loop
to the tick: prices are data.

### 44.8 Steps

1. The designer's answers, recorded here.
2. K0, then K1 (with the baseline's probe), then K2. Results go here. I stop if a run leaves the
   world clearly worse.
3. A short note with the tables. **Stop for the designer.**
4. The build (§44.5): tests, generators, loader, data v21. Commit.
5. One year of the build; then the full suite alone, typecheck, lint, `check:worker`,
   `check:sim-deps` and the audits. Commit.
6. Records: D-176, the decisions index, §41.12. Then O5 resumes, with J1 to J3 on this build.

### 44.9 Questions

**Q183. O3, now that it does not unblock O5.**
- (a) **Build O3 for its own purpose (finding 5), as §44.4 to §44.8**, with K2 to measure what it
  does to J1's drain. The drain is taken up as Q184.
- (b) Put O3 back after O4 and take up the drain first.

**Recommended: (a).** The town price of food is a measured fault of the 1900 world (§41.9), O3 is
already decided, and K2 costs one year to settle what O3 does for O5.

**Q184. The food drain** (to plan after O3; nothing is fetched or built before your answer).
- (a) **A market's inside:** the freight from the producing building's province to the route's
  meeting place in the origin market (J2 already recomputes those places). It is a rule in
  `trade.ts`, general for every good and market: inland producers pay to reach the coast. Measured
  first as an instrument on J1.
- (b) 1900 export policy as data: the Qing prohibition on exporting grain, and any other sourced
  bans, set in `exportRestricted`. Needs a source; I would ask before fetching one.
- (c) Freight by good and mode (Q180).

**Recommended: (a) first**, as an instrument after O3. It is the gap §43.2 item 3 found, it applies
to every market, and it needs no new source. (b) is a sourced fact for later, and (c) is a
calibration.

**Q185. The inputs of the rule.**
- (a) **From the model:** s and w from the day-0 world, λ from the service definitions' recipes and
  wages (K0). They are consistent with the prices and wages the world opens with.
- (b) §41.9's estimates: λ = 0.6 and s = 0.3 everywhere, w from P2b's wage table.

**Recommended: (a).** For China, P2b's w is 0.027 against §41.9's 0.053, which shows how far two
sources of the same input can differ.

**Q186. The band.** §41.9 says the D2 band follows the new opening prices.
- (a) **Yes:** [0.25, 4] × each good's own opening price.
- (b) The band stays around PL for every good.

**Recommended: (a)**, as decided.

## 45. Prices by province: why goods move wrongly, and the path (2026-11-28, before any change)

**The designer's answer to §44 and to the discussion of 2026-11-28** ("Ok, I approve, but use the
goddamn provinces. Dont start making more subdivisions. We got countries and provinces. Use the
provinces, please"). The unit of price geography is the **province**: no new regions, zones or
groupings. This section records the diagnosis and proposes the path. **No code is changed until
it is approved.** Measured from the committed data (data v20) by `scratch/p45china.mjs`
(git-ignored, no world, no tick).

### 45.1 What is wrong with our trade, markets and prices

1. **A market is a whole customs territory with one price.** China is one point holding 400 M
   people: a farm in Sichuan sells at Shanghai's price, and a household in Gansu buys at it.
2. **Every good opens at the national price level** (China 0.235 of the world price), traded goods
   included. That level is an average dominated by cheap local food and services. Applied to grain
   at the coast, it makes a 3× gap with London that never existed (§44.2).
3. **Carriage is almost free, and the same for every mode:** 0.5 % of the good's base price per
   1,000 km, bought at the origin's price level. To carry 100 kg of grain 100 km, in days of a
   laborer's wage:

   | Mode | Wage-days | Grain's price doubles after |
   |---|---:|---:|
   | Porter (Yangtze, late 17th century) | 27 | about 70 km |
   | Mule | 3.6 | about 540 km |
   | Cart | 1.3 | about 1,500 km |
   | River boat | 0.35 | about 5,500 km |
   | Our model, any mode, in China | 0.01 | about 200,000 km |

   The rates are Cheng (2024), LSE Economic History Working Paper 371, in taels per 100 kg per
   100 km (water 0.021, cart 0.078, mule 0.213, porter 1.594), divided by that period's unskilled
   wage of 0.06 taels a day. Grain's value is from our 1900 China: 95.4 RUSD a tonne, 191 days of a
   laborer's wage (0.499 RUSD a day).
4. **Trade sees only price gaps.** The world opens with no tariffs and no export bans. The player
   can set them; the AI cannot (`ai.ts`: "AI trade policy is not implemented in E6a"). There are no
   ports, gateways or merchants, and a market never re-exports (§43.1).
5. **The band of [0.25, 4] × each market's 1900 price clips prices** where carriage should bound
   them (O2: construction materials held at the cap, coal mines held near the floor).

In J1 China sent abroad on the order of a fifth of its food output (8.5 M of 37.9 M RUSD a day
at opening prices, the window to day 89; §43.11).

### 45.2 What the world did around 1900

- **Food was eaten near where it grew.** At the rates of §45.1, interior grain could not reach a
  port. China's long-distance grain trade ran by water to its own grain-short cities (my
  recollection, not sourced).
- **China's coast was short of rice, not long.** Guangdong alone imported slightly less than
  6 M piculs (about 360 k t) a year in 1900 to 1910, mostly Saigon and Bangkok rice through Hong
  Kong (Brandt 1985, from Hsiao 1974 and Latham and Neal 1983). Coastal prices sat at the import
  price, above Southeast Asia's: an export would have lost money.
- **It was forbidden.** The Agreement containing rules of trade (Shanghai, 8 November 1858), Rule 5
  item 3: the export of rice and all other grain to any foreign port is prohibited; it may be
  carried coastwise between open Chinese ports; no import duty is levied on rice or grain. Rule 1:
  goods not in the tariff pay 5 % ad valorem.
- **Prices were local.** The Qing reported monthly grain prices by prefecture from 1736 to 1911
  (Academia Sinica's Qing grain price database, compiled by Wang Yeh-chien; late-Qing records need
  care). A place's price could float between its export price (the port's price less the carriage
  out) and its import price (the port's price plus the carriage in). Inside that range the local
  harvest and local incomes set it. People bought with local wages because food and wages were
  both local, and sellers profited because land and labour were local too.
- **Where carriage fell, food did leave.** India's railways cut trade costs and the price gaps
  between districts (Donaldson, AER 2018), and India exported grain even in famine years (my
  recollection). J1's drain is real history, in the wrong place and for the wrong reason.

### 45.3 How Victoria 3 and Europa Universalis V handle it (for orientation)

- **Victoria 3** (from search excerpts of its official diaries 9 and 143; the forum blocked a full
  read): national markets; each state's market access comes from infrastructure and scales its buy
  and sell orders, so a poorly connected state trades less and lives on local goods; state prices
  blend local and market prices. Since 1.9 a World Market sits above the national markets: Trade
  Centers give states trade capacity and trade on the world price against the state price, and a
  market needs a port or transit rights. Subsistence farms mostly feed themselves.
- **Europa Universalis V** (the community wiki, partly pre-release): a market is centred on one
  location, and locations join by attraction and access; access scales what a location gets from
  its output; trade between markets uses capacity in proportion to quantity × the good's transport
  cost × distance; food is stored by location, then province, then market.
- Both price smaller places than empires, keep food mostly local, and charge distance by bulk.
  Neither solves a full spatial equilibrium. Our version below is the program's own S9 design,
  which already works at the province.

### 45.4 Measured: carriage alone does not stop the drain (L0, no tick)

Carriage of grain from each Chinese province to the nearest sea-coast province, over the
province graph, label to label. Sea coast and the navigable waterways are listed by hand for this
measurement only: the Yangtze from Sichuan to Jiangsu, Hunan and Jiangxi to it, and the West
River. The map has no rivers, and its coast flag also marks land borders outside the files.

| Carriage to the coast ÷ grain's value | Land by cart | Land by mule |
|---|---:|---:|
| The 8 coastal provinces (Zhili to Fengtian), 170 M persons | 0 | 0 |
| Anhui, Jiangxi, Hubei, Hunan, Sichuan (water), 114 M | 4 to 28 % | 4 to 28 % |
| Henan, Shanxi, Guizhou, Jilin, Rehe, 67 M | 21 to 30 % | 58 to 77 % |
| Shaanxi, Yunnan, Heilongjiang, Inner Mongolia, 31 M | 47 to 64 % | 120 to 174 % |
| Gansu, Xinjiang, Qinghai, Xing'an, the Mongolias, 16 M | 74 to 173 % | 180 to 472 % |

Treating the Grand Canal as water changes nothing (its ends are coastal provinces).

- An export to the United Kingdom still pays at today's opening prices while the inland carriage
  is below 251 % of grain's value (§44.2's ratio of 3.07 at 10,000 km).
  - With carts, that covers every person in China.
  - With mules, it covers 97 %.
- **So carriage on its own leaves almost all of China able to export grain.** The main fault is
  the opening price at the coast. The coast should open near the world price (it imported rice),
  and the interior lower by its carriage. That needs prices by province: on one national price,
  raising the coast raises every Chinese household's bread.
- Caveats: label-to-label distances understate carriage inside very large provinces, and the
  Yangtze had steamers by 1900, cheaper than the junks of Cheng's rates.

### 45.5 The design: prices by province, on S9's model

S9's brief (`ACT_3_GROWTH.md`, "Infrastructure, market access, merchant shipping") already puts the
province at the centre:
- a carriage cost from each province to its territory's hub, over rail, road and sea;
- a wedge by the good's bulk class (bulk, general, light);
- freight as a real service paid to transport providers;
- paths recomputed only when infrastructure changes;
- 1900 railways from a cited source.

What I propose to bring forward, and where it departs from the brief:

1. **The hub.** Each market (customs territory or dependency, as now) keeps one hub price per good,
   at its hub province: its main port, else its largest city. Trade between markets runs hub to
   hub, on today's routes and J2's paths, so only goods that reach the hub can leave.
2. **Carriage.** Each province has a carriage cost per tonne to its hub: the cheapest path over the
   province graph, by sea between coastal provinces, rail where 1900 lines are sourced, road
   elsewhere. It is computed at load and again only when the transport stock changes. A good's
   carriage is that cost × its weight, by bulk class.
3. **A price per province (the departure from S9's brief).** Each province holds a price for each
   storable good, inside [hub − carriage, hub + carriage].
   - Inside that range it moves with the province's own balance (the D1 rule on the province's
     buyers, sellers and stock).
   - At an edge, the province sends its surplus to the hub or draws its deficit from it, and pays
     the carriage as transport services (S1 F1, S9).
   - The market round is unchanged and is not run per province: each buyer and seller faces its
     own province's price.
   - S9's wedge as the brief writes it (one territory price; trade inside a province at that
     price) would price a cut-off province's food at the hub price. A wedge by the direction of
     the province's net trade (hub − carriage for a seller, hub + carriage for a buyer) is right
     wherever the province trades with its hub. It fails where it does neither: there the price
     would flip by twice the carriage when the net trade changes sign. The range lets the
     province's own harvest set its price, and a bad harvest raise it step by step until imports
     pay.
   - **Every storable good, in every province** (the designer, 2026-11-29: "Remember that all
     prices will vary for a hundred years"). Which goods are bulky and which provinces are cut
     off changes over the century, with railways, motor roads, pipelines, containers and air
     freight. So the rule has no exemptions. Where carriage is cheap, the range is narrow and the
     price sits at its edge by itself.
4. **Services have no carriage path.** Their price follows the province's own wages, so O3's rule
   (§41.9, §44) falls out by construction.
5. **Opening prices.**
   - The generators solve the province ranges: traded goods at port hubs near the world price
     plus or minus freight, each province's goods from its own balance inside its range, services
     from local wages.
   - P2b's national price level becomes a check: the spending-weighted mean of the province prices
     should land near it.
   - The [0.25, 4] band is no longer the bound; carriage is.
6. **Policy.** The 1858 grain ban (§45.2) as China's opening data, with other sourced 1900 bans
   and tariffs later. The AI's use of trade policy belongs to the cabinet AI (S8); I note it there.
7. **Play** (S9's hooks, built with S9 or here as you choose; Q187):
   - lens: price of a good by province, and carriage to the hub;
   - cards: "Bread in Gansu costs 2.4 times Shanghai's";
   - Gazette: "Grain leaves Bengal while Bihar starves";
   - the "why" of a price: the hub price, the carriage, the province's own balance.

### 45.6 State, data, cost

- **State.** Province prices by good (a typed array, about 1,700 provinces × 45 storable goods),
  saved. The carriage table is derived and recomputed on change. World schema 39 → 40. Protocol:
  the province lens (S9) when built.
- **Data** (nothing is fetched before your answer; Q189):
  - 1900 railways by country, placed on provinces by sourced lines;
  - carriage rates by mode: Cheng (2024) for the traditional modes, plus a source for 1900 rail and
    ocean rates;
  - navigable waterways: the map has none;
  - a true coast flag from P1's land and sea polygons (§43.2 item 3).
  Province infrastructure today is one value per territory (all of China and British India 0.25,
  Russia 0.48), so it cannot stand in for railways.
- **Code it touches:**
  - the market's prices and the D1 rule (`market.ts`);
  - household prices and the retail margin (`demandSystem.ts`), since part of the margin becomes
    carriage;
  - trade at the hub (`trade.ts`);
  - wages and investment returns, which read market prices (`labourMarket.ts`, `investment.ts`);
  - the generators that price at one multiplier (P2b, P5b, P6, P7; §44.5);
  - snapshots for the lens.
- **Cost.** One price update per province and good a day (about 76 k), on balances the market round
  already computes from buyers and sellers located in provinces. No new loop over blocks or
  buildings, and paths only on change. Measured before and after (`perfPhases`). The S2b cohorts
  will need S9's access bands.

### 45.7 Instruments and steps

- **L1, the grain ban on J1** (one year, scratch): J1's routes, plus China's export ban on its grain
  goods (the 1858 rule). It measures how much of J1's drain is grain, and what the rest is.
  L0 already answers "carriage alone", so no carriage-only run.
- **L2, the province prices as an instrument** (scratch worktree): §45.5 items 1 to 4 for the
  storable goods, first on a fixture (a coastal and an interior province, a hub, one good), then
  one year on J1.
  - Interim rates: Cheng's for the traditional modes. No railways in Asia for this run.
  - Every European and US province treated as rail-served, flagged as provisional until the
    railway data exists.
- Then a note with the tables. **Stop for the designer** before any build.
- Tests first for the build: the fixture's price range and carriage; conservation of goods and
  money with carriage paid as services; determinism and a save round trip with province prices;
  the opening check against P2b's level.

### 45.8 Questions

**Q187. Where this work sits.** It is S9's core, brought before S2 to S8.
- (a) **Bring it into S1 as O6:** carriage from each province to its hub, the province price range,
  freight as transport services, opening prices by province, and the 1900 railways it needs.
  Railway building, merchant tonnage and the play hooks stay in S9.
- (b) Keep S1 to the grain ban and the J1 routes, and leave province prices to S9.

**Recommended: (a).** S1's acceptance cannot be met while one price spans China and trade empties
poor markets (§43.11). Every other fix (O3, O5's routes) works on the same wrong price.

**Q188. A price per province, beyond S9's wedge.**
- (a) **Yes, the range of §45.5 item 3**, so a cut-off province's own harvest sets its food price.
- (b) S9's wedge only: one territory price, plus or minus the carriage.

**Recommended: (a), for every storable good in every province** (§45.9). With S9's wedge as
written, interior China's food opens at the hub price (§45.4). With a wedge by direction, a
province that neither ships nor buys has no stable price.

**Q189. Data** (I ask before fetching anything; licences to be checked):
- 1900 railways: railway length by country from an annual world railway statistics of the time
  (I believe the Archiv für Eisenbahnwesen published one, in the public domain), placed on
  provinces by sourced lines.
- Carriage rates: Cheng (2024) for porter, mule, cart and river; a 1900 source for rail and ocean
  freight.
- Waterways:
  - (a) a short list of 1900 navigable river links between provinces, from a cited source;
  - (b) none at first.
- The coast flag from P1's polygons.

**Recommended:** railways and rates as listed; waterways (a), since the Yangtze basin holds more than
a quarter of China's people (§45.4); the coast flag fixed in the same step.

**Q190. The grain ban.**
- (a) **China's opening data carries the 1858 rule** (rice and grain to foreign ports prohibited;
  coastwise allowed), and the AI's trade policy is noted for S8.
- (b) No historical policy in the data.

**Recommended: (a).** It is sourced, and it is what the world did.

**Q191. The instruments.**
- (a) **L1, then L2, as §45.7.**
- (b) L2 only.

**Recommended: (a).** L1 is one year and says which goods the drain is made of.

**Q192. §44 (O3).**
- (a) **Withdraw §44 and fold O3 into O6:** services take their province's wages by construction.
- (b) Keep O3 as its own step first.

**Recommended: (a).**

### 45.9 Prices vary for a hundred years (the designer, 2026-11-29)

"Remember that all prices will vary for a hundred years." The rule of §45.5 must hold from 1900 to
the end of the game, not only for 1900's world:

- **No exemptions by good or by province.** I had suggested the range only for bulk goods in
  poorly connected provinces, to save state and cost. That would freeze 1900's geography: the goods
  that are dear to carry and the provinces that are cut off change as railways, motor roads,
  pipelines, containers and air freight arrive. Every storable good in every province gets the
  range. Where carriage is cheap the range is narrow, and the price sits at its edge by itself.
- **Carriage rates belong to methods, not dates.** Each mode's cost per tonne-kilometre comes
  from the transport stock a province has: rail, road, port, pipeline, and later airfields. A
  method that lowers freight (containers, Act VII) changes the rate where it is adopted. Bulk
  classes stay data on the good.
- **Cost is cut only by exact means.** About 76 k price updates a day (§45.6) is the price of the
  rule. A saving that changes results, such as skipping provinces whose range is narrow, is not
  taken without a measurement and your approval.
- **The price rule must be stable for a century in 1,700 provinces.** The inventory rule already
  swings food prices five- to tenfold within a year in whole markets (O4, §41.12 item 3). Smaller
  stocks in provinces would swing more. **O4's stock-flow form becomes part of O6**, measured on the
  fixture before the year run.
- **Cohorts (S2b).** S9's access bands assume the wedge. With a price per province, S2b's cohorts
  will need the province, or a grouping of provinces by price, in their key. I note it for the
  S2b plan; it is not decided here.

**Q187 to Q192 answered (2026-11-29, "Approve as recommended"): (a) to each.**
- Prices by province come into S1 as **O6** (Q187): carriage from each province to its hub, the
  province price range for every storable good in every province (Q188, §45.9), freight as
  transport services, opening prices by province, and the 1900 railways they need. Railway
  building, merchant tonnage and the play hooks stay in S9.
- Data (Q189): 1900 railways by country placed on provinces by sourced lines; carriage rates by
  mode (Cheng 2024 for the traditional modes, a 1900 source for rail and ocean); a short sourced
  list of navigable river links; a true coast flag from P1's polygons. I ask before fetching any
  source whose licence is unclear.
- China's opening data carries the 1858 grain rule; the AI's trade policy is noted for S8 (Q190).
- L1, then L2 (Q191).
- §44 is withdrawn, and O3 is folded into O6 (Q192); O4's stock-flow form is part of O6 (§45.9).

Next: L1.

### 45.10 L1 measured, and who is hungry in China (2026-11-29, no simulation code committed)

**Runs** (seed 20261023, this machine, one at a time; `scratch/o5inst.mjs`):
- `out/o5-l1`: J1's routes plus China's export ban on grain (the 1858 rule), 1,023 s.
- `out/o5-tbase` and `out/o5-tl1`: the baseline and L1 again, with a trace of China's hungry by
  profession, their food wanted, funded, got and kept from their own farms, and China's food
  prices. Summed by `scratch/o5trace.mjs`. The traced L1 matches `o5-l1` (93.9 M hungry on average
  in both).

| | Baseline | J1 | L1 (J1 + grain ban) |
|---|---:|---:|---:|
| Hungry, mean of the year, M | 59.5 | 98.0 | 93.9 |
| Hungry on day 89 / 242 / 364, M | 23.7 / 66.4 / 110.8 | 62.3 / 130.1 / 165.9 | 58.8 / 123.1 / 152.3 |
| Producers' wages unpaid, whole year | 1.74 % | 1.87 % | 1.57 % |
| China's food exports, days 0 to 89 / whole year, M RUSD | 168 / 374 | 674 / 1,739 | 310 / 678 |
| China's hungry on day 89 / 179 / 269 / 364, M | 0.4 / 19.2 / 0.7 / 2.1 | 31.0 / 33.3 / 47.9 / 47.0 | 27.6 / 32.3 / 48.6 / 33.7 |

**1. The ban stops the grain, not the hunger.** China's food exports fall by three quarters of what
J1 added (1,739 → 678 M RUSD in the year), but China's hungry barely change. What China exports
instead (`o5-l1.coal.md`): fish and livestock in the first month (4.3 M RUSD a day), then food
products (processed food) at 4.3 to 4.5 M RUSD a day from day 60 to day 119. The 1858 rule names
rice and grain, so processed food is not covered.

**2. China's hungry are town households, not peasants or laborers** (`o5-tl1`):

| China, hungry of all, M (window to day) | 89 | 149 | 209 | 269 | 364 |
|---|---:|---:|---:|---:|---:|
| Attendants (domestic servants) | 27.6 of 30.0 | 29.4 of 29.8 | 29.2 of 29.5 | 29.2 of 29.2 | 28.8 of 28.8 |
| Academics | 0 of 3.5 | 1.7 of 3.5 | 3.4 of 3.4 | 3.4 of 3.4 | 3.3 of 3.3 |
| Shopkeepers | 0 of 14.6 | 0 of 14.5 | 0.7 of 14.4 | 14.3 of 14.3 | 0 of 14.2 |
| Aristocrats | 0 | 0 | 0 | 1.7 of 2.0 | 1.6 of 1.9 |

Peasants (165 M), laborers (140 M) and farmers (33 M) are fed throughout. In the baseline the
attendants are hungry too, but in one window only (29.0 M in the window to day 149).

**3. What they lack.**
- **They get all the grain they fund.** In the window to day 89: desired 14.5, funded 14.5,
  got 14.5 M kg a day. That is the committed basket, 0.53 kg a person.
- **They also fund fish and meat that never come.** Nobody in China gets fish from the market in
  either run, and nobody gets meat after day 89. The farm households keep their whole output:
  12.2 M kg of fish and 13.4 M kg of livestock a day, against 5 to 7 M kg a day of each funded
  in the market. China's fish and livestock prices are at their cap (4.00 × 1900) all year in the
  baseline too.
- **Processed food and produce price them out.** In L1, China's food products sit at 2.2 to 4.0 ×
  1900 all year, against 0.31 to 0.48 in the baseline after day 89. Produce sits at 1.8 to 3.9 ×,
  against 0.5 to 0.7. Processed food is being exported. A town household's day-0 diet cannot be
  bought, and food sufficiency is measured against each block's own day-0 intake.
- Grain itself is cheaper in L1 at times (0.25 × 1900 on days 89 and 364), as the ban keeps it in.

**So J1's hunger in China is the town price of food, made worse by trade.** Processed food leaves,
and fish and meat never reach the market at all. Province prices (O6) address the export pull: a
coast priced near the world price leaves no gap. Two parts are not O6's:
- the farms keeping all their fish and meat, a fault of the own-consumption rule present in the
  baseline (Q194);
- what a town household needs from the market at all, which O3's half of O6 (services at local
  wages) only lowers through the retail margin.

**4. L2 cannot be a cheap instrument.** The market price is read in 100 places in 26 files of
`packages/sim`: construction, labour, investment, refinancing, supply, trade, the mint and
others. The market round clears pro rata over a market's lots at one price per good, and
settlement posts the money at one opening price per market. Prices by province change the round,
the money flows and every reader of the price. A scratch version is most of the build (Q193).

**Q193. How to measure and build O6.**
- (a) **Build it in tested steps on this branch, measuring a year after each step that changes
  results:**
  1. the carriage table and hubs: interim rates, nothing priced yet;
  2. province prices in the market round, settlement and trade, with O4's stock-flow rule:
     fixture first, then the year;
  3. households, producers, wages, investment and refinancing read province prices;
  4. opening prices by province in the generators (data v21).
  The 1900 railway data is sourced alongside, and I ask about each licence.
- (b) A reduced instrument first: province prices for China's food goods only, in the scratch
  worktree. It touches the same round and money flows, at perhaps half the cost of (a)'s step 2.

**Recommended: (a).** Each step leaves typecheck and the touched suites green, and step 2's year
run is the instrument (b) would be.

**Q194. The farms keep all their fish and meat.** China's farm households keep their whole fish
and livestock output (12.2 and 13.4 M kg a day). The market gets none, and the price sits at its
cap all year, in the baseline too. Town households fund these goods and never get them.
- (a) **Trace the own-consumption rule now** (one scratch year): how much each owner household
  keeps against its committed basket, by good and market. Then decide the fix with you before O6
  step 2.
- (b) Leave it until O6's opening prices.

**Recommended: (a).** It is part of what makes town households hungry in China (point 3), and it
predates O6.

**Q193 and Q194 answered (2026-11-29, "Approve as recommended"): (a) to each.** O6 is built in
tested steps on this branch, with a year measured after each step that changes results: (1) the
carriage table and hubs; (2) province prices in the market round, settlement and trade, with O4's
stock-flow rule, fixture first; (3) the readers of prices; (4) opening prices by province in the
generators (data v21). The own-consumption rule is traced first (one scratch year), and its fix is
agreed before step 2.

### 45.11 Q194: what farm households keep (2026-11-29, no simulation code committed)

The plan keeps the same quantities every day, since it is sized from capacity. So one day of the
1900 world shows the rule, and a year adds nothing: `scratch/o6kept.mjs`, one tick, seed
20261023, output in `scratch/o6kept.out.md`.

**The rule** (`agriculture.ts` `planOwnConsumption`, S1 §41 R14, the designer's rule): an owner
household covers its food requirement (1,950 kcal a person a day) from its own farms by calories.
It keeps the same share of every food good they make, all of it when they make less, and sells
the rest.

| Kept by the farms' owner households | Grain | Livestock | Fish |
|---|---:|---:|---:|
| China | 38 % | 100 % | 100 % |
| Russia | 36 % | 100 % | 100 % |
| Japan | 16 % | 100 % | 100 % |
| United States | 8 % | 10 % | 10 % |
| United Kingdom | 4 % | 18 % | 36 % |
| Germany; France | 6 %; 6 % | 47 %; 41 % | 57 %; 87 % |
| World | 24 % | 59 % | 86 % |

- China's fisheries and ranches belong to the farmers' households (33 M persons, 30 blocks). Their
  own farms give them 1,311 kcal a person a day, below the requirement, so the share is 1: they
  keep every fish and every head of livestock, with their grain.
- China's peasant households (165 M) keep 1,950 kcal a person from their family farms, all grain.
- Processed food, dairy, produce, sugar and tea are never kept: they are not made by input-free
  farm buildings.

**So the rule sends a poor country's whole catch and herd to the farmers' plates**, and its towns
fund fish and meat they never get (§45.10). A household short of calories does the opposite: it
sells its dear meat and fish and eats cheap grain. That is what peasant households did (my
recollection, not sourced).

**Q195. How a farm household chooses what to keep.**
- (a) **The cheapest calories first.**
  - The household keeps a food good from its farms only while it is among the cheapest calories
    it could buy: its price per kcal no higher than the cheapest food in its own market, at the
    price the household would pay.
  - It sells the rest, and buys any calories it still lacks with its cash, as other households
    do. The sales reach it as its farms' income.
  - Measured first as an instrument, one year on the baseline and one on L1, before O6 step 2.
- (b) Keep only the goods marked as staples in the data; sell the rest.
- (c) Leave R14 as it is.

**Recommended: (a).** It is causal and follows prices over the century: where meat becomes
cheap, households keep it. (b) freezes a 1900 classification (§45.9).

### 45.12 O6 step 1: the province graph and the carriage table (the plan, before any change)

**Found: the simulation has no province graph.** `packages/sim` holds no neighbours, coordinates
or coasts for provinces. The S9 brief's "the province adjacency graph already exists" is true of
the map data (borders and labels), not of the world. So step 1 begins with data:

1. **P2 writes a province transport table** (data `m3-economy-v20` → `v21`):
   - every pair of neighbouring provinces, with the distance between their places (P2's label rule,
     §43.2 item 3) and the kind of link: land, or sea between coastal provinces;
   - a true coast flag. Today's `b = −1` marks coasts and also borders to provinces in another map
     bundle (Basel-Stadt, Aosta, Alsace), so a coast is a `b = −1` segment that no province of any
     bundle shares;
   - each market's hub: its coastal province with the most town dwellers, else its province with
     the most town dwellers.
   The rest of the chain (P2b, P5, P5b, each `--check`, `scenario:build`, `build:libs`, the app's
   `build:worker`, the bench build) is regenerated directly, and every output but the new table and
   the data version should be unchanged.
2. **The loader and the world** carry the table as static world data, saved (schema 39 → 40).
3. **The carriage table** is derived at load: the cheapest carriage from each province to its hub
   over the graph, in tonne-kilometre cost by mode. Interim provisional rates sit in the constants
   module: cart for land (Cheng 2024), today's route rate for sea, and no rail or river until their
   sourced data exists (Q189). It is recomputed only when the transport stock changes; nothing
   changes it in S1.
4. **Nothing is priced in step 1:** a year's results are unchanged apart from the data version.
   Tests: carriage paths on a fixture, the coast flag on known cases (Basel-Stadt inland, Kent
   coastal), determinism, and a save round trip.

**Q196. Step 1 as described.**
- (a) **Yes.**
- (b) Change it (say how).

**Recommended: (a).**

**Q195 and Q196 answered (2026-11-29, "Approve as recommended"): (a) to each.** The cheapest
calories first is measured as an instrument (one year on the baseline, one on L1) before O6 step 2;
O6 step 1 proceeds as §45.12.

### 45.13 Q195 measured: the cheapest calories first (2026-11-29, no simulation code committed)

**Instrument.** `planOwnConsumption` in the scratch worktree (`../century-o5`, never committed):
- a household keeps a food good from its farms only while its price per kcal is within 10 %
  (provisional) of the cheapest food with stock in its own market, or among its own goods;
- it covers its requirement from those goods by calories, as before, and sells the rest.
Two years, seed 20261023, one at a time: `out/o6-kbase` (the baseline) and `out/o6-kl1` (L1).

| | Baseline | Cheapest first | L1 | L1 + cheapest first |
|---|---:|---:|---:|---:|
| Hungry, mean of the year, M | 59.5 | **85.3** | 93.9 | 94.0 |
| Hungry on day 89 / 242 / 364, M | 23.7 / 66.4 / 110.8 | 21.7 / **111.2 / 174.2** | 58.8 / 123.1 / 152.3 | 45.3 / 141.7 / 163.2 |
| Producers' wages unpaid, whole year | 1.74 % | 1.46 % | 1.57 % | 1.49 % |

- **The fish and meat reach China's market.** The farmers keep none: China's town households get
  all the fish and meat they fund, and China's fish falls to its floor (0.25 × 1900) all year.
- **The farmers now buy grain, and China's grain triples** (0.51 to 1.00 × 1900 from day 149,
  against about 0.30 in the baseline). The town servants (29 M) cannot fund their grain and are
  hungry from day 149 to the year end (in the baseline, in one window only). Academics and
  aristocrats follow.
- **The same in other poor markets:** the Dutch East Indies 5.6 → 19.9 M hungry at the year end,
  Korea 0.2 → 2.9 M, Brazil 2.0 → 6.7 M (window to day 269), Japan 1.0 → 4.2 M.
- **Why.** The food is the same; only who eats it moves. The sold fish floods a thin market, so its
  price collapses and buys the farmers little grain. Hunger is measured against each block's own
  day-0 intake, so a transfer between blocks shows up as hunger in the blocks that lose.

**The rule as measured leaves the world clearly worse, so it is not built (§45.12 Q195 (a) was
"measured first").**

**Q197. What a farm household keeps, now.**
- (a) **Keep R14 for now, and decide the rule inside O6 step 2,** where each province has its own
  prices. Interior fish and meat would then be cheap where they are made and kept there, and the
  coast's would go to market. The cheapest-calories rule is measured again on step 2's build.
- (b) Build the cheapest-calories rule now anyway.
- (c) Leave R14 for good.

**Recommended: (a).** The rule's outcome depends on prices that step 2 changes.

### 45.14 O6 step 1 built: the province graph and the carriage table (2026-11-29)

**Built:**
- **P2 writes `historical/p2/province_transport_1900.json`** (`scripts/p2/build-province-scenario.mjs`):
  - **Coast flag.** A province is coastal when at least 3 vertices of its open borders (`b = −1`)
    lie within 0.08° (about 9 km) of the land mask's coastline (`world_map_1900.json`), or when it
    has no land border and its place lies outside the mask: an island the 1:50m mask omits
    (Malta, Easter Island). 847 coastal provinces.
    - Inland as they should be: Basel-Stadt, Aosta, Alsace, Luxembourg, Xinjiang, Western
      Mongolia, Misiones, Sichuan, Andorra.
    - Coastal: Kent, Jiangsu, Zhili, Maine, Pomerania, Malta, Sicily.
  - **Links.** Every land border, plus sea links, 4,465 links in all, 807 of them by sea.
    - Coastwise links: each coastal province to the 3 nearest of its 6 nearest coastal provinces
      in the same market. They are measured between their closest coast points and never cross
      land (at most one of five points along the link on the mask).
    - Then the shortest sea link joins any cluster of a market that has a coast and is not joined
      by land: islands and exclaves.
  - **Hubs:** each market's coastal province with the most town dwellers.
- **The definitions carry it** (`EconomyDefinitions.geography`; `ProvinceGeographyDefinitions`,
  `ProvinceLinkDef`, `MarketHubDef` in `economy/types.ts`). The loader reads it from
  `meta.files.provinceTransport` and validates it against the provinces' markets
  (`packages/data/src/historical.ts`).
  - **This departs from §45.12 item 2, which put it in the world state.** The graph is static
    geography, like the goods catalogue, so it is not saved: no schema change. S9's railways,
    which are built, will be world state.
- **`economy/carriage.ts`:** `computeProvinceCarriage` gives the cheapest carriage from each
  province to its market's hub, base RUSD a tonne.
  - Dijkstra inside the market first; an exclave its market cannot reach goes through other
    markets' provinces (12 provinces, flagged). Ties go to the lower id.
  - Derived, never saved, recomputed when the geography or the provinces' markets change.
  - Interim provisional rates (`economy/constants.ts`): sea 0.002 and land 0.02 base RUSD a
    tonne-kilometre (water to land 1:10, Cheng 2024).
- **Data `m3-economy-v20` → `v21`.** P2 → P2b → P5 → P5b run directly. Every output is unchanged
  except the new table, the build reports and the version strings. Each `--check` passes;
  `scenario:build`, `build:libs`, the app's `build:worker` and the bench build were run.

**Checks:**
- New tests: `trade/carriage.test.ts` (6) and `data/province-geography-1900.test.ts` (4), with the
  loader suite: 27 of 27 pass.
- `pnpm typecheck`, `pnpm lint`, `check:sim-deps` and `check:worker` pass.
- Results are unchanged: the first 12 days of `yearProbe.js` on this build are identical, row for
  row (timings aside), to §43.3's baseline.
- **The full `pnpm test`** (alone, on the final data, 6,775 s): 1,716 of 1,726 tests pass (121 of
  128 suites). No test was changed except the two new suites. Every failure is on the known list
  (§42.16):
  - the six hash pins left for Q6: `determinism/perf-hash-equality`, `architecture/naming-audits`,
    `determinism/replay`, `population/calibration`, `determinism/tick-validation` and
    `serialization/economy-roundtrip`;
  - `data/world-1900` (Q163), with the same values as before step 1: cotton 0.688 of the 1900
    crop (band 0.85 to 1.15), the wool clip 1.8 % off (tolerance 0.5 %), the Russian and Italian
    mills 2.5 % off (tolerance 2 %), and the protocol-22 snapshot 759,524 characters (bound
    700,000).
  - `money/money-calibration` passes on this machine.

**What the table says** (interim rates; carriage ÷ grain's base value of 406 RUSD a tonne):

| Market (hub) | Median province | Dearest province |
|---|---:|---:|
| China (Jiangsu) | 4.8 % | 15.5 % (Xinjiang, 3,367 km) |
| British India (Madras) | 2.3 % | 9.0 % (Aksai Chin, 3,040 km) |
| Russia (Donetsk) | 5.6 % | 25.0 % (Amur, 5,322 km) |
| United States (New York) | 5.2 % | 19.0 % (Guam, 12,716 km) |
| United Kingdom (Kent and Sussex) | 1.5 % | 15.3 % (Ascension, 26,695 km) |
| Germany (Hanover) | 2.1 % | 17.4 % (Marshall Islands, 15,356 km) |

**For review before step 2:**
1. **The interim rates are far below Cheng's absolute costs.** Land at 0.02 RUSD a tonne-kilometre
   is 4.9 % of grain's base value per 1,000 km. A cart in China cost about 68 % of grain's value
   per 1,000 km in that period's wages (§45.1). Step 2 prices carriage as transport services at
   the province's own price, and the absolute level is its first question.
2. **Hubs by the town-dweller rule pick minor ports in some large markets:** Russia Donetsk,
   France Pas-de-Calais, British India Madras, the Ottoman Empire Hüdavendigar, Colombia
   Antioquia, Switzerland Bern. Others look right: China Jiangsu, the United States New York,
   Spain Barcelona, Austria-Hungary Istria (Trieste), Germany Hanover. Q198.
3. Coastwise links along curved coasts are sometimes refused as crossing land (Texas to Louisiana
   by sea), which leaves land carriage there.
4. Islands and exclaves are joined by great-circle links that cross continents (Kerry to Pitcairn,
   13,798 km; Portugal to Macao, 10,750 km), since the map has no sea routes.

**Q198. Market hubs.**
- (a) **An authored list of each large market's main 1900 port,** from a cited source on 1900
  port traffic (I ask about the source and its licence first). The rule stays for the small
  markets.
- (b) Keep the town-dweller rule.

**Recommended: (a).** The hub is where a market's price meets the world from step 2 on, so a minor
port there misprices a whole country.

**Q197 and Q198 answered (2026-11-29, "Approve as recommended"): (a) to each.**
- R14 stays for now. The rule for what a farm household keeps is decided inside O6 step 2, on
  province prices, and the cheapest-calories rule is measured again on step 2's build (Q197).
- Each large market's hub becomes its main 1900 port, from an authored list with a cited source on
  1900 port traffic. I ask about the source and its licence before using it. The town-dweller rule
  stays for the small markets (Q198).

### 45.15 O6 step 2: province prices in the market round (the plan, before any change)

Assigned by Q193 (a): province prices in the market round, settlement and trade, with O4's
stock-flow rule; fixture first, then a year. **No code is changed until this is approved.** The
figures below were taken without a tick (`scratch/o6hubs.mjs`, `scratch/o6svc.mjs`).

**What the code does today** (read for this plan):
- Each market is one pool. `runMarketDay` serves every buyer of a market from every lot of the
  market, by tier and canonical order, at one opening price per good. A lot is owned by a building.
  Lots that arrived by trade keep their foreign owner.
- Buyers fund at the market's opening price: households in `householdDemand.ts` (lines 363 and 393),
  producers in `day.ts`. Settlement charges `quantity × unitPrice`, the market's opening price.
- Trade reads `origin.priceRUSD` and ships any lot of the origin market. The shipper owes its
  freight as transport-service units (`world.trade.freightOwed`, S1 F1) and buys them the next day
  in its own market, at tier 5.
- More than 15 modules read `market.priceRUSD` or its smoothed copy to plan: wages, investment,
  refinancing, supply response, construction, mints, the military, the price index. These are
  step 3.

**The design for step 2:**
1. **Where a lot is.** A lot is in its owner building's province. A lot whose owner is in another
   market (an import) is at the market's hub. This needs no new state.
2. **The price of a storable good in a province.**
   - Each province holds a price for each storable good (Q200 for the non-storable goods).
   - The hub province's price is the market's price. `market.priceRUSD` stays, and equals the hub
     province's row; validation checks this.
   - Carriage of one unit of a good, in transport-service units, is `costPerTonne` × the good's
     tonnes per unit (Q201) ÷ transport services' base price. Its money cost is those units at the
     province's own price of transport services.
   - The province's price stays inside **[hub − its carriage, hub + its carriage]**.
     - The hub price updates first, then each province's price updates and is held inside its
       range for the new hub price. So an edge is an exact value, and no tolerance is needed.
     - A good that cannot be shipped (`tradeable: false`: dwellings) or a province no link reaches
       has an infinite range.
     - D2's band ([0.25, 4] × the market's 1900 price) stays on the hub price. It stays on the
       provinces as an outer guard, and I count the days it binds (Q199).
3. **The market round** keeps its tiers, passes and order, in two stages:
   - **Local:** each province's buyers are served from the lots in their province, at the
     province's price.
   - **Through the hub:** some funded demand is still unserved. If the buyer's province is the hub
     or sits at its upper edge, it is served from the hub's pool:
     - the unsold lots at the hub;
     - the unsold lots of provinces at their lower edge.
   - The buyer pays its own province's price. The seller receives it, and owes the carriage of
     both legs (seller to hub, hub to buyer) as transport-service units. It buys them the next day,
     as a shipper does today (F1). At the edges the seller's net is its own province's price.
   - Goods move only when sold, on the day of sale. There is no stock in transit inside a market:
     the market pools across all its provinces in one day today, so this keeps today's timing.
4. **Trade** reads the hub price (it already reads `market.priceRUSD`). It ships only lots at the
   hub, and lots of provinces at their lower edge, which also owe the carriage to the hub. The
   cover-target deduction stays per market.
5. **Buyers fund at the price they pay:** households and producers use their province's opening
   price. Planning still reads the hub price, and its smoothed copy, until step 3.
6. **The price rule, in O4's stock-flow form, per province:**

       gap      = T · ŝ − stock
       wanted   = D + max(0, gap) ÷ H
       offered  = Q + max(0, −gap) ÷ H
       change   = clamp(κ · (wanted − offered) ÷ max(wanted, offered, ε), −δ, +δ)

   - D is the province's funded demand: its own buyers, plus at the hub the draws of other
     provinces and exports.
   - Q is its same-day output, plus at the hub the sales made into its pool.
   - ŝ is the province's smoothed offtake, new state.
   - H is a new provisional constant, first equal to T. The fixture compares T/2, T and 2T.
   - κ and δ are unchanged.
   - Today's rule reads the whole gap as one day's demand, which drives the five- to tenfold
     cycle (§41.12 item 3).
7. **State.** Province prices and province smoothed offtake: two typed arrays of about 1,687
   provinces × 54 storable goods, saved. World schema 39 → 40, and old saves are refused. The
   carriage table stays derived.
8. **Data `v21` → `v22`:**
   - the hubs of the large markets (Q198, source in Q202);
   - each storable good's tonnes per unit (Q201);
   - a mode on each land link, for the interim rates (Q203).

**Measured** (no tick): the producers each province lacks, as the share of people who live in
provinces with no building that makes the good.

| Good | Provinces without a maker (of 1,687) | People there |
|---|---:|---:|
| Grain | 614 | 2.1 % |
| Food products | 916 | 8.4 % |
| Dwellings | 240 | 0.6 % |
| Commerce | 598 | 2.6 % |
| Transport services | 492 | 1.6 % |
| Personal services | 890 | 9.3 % |
| Communication | 1,377 | 35.5 % |
| Finance services | 1,348 | 32.7 % |
| Electricity | 1,447 | 68.4 % |

Storable goods reach those provinces through the hub at their upper edge. A service has no such
path, so a province-local service would leave a third of the world without communication or
finance (Q200).

**The hubs by the town-dweller rule, largest markets** (Q198 (a) replaces the doubtful ones).
- **Look right:**
  - China: Jiangsu (Shanghai)
  - United States: New York
  - Austria-Hungary: Istria (Trieste)
  - Spain: Barcelona
  - Netherlands: Zuid-Holland (Rotterdam)
  - Argentina: Buenos Aires
  - Philippines: Manila
  - Siam: Bangkok
  - Congo Free State: Bas-Congo
  - French West Africa: Senegal
- **Doubtful** (a likely main port in brackets, to be checked in the source):
  - British India: Madras (Calcutta or Bombay)
  - Russia: Donetsk (St Petersburg or Odessa)
  - Germany: Hanover (Hamburg)
  - Japan: Chubu (Yokohama or Kobe)
  - Dutch East Indies: East Java (Batavia or Surabaya)
  - United Kingdom: Surrey, Kent and Sussex (London)
  - France: Pas-de-Calais (Marseille)
  - Italy: Campania (Genoa)
  - Ottoman Empire: Hüdavendigar (Constantinople)
  - Brazil: São Paulo (Rio de Janeiro or Santos)
  - Korea: Gyeongsang (Chemulpo)
  - French Indochina: Tonkin (Saigon)
  - Mexico: Jalisco (Veracruz)
  - Egypt: Gharbia and Menufia (Alexandria)
  - German East Africa: Lindi (Dar es Salaam)
  - Belgium: West Flanders (Antwerp)
  - Portugal: Porto (Lisbon)
  - Canada: Ontario (Montreal)
  - Algeria: Constantine (Algiers)
  - Colombia: Antioquia (Barranquilla)
  - Romania: a residual province
- **Landlocked markets** (Ethiopia, Sokoto, Afghanistan, Nepal, Switzerland, Serbia, the Boer
  republics) keep the rule: their most urban province.
- I propose the list for the 33 markets of more than 5 M people, which hold 1,451 M of the
  world's 1,584 M (91.6 %).

**Build order**, with tests first at each item, on a fixture: a hub, a coastal province, an
interior province, a province no link reaches, and two goods.
1. Data v22: the hubs, tonnes per unit and link modes. Every other output must stay unchanged.
2. State, schema 40, save round trip.
3. The round in two stages, with carriage owed.
4. Funding at the province's price.
5. Trade from the hub.
6. The stock-flow rule.

**Fixture tests:**
- an interior surplus falls to its lower edge and then ships;
- a deficit rises to its upper edge and then draws;
- a province no link reaches sets its own price from its own harvest;
- carriage is owed and bought the next day;
- goods and money are conserved;
- determinism, and a save round trip with province prices;
- the hub's price is the market's;
- the stock-flow rule's path after a 30 % harvest shock, for each H.

**Then the year:** seed 20261023, one run at a time.
- First the baseline routes, then J1.
- Against §43.3's baseline:
  - the hungry (mean, and days 89, 242 and 364);
  - producers' wages unpaid;
  - China's grain price on its coast and in its interior;
  - China's food exports;
  - the food price cycle in the UK, the United States and France (O4);
  - the cost by phase (`perfPhases`).
- The cheapest-calories rule is measured again on this build (Q197).
- Then a note, and I stop for you.

**Not in step 2:**
- the planning readers (step 3);
- opening prices by province (step 4);
- railways from a source (Q189), and rivers;
- the play hooks (S9);
- the AI's trade policy (S8).

**Tests that will change:**
- the hash pins already left for Q6;
- tests of `market.ts` and `householdDemand.ts` that assume one price per market, which I list
  with each change;
- the save-schema tests, for schema 40.
No band or tolerance is changed without asking.

**Q199. Step 2 as described.**
- (a) **Yes,** with D2's band kept on the hub, and on the provinces as an outer guard that is
  counted.
- (b) Change it (say how).

**Recommended: (a).**

**Q200. The non-storable goods** (services, electricity).
- (a) **One price and one pool per market in step 2, as today.** Where each service is made and
  sold is decided on step 2's build, with the table above (for example, communication and finance
  by wire, personal services and commerce local).
- (b) Make them local to each province now.

**Recommended: (a).** Local services now would leave a third of the world's people without
communication or finance, for want of a building and not for want of a price.

**Q201. How bulky a good is.**
- (a) **Tonnes per unit on each storable good,** authored from the unit's definition, provisional:
  - 0.001 for a kilogram;
  - for ores counted by metal content, the ore's mass (iron ore about 1.7 t a tonne of Fe; copper
    ore far more);
  - garments, vehicles and devices from a stated typical mass.
- (b) S9's three bulk classes (bulk, general, light).

**Recommended: (a).** It is causal and holds for a century: gold stays cheap to carry by value
and ore stays dear, with no class to revise.

**Q202. Sources** (nothing is read before your answer):
- **Ports:** *The Statesman's Year-Book* for 1901 (Macmillan, ed. J. Scott Keltie): the shipping
  entered and cleared, or the trade, of each country's chief ports.
  - It was published in 1901 and its editors died long ago, so it is out of copyright. I would read
    a library scan online (HathiTrust or the Internet Archive) and enter only facts, each cited by
    page.
  - Fallback for a country it does not cover: that country's own 1900 trade returns.
- **Rail and ocean freight rates, for step 2's interim rates:** the *Statistical Abstract of the
  United States* for 1901. It is a US federal publication, so it is in the public domain, and it is
  on the St Louis Fed's FRASER. It gives the average railway receipt per ton-mile, and grain freight
  from New York to Liverpool.
- (a) **Both, as described.**
- (b) Other sources (say which).

**Recommended: (a).**

**Q203. The interim carriage rates for step 2's year** (until Q189's railway data):
- (a) **Three modes, as §45.7 set out for L2:**
  - **Cart:** Cheng (2024), converted through China's 1900 wage and price level (§45.1).
    - About 0.065 RUSD a tonne-kilometre at China's prices, which is 68 % of grain's value per
      1,000 km.
    - About 0.28 at base prices, 14 times step 1's land rate.
  - **Rail and sea:** from Q202's source.
  - **Where rail applies:** the land links of the European and US markets are rail-served,
    flagged provisional; elsewhere, cart.
  - I show the converted table before using it.
- (b) Keep step 1's interim rates (land 0.02, sea 0.002).

**Recommended: (a).** At step 1's rates interior China pays at most 15.5 % of grain's value to
reach Shanghai, so its harvest would still drain (§45.4).

**Q199 to Q203 answered (2026-11-29, "Approve as recommended"): (a) to each.**
- Step 2 is built as §45.15. D2's band stays on the hub price, and on the provinces as an outer
  guard whose binding days are counted (Q199).
- Services and electricity keep one price and one pool per market in step 2 (Q200).
- Each storable good gets its tonnes per unit (Q201).
- Ports come from *The Statesman's Year-Book* for 1901; rail and ocean rates from the *Statistical
  Abstract of the United States* for 1901 (Q202).
- The interim rates have three modes: cart from Cheng (2024), and rail and sea from Q202's source.
  The land links of the European and US markets are rail-served, flagged provisional (Q203).

### 45.16 The sources of Q202 cannot be read here (2026-11-30, no code changed)

**Tried:**
- ***The Statesman's Year-Book* for 1901:**
  - The Internet Archive holds the 1877 to 1896 editions, then 1913, 1919 and 1921. It has none
    from 1897 to 1912.
  - HathiTrust's catalogue answers automated requests with 403, and in the app's browser with a
    bot check. I did not try to get past the check.
  - Google Books' API answered 429 (rate limit).
- **The *Statistical Abstract of the United States* for 1901:** FRASER's text of the 1901, 1900 and
  1902 volumes stops near printed page 285. The tables needed are beyond it:
  - No. 110 and 111, railway receipts per ton per mile (pages 396 and 397);
  - No. 118 and 120, grain freight Chicago to New York and New York to Liverpool, and through
    rates to Europe (pages 402 and 403).
- **Claude in Chrome**, which would open both on HathiTrust as a reader does, is not connected.

**Q204. How to read the sources.**
- (a) **You reconnect Claude in Chrome, and I read both volumes on HathiTrust there,** the sources
  Q202 approved.
  - The Year-Book for each large market's chief ports.
  - The Abstract's tables 110, 111, 118 and 120.
  - If HathiTrust shows a check, you pass it yourself.
- (b) **Substitutes I can read now:**
  - **Ports:** the Year-Book's 1896 and 1913 editions on the Internet Archive. A port is a
    market's main 1900 port when it leads in both.
  - **Rail:** *Historical Statistics of the United States, Colonial Times to 1970* (US Census
    Bureau, 1975, public domain), its transport chapter, a PDF on census.gov that I would fetch.
  - **Sea:** the model's own route freight (0.5 % of a good's base value per 1,000 km, 0.002 RUSD
    a tonne-kilometre for grain), until an ocean source is read.
- (c) Other sources (say which).

**Recommended: (a).** It keeps the approved sources, both are 1901 volumes, and it needs only the
extension signed in.

**Drafted meanwhile: each storable good's tonnes per unit (Q201 (a)).** Authored, provisional, not
yet in the data. A unit's mass is the mass carried, so a good shipped in a concentrated form
counts that form.

| Goods | Unit | t per unit | Basis |
|---|---|---:|---|
| Grain, livestock, fish, cotton, wool, textiles, food products, produce, sugar, coffee-tea-cocoa, tobacco, rubber, gold, silver, silk, bast fibre | kg | 0.001 | the unit |
| Paper, coal, crude oil, bauxite, tin, kerosene, petrol, fuel oil, steel, copper, aluminium, chemicals, plastics, construction materials, machinery, electrical equipment | t | 1 | the unit |
| Dairy | kg milk-eq. | 0.001 | fluid milk; butter and cheese carry less (provisional) |
| Clothing | garment | 0.0005 | a typical garment, about 0.5 kg |
| Timber | m³ | 0.7 | sawn and round wood, 0.5 to 0.9 t a m³ |
| Natural gas | 1,000 m³ | 0.75 | gas at standard conditions, about 0.75 kg a m³; a pipeline mode comes with S9 |
| Iron ore | t Fe | 1.7 | ore of about 60 % Fe |
| Copper ore | t Cu | 4 | shipped as concentrate of about 25 % Cu |
| Nitrates | t N | 6.1 | Chilean saltpetre, NaNO₃, 16.5 % N |
| Uranium | t U | 1.2 | ore concentrate (U₃O₈) |
| Fertiliser | t nutrient | 4 | mixed fertiliser of about 25 % nutrient |
| Motor vehicles | vehicle | 1.2 | a car or light lorry |
| Aircraft | t airframe | 1 | the unit |
| Ships | gross tonne | 0 | a ship sails itself to its buyer |
| Armaments | equipment unit | 1.5 | a field gun with limber, at the unit's value |
| Household goods | unit-eq. (15.7 RUSD) | 0.0015 | furniture and ironmongery, about 1.5 kg a unit |
| Jewellery | unit-eq. (15.7 RUSD) | 0.000005 | about 5 g a unit |
| Electronic components | unit-eq. (1 RUSD) | 0.00001 | about 10 g a unit |
| Appliances | appliance | 0.04 | from a 5 kg iron to a 70 kg washer |
| Radios; televisions; computers; mobile phones | device | 0.005; 0.02; 0.01; 0.0002 | typical sets of their periods |
| Pharmaceuticals | dose-eq. | 0.000001 | about 1 g a dose |
| Dwellings | dwelling | none | never carried (`tradeable: false`): an infinite range |

The step 2 code (state, round, carriage owed, funding, trade, the stock-flow rule) does not depend
on Q204, and I start it next either way. The data of v22 (hubs, tonnes, link modes, rates) waits
for the sources.

**Q204 answered (2026-11-30, "I'll reconnect Chrome"): (a).** Both sources were read on
HathiTrust through Claude in Chrome. Its check cleared by itself.

### 45.17 The sources read: the rates and the ports (2026-11-30, no code changed)

**What was read:**
- *The Statesman's Year-Book* for 1901, 38th edition (HathiTrust `hvd.32044024471880`, public
  domain).
- The 1902 edition (`hvd.32044105224216`, public domain), only where the 1901 edition gives no
  ranking. It reports the year 1900.
- The *Statistical Abstract of the United States* for 1901, No. 24 (`chi.76148508`, public domain,
  Google-digitized).
  - Google asks that its scans and their text not be re-hosted or used commercially.
  - Nothing of either is kept in the repository: only figures enter the data, each cited by page.

**The rates.** Converted at 15.704 RUSD a 1900 US dollar, the factor of every base price (D-130).
Units: a bushel of wheat is 60 lb (27.2 kg), a short ton-mile is 1.460 t-km, and £1 is $4.8665.

| Mode | The 1900 figure | 1900 US$ a t-km | RUSD a t-km, base prices | Share of grain's value per 1,000 km | Step 1 |
|---|---|---:|---:|---:|---:|
| Rail, grain | 9.08 cents a bushel, Chicago to New York by all rail, the export rate (table 118, p. 402) | 0.00221 | **0.035** | 8.5 % | land 0.02 |
| Rail, all freight | 0.729 cents a ton-mile, US railways' revenue, year to 30 June 1900 (table 116, p. 401, from the Interstate Commerce Commission) | 0.00499 | 0.078 | 19.3 % | |
| Sea, grain | 3⅜ pence a bushel, New York to Liverpool by steamer (table 118, p. 402; the fraction read on the page image) | 0.00045 | **0.0071** | 1.7 % | 0.002 |
| Cart | Cheng (2024), through China's 1900 wage and price level (§45.1, Q203) | | **0.28** | 69 % | |

- **The distances are mine, not the source's.**
  - Chicago to New York by rail: 908 miles (Pennsylvania) to 980 (New York Central). That gives
    0.033 to 0.036; the table uses 940 miles.
  - New York to Liverpool: about 5,600 km by the steamer track. 5,300 to 5,900 km gives 0.0067
    to 0.0075.
- **Checks:**
  - Table 120 (p. 403) gives grain from Chicago to Liverpool, through by rail and steamer, at
    $0.2948 per 100 lb in 1900 ($6.50 a tonne).
    - Less the rail leg ($3.34 a tonne), that leaves $3.16 for the ocean and the transfer at New
      York: 0.0089 RUSD a t-km.
    - That is 26 % above table 118's rate, which leaves the transfer out.
  - Lake and canal, Chicago to New York, cost 4.42 cents a bushel (table 118): 0.011 RUSD a t-km,
    a third of rail. Rivers and canals are not in step 2 (§45.15).
- Grain's value is our 1900 base, 406 RUSD a tonne (§45.1: 95.4 at China's level of 0.235).

**Proposed rates: rail 0.035 and sea 0.0071, both on grain, with cart 0.28 as approved.**
- Cart, rail and sea are then 40 : 4.9 : 1.
- Rail and sea come from one table and one year on one good, so their ratio is like for like.
- The all-freight average (0.078) is 2.3 times the grain rate.
  - It mixes in short hauls, whose terminal costs weigh heavily per kilometre.
  - It mixes in goods charged by their value rather than their mass.
  - Inside a market, the haul to the hub runs hundreds to thousands of kilometres, as the grain
    rate's 1,500 km does.
- Against step 1: rail is 1.75 times its land rate, and sea is 3.5 times its sea rate.

**A consequence:** trade between markets still pays 0.5 % of a good's base value per 1,000 km
(S1 F1).
- For grain that is 0.002 RUSD a t-km, a quarter of the sourced sea rate. Per tonne-kilometre, a
  coastwise haul to the hub would then cost 3.5 times a voyage abroad.
- For a good dear by its mass the route charge is far higher than its mass would cost, and for
  one cheap by its mass far lower (Q207).

**The ports.** Of the 21 doubtful hubs of §45.15, the Year-Book ranks the main port of 12.

| Market | The rule's hub | Main port, its province | The evidence |
|---|---|---|---|
| British India | Madras | Calcutta, **Bengal** | Trade by port, 1899–1900: Calcutta Rs 79.2 crore, Bombay 56.5, Rangoon 12.2, Karachi 10.6, Madras 9.7 (p. 157) |
| Germany | Hanover | Hamburg, **Hamburg** | Entered 1898: Hamburg 7.45 M net tons; Bremen and Stettin far below (p. 644) |
| Japan | Chubu | Kobe, **Kansai** | Entered 1900: Kobe 2.82 M tons, Nagasaki 1.97 M, Yokohama 1.85 M (1902 ed., p. 838). The 1901 edition puts Nagasaki first for 1899, a coaling port (p. 821) |
| United Kingdom | Surrey, Kent and Sussex | London, **Middlesex and London** | Entered and cleared 1899: London 16.5 M tons, Cardiff 13.4 M (p. 91) |
| France | Pas-de-Calais | Marseille, **Bouches-du-Rhône** | First in the ports' general trade, 1898: 2,254 M francs, Le Havre 1,906 M, as the scan's text reads (p. 568) |
| Italy | Campania | Genoa, **Liguria** | Entered 1899: Genoa 4.56 M tons, Naples 3.07 M (p. 797) |
| Ottoman Empire | Hüdavendigar | Constantinople, **Constantinople** | Entered and cleared 1899: 10.3 M tons (p. 1140); Smyrna's trade £6.3 M (p. 1139) |
| Mexico | Jalisco | Vera Cruz, **Veracruz** | 1899–1900: Vera Cruz $22.0 M gold imports and $25.4 M silver exports; Tampico $10.4 M and $40.0 M. At about two silver dollars to one gold, Vera Cruz carries more (p. 840) |
| Egypt | Gharbia and Menufia | Alexandria, **Alexandria and Beheira** | £E9.9 M of the imports and £E15.1 M of the exports passed through Alexandria (p. 1167) |
| German East Africa | Lindi | Dar-es-Salaam, **Dar es Salaam and the Coast** | First of the chief seaports (p. 654) |
| Canada | Ontario | Montreal, **Quebec** | First in the leading ports' trade, 1899: imports $62.6 M (p. 248) |
| Colombia | Antioquia | Barranquilla, **Atlántico** | Entered 1898 at Barranquilla and Sabanilla: 442 k tons (p. 501). Panama's and Colón's tonnage is mostly transit across the isthmus |

**Not ranked by either edition** (9): it gives a national total, or one port only. My proposals:

| Market | The rule's hub | Proposed | What the Year-Book says |
|---|---|---|---|
| Russia | Donetsk | **Odessa** | Shipping by sea only. As the scan's text reads, the Black Sea and Azov ports cleared more tonnage than the Baltic, with fewer vessels (p. 1011); the table is garbled, and I read it on the page image before entering it. Grain, the chief export, left that way. St Petersburg is the alternative, for the imports |
| Brazil | São Paulo | **Rio de Janeiro** | Rio entered 1.92 M tons in 1899 and took 41 % of its imports from Britain (pp. 466–467). The coffee table by port (Rio, Santos) is garbled in the scan's text |
| French Indochina | Tonkin | **Cochinchina** | Saigon cleared 770 k tons in 1900. Cochin-China's chief export, rice, was 608 k tons in 1900, milled at Saigon and Cholon (1902 ed., p. 597). Haiphong has no figure |
| Belgium | West Flanders | **Antwerp** | All Belgian ports entered 8.63 M tons in 1899 (p. 448). Antwerp is the second town and the chief arsenal (pp. 438, 442) |
| Portugal | Porto | **Lisboa** | All ports entered and cleared 17.1 M tons in 1899 (p. 937). Lisbon had 301 k people, Oporto 139 k (p. 929) |
| Algeria | Constantine and the East | **Algiers and the Mitidja** | "now the most important coaling station in the Mediterranean" (p. 588) |
| Korea | Gyeongsang | **Gyeonggi** | Chemulpo is named first of the open ports, and its railway runs to Seoul (p. 827) |
| Romania | Romanian residual | **Muntenia** | All ports entered 5.70 M tons in 1899 (p. 951). The residual is not a province of 1900. Muntenia holds Brăila and the capital |
| Dutch East Indies | East Java | **East Java (kept)** | Batavia, Samarang and Soerabaya are named, not ranked (pp. 882, 888). The rule's Surabaya is itself one of them |

**Notes:**
- **The ten hubs that looked right were not checked against the Year-Book:** China Jiangsu, the
  United States New York, Austria-Hungary Istria, Spain Barcelona, Netherlands Zuid-Holland,
  Argentina Buenos Aires, Philippines Manila, Siam Bangkok, Congo Bas-Congo, French West Africa
  Senegal.
- **Middlesex and London, and Antwerp, are not coastal in the map.** Their provinces reach the sea
  over land through the next province, a few tens of kilometres. No change proposed.
- **One hub per market.** Russia exported grain by the Black Sea and imported by the Baltic, and
  British India traded through Calcutta and Bombay. With one hub, the other gateway's goods owe
  carriage to it. A second gateway is a later design question, not step 2's.
- **The town-dweller rule stays for the small markets** (Q198 (a)).

**Q205. The interim rates.**
- (a) **Rail 0.035 and sea 0.0071 RUSD a t-km, on grain, from table 118; cart 0.28.** The land
  links of the European and US markets are rail, flagged provisional (Q203).
- (b) Rail at the all-freight average, 0.078; sea 0.0071; cart 0.28.

**Recommended: (a).** Rail and sea are then on the same good, year and table, and the grain rate's
haul is as long as the hauls to a hub.

**Q206. The hubs.**
- (a) **The 12 ranked ports, and the 9 unranked as proposed.** Each unranked one is flagged
  provisional in the data, with its evidence.
- (b) The 12 ranked ports; the 9 unranked keep the rule until their own 1900 returns are read.
- (c) Read each of the 9 countries' own 1900 returns first (Q202's fallback), then decide.

**Recommended: (a).** Each proposal is the port the Year-Book describes as the gateway. The rule's
picks for Russia and Romania are not main ports, and for Belgium, Portugal and Algeria they are
minor ones.

**Q207. Trade's freight in step 2.**
- (a) **Keep it at 0.5 % of base value per 1,000 km.** O5 prices it by mass at the sourced sea rate
  when it resumes on O6's build.
- (b) Price it by mass at the sourced sea rate in step 2.

**Recommended: (a).** Step 2 changes the market round. Changing trade's charge as well would mix
two causes in one year, and the long-distance trade is O5's.

**Next, either way:** the step 2 code (state, round, carriage owed, funding, trade, the stock-flow
rule), tests first on a fixture. It does not wait for these answers. Data v22 waits for Q205 and
Q206.

**Q205 to Q207 answered (2026-11-30, "Approve as recommended"): (a) to each.**
- The interim rates are rail 0.035 and sea 0.0071 RUSD a t-km, both on grain from table 118 of the
  1901 *Statistical Abstract*, and cart 0.28 (Cheng 2024). The land links of the European and US
  markets are rail, flagged provisional (Q205).
- The hubs are the 12 ranked ports of §45.17 and the 9 unranked as proposed, each unranked one
  flagged provisional with its evidence (Q206). Russia's sea table is read on the page image before
  Odessa is entered.
- Trade between markets keeps its charge of 0.5 % of base value per 1,000 km in step 2; O5 prices
  it by mass at the sourced sea rate (Q207).

### 45.18 O6 step 2, item 1: data v22 (2026-11-30)

Build order item 1 of §45.15: the hubs, tonnes per unit and link modes. Data `m3-economy-v21` →
`m3-economy-v22`.

**Built:**
- **Hubs.** An authored list, `packages/data/data/map/market_hubs_1900.json`, holds 21 markets:
  12 sourced and 9 provisional, each with its source, page and evidence (§45.17, Q206).
  - P2 takes the list in place of the town-dweller rule. The other 93 markets keep the rule.
  - Russia's sea table was read on the page image before Odessa was entered (p. 1011).
    - Entered, thousand tons, Black Sea and Azov: 3,943, 4,864 and 4,636 in 1897, 1898 and 1899.
    - The Baltic: 3,500, 3,574 and 3,721.
- **Link modes.** Each link has a `mode`: 1,315 rail, 2,343 cart and 807 sea links.
  - A sea link is `sea`.
  - A land link is `rail` when both provinces are in Europe (a province key without a continent
    prefix), or both are provinces of the United States on the American continent. Otherwise it is
    `cart`.
  - **Assumption:** Q203 said "the land links of the European and US markets". I read that by the
    link's provinces rather than by their market. So the European markets' provinces in Asia and
    Africa are cart: Siberia, Anatolia, and the British market's colonies. A link between European
    provinces of two markets is rail. Provisional until Q189's railway data.
- **Rates.** The constants are rail 0.035, cart 0.28 and sea 0.0071 RUSD a t-km, each with its
  source (`economy/constants.ts`).
  - Step 1's single land rate is gone.
  - The carriage table prices each link at its mode's rate (`carriageRateOf`).
  - Validation refuses a mode that disagrees with its kind.
- **Tonnes per unit.** `GoodDef.tonnesPerUnit` holds §45.16's table, authored in
  `scripts/p5b/catalogue.mjs`.
  - It is on the 54 goods that are carried (storable and tradeable).
  - The validator refuses it on any other good. P5b refuses a carried good without it.

**Results are unchanged by construction.** In `packages/sim` the new fields are read only by
definition validation and by `computeProvinceCarriage`, and no daily step calls either.

**Tests changed:**
- `trade/carriage.test.ts`:
  - The fixture's links carry a mode (`cart` for the land links, `sea`).
  - The rates are {rail 0.005, cart 0.02, sea 0.002}, so every expected cost is unchanged.
  - New:
    - each mode is priced at its own rate;
    - two validation cases, a mode that disagrees with its kind.
  - The NaN-rate case uses the new rate names.
- `data/province-geography-1900.test.ts`:
  - "Every market's hub is coastal when the market has a coast" now covers only the hubs chosen
    by the rule. London's and Antwerp's provinces are not coastal in the map (§45.17's note,
    approved with Q206).
  - New:
    - the 21 authored hubs, and two hubs kept by the rule (China, the United States);
    - every land link's mode by the rule above;
    - tonnes per unit on every carried good and on no other.
- The data version string, v21 → v22, in the fixtures `m2_multi_block.json`,
  `m2_wpp_1950_validation.json`, `m3_small_economy.json` and `m5.ts`.

**Checks:**
- **Generators:** P2 → P2b → P5 → P5b were run directly.
  - Each `--check` reports current.
  - Every output is unchanged except the transport table, the goods' tonnes, the build reports and
    the version strings.
- **Builds:** `scenario:build`, `build:libs`, the app's `build:worker` and the bench build were
  run, in that order. `scenario:build:check` and `build:worker:check` report current.
- `pnpm typecheck` (every package), `pnpm lint` and `check:sim-deps` pass.
- `trade/carriage.test.ts` and `data/province-geography-1900.test.ts` pass: 14 of 14.
- **The folders this touches** (`data`, `trade`, `serialization`, `worker`, `determinism`; alone,
  3,647 s): 395 of 403 tests pass, in 32 of 37 suites. Every failure is on the known list (§45.14),
  with the same values:
  - the Q6 hash pins `perf-hash-equality` (its 60 days run), `replay`, `tick-validation` and
    `economy-roundtrip`. The world's hash includes the data version.
  - `data/world-1900` (Q163):
    - cotton 0.688 of the 1900 crop;
    - the wool clip 1.8 % off;
    - the Russian and Italian mills 2.5 % off;
    - the protocol-22 snapshot at 759,524 characters.
- The full `pnpm test` was not run for this item. Nothing in the daily tick reads the new data.

**How items 2 to 6 fit the code** (read for the build, before writing it):
- **State (item 2).** One world-level block, `world.provincePrices`, holds three things.
  - Its rows are every province that has a market, in ascending id, so a provincial transfer
    moves no row.
  - Per row and good: the price (RUSD per unit) and the smoothed offtake (units a day).
  - An edge flag: −1 at the lower edge, 0 inside, +1 at the upper edge.
  - The flag records where the last update clamped the price. The next day's round reads it, so
    the edge needs no tolerance even after transport services' price has moved. It is saved,
    with the prices.
  - Non-storable goods keep one price per market (Q200). Their rows hold the market's price and
    edge 0.
  - Worlds without geography (the fixtures) keep the block disabled and empty.
- **The round (item 3).** `runMarketDay` allocates each (tier, good) group with one pro-rata
  pairing of all candidates against all lots (`allocate`).
  - For a storable good in a world with geography, each call becomes two stages. Candidates are
    grouped by their buyer's province, and lots are masked by their owner's province: a
    building's province, or the hub for a lot whose owner is in another market.
  - **Local:** per province in ascending id, that province's candidates against its lots.
  - **Through the hub:** the candidates of the hub and of upper-edge provinces, with what they
    still lack, against the lots left at the hub and in lower-edge provinces. That amount is
    funded less fulfilled, `allocate`'s mode 2, which holds in Pass A and Pass B alike.
  - Pass A2 (non-storable goods, same-day output) stays one stage.
- **Carriage owed.** A piece bought through the hub owes the seller's leg and the buyer's leg.
  - Each leg is the carriage table's cost per tonne × the good's tonnes per unit ÷ transport
    services' base price, in units of transport services.
  - It is added to the seller building's entry in `world.trade.freightOwed`, after settlement
    has cleared that list, so it is bought the next day like F1's freight.
- **Settlement.** Each piece is charged at the buyer's province opening price. The seller
  receives it, so its net at the edges is its own province's price.
- **Funding (item 4).** Households and producers fund at their province's opening price.
- **Trade (item 5).** It ships only lots at the hub and in lower-edge provinces. A lower-edge lot
  owes its leg to the hub.
- **The price rule (item 6).** Per province, for storable goods:
  - the hub's row first, which is `market.priceRUSD`;
  - then each province, clamped to [hub − c, hub + c] at the new prices, with its edge flag set;
  - D2's band stays as an outer guard, and the days it binds are counted.

### 45.19 O6 step 2, item 2: the province price state, schema 40 (2026-11-30)

**Built:**
- `World.provincePrices` (`ProvincePriceState`, `economy/provincePrices.ts`).
  - Rows: every province that has a market, in ascending id.
  - Columns: every storable good, in ascending id.
  - Per cell: the price, the smoothed offtake and the range edge (−1, 0 or +1).
  - A flag, `offtakeObserved`, is false until the first market day observes provincial offtake.
  - It is created with the world and is enabled only when the definitions carry province
    geography.
  - Every province opens at its market's price, inside its range (step 4 brings opening prices
    by province).
  - Cloned with the world, validated by `assertValidWorld`, and saved as typed arrays.
  - The save writes it only when it is enabled, so the fixtures' saves are unchanged.
- **World schema 39 → 40.** Schema-39 saves are refused.
- **Interim, until item 6:** after each day's settlement, every row takes its market's price
  (`syncProvincePricesToMarkets`). Nothing reads the rows yet, so results are unchanged.
- **The 1900 world:** 1,687 rows × 55 columns. The opening save is 39.8 M characters, and the
  block adds about 1.76 M of them (4.4 %). Once the smoothed offtakes fill, about twice that.

**Tests:**
- New: `economy/province-prices.test.ts` (5) on a fixture, `fixtures/provincePrices.ts`. It is M5
  with geography: market 0's hub in A1, A2 inland 300 km by cart, C1 400 km by sea.
  - Without geography the block is disabled, empty and absent from the save.
  - With geography: one row per province, one column per storable good, at the market's price.
  - The save round trip is exact.
  - The rows follow their market for three days.
  - Validation refuses NaN, a bad edge, wrong lengths and unordered rows.
- **Changed:** the schema pin 39 → 40, the "save-schema tests, for schema 40" that §45.15 listed.
  - `architecture/naming-audits.test.ts`.
  - `money/local-currency-display.test.ts`.
  - `money/money-calibration.test.ts`.
- `pnpm typecheck` and `pnpm lint` pass.
- Rebuilt: `build:libs`, `scenario:build`, the app's `build:worker` and the bench build. Both
  worker checks report current.
- The wider suites run once at the end of step 2.

### 45.20 O6 step 2, items 3 to 6 built; the first 60 days are clearly worse (2026-11-30)

**Built** (fixture tests first; commits `a3b13d8`, `e1c521e`, `71329b1`, `f055a23`, and the fix below):
- **Item 3, the round in two stages** (`economy/provinceRound.ts`, `runMarketDay`).
  - Storable goods with a cover target are allocated in two stages:
    - each province's buyers from the lots in their province;
    - then the hub's buyers and those of upper-edge provinces, from the lots left at the hub
      and in lower-edge provinces.
  - Candidates and lots are grouped by province once per market day.
  - The buyer pays its province's opening price. A piece that crossed provinces leaves its seller
    owing both legs in transport services, merged into `trade.freightOwed` after settlement.
  - A shortage blocks lower tiers only in its own province.
  - Gold and silver (no cover target; their mints hold parity) keep one pool and one price.
  - Worlds without province geography are unchanged.
- **Item 4:** households and producers fund at their province's opening price. Planning still
  reads the market's smoothed price.
- **Item 5:** trade ships only from the hub and from lower-edge provinces. A lower-edge lot also
  owes its leg to the hub.
- **Item 6, the price rule** (`economy/provincePriceRule.ts`), as §45.15 item 6:
  - The hub's row is the market's price. Each other province follows its own stock-flow rule,
    held inside [hub − c, hub + c] at the new prices, with its edge recorded.
  - D2's band is an outer guard, and the cells it holds are counted.
  - H = T (`STOCK_GAP_HORIZON_COVER_MULTIPLE` = 1).
  - Each province's offtake is smoothed at the day's end:
    - the round's, by seller;
    - exports, by shipper;
    - construction and procurement, at the hub, because they take from the market's lots.
  - Item 2's interim sync is gone.
- **Fix, found on day 1 of the 1900 world:** settlement refused a duplicate purchase. The local
  stage had left a filled buyer a rounding remainder beside a lot it had drawn on, and the hub
  stage paired them again.
  - The hub stage now takes only candidates that lack more than the round's tolerance.
  - A regression test checks that every (buyer, seller, good, tier, pass) is unique and that
    settlement accepts the day.

**Tests:**
- New: `economy/province-round.test.ts` (13), `economy/province-price-rule.test.ts` (7).
- `economy/province-prices.test.ts`: my own item-2 test "the rows follow their market" is
  replaced by "the hub's row is the market's price". No test written before step 2 was changed
  besides §45.19's schema pins.
- The fixture's three goods get a 60-day cover target, so they are priced by province.
- Passing:
  - the step 2 files, 25 of 25;
  - with `market-clearing`, `multi-market`, `price-rule`, `supply-response` and the trade
    suites, 120 of 120;
  - `pnpm typecheck` and `pnpm lint`.
- **The harvest-shock fixture**, one province, T = 60 days, demand of unit elasticity, output at
  70 % for 60 days. Peak, trough and level after a year, as price ÷ p₀:

  | Rule | Peak | Trough | After a year |
  |---|---:|---:|---:|
  | D1's one-day reading (H = 1) | 1.692 | 0.678 | 1.460 |
  | H = 30 days | 1.312 | 0.979 | 1.006 |
  | H = 60 days | 1.334 | 0.970 | 1.007 |
  | H = 120 days | 1.358 | 0.975 | 1.006 |

  - D1 cycles. The stock-flow form settles for every H.
  - A shorter H peaks slightly lower, the opposite of what I expected.

**The 1900 world, 60 days** (`yearProbe.js`, seed 20261023, alone). It runs at about the
baseline's speed, about 2.5 to 3 s a day. Hungry, M, against §43.3's baseline:

| Day | 7 | 14 | 28 | 35 | 42 | 49 | 56 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baseline | 1.4 | 1.5 | 1.4 | 1.8 | 4.9 | 6.0 | 6.5 |
| Step 2 | 16.1 | 18.0 | 18.1 | 24.4 | 53.7 | 60.7 | 61.0 |

- **Day 0:** the world's machine works ran at 0.31 of capacity and its steel works at 0.07
  (1.00 and 1.00 in the baseline).
- **By the rule of §43.4, a run that leaves the world clearly worse stops the series. The year
  runs were not started.**

**Where it comes from** (`scratch/o6hungry.mjs`, day 56; instruments in scratch, never
committed):
1. **The hub's rule reads only the hub province's own stock and offtake, yet it prices all that
   passes through the hub.** A port holds little stock against the trade through its lots, so its
   price climbs to D2's cap.
   - On day 56 grain at the hub is at 1.00 of the cap in China, British India and Russia, and
     food products at 1.00 in British India.
   - Hub grain stock against its target: 0.07 in Russia, 0.27 in British India.
2. **D2's band on the provinces (Q199's guard) then holds deficit provinces below hub +
   carriage.** They lose their upper edge and stop drawing.
   - 18,076 province cells were held by the band on day 56.
   - In Russia, 10.4 M of the 15.2 M hungry are in provinces inside their grain range.
   - China's hungry funded 73 % of the grain they wanted and got 99.6 % of what they funded:
     dear food, not empty shelves.
3. **The opening:** every province opens at its market's price, inside its range, so on day 0
   nothing moves between provinces. With the cart rate an interior province takes days to weeks
   to reach an edge, at most 5 % a day.

| Day 56, hungry M | Interim rates | Carriage near zero (distances × 0.0001) |
|---|---:|---:|
| Step 2 as built | 61.4 | 85.9 |
| The hub follows the whole market's balance, and the band only where no range bounds the price (instrument) | 30.2 | 12.9 |
| Baseline | 6.5 | |

- With carriage near zero, step 2 as built is worse still (85.9 M), so the cause is structural,
  not the rates.
- With the instrument and carriage near zero, day 7 is at 1.8 M against the baseline's 1.4 M. With
  the instrument and the interim rates, day 7 is at 12.0 M: the opening and the slow approach to
  the edges.
- What remains with the instrument at near-zero carriage (12.9 M, 4.9 M of it in Russia) is not
  traced yet.

**Q208. The hub's price rule.**
- (a) **The hub follows the whole market's balance in the stock-flow form:** all its provinces'
  funded demand, output and stock, and the market's smoothed offtake. Each other province follows
  its own rule inside its range. This is the instrument above.
- (b) The hub follows the pool it serves that day: the hub and the provinces at either edge. The
  provinces inside their ranges are left out. Not measured.
- (c) Keep item 6 as approved.

**Recommended: (a).** It anchors the hub where D1 anchored the market, and it is measured. (b) is
closer to cause but adds a day-to-day membership; it can follow if (a) shows the inside
provinces' weight distorts the hub.

**Q209. D2's band on the provinces.**
- (a) **The band holds the hub's price, and the prices of provinces without a range** (no link,
  and goods never carried). A province with a range is bounded by it, and the hub inside it by
  the band.
- (b) Keep it on every province (Q199 (a)). Then a province whose hub + carriage passes the cap
  cannot draw.

**Recommended: (a).**

**Q210. The opening.**
- (a) **Set each province's opening edges from a pooled day 0.** Day 0's round runs as one pool
  (as today). Each province that sold more of a carried good than it bought opens the next day
  at its lower edge (hub − carriage). One that bought more opens at its upper edge (hub +
  carriage). The others open inside. This is a minimal part of step 4, which then replaces it
  with opening prices by province.
- (b) Leave the opening to step 4, and measure step 2's year with the transient.

**Recommended: (a).** Without it every interior province spends its first weeks cut off, and the
year measures the start-up rather than the rule.

**Next:**
- build the answers on a fixture;
- run 60 days again, then trace what remains (Russia);
- then the year runs, one at a time: the baseline routes, then J1.

**Q208 to Q210 answered (2026-11-30, "I approve"): (a) to each.** How they are built:
- **Q208, the hub's rule.** The hub's price follows the stock-flow rule on the whole market's
  balance for each staged good: the funded demand of all its provinces' buyers, the output of all
  its producers, the opening stock of all its lots, and a target of T × the market's smoothed
  offtake (D1's target). Draws through the hub and lower-edge sales into it are transfers inside
  the market, so they drop out; item 6's hub-only demand and inflow go.
- **Q209, the band.** D2's band holds the hub's price and the cells without a range (provinces no
  link reaches, staged goods never carried). A province with a range is bounded by its range only.
  - **My assumption (minor, reversible):** where the carriage is above the hub's price, the range
    has no lower edge. There the band's floor still holds the price, so a remote glut cannot fall
    without limit over a century (a price that falls 5 % a day reaches the limits of a double in
    about 40 years). Counted with the band's bindings.
- **Q210, the opening.** The day pipeline marks the first market day of a world with province
  prices (`offtakeObserved` still false) as the pooled opening, and `runMarketDay` takes it as an
  input flag. A direct call without the flag, as the fixtures make, is unchanged.
  - That day the staged goods allocate in one pool, with the market-wide block as before step 2,
    and no carriage is owed: the pool pairs buyers and lots pro rata, not by route.
  - At the price rule, for each carried good, a province other than the hub that sold more from
    its lots than its buyers bought (beyond the round's tolerance) opens at hub − carriage, edge
    −1, when that is above zero. One that bought more opens at hub + carriage, edge +1. The others
    follow their own rule.

### 45.21 Q208 to Q210 built (2026-11-30)

**Built** (fixture tests first; `economy/market.ts`, `economy/day.ts`):
- **Q208:** the hub's price follows the stock-flow rule on the whole market's balance. The hub's
  demand and inflow of §45.20 are gone.
- **Q209:** D2's band holds the hub and the cells without a range. A province with a range is
  bounded by it. Where the range has no lower edge, the band's floor still holds the price (my
  assumption above).
- **Q210:** `MarketDayInput.pooledOpening`, set by the day pipeline while `offtakeObserved` is
  false. That day the staged goods allocate in one pool with the market-wide block and owe no
  carriage. Each province other than the hub then opens at the edge its net sales imply.

**Tests:**
- New (`economy/province-price-rule.test.ts`):
  - Q208: the hub's update reads every province's funded demand; an interior glut lowers the
    hub's price though the hub holds no stock.
  - Q209: a deficit province whose hub + carriage passes D2's top still reaches its edge and
    draws; where carriage is above the hub's price, the band's floor holds a glut.
  - Q210: one pool on the opening day, sellers at their lower edge, buyers at their upper edge, no
    carriage owed; without the flag the same day stays in two stages.
- **Changed (all mine, from §45.20):**
  - "an interior surplus falls to its lower edge, then sells through the hub": it expected more
    than 9 of the hub buyer's 10 garments from A2. With the hub now following the whole market,
    the hub's price falls to D2's floor while A2 catches up, so the run takes longer and C1's
    workshop output also reaches its lower edge. The test now checks the pool's exact pro-rata
    share, A2's lot ÷ the pooled lots: stricter than before.
  - "a day: carriage owed joins the freight owed": the first tick is now the pooled opening. The
    test checks that no carriage is owed that day and that A2 opens at its upper edge. It then sets
    the hub's lot alone again (A2's farm holds its first day's grain) and ticks again, checking the
    carriage and the accounts.
- Passing:
  - the province files, 31 of 31;
  - with `market-clearing`, `multi-market`, `price-rule`, `supply-response` and the trade
    suites, 127 of 127;
  - `pnpm typecheck` and `pnpm lint`.
- The commit is `74d3db7`.

**The 1900 world, 60 days** (`yearProbe.js`, seed 20261023, alone, 184 s; `out/o6q208-d60`).
Hungry, M:

| Day | 7 | 14 | 28 | 35 | 42 | 49 | 56 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baseline (§43.3) | 1.4 | 1.5 | 1.4 | 1.8 | 4.9 | 6.0 | 6.5 |
| Step 2 as of §45.20 | 16.1 | 18.0 | 18.1 | 24.4 | 53.7 | 60.7 | 61.0 |
| **With Q208 to Q210** | 1.9 | 3.6 | 4.9 | 11.3 | 20.2 | 24.6 | 22.9 |
| Instrument: an edge holds while the province's balance pushes outward | 1.6 | 2.6 | 3.0 | 11.5 | 24.2 | 27.8 | 29.8 |
| Instrument: Q208 (b), the hub on the pool it serves | 2.4 | 4.3 | 4.6 | 12.0 | 22.7 | 24.4 | 24.7 |

- Day 0 is mended: the world's machine works and steel works run at 1.00 of capacity, as in the
  baseline (0.31 and 0.07 in §45.20).
- **Still clearly worse than the baseline (3.5 times on day 56), so by §43.4's rule the year runs
  were not started.** Both instruments were in scratch only and are reverted.

**Where it comes from** (`scratch/o6hungry.mjs`, `scratch/o6inputs.mjs`, `scratch/o6neighbour.mjs`;
outputs in `out/o6q208-*`):
1. **Food in China's interior.** Day 56, 23.1 M hungry by the trace's count:
   - China 8.4 M, British India 3.7 M, French West Africa 1.9 M, Venezuela 1.1 M, Russia 1.0 M
     (15.2 M in §45.20).
   - In China, 5.2 M of the hungry live in provinces at the upper edge of their grain range, so
     they pay the hub's price plus cart carriage. 3.1 M are in provinces inside their range.
   - China's hungry funded 55 % of the grain they wanted and got all of what they funded. At the
     hub, grain is at 0.46 of its base price, and the hub's stock is 1.11 × its target.
2. **The bulk chain collapses.** Made a day, against the baseline:

   | Day 58 | Q208 to Q210 | Baseline |
   |---|---:|---:|
   | Coal, k t | 246 | 1,235 |
   | Iron ore, k t Fe | 0.2 | 23 |
   | Steel, k t | 1.8 | 19 |

   - On day 29 producers funded 15.3 k units of iron ore a day and received 1.4 k, with 2.2 M in
     the world's stock. They funded 725 k t of coal and received 278 k, with 80 M in stock.
   - The buyers are at their upper edge, and the stock is stranded inside the mine provinces'
     ranges. Iron ore stock is all inside in Germany (465 k), Britain (292 k) and the US (613 k).
   - In every large coal market but Belgium, most of the coal stock lies in provinces whose
     carriage to the hub is at or above the hub's price: Germany 81 %, Britain 64 %, the US 44 %,
     and all of it in France, China and Austria. Those provinces have no lower edge and can never
     sell through the hub.
3. **Why: the opening price, then the hub's rule.**
   - Every province opens at its market's one 1900 price. At that price, carriage to the hub is
     at or above the price for 66 % of Germany's coal capacity, 51 % of Russia's, 44 % of the US's,
     and all of France's and Austria's (day 0, no tick).
   - Coal far from the pits costs the pithead price plus carriage (I have not sourced the 1900
     margins). One price per market cannot hold both, and that is step 4's opening prices by
     province (§45.5 item 5).
   - Then Q208 (a) reads the stranded stock as part of the market's stock. The hub sees a glut and
     its price falls while the steel works go short. That widens the gap between carriage and
     price. With the hub on its pool instead (the instrument), coal delivered doubles (562 k t
     on day 30 against 278 k) but steel still collapses by day 58.
4. **Trade between neighbours would not be enough.** Of the world's coal input demand at capacity
   (day 0):
   - 14 % has coal in its own province;
   - 9 % can reach a producing province through the hub (both legs below the price);
   - 12 % has a producing neighbour whose link costs less than the price;
   - 72 % has none of these.

   For iron ore the figures are 15, 36, 18 and 43 %. So I do not propose trade between
   neighbouring provinces now. The rivers of Q189 would add cheaper links to the same graph later.

**Q211. The order of O6's steps.**
- (a) **Bring step 4's opening prices by province forward, before step 2's year.** Each market's
  hub opens where its 1900 flows clear: producing provinces at their lower edge near their 1900
  price, the hub at that price plus their carriage, buying provinces at the hub plus theirs.
  - Solved in the generators as §45.5 item 5 says, with P2b's national price level as the check.
  - The plan for it first, for your approval.
  - Then 60 days, and the year with steps 2 and 4 together. Q208 (b) is measured again on that
    opening.
- (b) Measure step 2's year now, from the single opening price, accepting the collapse of the
  bulk chain as step 2's transient.
- (c) Step 3 (the readers of prices) first, as planned, then step 4.

**Recommended: (a).** Without province opening prices, the bulk goods cannot open at the prices
that carried them in 1900. The year would then measure that, not the rule.

**Q211 answered (2026-11-30, "I approve your recommendation"): (a).** Step 4's opening prices by
province come before step 2's year. Its plan comes first, for your approval; then 60 days and the
year with steps 2 and 4 together, with Q208 (b) measured again on that opening.

### 45.22 O6 step 4: opening prices by province (the plan, before any change)

Assigned by Q211 (a). **No code or data is changed until this is approved.** The figures below
were taken without a tick (`scratch/o6open.mjs`).

**What the code and data do today** (read for this plan):
- Each market opens at one price per good: the good's 1900 base price × the market's P2b price
  level (`historical.ts`, line 2645; gold and silver at the world price). Every province opens at
  that price (`createProvincePriceState`). The pooled opening of Q210 then sets each province's
  edge from day 0's net sales, around a hub price that follows Q208's rule.
- The base-period prices (`priceIndex.basePrices`) are the market's opening prices, taken at
  creation. Three things read them:
  - the consumer price index, at the hub's price (`territoryPriceIndex`), which wages follow;
  - D2's band, around the market's own 1900 price;
  - the price index's coverage.
- **Where each 1900 price was observed** (P5b, `build-goods-1900.mjs`):
  - **at the producer** (value at the mine, the well or the works, or a national unit value):
    coal (bituminous, value at the mine ÷ tonnage), natural gas (energy parity with that coal),
    crude oil (spot value at the wells), iron ore (value at the mines), bauxite and steel (DS-140
    unit values), aluminium (at Pittsburgh), electricity (water stations), machinery and
    electrical equipment (from steel's unit value);
  - **at a market** (wholesale quotations in New York, Chicago or Liverpool, or import and export
    values): grain and the other farm goods (NBER wholesale), dairy, sugar, tobacco, silk, fibres,
    rubber, timber, paper, copper and copper ore, tin, nitrates, kerosene, petrol, chemicals,
    construction materials and the rest.
  - The catalogue records all of them as `1900-wholesale`, so this split is new.

**The design.**
1. **A good priced at the producer opens from its producers.** On the pooled opening day, for each
   market and each such good that is carried:
   - The sellers are the provinces whose lots sold more than their buyers bought (Q210).
   - The hub opens at H = the market's 1900 price + the sellers' mean carriage to the hub,
     weighted by their net sales. Only sellers with a lower edge (carriage below H) count, found
     by iteration from the mean of all sellers. So the sellers that can reach the hub open, on
     average, at the market's 1900 price.
   - Sellers open at H − carriage (edge −1), buyers at H + carriage (edge +1). The others open at
     the market's 1900 price, held inside their range.
2. **A good priced at a market opens from its hub,** as Q210 does today: the hub at the market's
   1900 price, sellers at the lower edge and buyers at the upper edge.
3. **The base-period price of a good opened from its producers becomes the hub's opening price**,
   for the price index and D2's band, and so does its smoothed price. Otherwise the coal hub opens
   at up to 3.7 times its base: a false inflation that wages would follow, with D2's top near.
4. **Data:** each good's price basis (producer or market) in P5b's catalogue, with its price row
   as evidence, written to `goods_1900.json` and validated (data v23).
5. **Where it is solved:** in the sim, on the pooled opening day (Q213 below).

**Measured** (day 0, no tick; net position = output at full staffing − producers' input,
households left out; carriage at the interim rates):

| Coal | US | Britain | Germany | Austria | France | Russia | British India |
|---|---:|---:|---:|---:|---:|---:|---:|
| Hub ÷ the market's 1900 price | 1.57 | 1.61 | 2.03 | 2.70 | 3.27 | 1.36 | 1.00 |
| Sellers' output with a lower edge, today | 63 % | 100 % | 34 % | 0 % | 0 % | 43 % | 29 % |
| … with this opening | 75 % | 100 % | 100 % | 100 % | 100 % | 43 % | 29 % |
| Buyers' mean price ÷ the 1900 price | 3.31 | 1.91 | 3.08 | 3.96 | 4.56 | 21.6 | 36.8 |

| Iron ore | US | Germany | Britain | France | Russia |
|---|---:|---:|---:|---:|---:|
| Hub ÷ the market's 1900 price | 1.39 | 1.72 | 1.29 | 1.78 | 1.24 |
| Sellers' output with a lower edge, today / with this opening | 71 / 92 % | 100 / 100 % | 100 / 100 % | 100 / 100 % | 33 / 33 % |

- Steel and crude oil change little: their hubs open at 1.01 to 1.07 of the 1900 price in Europe
  and the US, crude oil at 1.18 to 1.30.
- Counting every seller, not only those that reach the hub, Russia's coal hub would open at 52
  times its 1900 price and British India's at 15 times (their remote producers are on cart
  links). Hence the iteration.

**What this does not mend** (known limits, recorded):
- **One hub per market:** a buyer pays both legs through the hub even when a producer is near.
  France's hub is Marseille, so coal from the Nord reaches Paris by way of Marseille, and France's
  coal buyers pay 4.56 times the 1900 price on average.
- **Cart outside Europe and the US until Q189's railways:** the coal buyers of British India pay
  36.8 times, Russia's 21.6 times.
- **The readers of prices (step 3):** planners still read the hub's smoothed price, so a coal
  mine plans at H though it nets H − carriage.
- **§45.5 item 5's world price ± freight for the hubs of traded goods** is not in this part. P2b's
  national price levels stay as the markets' 1900 prices.

**Tests** (fixture first):
- A good priced at the producer, with a near seller and a far one beyond the hub's reach: the hub
  opens at the 1900 price + the near seller's carriage, and the far seller is left out of the
  anchor. Sellers open at their lower edge, buyers at their upper edge.
- Its base-period and smoothed prices become the hub's opening price. A good priced at a market
  opens as today.
- Data: every good has a basis, and coal's is the producer. Determinism and the save round trip
  on the fixture.

**Then:** 60 days and the trace; Q208 (b) measured again on this opening; the year runs only if
the first 60 days are not clearly worse. Then a note, and I stop for you.

**Q212. Which goods open from their producers.**
- (a) **By where the 1900 price was observed:** the producer-priced goods listed above open from
  their producers, the rest from their hub.
- (b) Every good from its producers, as Q211's wording reads.
- (c) Every good from its hub (Q210 as it is).

**Recommended: (a).** A sourced price says where it was paid. Grain's is a New York wholesale
price, close to the hub. Coal's is a value at the mine.

**Q213. Where the opening is solved.**
- (a) **In the sim, on the pooled opening day,** from that day's net sales.
- (b) In the generators, from a static estimate of demand by province (§45.5 item 5 and Q211's
  wording), written as a data file of opening prices by province.

**Recommended: (a).** It uses the day-0 round's own flows, so the opening and the round agree by
construction. Only P5b's new field changes the data.

**Q214. The base-period price of a good opened from its producers.**
- (a) **It becomes the hub's opening price** (for the price index and D2's band), and the smoothed
  price too.
- (b) It stays the market's 1900 price.

**Recommended: (a),** for the false inflation above.

**Q212 to Q214 answered (2026-11-30, "Ok, I approve your recommendations"): (a) to each.** With them
the designer set a new direction (verbatim): "I also want each province to serve as a hub, like,
let harbours develop or be developed so they can carry more goods through the century, let
infrastructure in each province manage the amount of goods that pass and they price of passing
goods through that province. Also, search railway data where it isn't. This has to apply to all
countries and provinces." §45.23 plans it.

### 45.23 Every province a hub: the province network (the plan, before any change)

The designer's direction of 2026-11-30 (above). **No code or data is changed until this is
approved.** It brings S9's infrastructure forward (`ACT_3_GROWTH.md`, S9), so it touches another
stage, and I ask before building it (`AGENTS.md` §8).

**What exists today:**
- 1,687 provinces and 4,465 links between them: 1,315 rail, 2,343 cart and 807 sea
  (`p2/province_transport_1900.json`). 847 provinces are coastal.
- One hub per market (114). Prices by province are held within carriage of the hub (step 2).
- 329 trade routes between markets run hub to hub (`trade.ts`), as shipments that take days and
  owe their freight in transport services.
- No infrastructure stock. A link's mode is set by a rule (rail in Europe and the contiguous US,
  else cart), and no capacity limits what passes. One building, "Railway and Shipping Company",
  makes the transport services that carriage is paid in.

**The design.**
1. **Every province is a node, and every coastal province with a harbour is a port.**
   - Goods move along the province links, inside a market and across borders. Foreign trade
     leaves from any port or land border, not only from a hub.
   - The hub ranges of step 2 go: the hub stage of the round, the ranges, Q208's hub rule and
     Q210's opening edges. The round is still one call per market, with buyers served from the
     lots in their own province. Nothing is cleared per province.
2. **Trade along links** (the dispatch of `trade.ts`, generalised from 329 hub-to-hub routes to the
   links):
   - A lot moves to a linked province when the price there exceeds its own by more than the cost
     of the link: carriage, the transit charge of each province it passes (item 4), and the tariff
     where it crosses a border.
   - It takes the days of the journey. Its owner sells it on arrival, or ships it on the next day
     if a further province pays more. So goods travel along price gradients, one link a day.
   - Each province's price follows its own stock-flow rule (O4). Shipments keep neighbours within
     the cost of their link.
3. **Infrastructure per province** (plain typed columns, saved; schema 41):
   - railway route length and its capacity (tonne-kilometres a day);
   - roads, a level;
   - a harbour's capacity (tonnes a day) in a coastal province.

   A link is rail when both of its provinces have railway, sea between two harbours, else road.
   Carriage per tonne-kilometre is set by the mode.
4. **What passes and its price** (the designer's "manage the amount of goods that pass and the
   price of passing goods through that province"):
   - Every tonne shipped into, out of or through a province uses its capacity: the railway for
     land links, the harbour for sea links.
   - Up to capacity, the charge is the carriage (transport services, F1). When more is offered
     than the capacity, shipments are rationed and a transit charge rises by the stock-flow rule
     on the queue, falling again when the queue clears.
   - The charge is income for the infrastructure's owner (the state, or a company), so money is
     conserved.
5. **Harbours and railways develop over the century.**
   - They are built and enlarged by construction projects (steel, timber, construction
     materials, labour), depreciate and need upkeep, as S9's brief writes.
   - The state builds, or companies invest (P10's investment rule).
   - The AI builds where the gain (price gap × tonnage) per cost is highest (S9).
6. **Opening prices on the network:** Q212 to Q214 carry over. A good priced at the producer opens
   at its producing provinces, a good priced at a market opens at the market's main port, and
   every other province opens at those prices plus the carriage of its cheapest path.
7. **Play** (handbook §8; S9's hooks):
   - a lens for carriage cost, railways and harbour traffic;
   - Desk cards ("Province X is cut off: bread costs 30 % more than at the port"; "The line to Y is
     finished");
   - Gazette events (great lines completed; a port overtakes another);
   - the decision where to build;
   - the AI's construction rule.

**Data** (searched 2026-11-30; nothing fetched or downloaded):
- **Railway length by country, 1900 or 1901:**
  - The *Archiv für Eisenbahnwesen*'s world table, "Die Eisenbahnen der Erde", reprinted in the
    *Statistisches Jahrbuch für das Deutsche Reich*. The 1903 volume's international tables
    (page 17*) appear to compare 1895 and 1901; the OCR is garbled, so the years need confirming
    on the scan. Digitised by the Mannheim University Library, public domain by age.
  - Cross-checked with the *Statesman's Year-Book* 1901 (§45.17's `syb-1901`).
- **Where the lines ran, inside a country** (licences to be checked one by one before any
  download):
  - United States: Atack's railroad shapefiles, 1826 to 1911 (Vanderbilt; ICPSR 36353).
  - Italy: Ciccarelli and Groote, 1839 to 1913 (Mendeley Data); the licence field is blank in what
    the search returned.
  - Spain: Esteban-Oliver and Martí-Henneberg, 1848 to 2023 (CORA, CC BY 4.0).
  - Galicia and Austrian Silesia, 1847 to 1914 (Mendeley Data).
  - Britain: the Cambridge and Lleida GIS is restricted to its teams (the Cobb atlas's copyright).
  - India: Fenske and co-authors reconstructed the lines by census year; their files are not
    confirmed public.
  - Africa: Jedwab and Moradi's line dates; replication files not confirmed.
  - Russia, China, the Ottoman Empire, Latin America: no vector data found; scanned maps of 1900
    exist (Harvard).
  - **Elsewhere, S9's rule:** a country's sourced length is spread over its provinces by the people
    and the activity there, never by potential (handbook §9).
- **Harbours:** tonnage entered and cleared by port, where sourced (the *Statesman's Year-Book*, the
  national abstracts; §45.17 already read 21 hubs). Elsewhere, a coastal province's harbour is set
  by its people and trade, never by its coastline.
- **Rivers and canals:** Q189's short list, at the lake and canal rate read in §45.17 (0.011 RUSD
  a t-km).

**Steps,** each with its own plan note and fixture first:
- **N1, data:** railway length by country; lines placed on provinces; harbours (data v23 or v24).
- **N2:** the infrastructure state, and links whose mode and cost follow it.
- **N3:** trade along links, with transit time, capacity, rationing and the transit charge. The
  hub stage, the ranges and the pooled opening go.
- **N4:** opening prices on the network.
- **N5:** construction, depreciation and upkeep of railways and harbours; the AI rule; the play
  hooks.
- Then 60 days and the year.

**Cost, to be measured before it is adopted:** shipments over 4,465 links for about 40 storable
goods a day. Today's 329 routes cost little. The round itself does not grow.

**Departures from S9's brief, recorded:**
- S9 keeps one price per territory, with a wedge. Here every province has a price (as O6 already
  does), and the network replaces the hub.
- S9's access bands for the cohorts (`CONTRACTS.md` §2) stay for the S2b plan.
- Merchant tonnage by flag stays in S9 unless you bring it too.

**Q215. The model.**
- (a) **The province network as above:** trade along links, every province a node and every
  harbour a port, prices by each province's own balance. It replaces step 2's hub ranges.
- (b) Keep one hub per market for trade inside it, and let every harbour trade abroad directly.
- (c) Keep the hub model.

**Recommended: (a).** It is what you asked for, and it mends what one hub cannot. Coal from the
Nord no longer reaches Paris by way of Marseille, and a neighbour's surplus feeds a neighbour.

**Q216. The order.**
- (a) **Build step 4 on today's hub model first** (approved, a small change), and measure 60 days
  and the year. Meanwhile N1's sources are checked with you one by one. Then N2 to N5, with step
  4's opening carried onto the network.
- (b) Go straight to the network, and leave step 4 on the hub model unbuilt.

**Recommended: (a).** It gives a measured base that the network must beat, and its producer
openings and rebasing carry over. N1's data needs your answers source by source anyway.

**Q217. The sources.** May I:
- read the 1903 *Statistisches Jahrbuch*'s railway table and the *Statesman's Year-Book* 1901 (public
  domain);
- open the pages of Atack's, Ciccarelli and Groote's, the Spanish and the Galician datasets to
  check their licences, and report before downloading any;
- place railways elsewhere by people and activity (S9's rule)?

- (a) **Yes, as listed.**
- (b) Other sources first (name them).

**Recommended: (a).** Every source is cited, and no download happens before its licence is
reported to you.

**Q218. The price of passing.**
- (a) **Capacity rations what passes. Above capacity a transit charge rises on the queue,** paid to
  the infrastructure's owner, and falls when the queue clears.
- (b) Rationing only, no charge.

**Recommended: (a),** your words: the infrastructure manages the amount and the price.

**Q219. The play hooks.**
- (a) **Built with the system** (N5), as handbook §8 requires: lens, cards, Gazette, the build
  decision, the AI rule. S9 keeps merchant shipping and the access bands.
- (b) Left to S9.

**Recommended: (a).** A system the AI cannot use is not finished.

**Q215 to Q219 answered (2026-11-30, "Approved"): (a) to each.** The province network replaces the
hub model (N1 to N5). Step 4 is built first on today's hub model and measured, while N1's sources are
read and their licences reported before any download. Above capacity a transit charge is paid to the
infrastructure's owner. The play hooks are built with the system.

### 45.24 Step 4 built and measured; N1's sources (2026-11-30)

**Built** (`fc36d8e`, fixture tests first):
- Each good records where its 1900 price was observed (`priceObservedAt`, P5b's catalogue with its
  price row as evidence; data v23). Producer: coal, natural gas, crude oil, iron ore, bauxite,
  steel, aluminium, electricity, machinery, electrical equipment, ships, and the goods priced from
  1990 producer prices. Market: the rest.
- On the pooled opening a carried good priced at the producer opens from its producers
  (`producerOpeningHub`). Sellers open at their lower edge, buyers at their upper edge, the rest at
  the 1900 price inside their range.
- The day pipeline sets those goods' base-period and smoothed prices to the opened hub (Q214).
- Tests:
  - new: `economy/province-opening.test.ts` (8) and a data test (every good has its place of
    observation);
  - the province, market and trade suites, 143 of 143; `pnpm typecheck` and `pnpm lint` pass;
  - generators P2, P2b, P5 and P5b each pass `--check`;
  - the `data`, `money` and `architecture` folders were cut off at 30 minutes. Each failure that
    ran is on the known list with the same values: the Q6 hash pin in `naming-audits`, and
    `world-1900`'s cotton 0.688, wool 1.8 %, mills 2.5 % and protocol-22 snapshot 759,524. The
    full suite was not run.
- **A test of my own corrected on the fixture:** I had expected a lone seller beyond the hub's reach
  to be left out. The rule gives the hub 1900 price + that seller's carriage, so the lone seller
  nets the 1900 price. A seller is left out only when nearer sellers hold the hub below its
  carriage. The test now checks that.

**60 days of the 1900 world** (seed 20261023, alone). Hungry, M, and the bulk chain:

| | Day 28 | Day 42 | Day 56 | Coal used, k t a day, day 30 / 58 | Iron ore used, day 30 / 58 | Steel made, day 30 / 58 |
|---|---:|---:|---:|---:|---:|---:|
| Baseline (§43.3) | 1.4 | 4.9 | 6.5 | 745 / 764 | 19.0 / 18.2 | 20.1 / 19.2 |
| Q208 to Q210 (§45.21) | 4.9 | 20.2 | 22.9 | 278 / 283 | 1.4 / 1.0 | 1.9 / 1.8 |
| **With step 4** | 5.2 | 23.9 | 27.2 | 429 / 298 | 5.4 / 1.9 | 5.7 / 2.6 |
| Step 4 + Q208 (b), instrument | 4.7 | 24.9 | 27.3 | 594 / 536 | 11.7 / 2.5 | 12.4 / 2.7 |

- Step 4 opens the bulk goods where they can move, but under Q208 (a) the hub's price then falls
  on the stranded stock. Within weeks the lower edges close again.
- With the hub on its pool (Q208 (b)) coal holds at 70 to 80 % of the baseline, and iron ore and
  steel at about 60 % for a month. Then the steel works stop on their margins and the machine works
  on cash.
- Hunger does not follow the bulk chain. It is food in the interior of China and British India, as
  §45.21 found.
- **The hub model stays clearly worse, so by §43.4's rule the year runs were not started.** The
  network (Q215) is the change that reaches both faults: a neighbour's surplus feeds a neighbour,
  and an interior province is not routed through a distant port. Q208 (b) is not adopted; the
  hub rule goes with the network (N3).

**N1's sources so far** (Q217; read only, nothing downloaded):
- **Railway length by country: the *Statistical Year-Book of Canada* 1902, pp. 384–385** (Statistics
  Canada's historical collection, public domain). Miles of railway in about 1900–1901, "compiled
  from a variety of sources", for 76 countries and colonies of every continent:
  - United States 197,237; Russia and Finland 36,526 (4,706 of them in Asia); Germany 31,933;
    France 26,904; India 25,525; Austria-Hungary and Bosnia 22,917; the United Kingdom 22,078;
    Canada 18,868; Australia 13,821; Argentina 10,412; Italy 9,821; Mexico 9,597; Brazil 9,195;
    Spain 8,300; Japan 4,750; China 401.
  - Transcribed to `scratch/notes/railways_syb_canada_1902.md`. Two readings to check: New
    Zealand's figure, and Hong Kong's 297 miles, since the Kowloon line opened only in 1910.
- The Mannheim scan of the *Statistisches Jahrbuch* refuses automated readers (HTTP 403 in the
  built-in browser too). The *Statesman's Year-Book* 1901 is the cross-check, through HathiTrust's
  plaintext as in §45.17.
- **Where the lines ran** (landing pages read):
  - Italy, Ciccarelli and Groote, 1839–1913 (Mendeley Data): **CC BY 4.0**. Cite their two articles.
  - Galicia and Austrian Silesia, Kaim and co-authors, 1847–1914 (Mendeley Data): **CC BY 4.0**.
  - United States, Atack, 1826–1911 (Vanderbilt): **no licence stated**. The page asks for a
    suggested citation. ICPSR's copy refused the reader (HTTP 403).
  - Spain, Esteban-Oliver and Martí-Henneberg (CORA): the page refused the reader. The search
    result gave CC BY 4.0, unconfirmed.

**N1's plan** (data only; nothing in the tick reads it until N2):
- `railways_1900.json`:
  - each country's route length from the Canadian table, miles to km, with its source row;
  - each province's route-km, with its method:
    - "lines": a licensed line dataset cut by P1's province polygons;
    - "spread": the country's sourced length shared over its provinces in proportion to the
      people and the activity there (town dwellers plus non-farm jobs, from the data), never by
      potential (S9, handbook §9; my proposed weight, provisional).
- Country totals hold exactly by construction. The data test checks each against its source row.
- A grouped entry ("Russia and Finland", "Algiers and Tunis", "Reunion, Senegal, &c.") is split by
  the same weights and flagged.
- Generator: P2 reads it. Then P2b, P5, P5b and the checks; data v24.
- Harbours (tonnage entered and cleared by port) follow as N1b, with their own sources.

**Q220. The US lines (Atack): no licence is stated.**
- (a) Use them with the requested citation, the missing licence recorded.
- (b) **Do not use them for now. The US is placed by the spread rule** like every country without
  licensed lines, and you may ask the author for permission.
- (c) Use them only in development, never in a release.

**Recommended: (b).** Data without a licence is not ours to ship. The spread is S9's rule
anyway, and licensed lines can replace it later.

**Q221. May I download the Italian and the Galician line datasets** (CC BY 4.0, cited in the
data's sources and the credits), and read Spain's licence by other means before downloading it?
- (a) **Yes.**
- (b) No, the spread rule everywhere at first.

**Recommended: (a).**

**Q222. N1's plan as above,** with the spread weight (town dwellers plus non-farm jobs)?
- (a) **Approve.**
- (b) Another weight (name it).

**Recommended: (a).** It uses only people and activity already in the data.

**Q220 to Q222 answered (2026-11-30):** Q220 (a), the designer: "use with the citation". Atack's US
lines are used with his suggested citation, and the missing licence is recorded with the source.
Q221 (a) and Q222 (a), "I approve your recommendation": the Italian and Galician datasets are
downloaded (CC BY 4.0, cited), Spain's licence is read by other means before its download, and N1 is
built as planned.

### 45.25 N1 built: railway route length by province, 1900; N2's plan (2026-11-30)

**Built** (data only; nothing in the tick reads it yet):
- `scripts/n1/extract-rail-lines.mjs` reads the downloads, which stay outside the repository in
  `.cache-s1/rail/`, one folder each. It writes the derived lengths with their sources to
  `n1/rail_lines_1900.json`:
  - **United States** (Atack, cited, no licence stated; Q220 (a)): miles by 1900 state, from each
    segment's year in operation and length; 180,557 miles open by 1900.
  - **Italy** (Ciccarelli and Groote, CC BY 4.0; the authors' ArcGIS layer in WGS 84): 923 lines
    open by 1900, cut into pieces of at most 0.5 km by P1's polygons. That gives 15,581 km. 842 km
    of coastal line fell outside the simplified coastline and went to the nearest Italian
    province; 12 km ran into other countries and were left out.
  - **Galicia and Austrian Silesia** (Kaim and co-authors, CC BY 4.0; EPSG:3035, inverted by
    Snyder's formulas): 3,966 km in the five provinces the dataset covers. 256 km that run on into
    neighbouring provinces were left out.
- `n1/railway_lengths_1900.json`: the Canadian table's 75 rows (Russia's one row split in two), each placed on its territories or
  provinces. Russia's European and Asian parts are split by the table's footnote, Turkey in Europe
  and Turkey in Asia are placed separately, and grouped colonies go to their provinces.
  - **Two rows are left out, each with its reason:** Hong Kong's 297 miles (its only line, the
    Kowloon-Canton, opened in 1910) and Abyssinia's line (opened in December 1901).
  - Two readings are flagged to check: New Zealand's figure, and "Rhodesia and East Africa", a
    round 4,000 miles.
- `scripts/n1/build-railways-1900.mjs` → `n1/railways_1900.json`:
  - each row's length lands on its provinces exactly;
  - the US and Italy are placed by their lines (scaled to the table's totals: × 1.092 and × 1.014);
  - Austria-Hungary takes Galicia's measured lengths, and the rest of its total is spread;
  - everywhere else the spread rule applies (town dwellers + non-farm jobs; Q222).
- Result: **815,683 km of railway in 1,278 of 1,687 provinces**, about 506,800 miles. 41 % is placed
  by lines and 59 % spread. 66 territories have none in the source, and 12 of them had lines in 1900
  that are still to be sourced (`knownMissing`: Bulgaria, Luxembourg, the Sudan, the Congo Free
  State, Korea, Taiwan, Angola, Mozambique, British West Africa, Eritrea, German East and South
  West Africa).
- Tests: `data/railways-1900.test.ts` (4) passes, both scripts' `--check` modes report current, and
  `typecheck` and `lint` pass.

**How good is the spread?** Tested on the two countries whose lines we have: the share of the line
datasets' track that each weight would put in the wrong province (`scratch/n1weights.mjs`):

| Weight | United States (49 states) | Italy (19 provinces) |
|---|---:|---:|
| Town dwellers + non-farm jobs (approved) | 21.9 % | 15.0 % |
| Population | 21.8 % | 14.9 % |
| Town dwellers + all jobs | 22.0 % | 15.2 % |
| All jobs + arable hectares ÷ 100 | 20.6 % | 14.9 % |

- **No weight we have does better.** The approved one stays. Where line data exists it replaces the
  spread.
- The spread puts much track in small city provinces: London 3,841 km of Britain's 35,531, Vienna
  3,844 km. In China it puts 68 of 645 km in Sichuan, which had no railway in 1900. Line data for
  more countries is the remedy.

**Not done:**
- **Spain:** the licence is read (CC BY 4.0 on the CORA page), but the repository refuses automated
  downloads, and I did not work around it. Spain is spread for now.
- **The 12 known missing:** HathiTrust's search renders blank in the built-in browser, and Claude in
  Chrome is not connected. They wait for Chrome or a manual copy of the pages.
- Nothing is committed to the generators yet (P2 reads N1 in N2), so the data version is still v23.

**N2's plan: the infrastructure state, and links that follow it** (fixture first; schema 41):
- **State, per province** (typed columns, saved):
  - railway route-km (N1);
  - railway capacity in tonne-kilometres a day = route-km × K_rail;
  - harbour capacity in tonnes a day (N1b);
  - a road level.
  These change only by construction (N5).
- **K_rail:** provisional, from the 1900 US traffic density. The ICC's *Statistics of Railways* for
  1900 gives the tonne-miles carried and the miles of line, and K_rail = that density × a headroom,
  both documented. I read the source before fixing it. My recollection, about 1,800 t-km a day per
  km of line, is not a fact until read.
- **Links follow the state** (S9's rule):
  - rail when both provinces have railway;
  - sea between two harbours;
  - road (cart) otherwise.

  This replaces Q205's rule (rail in Europe and the contiguous US). The carriage table is
  recomputed only when the state changes.
- **Roads:** every province opens at level 1 (cart, today's rate). Road building comes with N5.
- **N1b, harbours:** tonnage entered and cleared by port, from the *Statesman's Year-Book* (the 21
  hubs of §45.17 already have theirs). Elsewhere a coastal province's harbour is spread by people
  and trade, never by coastline.
- Nothing rations or charges for passage until N3. N2 changes results only through the link modes.
  Its 60 days are measured, and the full suite runs before N3.

**Q223. Spain's lines.**
- (a) **Leave Spain spread for now.** If you download the CORA folders IberianGauge and NarrowGauge
  (CC BY 4.0) into `.cache-s1/rail/spain-esteban/`, I add them.
- (b) Wait for Spain before N2.

**Recommended: (a).**

**Q224. N2's plan as above** (state per province, K_rail read from the 1900 ICC report, links
that follow the state, roads at level 1, harbours as N1b)?
- (a) **Approve.**
- (b) Change it (say how).

**Recommended: (a).**

**Q223 and Q224 answered (2026-12-04, "Approve as recommended"): (a) to each.** Spain stays spread
until its folders are downloaded by hand; N2 is built as planned.

### 45.26 N2 built: the infrastructure state, and links that follow it (2026-12-04)

**Built** (fixture tests first):
- **State** (`economy/infrastructure.ts`; `World.infrastructure`, schema 41): each province's railway
  route length (km) and road level (1 everywhere at the opening). Typed columns, saved and restored
  exactly, validated, cloned with the world. Disabled and empty in worlds whose geography has no
  railway data (the fixtures), which keep their links' data modes.
- **Links** (S9's rule, Q224): a land link is rail when both its provinces have railway, else road
  (cart); a sea link stays sea. `carriageTableFor` derives the modes from the state, and its memo
  keys on which provinces have railway, so the table is recomputed only when that changes.
- **Capacity** (derived, read from N3): route-km × 1,784 t-km a day per km of line × 2.
  - 1,784 is the 1900 US traffic density: 141.6 billion revenue ton-miles (NBER Macrohistory, FRED
    A033CAUSA239NNBR) over N1's 197,237 route-miles, in tonnes. Calibrated.
  - The headroom of 2 is provisional.
- **Data v24:** P2 reads N1's railway file, writes each province's route length into the transport
  table, and sets each land link's mode by the same rule. The loader reads it into the geography.
  - Harbours are not in the state yet: N1b's sources wait for Chrome. Their field joins the state
    with that data (schema 42). This is a deviation from N2's plan, recorded here.
- **Tests:**
  - new `economy/province-infrastructure.test.ts` (7) and a data test (the geography carries N1's
    lengths);
  - changed: `data/province-geography-1900`'s §45.17 test of the old rule (rail in Europe and the
    contiguous US), replaced by the N2 rule's test;
  - the schema pins 40 → 41 in `architecture/naming-audits`, `money/local-currency-display` and
    `money/money-calibration` (foreseen by N2's plan);
  - the province, trade and data files touched: 85 of 85; `pnpm typecheck` and `pnpm lint` pass;
  - every generator and N1 script passes `--check`; scenario, libs, worker and bench rebuilt.

**What the rule does with the spread** (`scratch/n2links.mjs`): the spread gives a little railway to
most provinces of a country, and the rule makes any link between two such provinces rail. Land links
that are rail:

| Market | Land links | The rule as approved | Each province ≥ half the link's length of railway |
|---|---:|---:|---:|
| China | 68 | 68 | 0 |
| British India | 49 | 47 | 37 |
| Russia | 314 | 310 | 206 |
| United States | 101 | 101 | 100 |
| Britain | 106 | 106 | 75 |
| Ottoman Empire | 80 | 69 | 14 |
| Between markets | 829 | 397 | 77 |
| All | 3,658 | 2,835 (1,315 before N2) | 1,498 |

China had 401 miles of railway in about 1900 (the table). The approved rule gives its
whole interior rail carriage, at an eighth of the cart rate.

**60 days of the 1900 world** (seed 20261023, alone; `out/n2-d60`, instrument `out/n2-half-d60`):

| | Hungry, day 28 / 42 / 56, M | Coal used, k t a day, day 28 / 56 | Iron ore used, day 28 / 56 |
|---|---:|---:|---:|
| Baseline (§43.3) | 1.4 / 4.9 / 6.5 | 745 / 759 | 19.1 / 15.6 |
| Step 4 (§45.24) | 5.2 / 23.9 / 27.2 | 433 / 427 | 5.4 / 2.6 |
| **N2, the rule as approved** | 3.0 / 11.5 / 17.9 | 486 / 334 | 5.1 / 2.4 |
| N2 with the half-link rule (instrument) | 5.0 / 21.4 / 25.8 | 453 / 319 | 5.1 / 1.7 |

- Most of N2's gain in hunger comes from rail carriage in the interior of China and the other
  markets where the spread put a little track in every province. The half-link instrument, which
  keeps China on carts, loses most of it.
- Coal is a little better early and no better late; iron ore still collapses. The hub model's faults stay until N3.
- The full suite was not run yet. It runs before N3, as planned.

**Q225. When is a land link rail?**
- (a) The rule as approved: both provinces have any railway.
- (b) **Both provinces have railway at least half the link's length:** enough track in each to run
  from the border to its centre. It keeps China's 1900 interior on carts, as it was. China's few
  lines then need their provinces authored from the sources, since the spread puts only 42 km
  in Zhili.
- (c) The rule as approved, but only where the railway is placed by line data. Spread countries
  stay on carts until their lines are sourced.

**Recommended: (b).** The rule then follows the amount of track, not its mere presence. China's
hunger has a remedy that is true to 1900 in N3: neighbours feeding neighbours, and rivers.

**Q225 answered (2026-12-04, "(b) Half the link's length"): (b).** A land link is rail when both its
provinces have railway at least half the link's length. China's few 1900 lines are placed on their
provinces from a source, not spread.

### 45.27 Q225 (b) built (2026-12-04)

- **The rule:** a land link is rail when both its provinces have railway at least half the link's
  length (`linksFollowingInfrastructure`, and P2 for the data). The carriage memo now keys on every
  province's exact railway length, so any change of the state recomputes the table.
- **China:** the table's 401 miles are placed by the 1899 *Statesman's Year-Book* (p. 407, Wikisource
  transcription, public domain).
  - 12 miles in Jiangsu: the Shanghai-Woosung line, opened 1898.
  - The other 389 miles in Zhili: every other line it names as open lies there (Tientsin-Peking,
    73 miles, opened 1897; the K'ai-p'ing line by Petang and Taku to Tientsin and Lin-si, being
    carried on to Shan-hai-kwan). The Niuchwang extension into Fengtian was only conceded.
  - Placed rows carry the method "placed" in `railways_1900.json`.
- **Data v25.** Rail links 1,498 (2,835 under the rule as first approved; 1,315 before N2), cart
  2,160. China has no rail link. Every generator and N1 script passes `--check`.
- **Tests:**
  - changed, all mine from §45.25 and §45.26: the fixture's railway lengths and expectations in
    `province-infrastructure.test.ts` (the half-link rule, the memo on lengths); the rule in
    `province-geography-1900`'s N2 test, with Sichuan–Hubei on carts; the cited sources in
    `railways-1900.test.ts` (adds `syb-1899`);
  - the touched files 85 of 85; `typecheck` and `lint` pass.
- **60 days** (`out/n2b-d60`): hungry 1.9 / 5.0 / 21.4 / 25.8 M on days 7 / 28 / 42 / 56, the same as
  the instrument of §45.26 (the baseline: 1.4 / 1.4 / 4.9 / 6.5). The hub model's faults wait for N3.

### 45.28 The full suite after N2 (2026-12-04)

`pnpm test` from the root, alone on the machine, at `4729b92`: **11 of 134 suites failed, 15 of
1,782 tests, 7,071 s.** By cause:

- **On the known list, unchanged:**
  - the six hash pins left for Q6: `determinism/perf-hash-equality`, `architecture/naming-audits`,
    `determinism/replay`, `population/calibration`, `determinism/tick-validation` and
    `serialization/economy-roundtrip`;
  - `data/world-1900` (Q163), with the same values: cotton 0.688 of the 1900 crop, the wool clip
    1.8 % off, the Russian and Italian mills 2.5 % off, and the protocol-22 snapshot 759,524
    characters.
- **Fixed in code: the app's save schema.** `app/src/storage/saveStorage.ts` still declared
  schema 39 (`SUPPORTED_SAVE_SCHEMA_VERSION`). The app would have refused to store or offer this
  build's saves on every platform. I missed it at schema 40 (§45.19) and again at schema 41
  (§45.26). It is now 41. `ui-shell/save-library`, `save-storage-adapter` and `app-wiring` pass,
  34 of 34.
- **New, left failing: `money/money-calibration`, "runs a week and prices follow their goods'
  balance (D-136)".**
  - The test requires every daily price change in the US market to stay within the 5 % daily
    bound and to follow the sign of that day's imbalance.
  - On the first day, the five goods priced at the producer open (step 4, Q212): coal +51.5 %,
    iron ore +32.7 %, crude oil +18.8 %, steel +2.9 % and machinery +0.9 %, each against a
    negative imbalance. Days 2 and 3 keep the rule (`scratch/d136probe.mjs`).
  - The opening is not a daily change, but the price record shows it as one.
  - Step 4's test runs cut the `money` folder off at 30 minutes (§45.24), so this was not seen
    then. Q229 decides it.

### 45.29 N3's plan: trade along the province links (the plan, before any change)

Assigned by Q215 to Q219 (a). **No code is changed until this is approved.**

**What the code does today** (read for this plan):
- A lot has no location. It counts as being in its owner building's province, and an import counts
  as being at the hub. A market's lot table has one slot per owner (`inventory.ts`); 54 places read
  `stockLots`. The opening lots are authored per owner building.
- The round serves each buyer from its own province's lots, then lets the hub and upper-edge
  provinces draw on the hub and lower-edge provinces (step 2). Prices are held in ranges around the
  hub (Q208 to Q210, step 4). On the first day the whole market is pooled (Q210).
- Trade (`trade.ts`) runs on 329 routes between market hubs. A shipment takes days, owes its
  freight in transport services (F1) and pays duty at the border. It ships all the exportable stock
  the margin allows, up to the route's capacity in RUSD a day.

**The design:**
1. **A lot has a location** (schema 42):
   - `LotList` gains each lot's province, and a lot is one (owner, good, province).
   - The lot table's slots become (owner, province) pairs.
   - A building's output and its purchases sit in its own province; a shipment arrives at its
     destination province.
2. **The round serves each buyer from the lots in its own province.** Nothing else changes in the
   round (tiers, pairing, settlement). The hub stage, the ranges and edges, Q208's hub rule,
   Q210's edge-setting and the pooled first day go.
3. **Each province's price follows its own stock-flow rule** (O4), within D2's band around its own
   opening price. The market's price (`market.priceRUSD`) is its main port's price, for the readers
   until step 3 and for the sea routes. The market's price record reports the main port's update.
4. **Shipments along links** (a daily phase after settlement, generalised from `trade.ts`):
   - A lot in province i ships to a linked province j when
     p_j > p_i + carriage of the link + the transit charges + the duty at a border, plus the
     shippers' margin of 5 % (`TRADE_MIN_MARGIN_RATE`).
   - **How much, the destination's stock gap over H:** j takes at most
     (T × ŝ_j − stock_j − already on the way to j) ÷ H a day, shared over its cheapest origins,
     and no more than the lot. Before j's offtake is observed, its funded demand today. This is
     the stock-flow form of the price rule, so the flows settle instead of swinging.
   - **Transit:** the link's length at the mode's speed. Provisional: rail 400 km a day, cart 30,
     sea 450. On arrival the lot is in j. The next day it may ship on, so goods travel one link at
     a time along the price gradient.
   - Freight is owed in transport services (F1), as today.
   - **Across borders:** the 829 land links between markets join the network, with duty and the
     convertibility rule. Sea trade between markets keeps today's routes between the hubs until the
     harbours (N1b) let any port ship.
5. **Capacity and the transit charge** (Q218 (a)):
   - Each tonne-km shipped uses the capacity of the provinces at either end of the link, half the
     link in each: railway capacity for rail links (N2), harbour capacity for sea links (N1b), and
     unlimited for cart roads at level 1.
   - When more is offered than the capacity, the day's shipments are rationed pro rata.
   - The province's transit charge (RUSD a t-km) rises by the stock-flow rule on the refused tonnage
     and falls when none is refused. It is paid to the infrastructure's owner (Q227), so money is
     conserved.
6. **The opening, when the world is made** (Q229 (a)):
   - Goods priced at a market open at the market's 1900 price in every province.
   - Goods priced at the producer open at the 1900 price in the provinces that make them.
     Elsewhere they open at the 1900 price + the carriage of the cheapest path from a producing
     province (one Dijkstra run from all producers, over the links as N2 sets them), within D2's
     band. This needs only where the producers are, not a day's sales.
   - The market's base and smoothed prices start at its main port's opening price. Step 4's
     rebasing (Q214) goes with the pooled first day.
   - **The opening stock sits where it will be used:** each opening lot is shared over its market's
     provinces in proportion to their use of the good at the opening (the households' basket by
     population, and producers' inputs at full staffing). Its owner is unchanged. Every province
     then opens near its own stock target, as the pooled first day gave the hub model. Without
     this every province without a producer would wait for its first cart.
7. **Play** (N5): carried with construction, where the build decision and the AI's rule come.
   N3 exposes the indicators: each province's traffic, its capacity used and its transit charge.

**Tests** (fixture first):
- a chain of three provinces: goods move one link at a time down the price gradient and stop when
  the gap falls below the cost;
- the stock gap limits the flow, and no overshoot occurs over 60 days;
- capacity rations a day's shipments, and the charge rises, is paid to the owner, and falls;
- across a border: duty, the convertibility rule;
- the opening: producer goods by path from producers; the opening stock placed by use;
- goods and money are conserved; determinism; the save round trip with lot locations;
- `money/money-calibration`'s D-136 test passes unchanged (Q229 (a)).

**Cost:** about 40 storable goods × about 1,000 provinces with stock × their links, about 5 each:
about 200,000 checks a day, measured before adoption. The round does not grow.

**Then:** 60 days, and the year only if the 60 days are not clearly worse. Then a note, and I stop
for you.

**Tests that will change:** step 2's round and rule tests (`province-round`, `province-price-rule`,
`province-opening`, the trade fixture's hub access), which test the hub model this replaces, and
the schema pins, 41 → 42. Each change is listed with its reason.

**Q226. N3's plan as above?**
- (a) **Approve.**
- (b) Change it (say how).

**Q227. Who earns the transit charge in 1900?**
- (a) **The province's state** (its treasury) for railways and roads alike. Private railway companies
  come with construction and firms (N5, S10).
- (b) The "Railway and Shipping Company" buildings in the province.

**Recommended: (a).** It needs no new owners, and most of Europe's lines were state-run or
state-regulated. The United States, Britain and others, whose lines were private, follow with S10.

**Q228. The transit speeds,** rail 400, cart 30 and sea 450 km a day, provisional until sourced?
- (a) **Approve as provisional.**
- (b) Source them first.

**Recommended: (a).** They decide only when goods arrive, not what they cost.

**Q229. The D-136 test and the first day's opening** (§45.28):
- (a) **N3 opens every province when the world is made** (item 6), so the first day is an ordinary
  day and the test passes unchanged. The pooled first day and step 4's rebasing go with the hub
  model. Until N3 lands, the test stays failing, on the known list.
- (b) Mark the opening in the price record now: a producer-opened good's update on its opening day
  says so. The test applies the daily rule to every other update and checks the opening ones
  against Q212. The test is restated.

**Recommended: (a).** The test keeps its words and the code meets it. (b) restates a test for a
rule that N3 removes.

**Q226 to Q229 answered (2026-12-04, "Approve as recommended"): (a) each.** N3 is built as planned.
The transit charge is paid to the province's state. The transit speeds are provisional: rail 400,
cart 30 and sea 450 km a day. The opening is set when the world is made, and the D-136 test stays
failing until N3 lands, then passes unchanged.

### 45.30 N3 in progress: the planned shipment rule cannot feed a far province (2026-12-04)

**Built so far** (not committed; `typecheck` of the simulation passes; 8 days of the 1900 world run
without an error, about 4 s a day, 1.4 M hungry on day 7):
- lots with a location, and lot-table slots of (owner, location) (schema 42);
- the round serving each buyer from the lots in its own province only;
- each province's own stock-flow price rule within D2's band around its own opening price, the
  market's price its main port's;
- the opening when the world is made, and the opening stock placed on the first day by funded
  demand;
- the goods in transit, the shipments phase as item 4 states it, railway capacity and the transit
  charge (accounts and postings to the province's state);
- sea trade between markets from the hub only, and only between markets with no land border.
Tests are not yet written or changed.

**The finding.** Item 4 sizes a destination's daily take as its stock gap ÷ H, from linked
provinces whose stock lies above their own target. A model of that rule alone shows it cannot work
(scratch, not committed). The model is a line: a producer, a middle province M and a far province C,
links of 10 days, T = H = 60 days, run for 365 days.

| Rule | M served | C served | Stock + transit, days of use |
|---|---:|---:|---:|
| Item 4 as planned: gap ÷ H | 87 % | 0 % | – |
| Plus the day's use (a flow term) | 100 % | 0 % | – |
| One link at a time, M forwarding C's unmet want | 100 % | 77–86 % | 21–42 |
| Direct along the cheapest path, plus the day's use | 100 % | 100 % | 60 |

- **No flow term.** Gap ÷ H closes a gap but does not replace what is used. A province's stock
  settles near zero, it gets less than its use, and its price climbs to the band's top. The price
  rule itself has the flow term (wanted = D + gap ÷ H); item 4 left it out.
- **No pass-through.** A middle province's take is its own need. The far province's need never
  reaches the producer, so nothing passes the middle. Forwarding the need one link at a time
  delivers late and short.

**Q230. How do goods reach a province that is not next to a producer?**
- (a) **Direct, along the cheapest path.**
  - A province short of its target takes, each day, (its use today − its output today + its stock
    gap ÷ H), from the cheapest province with stock above its own target.
  - The source may be anywhere it can reach: its market, and across the land borders. The price
    test is the same: its price must exceed the source's plus carriage, charges and duty by 5 %.
  - The consignment travels the whole path. It arrives after the sum of its links' days.
  - It uses the railway capacity of every province it passes through, half of each link at each
    end, and pays each one's transit charge.
  - Cost: the cheapest paths between all provinces, recomputed when the railways change (about
    1,700 Dijkstra runs), and for each good, each short province scans the provinces with stock to
    spare. Measured before adoption.
- (b) **One link at a time,** as planned, with the flow term, and each province forwards its
  neighbours' unmet needs as its own. Goods stop in every province on the way.
- (c) Something else (say what).

**Recommended: (a).** It is the only rule that serves the far province in the model. It is also
what you asked for: goods pass through provinces, and each province's railways limit and price
what passes. The flow term belongs to (a) and (b) alike.
